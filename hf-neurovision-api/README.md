---
title: NeuroVision AI API
emoji: 🧠
colorFrom: green
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
---

# NeuroVision AI — Live Brain Tumor MRI + Grad-CAM API

FastAPI inference service for **NeuroVision AI** (`ResNet-50 + CLAHE + Grad-CAM on conv5_block3_out`).

## Files Required in this Hugging Face Space
Upload these 4 files to your Docker Space repository:
1. `README.md`
2. `Dockerfile`
3. `requirements.txt`
4. `app.py`
5. `neurovision5_model.keras` (uploaded via Git LFS or Hugging Face web upload)

## Endpoints
- `GET /health` — Health & model status check
- `POST /predict` — Accepts `multipart/form-data` (`file`) and returns predicted class, 4-class softmax probabilities, CLAHE MRI PNG (`base64`), and RGBA Grad-CAM heatmap (`base64`).
