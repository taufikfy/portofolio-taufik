<!-- About Section -->
<section id="about" class="about section-pad">
  <div class="container about-grid">
    <div class="about-heading-col">
      <span class="eyebrow-pill"><span class="status-pulse" aria-hidden="true"></span>ABOUT ME</span>
      <h2 class="section-title">A Deep Dive into My Journey in <em class="serif-italic">Applied AI</em> &amp; Software Engineering</h2>
      <div class="about-badges">
        <span class="meta-chip">UNISSULA · GPA 3.52</span>
        <span class="meta-chip">ULM Exchange · GPA 3.39</span>
        <span class="meta-chip">KIP-College Scholar</span>
      </div>
    </div>

    <div class="about-content-col">
      <div class="about-photo-card">
        <img id="aboutCustomPhoto" class="about-custom-photo" src="{{ asset('images/hero-portrait.png') }}" alt="{{ $profile['name'] }} studio photo" />
      </div>

      <div class="about-copy">
        <p>
          I'm {{ $profile['name'] }}, an Informatics Engineering graduate from Sultan Agung Islamic University (GPA 3.52/4.00, KIP-College Scholarship Recipient) with student exchange experience at University of Lambung Mangkurat (GPA 3.39/4.00). I specialize in applied machine learning, computer vision, and data-driven software development.
        </p>
        <p>
          From building end-to-end deep learning pipelines with ResNet-50, CLAHE preprocessing, and Grad-CAM explainability to delivering DeepFace AI attendance systems and full-stack web applications, I bridge research rigor with practical, real-world engineering.
        </p>
      </div>
    </div>
  </div>
</section>
