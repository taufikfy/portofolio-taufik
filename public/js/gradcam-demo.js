/**
 * Interactive Grad-CAM Visualizer
 * - Level 1: Instant 4-class real MRI + Grad-CAM outputs from `neurovision5_model.keras`
 * - Level 2: 100% Client-Side In-Browser Live MRI Inference via ONNX Runtime Web (CLAHE + ResNet-50 + Exact Grad-CAM)
 *   with automatic fallback to Laravel proxy (`POST /neurovision/predict`) if configured.
 */
(() => {
  const DEFAULT_OPACITY = 65;
  const ORT_VERSION = "1.20.1";
  const ORT_CDN_BASE = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
  const CLASS_NAMES = ["Glioma", "Meningioma", "No Tumor", "Pituitary Tumor"];
  const LIVE_EXPLANATIONS = {
    Glioma:
      "Live In-Browser AI (ResNet-50 ONNX + CLAHE): Grad-CAM pada conv5_block3_out menyoroti area lesi glioma dan tepi peritumoral secara real-time di browser Anda.",
    Meningioma:
      "Live In-Browser AI (ResNet-50 ONNX + CLAHE): Grad-CAM pada conv5_block3_out terfokus pada massa meningioma berbatas tegas secara real-time di browser Anda.",
    "Pituitary Tumor":
      "Live In-Browser AI (ResNet-50 ONNX + CLAHE): Grad-CAM pada conv5_block3_out mendeteksi aktivasi anomali di area sella / sentral otak secara real-time di browser Anda.",
    "No Tumor":
      "Live In-Browser AI (ResNet-50 ONNX + CLAHE): tidak terdeteksi fokus massa tumor abnormal; aktivasi tersebar pada jaringan parenkim normal.",
  };

  /**
   * Real 4-class MRI + Grad-CAM outputs extracted directly from `neurovision5_model.keras`
   * (ResNet-50 + CLAHE preprocessing, Grad-CAM computed on `conv5_block3_out`).
   */
  const GRADCAM_SAMPLES = [
    {
      id: "meningioma",
      label: "Meningioma",
      prediction: "Meningioma",
      confidence: "98.22%",
      region: "Sagittal MRI · Frontal Convexity · ResNet-50 + CLAHE",
      explanation:
        "Output asli neurovision5_model.keras: aktivasi Grad-CAM (conv5_block3_out) terkonsentrasi tepat pada massa meningioma berbatas tegas di lobus frontal setelah CLAHE.",
      probabilities: [
        { label: "Meningioma", value: 98.22 },
        { label: "Glioma", value: 1.61 },
        { label: "Pituitary Tumor", value: 0.17 },
        { label: "No Tumor", value: 0.0 },
      ],
      mriImage: "/images/gradcam/mri-meningioma.png",
      heatmapImage: "/images/gradcam/heatmap-meningioma.png",
    },
    {
      id: "glioma",
      label: "Glioma",
      prediction: "Glioma",
      confidence: "99.85%",
      region: "Coronal MRI · Ring-Enhancing Lesion · ResNet-50 + CLAHE",
      explanation:
        "Output asli neurovision5_model.keras: Grad-CAM menyoroti tepi lesi ring-enhancing dan jaringan peritumoral di hemisfer serebral dengan akurasi sangat tinggi.",
      probabilities: [
        { label: "Glioma", value: 99.85 },
        { label: "Pituitary Tumor", value: 0.11 },
        { label: "No Tumor", value: 0.03 },
        { label: "Meningioma", value: 0.0 },
      ],
      mriImage: "/images/gradcam/mri-glioma.png",
      heatmapImage: "/images/gradcam/heatmap-glioma.png",
    },
    {
      id: "pituitary",
      label: "Pituitary",
      prediction: "Pituitary Tumor",
      confidence: "100.0%",
      region: "Coronal MRI · Sellar / Suprasellar · ResNet-50 + CLAHE",
      explanation:
        "Output asli neurovision5_model.keras: model mendeteksi anomali pada area sella turcica dan struktur ventrikel sentral di sekitarnya dengan keyakinan penuh.",
      probabilities: [
        { label: "Pituitary Tumor", value: 100.0 },
        { label: "Glioma", value: 0.0 },
        { label: "Meningioma", value: 0.0 },
        { label: "No Tumor", value: 0.0 },
      ],
      mriImage: "/images/gradcam/mri-pituitary.png",
      heatmapImage: "/images/gradcam/heatmap-pituitary.png",
    },
    {
      id: "notumor",
      label: "No Tumor",
      prediction: "No Tumor",
      confidence: "100.0%",
      region: "Axial MRI · Normal Parenchyma · ResNet-50 + CLAHE",
      explanation:
        "Output asli neurovision5_model.keras: aktivasi tersebar simetris pada parenkim dan ventrikel sentral tanpa fokus massa abnormal, mengonfirmasi klasifikasi otak normal.",
      probabilities: [
        { label: "No Tumor", value: 100.0 },
        { label: "Glioma", value: 0.0 },
        { label: "Meningioma", value: 0.0 },
        { label: "Pituitary Tumor", value: 0.0 },
      ],
      mriImage: "/images/gradcam/mri-notumor.png",
      heatmapImage: "/images/gradcam/heatmap-notumor.png",
    },
  ];

  const root = document.getElementById("gradcamDemo");
  const modalCard = document.querySelector("#projectModal .modal-card");
  const viewportEl = document.getElementById("gradcamViewport");
  const stackStageEl = document.getElementById("gradcamStackStage");
  const toggle3dBtn = document.getElementById("gradcam3dToggleBtn");
  const sampleTabsEl = document.getElementById("gradcamSampleTabs");
  const baseImg = document.getElementById("gradcamBaseImg");
  const heatmapImg = document.getElementById("gradcamHeatmapImg");
  const loadingOverlay = document.getElementById("gradcamLoadingOverlay");
  const loadingText = document.getElementById("gradcamLoadingText");
  const modeTag = document.getElementById("gradcamModeTag");
  const predEl = document.getElementById("gradcamPrediction");
  const confEl = document.getElementById("gradcamConfidence");
  const regionEl = document.getElementById("gradcamRegion");
  const explainEl = document.getElementById("gradcamExplanation");
  const probListEl = document.getElementById("gradcamProbList");
  const slider = document.getElementById("gradcamOpacitySlider");
  const opacityValueEl = document.getElementById("gradcamOpacityValue");
  const beforeBtn = document.getElementById("gradcamBeforeBtn");
  const afterBtn = document.getElementById("gradcamAfterBtn");
  const resetBtn = document.getElementById("gradcamResetBtn");
  const uploadBtn = document.getElementById("gradcamUploadBtn");
  const uploadInput = document.getElementById("gradcamUploadInput");
  const uploadStatusEl = document.getElementById("gradcamUploadStatus");

  if (!root || !sampleTabsEl || !baseImg || !heatmapImg || !slider) return;

  const predictUrl = root.dataset.predictUrl || "/neurovision/predict";
  const onnxModelUrl = (root.dataset.onnxUrl || "").trim();
  const defaultUploadMsg = onnxModelUrl
    ? "Upload gambar MRI otak (JPG/PNG/WEBP) — inferensi ResNet-50 + CLAHE + Grad-CAM berjalan 100% langsung di browser Anda."
    : "Upload gambar MRI otak (JPG/PNG/WEBP, max 4 MB) untuk prediksi real-time ResNet-50 + Grad-CAM.";

  let activeSampleId = GRADCAM_SAMPLES[0].id;
  let currentOpacity = DEFAULT_OPACITY;
  let lastNonZeroOpacity = DEFAULT_OPACITY;
  let isPredicting = false;
  let ortSessionPromise = null;

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const setLoadingMessage = (msg) => {
    if (loadingText) loadingText.textContent = msg;
    if (uploadStatusEl) {
      uploadStatusEl.textContent = msg;
      uploadStatusEl.classList.remove("is-error", "is-success");
    }
  };

  // =========================================================================
  // In-Browser ONNX Runtime Web Engine (CLAHE + ResNet-50 INT8 + Exact Grad-CAM)
  // =========================================================================
  const loadOrtScript = () => {
    if (window.ort) return Promise.resolve(window.ort);
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${ORT_CDN_BASE}ort.min.js`;
      script.async = true;
      script.onload = () => {
        if (window.ort) {
          window.ort.env.wasm.wasmPaths = ORT_CDN_BASE;
          resolve(window.ort);
        } else {
          reject(new Error("ONNX Runtime Web gagal dimuat."));
        }
      };
      script.onerror = () => reject(new Error("Gagal mengunduh ONNX Runtime Web dari CDN."));
      document.head.appendChild(script);
    });
  };

  const fetchModelBytesWithCache = async (url, onProgress) => {
    const cacheName = "neurovision-onnx-v1";
    if ("caches" in window) {
      try {
        const cache = await caches.open(cacheName);
        const cached = await cache.match(url);
        if (cached) {
          onProgress?.("Memuat model dari cache browser...");
          return new Uint8Array(await cached.arrayBuffer());
        }
      } catch {
        // Ignore Cache API errors (e.g. private browsing)
      }
    }

    onProgress?.("Mengunduh model ResNet-50 ONNX (~23 MB, sekali saja)...");
    const response = await fetch(url, { mode: "cors" });
    if (!response.ok) {
      throw new Error(`Gagal mengunduh model ONNX (HTTP ${response.status}).`);
    }

    const total = Number(response.headers.get("content-length") || 0);
    let buffer;

    if (response.body && total > 0) {
      const reader = response.body.getReader();
      const chunks = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        const pct = Math.min(100, Math.round((received / total) * 100));
        onProgress?.(`Mengunduh model AI... ${pct}% (${(received / 1048576).toFixed(1)} MB)`);
      }
      buffer = new Uint8Array(received);
      let offset = 0;
      for (const chunk of chunks) {
        buffer.set(chunk, offset);
        offset += chunk.length;
      }
    } else {
      buffer = new Uint8Array(await response.arrayBuffer());
    }

    if ("caches" in window) {
      try {
        const cache = await caches.open(cacheName);
        await cache.put(
          url,
          new Response(buffer, {
            headers: { "Content-Type": "application/octet-stream" },
          })
        );
      } catch {
        // Ignore storage quota errors
      }
    }

    return buffer;
  };

  const getOrtSession = async (onProgress) => {
    if (!ortSessionPromise) {
      ortSessionPromise = (async () => {
        const ort = await loadOrtScript();
        const bytes = await fetchModelBytesWithCache(onnxModelUrl, onProgress);
        onProgress?.("Menginisialisasi engine ResNet-50 WebAssembly...");
        return await ort.InferenceSession.create(bytes, {
          executionProviders: ["wasm"],
        });
      })().catch((err) => {
        ortSessionPromise = null;
        throw err;
      });
    }
    return ortSessionPromise;
  };

  const loadFileAsImage = (file) =>
    new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("File gambar tidak valid atau rusak."));
      };
      img.src = url;
    });

  /**
   * Fast 8x8 tile CLAHE (clipLimit = 2.0) matching OpenCV createCLAHE(2.0, (8, 8))
   */
  const applyClahe = (imageData, clipLimit = 2.0, gridN = 8) => {
    const { width, height, data } = imageData;
    const lum = new Uint8Array(width * height);
    for (let i = 0, p = 0; i < data.length; i += 4, p++) {
      lum[p] = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    }

    const tileW = width / gridN;
    const tileH = height / gridN;
    const cdfs = new Array(gridN * gridN);

    for (let ty = 0; ty < gridN; ty++) {
      const y0 = Math.floor(ty * tileH);
      const y1 = Math.floor((ty + 1) * tileH);
      for (let tx = 0; tx < gridN; tx++) {
        const x0 = Math.floor(tx * tileW);
        const x1 = Math.floor((tx + 1) * tileW);
        const hist = new Uint32Array(256);
        let count = 0;

        for (let y = y0; y < y1; y++) {
          let rowOff = y * width + x0;
          for (let x = x0; x < x1; x++) {
            hist[lum[rowOff++]]++;
            count++;
          }
        }

        const limit = Math.max(1, Math.round(clipLimit * (count / 256)));
        let excess = 0;
        for (let b = 0; b < 256; b++) {
          if (hist[b] > limit) {
            excess += hist[b] - limit;
            hist[b] = limit;
          }
        }
        const redist = Math.floor(excess / 256);
        const rem = excess - redist * 256;
        for (let b = 0; b < 256; b++) {
          hist[b] += redist + (b < rem ? 1 : 0);
        }

        const cdf = new Uint8Array(256);
        let acc = 0;
        const scale = 255 / Math.max(1, count);
        for (let b = 0; b < 256; b++) {
          acc += hist[b];
          cdf[b] = Math.min(255, Math.round(acc * scale));
        }
        cdfs[ty * gridN + tx] = cdf;
      }
    }

    const out = new Uint8ClampedArray(data.length);
    for (let y = 0; y < height; y++) {
      const fy = (y + 0.5) / tileH - 0.5;
      const ty0 = Math.max(0, Math.min(gridN - 1, Math.floor(fy)));
      const ty1 = Math.min(gridN - 1, ty0 + 1);
      const wy = Math.max(0, Math.min(1, fy - ty0));

      for (let x = 0; x < width; x++) {
        const fx = (x + 0.5) / tileW - 0.5;
        const tx0 = Math.max(0, Math.min(gridN - 1, Math.floor(fx)));
        const tx1 = Math.min(gridN - 1, tx0 + 1);
        const wx = Math.max(0, Math.min(1, fx - tx0));

        const idx = y * width + x;
        const v = lum[idx];
        const c00 = cdfs[ty0 * gridN + tx0][v];
        const c10 = cdfs[ty0 * gridN + tx1][v];
        const c01 = cdfs[ty1 * gridN + tx0][v];
        const c11 = cdfs[ty1 * gridN + tx1][v];

        const top = c00 * (1 - wx) + c10 * wx;
        const bot = c01 * (1 - wx) + c11 * wx;
        const mapped = Math.round(top * (1 - wy) + bot * wy);

        const p4 = idx * 4;
        const ratio = v > 0 ? mapped / v : 0;
        if (v > 0) {
          out[p4] = Math.min(255, Math.round(data[p4] * ratio));
          out[p4 + 1] = Math.min(255, Math.round(data[p4 + 1] * ratio));
          out[p4 + 2] = Math.min(255, Math.round(data[p4 + 2] * ratio));
        } else {
          out[p4] = mapped;
          out[p4 + 1] = mapped;
          out[p4 + 2] = mapped;
        }
        out[p4 + 3] = 255;
      }
    }

    return new ImageData(out, width, height);
  };

  const jetColor = (v) => {
    const r = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * v - 3)));
    const g = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * v - 2)));
    const b = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * v - 1)));
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  };

  const cubicWeight = (t) => {
    const a = -0.5;
    const at = Math.abs(t);
    if (at <= 1) return (a + 2) * at * at * at - (a + 3) * at * at + 1;
    if (at < 2) return a * at * at * at - 5 * a * at * at + 8 * a * at - 4 * a;
    return 0;
  };

  const renderGradCamHeatmapDataUrl = (cam7x7, size = 448) => {
    let maxVal = 0;
    for (let i = 0; i < 49; i++) {
      if (cam7x7[i] > maxVal) maxVal = cam7x7[i];
    }
    const norm = new Float32Array(49);
    if (maxVal > 1e-8) {
      for (let i = 0; i < 49; i++) norm[i] = Math.max(0, cam7x7[i] / maxVal);
    }

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const out = ctx.createImageData(size, size);
    const dst = out.data;

    const sample = (r, c) => {
      const cr = Math.max(0, Math.min(6, r));
      const cc = Math.max(0, Math.min(6, c));
      return norm[cr * 7 + cc];
    };

    for (let y = 0; y < size; y++) {
      const gy = ((y + 0.5) / size) * 7 - 0.5;
      const iy = Math.floor(gy);
      const dy = gy - iy;
      const wy = [cubicWeight(-1 - dy), cubicWeight(-dy), cubicWeight(1 - dy), cubicWeight(2 - dy)];

      for (let x = 0; x < size; x++) {
        const gx = ((x + 0.5) / size) * 7 - 0.5;
        const ix = Math.floor(gx);
        const dx = gx - ix;
        const wx = [cubicWeight(-1 - dx), cubicWeight(-dx), cubicWeight(1 - dx), cubicWeight(2 - dx)];

        let val = 0;
        for (let m = 0; m < 4; m++) {
          let rowSum = 0;
          for (let n = 0; n < 4; n++) {
            rowSum += sample(iy - 1 + m, ix - 1 + n) * wx[n];
          }
          val += rowSum * wy[m];
        }

        val = Math.max(0, Math.min(1, val));
        const [r, g, b] = jetColor(val);
        const alphaF = Math.pow(Math.max(0, Math.min(1, (val - 0.14) / 0.86)), 0.85);

        const p = (y * size + x) * 4;
        dst[p] = r;
        dst[p + 1] = g;
        dst[p + 2] = b;
        dst[p + 3] = Math.round(alphaF * 255);
      }
    }

    ctx.putImageData(out, 0, 0);
    return canvas.toDataURL("image/png");
  };

  const runInBrowserOnnxInference = async (file) => {
    const session = await getOrtSession(setLoadingMessage);
    setLoadingMessage("Menjalankan CLAHE + ResNet-50 + Grad-CAM...");

    const img = await loadFileAsImage(file);

    // 1. Display MRI (448x448 CLAHE)
    const dispCanvas = document.createElement("canvas");
    dispCanvas.width = 448;
    dispCanvas.height = 448;
    const dispCtx = dispCanvas.getContext("2d");
    dispCtx.drawImage(img, 0, 0, 448, 448);
    const dispClahe = applyClahe(dispCtx.getImageData(0, 0, 448, 448));
    dispCtx.putImageData(dispClahe, 0, 0);
    const mriDataUrl = dispCanvas.toDataURL("image/png");

    // 2. Model Input Tensor (1, 224, 224, 3) float32 in [0, 1]
    const inCanvas = document.createElement("canvas");
    inCanvas.width = 224;
    inCanvas.height = 224;
    const inCtx = inCanvas.getContext("2d");
    inCtx.drawImage(dispCanvas, 0, 0, 224, 224);
    const inData = inCtx.getImageData(0, 0, 224, 224).data;

    const floatInput = new Float32Array(224 * 224 * 3);
    for (let i = 0, j = 0; i < inData.length; i += 4) {
      floatInput[j++] = inData[i] / 255.0;
      floatInput[j++] = inData[i + 1] / 255.0;
      floatInput[j++] = inData[i + 2] / 255.0;
    }

    const inputTensor = new window.ort.Tensor("float32", floatInput, [1, 224, 224, 3]);
    const outputs = await session.run({ image: inputTensor });
    const probs = outputs.probs.data; // Float32Array(4)
    const cams = outputs.cams.data;   // Float32Array(4 * 49)

    let predIdx = 0;
    for (let i = 1; i < 4; i++) {
      if (probs[i] > probs[predIdx]) predIdx = i;
    }

    const predLabel = CLASS_NAMES[predIdx];
    const confPct = Math.round(probs[predIdx] * 10000) / 100;
    const camSlice = cams.subarray(predIdx * 49, (predIdx + 1) * 49);
    const heatmapDataUrl = renderGradCamHeatmapDataUrl(camSlice, 448);

    const probabilities = CLASS_NAMES.map((label, idx) => ({
      label,
      value: Math.round(probs[idx] * 10000) / 100,
    })).sort((a, b) => b.value - a.value);

    return {
      prediction: predLabel,
      confidence: `${confPct.toFixed(2)}%`,
      probabilities,
      region: "Live In-Browser AI · ResNet-50 ONNX + CLAHE + Grad-CAM",
      explanation: LIVE_EXPLANATIONS[predLabel] || "",
      mri_base64: mriDataUrl,
      heatmap_base64: heatmapDataUrl,
    };
  };

  // =========================================================================
  // UI Rendering & Controls
  // =========================================================================
  const renderProbabilities = (probs) => {
    if (!probListEl) return;
    const list = Array.isArray(probs) ? probs : [];
    probListEl.innerHTML = list
      .map((item, idx) => {
        const pct = Math.max(0, Math.min(100, Number(item.value) || 0));
        return `
          <div class="gradcam-prob-row ${idx === 0 ? "is-top" : ""}">
            <span class="gradcam-prob-name">${escapeHtml(item.label)}</span>
            <span class="gradcam-prob-track"><span class="gradcam-prob-bar" style="width:${pct}%"></span></span>
            <span class="gradcam-prob-val">${pct.toFixed(1)}%</span>
          </div>
        `;
      })
      .join("");
  };

  const renderSampleButtons = () => {
    sampleTabsEl.innerHTML = GRADCAM_SAMPLES.map((sample) => {
      const isActive = sample.id === activeSampleId;
      return `
        <button
          type="button"
          class="gradcam-sample-btn ${isActive ? "is-active" : ""}"
          role="tab"
          aria-selected="${isActive ? "true" : "false"}"
          data-sample-id="${sample.id}"
        >${sample.label}</button>
      `;
    }).join("");
  };

  const applyOpacity = (value) => {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    currentOpacity = clamped;
    if (clamped > 0) {
      lastNonZeroOpacity = clamped;
    }

    slider.value = String(clamped);
    heatmapImg.style.opacity = String(clamped / 100);
    if (opacityValueEl) opacityValueEl.textContent = `${clamped}%`;
    if (modeTag) {
      modeTag.textContent = clamped === 0 ? "Original MRI · 0%" : `Grad-CAM · ${clamped}%`;
    }

    const isBefore = clamped === 0;
    beforeBtn?.classList.toggle("is-active", isBefore);
    afterBtn?.classList.toggle("is-active", !isBefore);
  };

  const renderReadout = ({ prediction, confidence, region, explanation, probabilities, mriImage, heatmapImage }) => {
    baseImg.src = mriImage;
    baseImg.alt = `${prediction} MRI scan`;
    heatmapImg.src = heatmapImage;
    heatmapImg.alt = `${prediction} Grad-CAM heatmap`;

    if (predEl) predEl.textContent = prediction;
    if (confEl) confEl.textContent = confidence;
    if (regionEl) regionEl.textContent = region;
    if (explainEl) explainEl.textContent = explanation;
    renderProbabilities(probabilities);
  };

  const selectSample = (sampleId) => {
    const sample =
      GRADCAM_SAMPLES.find((item) => item.id === sampleId) || GRADCAM_SAMPLES[0];
    activeSampleId = sample.id;
    renderReadout(sample);
    renderSampleButtons();
    if (uploadStatusEl) {
      uploadStatusEl.textContent = defaultUploadMsg;
      uploadStatusEl.classList.remove("is-error", "is-success");
    }
  };

  const handleLiveUpload = async (file) => {
    if (!file || isPredicting) return;

    if (file.size > 4 * 1024 * 1024) {
      if (uploadStatusEl) {
        uploadStatusEl.textContent = "Ukuran gambar melebihi batas 4 MB. Pilih gambar lebih kecil.";
        uploadStatusEl.classList.add("is-error");
        uploadStatusEl.classList.remove("is-success");
      }
      return;
    }

    isPredicting = true;
    loadingOverlay?.classList.remove("hidden");
    if (uploadBtn) {
      uploadBtn.disabled = true;
      uploadBtn.textContent = "Predicting...";
    }

    try {
      let data;

      if (onnxModelUrl) {
        data = await runInBrowserOnnxInference(file);
      } else {
        setLoadingMessage(`Menjalankan ResNet-50 + CLAHE + Grad-CAM untuk "${file.name}"...`);
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";
        const formData = new FormData();
        formData.append("image", file);

        const res = await fetch(predictUrl, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "X-CSRF-TOKEN": csrfToken,
          },
          body: formData,
        });

        data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || `Prediksi gagal (HTTP ${res.status}).`);
        }
      }

      activeSampleId = "live-upload";
      renderSampleButtons();
      renderReadout({
        prediction: data.prediction || "Unknown",
        confidence: data.confidence || "—",
        region: data.region || "Live Inference · ResNet-50 + CLAHE + Grad-CAM",
        explanation: data.explanation || "",
        probabilities: data.probabilities || [],
        mriImage: data.mri_base64,
        heatmapImage: data.heatmap_base64,
      });
      applyOpacity(DEFAULT_OPACITY);

      if (uploadStatusEl) {
        uploadStatusEl.textContent = `Live prediction selesai untuk "${file.name}" → ${data.prediction} (${data.confidence}).`;
        uploadStatusEl.classList.add("is-success");
        uploadStatusEl.classList.remove("is-error");
      }
    } catch (err) {
      if (uploadStatusEl) {
        uploadStatusEl.textContent =
          err?.message || "Gagal menjalankan prediksi live. Coba lagi beberapa saat.";
        uploadStatusEl.classList.add("is-error");
        uploadStatusEl.classList.remove("is-success");
      }
    } finally {
      isPredicting = false;
      loadingOverlay?.classList.add("hidden");
      if (uploadBtn) {
        uploadBtn.disabled = false;
        uploadBtn.innerHTML = '<span>Upload MRI</span><span aria-hidden="true">↑</span>';
      }
      if (uploadInput) uploadInput.value = "";
    }
  };

  sampleTabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".gradcam-sample-btn");
    if (!btn) return;
    selectSample(btn.dataset.sampleId);
  });

  slider.addEventListener("input", (e) => {
    applyOpacity(e.target.value);
  });

  beforeBtn?.addEventListener("click", () => {
    applyOpacity(0);
  });

  afterBtn?.addEventListener("click", () => {
    applyOpacity(lastNonZeroOpacity > 0 ? lastNonZeroOpacity : DEFAULT_OPACITY);
  });

  let is3dMode = false;

  const set3dMode = (enabled) => {
    is3dMode = Boolean(enabled);
    viewportEl?.classList.toggle("is-3d", is3dMode);
    if (toggle3dBtn) {
      toggle3dBtn.classList.toggle("is-active", is3dMode);
      toggle3dBtn.setAttribute("aria-pressed", is3dMode ? "true" : "false");
      toggle3dBtn.textContent = is3dMode ? "2D Flat" : "3D Stack";
    }
    if (stackStageEl) {
      stackStageEl.style.setProperty("--iso-rx", "52deg");
      stackStageEl.style.setProperty("--iso-rz", "-26deg");
    }
  };

  toggle3dBtn?.addEventListener("click", () => {
    set3dMode(!is3dMode);
  });

  viewportEl?.addEventListener(
    "pointermove",
    (e) => {
      if (!is3dMode || !stackStageEl) return;
      const rect = viewportEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (52 - ny * 22).toFixed(1);
      const rz = (-26 + nx * 30).toFixed(1);
      stackStageEl.style.setProperty("--iso-rx", `${rx}deg`);
      stackStageEl.style.setProperty("--iso-rz", `${rz}deg`);
    },
    { passive: true }
  );

  viewportEl?.addEventListener("pointerleave", () => {
    if (!is3dMode || !stackStageEl) return;
    stackStageEl.style.setProperty("--iso-rx", "52deg");
    stackStageEl.style.setProperty("--iso-rz", "-26deg");
  });

  resetBtn?.addEventListener("click", () => {
    lastNonZeroOpacity = DEFAULT_OPACITY;
    applyOpacity(DEFAULT_OPACITY);
    set3dMode(false);
  });

  uploadBtn?.addEventListener("click", () => {
    if (!isPredicting) uploadInput?.click();
  });

  uploadInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleLiveUpload(file);
  });

  // Initialize default sample & opacity
  selectSample(GRADCAM_SAMPLES[0].id);
  applyOpacity(DEFAULT_OPACITY);

  window.GradCamDemo = {
    show() {
      root.classList.remove("hidden");
      modalCard?.classList.add("is-wide");
    },
    hide() {
      root.classList.add("hidden");
      modalCard?.classList.remove("is-wide");
      set3dMode(false);
    },
    selectSample,
    setOpacity: applyOpacity,
  };
})();
