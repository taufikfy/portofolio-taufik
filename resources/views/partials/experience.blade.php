<!-- Experience & Leadership Carousel -->
<section id="experience" class="testimonials section-pad">
  <div class="container">
    <div class="testimonials-header">
      <div>
        <h2 class="section-title">Experience &amp; <em class="serif-italic">Leadership</em></h2>
        <p class="testimonials-sub">Industry internships, intensive fellowships, and organizational leadership across Semarang &amp; South Kalimantan.</p>
      </div>
      <div class="carousel-controls">
        <button type="button" id="prevTestimonial" class="circle-btn" aria-label="Previous experience">
          <svg viewBox="0 0 16 16" fill="none"><path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button type="button" id="nextTestimonial" class="circle-btn dark" aria-label="Next experience">
          <svg viewBox="0 0 16 16" fill="none"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </div>

    <div class="testimonials-viewport">
      <div class="testimonials-track" id="testimonialsTrack">
        @foreach($experiences as $exp)
          <article class="testimonial-card">
            <div class="brand-lockup">
              <span class="brand-mark">
                @if(!empty($exp['logo']))
                  <img src="{{ asset($exp['logo']) }}" alt="{{ $exp['logo_alt'] }}" class="brand-logo-img" />
                @elseif(($exp['icon'] ?? '') === 'hex')
                  <svg viewBox="0 0 18 18" fill="none"><path d="M9 2L15 5.5V12.5L9 16L3 12.5V5.5L9 2Z" stroke="currentColor" stroke-width="1.6"/></svg>
                @else
                  <svg viewBox="0 0 18 18" fill="none"><rect x="3" y="3" width="5" height="5" rx="1" fill="currentColor"/><rect x="10" y="3" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="10" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="10" y="10" width="5" height="5" rx="1" fill="currentColor"/></svg>
                @endif
              </span>
              <strong>{{ $exp['org'] }}</strong>
            </div>
            <h4>{{ $exp['role'] }}</h4>
            <p>{{ $exp['summary'] }}</p>
          </article>
        @endforeach
      </div>
    </div>
  </div>
</section>
