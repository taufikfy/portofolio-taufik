/**
 * Modular Interactive Grad-CAM Visualizer (100% Client-Side)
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
        "Output asli neurovision5_model.keras: aktivasi Grad-CAM (conv5_block3_out) terkonsentrasi tepat pada massa meningioma berbatas tegas di lobus frontal setelah CLAHE (Meningioma 98.22%, Glioma 1.61%, Pituitary 0.17%).",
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
        "Output asli neurovision5_model.keras: Grad-CAM menyoroti tepi lesi ring-enhancing dan jaringan peritumoral di hemisfer serebral dengan akurasi sangat tinggi (Glioma 99.85%, Pituitary 0.11%, No Tumor 0.03%).",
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
        "Output asli neurovision5_model.keras: model mendeteksi anomali pada area sella turcica dan struktur ventrikel sentral di sekitarnya dengan keyakinan penuh (Pituitary Tumor 100.0%).",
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
        "Output asli neurovision5_model.keras: aktivasi tersebar simetris pada parenkim dan ventrikel sentral tanpa fokus massa abnormal, mengonfirmasi klasifikasi otak normal (No Tumor 100.0%).",
      mriImage: "/images/gradcam/mri-notumor.png",
      heatmapImage: "/images/gradcam/heatmap-notumor.png",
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
