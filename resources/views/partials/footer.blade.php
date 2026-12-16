<!-- CTA & Dark Footer -->
<footer id="contact" class="footer-band">
  <div class="container">
    <!-- Hero-Matched Green Glow CTA Banner -->
    <div class="cta-banner">
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="cta-content">
        <div class="availability-pill cta-pill">
          <span class="status-pulse" aria-hidden="true"></span>
          <span>Open for AI &amp; Software Engineering Roles</span>
        </div>
        <h2>Let's Build Something<br/><em class="serif-italic">Smart Together!</em></h2>
        <div class="cta-buttons">
          <button type="button" id="openContactModal" class="hero-cta-pill">
            <span aria-hidden="true">→</span>
            <span>Get in Touch Now</span>
          </button>
          <a href="{{ $profile['linkedin_url'] }}" target="_blank" rel="noreferrer" class="btn-text-link">LinkedIn Profile</a>
        </div>
      </div>
    </div>

    <!-- Footer Links -->
    <div class="footer-columns">
      <div class="footer-col">
        <h5>Expertise</h5>
        <a href="#expertise">Machine Learning</a>
        <a href="#expertise">Computer Vision &amp; XAI</a>
        <a href="#expertise">NLP &amp; Data Analysis</a>
        <a href="#expertise">Software Engineering</a>
      </div>
      <div class="footer-col">
        <h5>Projects</h5>
        <a href="#projects">NeuroVision AI</a>
        <a href="#projects">Medical Image Research</a>
        <a href="#projects">Silab Face Recognition</a>
        <a href="#projects">RemindMe Planner</a>
      </div>
      <div class="footer-col">
        <h5>Background</h5>
        <a href="#about">UNISSULA (GPA 3.52)</a>
        <a href="#about">ULM Exchange</a>
        <a href="#projects">EECSI 2024 Paper</a>
        <a href="#experience">Leadership</a>
      </div>
      <div class="footer-col">
        <h5>Contact</h5>
        <a href="mailto:{{ $profile['email'] }}">{{ $profile['email'] }}</a>
        <a href="{{ $profile['whatsapp_url'] }}" target="_blank" rel="noreferrer">WhatsApp: {{ $profile['phone_display'] }}</a>
        <a href="{{ $profile['linkedin_url'] }}" target="_blank" rel="noreferrer">{{ $profile['linkedin_label'] }}</a>
        <a href="#faq">FAQ</a>
      </div>
      <div class="footer-col">
        <h5>Stay Connected</h5>
        <div class="social-row">
          <a href="{{ $profile['linkedin_url'] }}" target="_blank" rel="noreferrer" aria-label="LinkedIn" title="{{ $profile['linkedin_label'] }}" class="social-circle">in</a>
          <a href="mailto:{{ $profile['email'] }}" aria-label="Email" title="{{ $profile['email'] }}" class="social-circle">@</a>
          <a href="{{ $profile['whatsapp_url'] }}" target="_blank" rel="noreferrer" aria-label="WhatsApp {{ $profile['phone_display'] }}" title="Chat via WhatsApp" class="social-circle">
            <svg viewBox="0 0 16 16" fill="none"><path d="M4.2 2.8H6.5L7.6 5.6L6.1 6.7C6.8 8.1 7.9 9.2 9.3 9.9L10.4 8.4L13.2 9.5V11.8C13.2 12.6 12.5 13.2 11.7 13.1C6.8 12.7 3.3 9.2 2.9 4.3C2.8 3.5 3.4 2.8 4.2 2.8Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>
          </a>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <span>© 2026 {{ $profile['name'] }}. All rights reserved.</span>
      <span>{{ $profile['location'] }} · {{ $profile['title'] }}</span>
    </div>
  </div>
</footer>
