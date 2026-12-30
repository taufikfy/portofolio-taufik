<!-- Interactive System Architecture Explorer (Modal "Architecture" Tab) -->
<section id="projectArchPanel" class="arch-panel hidden" aria-label="System Architecture Pipeline">
  <div class="arch-header-row">
    <span class="arch-kicker">CLICK ANY STAGE TO INSPECT PIPELINE</span>
    <span id="archPatternBadge" class="arch-pattern-badge">End-to-End Pipeline</span>
  </div>

  <div id="archFlowTrack" class="arch-flow" role="tablist" aria-label="Architecture stages"></div>

  <div id="archInspector" class="arch-inspector" aria-live="polite">
    <div class="arch-inspector-top">
      <div>
        <span id="archNodeStep" class="arch-node-step">STAGE 01</span>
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
