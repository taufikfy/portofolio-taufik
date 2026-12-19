/**
 * Interactive Grad-CAM Visualizer (Level 1 Preset Real Outputs + Level 2 Live MRI Upload)
 * Displayed inside the NeuroVision AI project detail modal.
 */
(() => {
  const DEFAULT_OPACITY = 65;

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
  const sampleTabsEl = document.getElementById("gradcamSampleTabs");
  const baseImg = document.getElementById("gradcamBaseImg");
  const heatmapImg = document.getElementById("gradcamHeatmapImg");
  const loadingOverlay = document.getElementById("gradcamLoadingOverlay");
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
  const defaultUploadMsg =
    "Upload gambar MRI otak (JPG/PNG/WEBP, max 4 MB) untuk prediksi real-time ResNet-50 + Grad-CAM.";

  let activeSampleId = GRADCAM_SAMPLES[0].id;
  let currentOpacity = DEFAULT_OPACITY;
  let lastNonZeroOpacity = DEFAULT_OPACITY;
  let isPredicting = false;

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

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
    if (uploadStatusEl) {
      uploadStatusEl.textContent = `Menjalankan ResNet-50 + CLAHE + Grad-CAM untuk "${file.name}"...`;
      uploadStatusEl.classList.remove("is-error", "is-success");
    }

    try {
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

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || `Prediksi gagal (HTTP ${res.status}).`);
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

  resetBtn?.addEventListener("click", () => {
    lastNonZeroOpacity = DEFAULT_OPACITY;
    applyOpacity(DEFAULT_OPACITY);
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
    },
    selectSample,
    setOpacity: applyOpacity,
  };
})();
