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

    @if(!empty($techStack['rows']))
      <div class="tech-stack-panel" aria-label="Technical Stack">
        <div class="tech-stack-top">
          <span class="eyebrow-pill tech-stack-pill"><span class="status-pulse" aria-hidden="true"></span>TECHNICAL STACK</span>
          <div class="tech-stack-legend" role="list" aria-label="Stack categories">
            @foreach($techStack['legend'] as $legend)
              <span class="tech-stack-legend-item" role="listitem">
                <span class="tech-stack-dot tech-stack-dot--{{ $legend['key'] }}" aria-hidden="true"></span>
                <span>{{ $legend['label'] }}</span>
              </span>
            @endforeach
          </div>
        </div>

        <div class="tech-stack-marquee">
          @foreach($techStack['rows'] as $rowIndex => $rowItems)
            <div class="tech-stack-row {{ $rowIndex % 2 === 1 ? 'tech-stack-row--reverse' : '' }}">
              <div class="tech-stack-track">
                @for($copy = 0; $copy < 2; $copy++)
                  <div class="tech-stack-group" @if($copy === 1) aria-hidden="true" @endif>
                    @foreach($rowItems as $item)
                      <div class="tech-stack-item" title="{{ $item['name'] }}">
                        <div class="tech-stack-tile tech-stack-tile--{{ $item['category'] }}">
                          @if($item['icon'] === 'custom:blade')
                            <svg class="tech-stack-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                              <path d="M12 7L27 14.5V22L19.5 18.2L27 25.5V33L12 25.5V7Z" fill="#EF4444"/>
                              <path d="M12 7L19.5 10.8V29.2L12 25.5V7Z" fill="#B91C1C"/>
                              <path d="M19.5 18.2L27 14.5V22L19.5 25.5V18.2Z" fill="#F87171"/>
                            </svg>
                          @elseif($item['icon'] === 'custom:aws')
                            <svg class="tech-stack-svg" viewBox="0 0 44 40" fill="none" aria-hidden="true">
                              <text x="22" y="21" text-anchor="middle" fill="#232F3E" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="14" font-weight="800" letter-spacing="-0.4">aws</text>
                              <path d="M8 26.5C14.5 31.2 28.5 31.2 35 26.5" stroke="#FF9900" stroke-width="2.6" stroke-linecap="round"/>
                              <path d="M31.5 25.5L36.2 26.2L34.3 30.5" stroke="#FF9900" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                          @elseif($item['icon'] === 'custom:phpmyadmin')
                            <svg class="tech-stack-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                              <path d="M21 8L12 25H21V8Z" fill="#6C78AF"/>
                              <path d="M22.5 12L30 25H22.5V12Z" fill="#F89C0E"/>
                              <path d="M9 27.5C13 31 27 31 31 27.5H9Z" fill="#6C78AF"/>
                            </svg>
                          @elseif($item['icon'] === 'custom:laragon')
                            <svg class="tech-stack-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                              <path d="M29 22.5C29 16.2 24.5 12 18.2 12C12.8 12 9 15.5 9 20.6C9 24.2 10.7 26.6 12.6 28V31H16.2V27.6H21.2V31H24.8V27.2C27.2 26.4 29 24.8 29 22.5Z" fill="#0EA5E9"/>
                              <path d="M27.5 18.8C30.2 18.8 32 20.6 32 23.4C32 25.5 30.8 27 29.2 27.3" stroke="#0284C7" stroke-width="2.8" stroke-linecap="round"/>
                              <circle cx="24" cy="18.2" r="1.4" fill="#FFFFFF"/>
                            </svg>
                          @elseif($item['icon'] === 'custom:xampp')
                            <svg class="tech-stack-svg" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                              <rect x="6" y="6" width="28" height="28" rx="8" fill="#FB7A24"/>
                              <path d="M13.5 13.5L26.5 26.5M26.5 13.5L13.5 26.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
                            </svg>
                          @else
                            <img src="{{ $item['icon'] }}" alt="{{ $item['name'] }}" loading="lazy" decoding="async" />
                          @endif
                        </div>
                        <span class="tech-stack-label">{{ $item['name'] }}</span>
                      </div>
                    @endforeach
                  </div>
                @endfor
              </div>
            </div>
          @endforeach
        </div>
      </div>
    @endif

    @if(!empty($githubContributions['cells']))
      <div class="github-contrib-panel" id="githubContributionsPanel" aria-label="GitHub Contributions Live Snake">
        <div class="github-contrib-top">
          <a
            href="{{ $githubContributions['profile_url'] }}"
            target="_blank"
            rel="noreferrer"
            class="eyebrow-pill tech-stack-pill github-contrib-link"
          >
            <span class="status-pulse" aria-hidden="true"></span>
            <span>{{ strtoupper($githubContributions['username']) }} &middot; GITHUB CONTRIBUTIONS</span>
          </a>

          <div class="github-contrib-actions">
            <span
              id="githubContribTotal"
              class="github-contrib-total {{ is_null($githubContributions['total']) ? 'hidden' : '' }}"
            >@if(!is_null($githubContributions['total'])){{ number_format($githubContributions['total']) }} contributions / yr @endif</span>
            <button
              type="button"
              id="githubSnakeToggle"
              class="github-snake-badge"
              aria-pressed="false"
              title="Pause or resume Live Snake animation"
            >
              <span class="github-snake-dot" aria-hidden="true"></span>
              <span id="githubSnakeBadgeLabel">LIVE SNAKE</span>
            </button>
          </div>
        </div>

        <div class="github-contrib-board">
          <div class="github-snake-stage" id="githubSnakeStage">
            <canvas id="githubSnakeCanvas" aria-label="Animated snake moving across GitHub contributions grid"></canvas>
            <div id="githubSnakeTooltip" class="github-snake-tooltip hidden" role="status" aria-live="polite"></div>
          </div>

          <div class="github-snake-footer">
            <div class="github-snake-progress-track" aria-hidden="true">
              <div class="github-snake-progress-fill" id="githubSnakeProgress"></div>
            </div>
            <div class="github-contrib-legend" aria-label="Contribution intensity legend">
              <span>Less</span>
              <span class="gh-swatch gh-swatch--0"></span>
              <span class="gh-swatch gh-swatch--1"></span>
              <span class="gh-swatch gh-swatch--2"></span>
              <span class="gh-swatch gh-swatch--3"></span>
              <span class="gh-swatch gh-swatch--4"></span>
              <span>More</span>
            </div>
          </div>
        </div>

        <script type="application/json" id="githubContributionsData">@json($githubContributions)</script>
      </div>
    @endif
  </div>
</section>
