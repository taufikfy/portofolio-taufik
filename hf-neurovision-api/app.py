import base64
import io
import os

os.environ.setdefault("KERAS_BACKEND", "torch")

import cv2
import keras
import numpy as np
import torch
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

# Compatibility shim if run locally with Keras < 3.13
_orig_dense_from_config = keras.layers.Dense.from_config


@classmethod
def _compat_dense_from_config(cls, config):
    config.pop("quantization_config", None)
    return _orig_dense_from_config.__func__(cls, config)


keras.layers.Dense.from_config = _compat_dense_from_config

MODEL_PATH = os.environ.get("MODEL_PATH", "neurovision5_model.keras")
CLASS_NAMES = ["Glioma", "Meningioma", "No Tumor", "Pituitary Tumor"]
OUT_SIZE = 448
MAX_FILE_BYTES = 5 * 1024 * 1024

EXPLANATIONS = {
    "Glioma": "Model ResNet-50 + CLAHE mendeteksi pola lesi glioma dengan aktivasi Grad-CAM (conv5_block3_out) terfokus pada jaringan tumor dan tepi peritumoral.",
    "Meningioma": "Model ResNet-50 + CLAHE mendeteksi massa berbatas tegas bergaya meningioma dengan aktivasi Grad-CAM terpusat pada area lesi utama.",
    "Pituitary Tumor": "Model ResNet-50 + CLAHE mendeteksi pola anomali pituitari dengan aktivasi Grad-CAM berfokus di wilayah sella / sentral otak.",
    "No Tumor": "Model ResNet-50 + CLAHE tidak mendeteksi fokus massa tumor abnormal; aktivasi Grad-CAM tersebar pada parenkim normal.",
}

app = FastAPI(title="NeuroVision AI Live Inference API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

model = None
grad_model = None
final_W = None
final_b = None


def load_artifacts():
    global model, grad_model, final_W, final_b
    if model is not None:
        return

    if not os.path.exists(MODEL_PATH):
        raise RuntimeError(f"Model file not found at {MODEL_PATH}")

    model = keras.models.load_model(MODEL_PATH, compile=False)
    conv_layer = model.get_layer("conv5_block3_out")
    penult_layer = model.get_layer("dropout")
    final_dense = model.get_layer("dense_1")

    grad_model = keras.Model(
        inputs=model.input,
        outputs=[conv_layer.output, penult_layer.output, model.output],
    )
    final_W = final_dense.kernel.value
    final_b = final_dense.bias.value


@app.on_event("startup")
def on_startup():
    load_artifacts()


@app.get("/")
@app.get("/health")
def health():
    return {
        "status": "ok",
        "model_loaded": model is not None,
        "model": os.path.basename(MODEL_PATH),
        "classes": CLASS_NAMES,
    }


def apply_clahe_rgb(img_bgr: np.ndarray) -> np.ndarray:
    lab = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2LAB)
    l, a, b_ch = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    cl = clahe.apply(l)
    merged = cv2.merge((cl, a, b_ch))
    return cv2.cvtColor(merged, cv2.COLOR_LAB2RGB)


def encode_png_data_uri(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    load_artifacts()

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="File gambar kosong.")
    if len(raw_bytes) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran gambar maksimal 5 MB.")

    np_arr = np.frombuffer(raw_bytes, dtype=np.uint8)
    bgr = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
    if bgr is None:
        raise HTTPException(status_code=400, detail="Format gambar tidak valid. Gunakan JPG, PNG, atau WEBP.")

    clahe_rgb = apply_clahe_rgb(bgr)
    mri_display = cv2.resize(clahe_rgb, (OUT_SIZE, OUT_SIZE), interpolation=cv2.INTER_CUBIC)

    x_np = cv2.resize(clahe_rgb, (224, 224), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    x_tensor = torch.tensor(np.expand_dims(x_np, axis=0), dtype=torch.float32, requires_grad=True)

    conv_out, penult_out, probs_t = grad_model(x_tensor, training=False)
    conv_out.retain_grad()

    probs = probs_t.detach().cpu().numpy()[0]
    pred_idx = int(np.argmax(probs))
    pred_label = CLASS_NAMES[pred_idx]
    conf_pct = round(float(probs[pred_idx]) * 100.0, 2)

    # Pre-softmax logit Grad-CAM so gradients stay strong even at 99.99%+ confidence
    logits = torch.matmul(penult_out, final_W) + final_b
    target_score = logits[0, pred_idx]

    grad_model.zero_grad()
    if conv_out.grad is not None:
        conv_out.grad.zero_()
    target_score.backward()

    grads = conv_out.grad.detach().cpu().numpy()[0]
    acts = conv_out.detach().cpu().numpy()[0]
    weights = np.mean(grads, axis=(0, 1))

    cam = np.tensordot(acts, weights, axes=([2], [0]))
    cam = np.maximum(cam, 0.0)
    cam_max = float(cam.max())
    cam = cam / cam_max if cam_max > 1e-8 else np.zeros_like(cam)

    cam_up = cv2.resize(cam.astype(np.float32), (OUT_SIZE, OUT_SIZE), interpolation=cv2.INTER_CUBIC)
    cam_up = np.clip(cam_up, 0.0, 1.0)

    jet_bgr = cv2.applyColorMap(np.uint8(np.round(cam_up * 255.0)), cv2.COLORMAP_JET)
    jet_rgb = cv2.cvtColor(jet_bgr, cv2.COLOR_BGR2RGB)

    alpha_f = np.clip((cam_up - 0.14) / 0.86, 0.0, 1.0) ** 0.85
    rgba = np.dstack((jet_rgb, np.uint8(np.round(alpha_f * 255.0))))

    mri_uri = encode_png_data_uri(Image.fromarray(mri_display))
    heatmap_uri = encode_png_data_uri(Image.fromarray(rgba, mode="RGBA"))

    probabilities = sorted(
        [
            {"label": CLASS_NAMES[i], "value": round(float(probs[i]) * 100.0, 2)}
            for i in range(len(CLASS_NAMES))
        ],
        key=lambda item: item["value"],
        reverse=True,
    )

    return {
        "prediction": pred_label,
        "confidence": f"{conf_pct:.2f}%",
        "confidence_value": conf_pct,
        "probabilities": probabilities,
        "region": "Live Model Inference · ResNet-50 + CLAHE + Grad-CAM (conv5_block3_out)",
        "explanation": EXPLANATIONS.get(pred_label, "Prediksi langsung dari model neurovision5_model.keras."),
        "mri_base64": mri_uri,
        "heatmap_base64": heatmap_uri,
    }
