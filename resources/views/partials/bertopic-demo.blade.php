<!-- Live Interactive BERTopic Venue Matcher (shown exclusively for BERTopic / EECSI 2024) -->
<section id="bertopicDemo" class="bertopic-demo hidden" aria-label="Interactive BERTopic Venue Matcher">
  <div class="gradcam-top-bar">
    <div class="gradcam-title-group">
      <span class="gradcam-live-dot" aria-hidden="true"></span>
      <span class="gradcam-kicker">LIVE BERTOPIC VENUE MATCHER</span>
    </div>
    <div id="bertopicSampleTabs" class="gradcam-sample-tabs" role="group" aria-label="Sample abstracts"></div>
  </div>

  <div class="bertopic-input-wrap">
    <textarea
      id="bertopicInput"
      class="bertopic-textarea"
      rows="3"
      placeholder="Ketik atau tempel judul & abstrak riset kamu (bahasa Inggris / Indonesia) untuk melihat rekomendasi venue publikasi & topic keywords..."
      aria-label="Research title and abstract"
    ></textarea>
    <div class="bertopic-action-row">
      <span class="bertopic-hint">100% Client-Side Topic &amp; c-TF-IDF Venue Matcher</span>
      <button type="button" id="bertopicAnalyzeBtn" class="bertopic-run-btn">
        <span>Match Venues</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  </div>

  <div id="bertopicResult" class="bertopic-result" aria-live="polite"></div>
</section>
