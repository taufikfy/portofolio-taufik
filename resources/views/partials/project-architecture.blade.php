<!-- Interactive System Architecture & ERD Explorer (Modal "Architecture" Tab) -->
<section id="projectArchPanel" class="arch-panel hidden" aria-label="System Architecture & ERD Diagram">
  <div class="arch-header-row">
    <div class="arch-kicker-wrap">
      <span class="arch-live-pulse" aria-hidden="true"></span>
      <span class="arch-kicker">INTERACTIVE ERD &amp; ARCHITECTURE</span>
    </div>
    <span id="archPatternBadge" class="arch-pattern-badge">End-to-End Pipeline</span>
  </div>

  <!-- Animated SVG-Connected Simple ERD Stage -->
  <div id="archErdStage" class="arch-erd-stage">
    <svg id="archErdSvg" class="arch-erd-svg" aria-hidden="true"></svg>
    <div id="archFlowTrack" class="arch-erd-grid" role="tablist" aria-label="Architecture entities"></div>
  </div>

  <p class="arch-erd-hint">Klik entitas/node di diagram untuk melihat kontrak data &amp; logika sistem.</p>

  <!-- Selected Entity Inspector -->
  <div id="archInspector" class="arch-inspector" aria-live="polite">
    <div class="arch-inspector-top">
      <div class="arch-inspector-heading">
        <span id="archNodeStep" class="arch-node-step">NODE 01</span>
        <h4 id="archNodeTitle" class="arch-node-title"></h4>
      </div>
      <span id="archNodeTech" class="arch-node-tech"></span>
    </div>

    <div class="arch-io-bar">
      <div class="arch-io-pill">
        <span>Input</span>
        <strong id="archNodeInput"></strong>
      </div>
      <span class="arch-io-arrow" aria-hidden="true">→</span>
      <div class="arch-io-pill">
        <span>Output</span>
        <strong id="archNodeOutput"></strong>
      </div>
    </div>

    <p id="archNodeDetail" class="arch-node-detail"></p>
  </div>
</section>
