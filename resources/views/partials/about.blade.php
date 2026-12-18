<!-- About Section -->
<section id="about" class="about section-pad">
  <div class="container">
    <div class="about-top">
      <div class="about-heading-col">
        <span class="eyebrow-pill"><span class="status-pulse" aria-hidden="true"></span>ABOUT ME</span>
        <h2 class="section-title">A Deep Dive into My Journey in <em class="serif-italic">Applied AI</em> &amp; Software Engineering</h2>
      </div>

      <div class="about-copy">
        <p class="about-lead">
          I'm {{ $profile['name'] }}, an Informatics Engineering graduate from Sultan Agung Islamic University with national student exchange experience at University of Lambung Mangkurat. I specialize in applied machine learning, computer vision, and data-driven software engineering.
        </p>
        <p>
          From building end-to-end deep learning pipelines with ResNet-50, CLAHE preprocessing, and Grad-CAM explainability to delivering DeepFace AI attendance systems and full-stack web applications, I bridge research rigor with practical, real-world engineering.
        </p>
      </div>
    </div>

    <div class="about-bento" aria-label="Academic and research highlights">
      <article class="about-metric-card">
        <div class="about-metric-head">
          <span class="about-metric-tag">01 · Education</span>
          <img src="{{ asset('images/logo-unissula.png') }}" alt="UNISSULA" class="about-metric-crest" />
        </div>
        <div class="about-metric-value">
          3.52<span class="about-metric-unit">/ 4.00</span>
        </div>
        <p class="about-metric-desc">
          <strong>UNISSULA Informatics</strong> — B.Sc. Graduate &amp; KIP-College Scholarship Recipient.
        </p>
      </article>

      <article class="about-metric-card">
        <div class="about-metric-head">
          <span class="about-metric-tag">02 · Exchange</span>
          <img src="{{ asset('images/logo-ulm.png') }}" alt="ULM" class="about-metric-crest" />
        </div>
        <div class="about-metric-value">
          3.39<span class="about-metric-unit">/ 4.00</span>
        </div>
        <p class="about-metric-desc">
          <strong>ULM Student Exchange</strong> — National PMM Program &amp; Cross-Campus Leadership.
        </p>
      </article>

      <article class="about-metric-card is-accent">
        <div class="about-metric-head">
          <span class="about-metric-tag">03 · Publication &amp; Craft</span>
          <span class="about-metric-dot" aria-hidden="true"></span>
        </div>
        <div class="about-metric-value">
          EECSI <em class="serif-italic">'24</em>
        </div>
        <p class="about-metric-desc">
          <strong>Co-Authored Research</strong> — BERTopic NLP, Explainable Computer Vision &amp; Full-Stack Apps.
        </p>
      </article>
    </div>
  </div>
</section>
