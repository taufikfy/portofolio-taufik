<!-- Technical Skills Section -->
<section id="expertise" class="expertise section-pad">
  <div class="container">
    <div class="expertise-header">
      <div>
        <span class="eyebrow-pill"><span class="status-pulse" aria-hidden="true"></span>TECHNICAL SKILLS</span>
        <h2 class="section-title">I Have <em class="serif-italic">Expertise</em> to<br/>Tackle Challenges</h2>
      </div>
      <p class="expertise-intro">
        Experienced across data preprocessing, deep learning pipelines, model interpretability, and full-stack software delivery.
      </p>
    </div>

    <div class="expertise-grid">
      @foreach($skills as $skill)
        <article class="expertise-card">
          <div class="expertise-icon" aria-hidden="true">
            @switch($skill['icon'])
              @case('ml')
                <svg viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="3" stroke="currentColor" stroke-width="1.6"/>
                  <path d="M10 2.5V5M10 15V17.5M2.5 10H5M15 10H17.5M4.7 4.7L6.5 6.5M13.5 13.5L15.3 15.3M15.3 4.7L13.5 6.5M6.5 13.5L4.7 15.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                @break
              @case('cv')
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M2.5 10C4.5 6 7 4.5 10 4.5C13 4.5 15.5 6 17.5 10C15.5 14 13 15.5 10 15.5C7 15.5 4.5 14 2.5 10Z" stroke="currentColor" stroke-width="1.6"/>
                  <circle cx="10" cy="10" r="2.2" fill="currentColor"/>
                </svg>
                @break
              @case('nlp')
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M4 15V9M10 15V5M16 15V11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
                @break
              @case('cloud')
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M6.2 15H14.2C16 15 17.5 13.6 17.5 11.8C17.5 10.2 16.3 8.9 14.7 8.7C14.2 6.3 12.1 4.5 9.6 4.5C6.8 4.5 4.5 6.8 4.5 9.6C3.3 10.1 2.5 11.2 2.5 12.5C2.5 13.9 3.6 15 5 15H6.2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
                </svg>
                @break
              @case('data')
                <svg viewBox="0 0 20 20" fill="none">
                  <ellipse cx="10" cy="5.5" rx="6" ry="2.5" stroke="currentColor" stroke-width="1.6"/>
                  <path d="M4 5.5V14.5C4 15.88 6.69 17 10 17C13.31 17 16 15.88 16 14.5V5.5" stroke="currentColor" stroke-width="1.6"/>
                  <path d="M4 10C4 11.38 6.69 12.5 10 12.5C13.31 12.5 16 11.38 16 10" stroke="currentColor" stroke-width="1.5"/>
                </svg>
                @break
              @default
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M7 6L3 10L7 14M13 6L17 10L13 14M11 4L9 16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            @endswitch
          </div>
          <h3>{{ $skill['title'] }}</h3>
          <p>{{ $skill['description'] }}</p>
        </article>
      @endforeach
    </div>
  </div>
</section>
