<!-- Interactive Grad-CAM Visualizer (shown exclusively for NeuroVision AI) -->
<section
  id="gradcamDemo"
  class="gradcam-demo hidden"
  data-predict-url="{{ route('neurovision.predict') }}"
  data-onnx-url="{{ config('portfolio.neurovision_onnx_url') }}"
  data-live-enabled="{{ filled(config('portfolio.neurovision_onnx_url')) || filled(config('portfolio.neurovision_api_url')) ? '1' : '0' }}"
  aria-label="Interactive Grad-CAM Visualizer"
>
  <div class="gradcam-top-bar">
    <div class="gradcam-title-group">
      <span class="gradcam-live-dot" aria-hidden="true"></span>
      <span class="gradcam-kicker">INTERACTIVE GRAD-CAM VISUALIZER</span>
    </div>
    <div id="gradcamSampleTabs" class="gradcam-sample-tabs" role="tablist" aria-label="MRI sample selector"></div>
  </div>

  <div class="gradcam-grid">
    <!-- Precision Stacked 2-Layer Viewport -->
    <div class="gradcam-stage-col">
      <div id="gradcamViewport" class="gradcam-viewport">
        <div id="gradcamStackStage" class="gradcam-stack-stage">
          <img
            id="gradcamBaseImg"
            class="gradcam-layer gradcam-layer-base"
            src="{{ asset('images/gradcam/mri-meningioma.png') }}"
            alt="Original Brain MRI scan"
          />
          <div class="gradcam-layer gradcam-layer-clahe" aria-hidden="true">
            <span>CLAHE · conv5_block3_out</span>
          </div>
          <img
            id="gradcamHeatmapImg"
            class="gradcam-layer gradcam-layer-heatmap"
            src="{{ asset('images/gradcam/heatmap-meningioma.png') }}"
            alt="Grad-CAM activation heatmap overlay"
            style="opacity: 0.65;"
          />
        </div>
        <div id="gradcamLoadingOverlay" class="gradcam-loading hidden" aria-live="polite">
          <span class="gradcam-spinner" aria-hidden="true"></span>
          <span id="gradcamLoadingText">Running ResNet-50 + Grad-CAM...</span>
        </div>
        <span id="gradcamModeTag" class="gradcam-mode-tag">Grad-CAM · 65%</span>
        <button type="button" id="gradcam3dToggleBtn" class="gradcam-3d-btn" aria-pressed="false" title="Toggle 3D Isometric MRI Layer Stack">
          3D Stack
        </button>
      </div>

      <div class="gradcam-scale" aria-hidden="true">
        <span>Low</span>
        <div class="gradcam-scale-bar"></div>
        <span>High activation</span>
      </div>
    </div>

    <!-- Controls & Model Focus Readout -->
    <div class="gradcam-controls-col">
      <div class="gradcam-readout">
        <div class="gradcam-readout-row">
          <div>
            <span class="gradcam-label">Predicted Class</span>
            <strong id="gradcamPrediction" class="gradcam-pred-val">Meningioma</strong>
          </div>
          <span id="gradcamConfidence" class="gradcam-conf-pill">98.22%</span>
        </div>
        <span id="gradcamRegion" class="gradcam-region">Sagittal MRI · Frontal Convexity · ResNet-50 + CLAHE</span>
        <p id="gradcamExplanation" class="gradcam-explain"></p>
        <div id="gradcamProbList" class="gradcam-probs" aria-label="Class probabilities"></div>
      </div>

      <div class="gradcam-slider-box">
        <div class="gradcam-slider-head">
          <label for="gradcamOpacitySlider">Heatmap Opacity</label>
          <strong id="gradcamOpacityValue">65%</strong>
        </div>
        <input
          type="range"
          id="gradcamOpacitySlider"
          class="gradcam-slider"
          min="0"
          max="100"
          step="1"
          value="65"
          aria-label="Adjust Grad-CAM heatmap opacity"
        />
      </div>

      <div class="gradcam-actions">
        <div class="gradcam-toggle-group" role="group" aria-label="Before and After toggle">
          <button type="button" id="gradcamBeforeBtn" class="gradcam-toggle-btn">Before (MRI)</button>
          <button type="button" id="gradcamAfterBtn" class="gradcam-toggle-btn is-active">After (Grad-CAM)</button>
        </div>
        <button type="button" id="gradcamResetBtn" class="gradcam-reset-btn">Reset</button>
      </div>
    </div>
  </div>

  <!-- Level 2: Live MRI Upload Bar -->
  <div class="gradcam-upload-bar">
    <div class="gradcam-upload-copy">
      <span class="gradcam-upload-title">Test Live Model</span>
      <span id="gradcamUploadStatus" class="gradcam-upload-status">
        Upload gambar MRI otak (JPG/PNG/WEBP, max 4 MB) untuk prediksi real-time ResNet-50 + Grad-CAM.
      </span>
    </div>
    <input
      type="file"
      id="gradcamUploadInput"
      class="hidden"
      accept="image/jpeg,image/png,image/webp"
    />
    <button type="button" id="gradcamUploadBtn" class="gradcam-upload-btn">
      <span>Upload MRI</span>
      <span aria-hidden="true">↑</span>
    </button>
  </div>
</section>
