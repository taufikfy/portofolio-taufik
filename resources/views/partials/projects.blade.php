<!-- Key Data & AI Projects Section -->
<section id="projects" class="projects-band">
  <div class="container">
    <h2 class="projects-headline">Key Data &amp; <em class="serif-italic">AI Projects</em></h2>

    <div class="projects-subrow">
      <p class="projects-desc">
        Research, deep learning pipelines, and full-stack software solutions spanning medical imaging, facial recognition, and NLP.
      </p>
      <div class="projects-actions">
        <div class="filter-pills" role="tablist" aria-label="Filter projects">
          <button type="button" class="filter-pill active" data-filter="all">All</button>
          <button type="button" class="filter-pill" data-filter="ai">AI &amp; ML</button>
          <button type="button" class="filter-pill" data-filter="web">Web &amp; App</button>
        </div>

        <div class="view-mode-pills" role="group" aria-label="Projects view mode">
          <button type="button" class="view-mode-pill active" data-projects-view="grid" aria-pressed="true">Grid</button>
          <button type="button" class="view-mode-pill" data-projects-view="stage" aria-pressed="false">3D Stage</button>
        </div>
      </div>
    </div>

    <div class="projects-grid" id="projectsGrid">
      @foreach($projects as $project)
        @php
          $slugLower = strtolower($project['slug'] ?? '');
          $titleLower = strtolower($project['title'] ?? '');
          $isNeuroDemo = $slugLower === 'neurovision' || str_contains($titleLower, 'neurovision');
          $isBertopicDemo = $slugLower === 'bertopic' || str_contains($titleLower, 'bertopic');
          $hasLiveDemo = $isNeuroDemo || $isBertopicDemo;
        @endphp
        <article
          class="project-card {{ $hasLiveDemo ? 'has-live-demo' : '' }}"
          data-category="{{ $project['filter'] }}"
          data-project-id="{{ $project['id'] }}"
          tabindex="0"
          role="button"
          aria-label="View {{ $project['title'] }} project details"
        >
          <div class="project-flip-scene">
            <div class="project-flip-inner">
              <div class="project-face project-face-front">
                @if($hasLiveDemo)
                  <span class="project-live-badge"><i aria-hidden="true"></i>Live AI Demo</span>
                @endif
                <button
                  type="button"
                  class="project-flip-btn"
                  data-flip-toggle="1"
                  aria-label="Flip {{ $project['title'] }} for quick specs"
                  title="Quick Specs (Flip 3D)"
                >↻</button>
          @if(!empty($project['image']))
            @php
              $projImgSrc = (str_starts_with($project['image'], 'data:') || str_starts_with($project['image'], 'http'))
                ? $project['image']
                : asset($project['image']);
            @endphp
            <div class="project-thumb thumb-custom-image">
              <img
                src="{{ $projImgSrc }}"
                alt="{{ $project['title'] }}"
                class="project-custom-img"
                loading="lazy"
              />
            </div>
          @else
            @switch($project['slug'])
              @case('neurovision')
                <div class="project-thumb thumb-neuro">
                  <div class="mini-browser dark-app">
                    <div class="mini-nav">
                      <span class="mini-logo white">NeuroVision AI</span>
                      <span class="mini-cta-lime">Grad-CAM XAI</span>
                    </div>
                    <div class="neuro-grid">
                      <div class="mri-scan">
                        <div class="mri-brain">
                          <div class="mri-heatmap"></div>
                        </div>
                        <span class="mri-cap">CLAHE + ResNet-50</span>
                      </div>
                      <div class="neuro-stats">
                        <div class="n-row"><span>Prediction</span><strong class="lime-txt">Meningioma</strong></div>
                        <div class="n-row"><span>Classes</span><strong>Multi-Class MRI</strong></div>
                        <div class="n-row"><span>Backbone</span><strong>ResNet-50</strong></div>
                        <div class="n-bar"><div style="width: 94%"></div></div>
                      </div>
                    </div>
                  </div>
                </div>
                @break

              @case('medical-research')
                <div class="project-thumb thumb-brello">
                  <div class="mini-browser light">
                    <div class="mini-nav">
                      <span class="mini-logo">MedXAI Lab</span>
                      <div class="mini-links"><span>CT Scan</span><span>Mammography</span></div>
                      <span class="mini-cta-blue">Research</span>
                    </div>
                    <div class="brello-center">
                      <span class="brello-badge">Explainable Medical Imaging</span>
                      <div class="brello-title">CT Scan &amp; Mammography<br/><span>Classification Pipeline</span></div>
                      <div class="brello-cards">
                        <div class="b-mini-card">
                          <span class="dot blue"></span>
                          <div><strong>ResNet-50</strong><small>CLAHE Enhanced</small></div>
                        </div>
                        <div class="b-mini-card">
                          <span class="dot lime"></span>
                          <div><strong>InceptionV3</strong><small>Grad-CAM Maps</small></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                @break

              @case('silab')
                <div class="project-thumb thumb-vault">
                  <div class="mini-browser emerald">
                    <div class="vault-grid-bg"></div>
                    <div class="mini-nav">
                      <span class="mini-logo white">Silab Attendance</span>
                      <span class="mini-cta-lime">DeepFace AI</span>
                    </div>
                    <div class="vault-body">
                      <span class="vault-tag">UNISSULA INFORMATICS LAB</span>
                      <div class="vault-title">Automated Facial<br/>Recognition Attendance</div>
                      <div class="vault-terminal">
                        <div class="term-row"><span class="t-dot"></span><span>deepface.verify()</span><span class="t-ok">MATCHED</span></div>
                        <div class="term-row"><span class="t-dot"></span><span>db.attendance_sync</span><span class="t-ok">MIGRATED</span></div>
                      </div>
                    </div>
                  </div>
                </div>
                @break

              @case('remindme')
                <div class="project-thumb thumb-lumina">
                  <div class="mini-browser dark-app">
                    <div class="lumina-sidebar">
                      <span class="l-brand">● RemindMe</span>
                      <span class="l-item active">Planner</span>
                      <span class="l-item">Courses</span>
                      <span class="l-item">Schedule</span>
                      <span class="l-item">Database</span>
                    </div>
                    <div class="lumina-main">
                      <div class="lumina-header">
                        <span>Student Task Board</span>
                        <span class="l-pill">UI/UX + DB</span>
                      </div>
                      <div class="lumina-albums">
                        <div class="album-tile a1"><span>AI Thesis<br/>Milestone</span></div>
                        <div class="album-tile a2"><span>Data Mining<br/>Assignment</span></div>
                        <div class="album-tile a3"><span>Web Dev<br/>Migration</span></div>
                        <div class="album-tile a4"><span>Cloud Lab<br/>Sprint</span></div>
                      </div>
                      <div class="lumina-player">
                        <span>✓ Sidebar Navigation &amp; DB Schema Synced</span>
                        <div class="l-bar"><div></div></div>
                      </div>
                    </div>
                  </div>
                </div>
                @break

              @case('bertopic')
                <div class="project-thumb thumb-oasea">
                  <div class="mini-browser">
                    <div class="mini-nav">
                      <span class="mini-logo">EECSI 2024</span>
                      <span class="mini-cta-dark">Co-Author</span>
                    </div>
                    <div class="pub-card-body">
                      <span class="pub-eyebrow">PUBLISHED RESEARCH · SEPT 2024</span>
                      <strong class="pub-title">Leveraging Transformer-Based Topic Modeling using BERTopic</strong>
                      <span class="pub-sub">Publication Venue Recommendation System</span>
                    </div>
                    <div class="oasea-bottom">
                      <div class="oasea-stat"><strong>BERTopic</strong><span>NLP Model</span></div>
                      <div class="oasea-stat"><strong>EECSI</strong><span>Conference</span></div>
                      <div class="oasea-stat"><strong>2024</strong><span>Published</span></div>
                    </div>
                  </div>
                </div>
                @break

              @case('cloud-backend')
                <div class="project-thumb thumb-quietplace">
                  <div class="mini-browser forest">
                    <div class="mini-nav">
                      <span class="mini-logo white">Cloud &amp; Data</span>
                      <span class="mini-cta-white">IDCamp · Intelligo</span>
                    </div>
                    <div class="vault-body">
                      <span class="vault-tag">BOOTCAMP &amp; SCHOLARSHIP TRACKS</span>
                      <div class="vault-title">Back-End APIs, SQL &amp;<br/>AWS Cloud Pipelines</div>
                      <div class="vault-terminal">
                        <div class="term-row"><span class="t-dot"></span><span>ml.kmeans_pipeline</span><span class="t-ok">TRAINED</span></div>
                        <div class="term-row"><span class="t-dot"></span><span>aws.cloud_essentials</span><span class="t-ok">VERIFIED</span></div>
                      </div>
                    </div>
                  </div>
                </div>
                @break

              @default
                <div class="project-thumb thumb-custom-auto">
                  <div class="mini-browser {{ $project['filter'] === 'ai' ? 'emerald' : 'dark-app' }}">
                    <div class="vault-grid-bg"></div>
                    <div class="mini-nav">
                      <span class="mini-logo white">{{ \Illuminate\Support\Str::limit($project['title'], 24) }}</span>
                      <span class="mini-cta-lime">{{ $project['filter'] === 'ai' ? 'AI & ML' : 'Web & App' }}</span>
                    </div>
                    <div class="vault-body custom-auto-body">
                      <span class="vault-tag">{{ strtoupper(\Illuminate\Support\Str::limit($project['subtitle'], 34)) }}</span>
                      <div class="vault-title">{{ \Illuminate\Support\Str::limit($project['title'], 44) }}</div>
                      <div class="vault-terminal">
                        @if(!empty($project['metrics']))
                          @foreach(array_slice($project['metrics'], 0, 2) as $metric)
                            <div class="term-row">
                              <span class="t-dot"></span>
                              <span>{{ $metric['label'] }}</span>
                              <span class="t-ok">{{ $metric['value'] }}</span>
                            </div>
                          @endforeach
                        @else
                          <div class="term-row">
                            <span class="t-dot"></span>
                            <span>{{ \Illuminate\Support\Str::limit($project['deliverables'] ?: 'Featured Case Study', 34) }}</span>
                            <span class="t-ok">READY</span>
                          </div>
                        @endif
                      </div>
                    </div>
                  </div>
                </div>
            @endswitch
          @endif
              </div>

              <div class="project-face project-face-back" aria-hidden="true">
                <div class="project-back-head">
                  <span class="project-back-tag">{{ $project['filter'] === 'ai' ? 'AI & ML' : 'Web & App' }}</span>
                  <button
                    type="button"
                    class="project-flip-btn is-back"
                    data-flip-toggle="1"
                    aria-label="Flip back"
                    title="Back to preview"
                  >✕</button>
                </div>
                <p class="project-back-summary">{{ \Illuminate\Support\Str::limit($project['summary'] ?? '', 145) }}</p>
                @if(!empty($project['metrics']))
                  <div class="project-back-metrics">
                    @foreach(array_slice($project['metrics'], 0, 3) as $metric)
                      <div class="project-back-metric">
                        <strong>{{ $metric['value'] }}</strong>
                        <span>{{ $metric['label'] }}</span>
                      </div>
                    @endforeach
                  </div>
                @endif
                <div class="project-back-foot">
                  <span class="project-back-stack">{{ \Illuminate\Support\Str::limit($project['deliverables'] ?? '', 42) }}</span>
                  <span class="project-back-cta">{{ $isNeuroDemo ? 'Try Live Demo →' : 'Open Detail →' }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="project-meta">
            <h3>{{ $project['title'] }}</h3>
            <span>{{ $project['subtitle'] }}</span>
          </div>
        </article>
      @endforeach
    </div>

    <!-- 3D Coverflow Stage Controls (visible only in 3D Stage mode) -->
    <div id="projectsStageControls" class="projects-stage-controls hidden" aria-label="3D Stage navigation">
      <button type="button" id="stagePrevBtn" class="stage-nav-btn" aria-label="Previous project">←</button>
      <div class="stage-meta-center">
        <div id="stageDots" class="stage-dots" role="tablist" aria-label="Select project slide"></div>
        <span id="stageCounter" class="stage-counter">1 / {{ count($projects) }}</span>
      </div>
      <button type="button" id="stageNextBtn" class="stage-nav-btn" aria-label="Next project">→</button>
    </div>
  </div>
</section>
