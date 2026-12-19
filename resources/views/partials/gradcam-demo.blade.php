<!-- Interactive Grad-CAM Visualizer (shown exclusively for NeuroVision AI) -->
<section id="gradcamDemo" class="gradcam-demo hidden" aria-label="Interactive Grad-CAM Visualizer">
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
      <div class="gradcam-viewport">
        <img
          id="gradcamBaseImg"
          class="gradcam-layer gradcam-layer-base"
          src="{{ asset('images/gradcam/mri-meningioma.png') }}"
          alt="Original Brain MRI scan"
        />
        <img
          id="gradcamHeatmapImg"
          class="gradcam-layer gradcam-layer-heatmap"
          src="{{ asset('images/gradcam/heatmap-meningioma.png') }}"
          alt="Grad-CAM activation heatmap overlay"
          style="opacity: 0.65;"
        />
        <span id="gradcamModeTag" class="gradcam-mode-tag">Grad-CAM · 65%</span>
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
</section>
