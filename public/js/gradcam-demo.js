/**
 * Modular Interactive Grad-CAM Visualizer (100% Client-Side)
 * Displayed inside the NeuroVision AI project detail modal.
 */
(() => {
  const DEFAULT_OPACITY = 65;

  /**
   * ============================================================================
   * SAMPLE DATASET (PLACEHOLDER ASSETS)
   * ----------------------------------------------------------------------------
   * Cara mengganti dengan gambar MRI & Grad-CAM asli dari skripsimu:
   * 1. Simpan pasangan gambar MRI asli & heatmap Grad-CAM (resolusi/rasio sama,
   *    misalnya 224x224 atau 512x512 PNG/JPG) ke folder:
   *    `public/images/gradcam/`
   *    (untuk heatmap, idealnya PNG transparan atau jet colormap di atas hitam).
   * 2. Ganti path `mriImage` dan `heatmapImage` di array `GRADCAM_SAMPLES` bawah.
   * 3. Sesuaikan label `prediction`, `confidence`, `region`, dan `explanation`.
   * ============================================================================
   */
  const GRADCAM_SAMPLES = [
    {
      id: "meningioma",
      label: "Meningioma",
      prediction: "Meningioma",
      confidence: "96.4%",
      region: "Right Frontal Convexity · ResNet-50 + CLAHE",
      explanation:
        "Model fokus kuat pada massa dural berbatas tegas di lobus frontal kanan setelah peningkatan kontras CLAHE.",
      mriImage: "/images/gradcam/mri-meningioma.svg",
      heatmapImage: "/images/gradcam/heatmap-meningioma.svg",
    },
    {
      id: "glioma",
      label: "Glioma",
      prediction: "Glioma",
      confidence: "93.8%",
      region: "Left Temporal-Parietal · ResNet-50 + CLAHE",
      explanation:
        "Grad-CAM menyoroti inti lesi ring-enhancing yang ireguler beserta area edema peritumoral di sisi temporal-parietal kiri.",
      mriImage: "/images/gradcam/mri-glioma.svg",
      heatmapImage: "/images/gradcam/heatmap-glioma.svg",
    },
    {
      id: "pituitary",
      label: "Pituitary",
      prediction: "Pituitary Tumor",
      confidence: "97.1%",
      region: "Central Sellar Region · ResNet-50 + CLAHE",
      explanation:
        "Aktivasi terpusat secara simetris pada massa sentral di area sella turcica dengan noise latar belakang minimal.",
      mriImage: "/images/gradcam/mri-pituitary.svg",
      heatmapImage: "/images/gradcam/heatmap-pituitary.svg",
    },
  ];

  const root = document.getElementById("gradcamDemo");
  const modalCard = document.querySelector("#projectModal .modal-card");
  const sampleTabsEl = document.getElementById("gradcamSampleTabs");
  const baseImg = document.getElementById("gradcamBaseImg");
  const heatmapImg = document.getElementById("gradcamHeatmapImg");
  const modeTag = document.getElementById("gradcamModeTag");
  const predEl = document.getElementById("gradcamPrediction");
  const confEl = document.getElementById("gradcamConfidence");
  const regionEl = document.getElementById("gradcamRegion");
  const explainEl = document.getElementById("gradcamExplanation");
  const slider = document.getElementById("gradcamOpacitySlider");
  const opacityValueEl = document.getElementById("gradcamOpacityValue");
  const beforeBtn = document.getElementById("gradcamBeforeBtn");
  const afterBtn = document.getElementById("gradcamAfterBtn");
  const resetBtn = document.getElementById("gradcamResetBtn");

  if (!root || !sampleTabsEl || !baseImg || !heatmapImg || !slider) return;

  let activeSampleId = GRADCAM_SAMPLES[0].id;
  let currentOpacity = DEFAULT_OPACITY;
  let lastNonZeroOpacity = DEFAULT_OPACITY;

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

  const selectSample = (sampleId) => {
    const sample =
      GRADCAM_SAMPLES.find((item) => item.id === sampleId) || GRADCAM_SAMPLES[0];
    activeSampleId = sample.id;

    baseImg.src = sample.mriImage;
    baseImg.alt = `${sample.prediction} original MRI scan`;
    heatmapImg.src = sample.heatmapImage;
    heatmapImg.alt = `${sample.prediction} Grad-CAM heatmap`;

    if (predEl) predEl.textContent = sample.prediction;
    if (confEl) confEl.textContent = sample.confidence;
    if (regionEl) regionEl.textContent = sample.region;
    if (explainEl) explainEl.textContent = sample.explanation;

    renderSampleButtons();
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
