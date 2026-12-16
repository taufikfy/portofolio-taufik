<!-- Hero Section -->
<section id="home" class="hero is-animated">
  <div class="hero-glow" aria-hidden="true"></div>
  <div class="container hero-inner">
    <div class="hero-headline-group">
      <p class="hero-greeting">Hi I'm {{ $profile['short_name'] }}</p>
      <h1 class="hero-role-serif">AI &amp; Software Engineer</h1>
    </div>

    <div class="hero-stage">
      <!-- Left Column Elements -->
      <div class="hero-side hero-side-left">
        <div class="availability-pill">
          <span class="status-pulse" aria-hidden="true"></span>
          <span>Available for new opportunities</span>
        </div>

        <div class="hero-trust-lockup">
          <div class="trust-badges" aria-hidden="true">
            <span class="trust-dot t1">AI</span>
            <span class="trust-dot t2">CV</span>
            <span class="trust-dot t3">FS</span>
          </div>
          <p>
            <strong>Informatics Eng. (GPA 3.52)</strong>, EECSI 2024 Co-Author &amp; Applied Machine Learning Specialist.
          </p>
        </div>
      </div>

      <!-- Center Layered Portrait -->
      <div class="hero-portrait-wrap" title="Click to upload your own portrait photo">
        <img id="heroCustomPhoto" class="hero-portrait-cutout" src="{{ asset('images/hero-portrait.png') }}" alt="{{ $profile['name'] }} portrait" />
        <input type="file" id="photoUploadInput" accept="image/*" class="hidden" aria-label="Upload custom portrait" />
      </div>

      <!-- Right Column Elements -->
      <div class="hero-side hero-side-right">
        <p class="hero-right-copy">
          passionate about building applied machine learning models and scalable software that connect data with real value.
        </p>

        <button type="button" id="openContactModalHero" class="hero-cta-pill">
          <span aria-hidden="true">→</span>
          <span>Get in Touch</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Subtle Credential / Affiliation Strip -->
  <div class="hero-logo-strip">
    <div class="container hero-logos-row" aria-label="Academic and Technical Affiliations">
      <span class="hero-logo-item">
        <img src="{{ asset('images/logo-unissula.png') }}" alt="Logo UNISSULA" class="logo-icon-img" />
        UNISSULA
      </span>
      <span class="hero-logo-item">
        <img src="{{ asset('images/logo-ulm.png') }}" alt="Logo ULM" class="logo-icon-img" />
        ULM Exchange
      </span>
      <span class="hero-logo-item">
        <svg viewBox="0 0 18 18" fill="none"><path d="M9 3A6 6 0 1 0 15 9H9V3Z" fill="currentColor"/></svg>
        Intelligo ID
      </span>
      <span class="hero-logo-item">
        <svg viewBox="0 0 18 18" fill="none"><path d="M9 2.5L14.5 5.7V12.3L9 15.5L3.5 12.3V5.7L9 2.5Z" stroke="currentColor" stroke-width="1.6"/></svg>
        IDCamp · AWS
      </span>
      <span class="hero-logo-item">
        <svg viewBox="0 0 18 18" fill="none"><circle cx="6" cy="9" r="3" fill="currentColor"/><circle cx="12" cy="9" r="3" fill="currentColor" opacity="0.55"/></svg>
        EECSI 2024
      </span>
      <span class="hero-logo-item">
        <svg viewBox="0 0 18 18" fill="none"><path d="M9 2L11.2 6.8L16 9L11.2 11.2L9 16L6.8 11.2L2 9L6.8 6.8L9 2Z" fill="currentColor"/></svg>
        TensorFlow
      </span>
    </div>
  </div>
</section>
