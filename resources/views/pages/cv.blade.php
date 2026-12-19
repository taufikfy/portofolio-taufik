<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CV — {{ $profile['name'] }}</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #eff1ee;
      color: #141613;
      font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 13.5px;
      line-height: 1.6;
      padding: 32px 16px;
      -webkit-font-smoothing: antialiased;
    }
    .cv-toolbar {
      max-width: 820px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .cv-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 9px 18px;
      border-radius: 9999px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      border: 1px solid rgba(20, 22, 19, 0.12);
      background: #ffffff;
      color: #141613;
      transition: transform 180ms ease, background-color 180ms ease;
    }
    .cv-btn:hover { transform: translateY(-1px); }
    .cv-btn.dark { background: #141613; color: #ffffff; border-color: #141613; }
    .cv-btn.dark:hover { background: #262a23; }
    .cv-btn.ai {
      background: linear-gradient(135deg, #8bc820 0%, #a3dc34 100%);
      color: #141613;
      border-color: rgba(119, 182, 20, 0.45);
      box-shadow: 0 6px 16px rgba(139, 200, 32, 0.24);
    }
    .cv-btn.ai:hover { filter: brightness(1.03); }
    .cv-btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }
    .cv-toolbar-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* AI CV Tailor Studio Panel (screen-only, hidden on print) */
    .cv-tailor-panel {
      max-width: 820px;
      margin: 0 auto 18px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(119, 182, 20, 0.35);
      border-radius: 18px;
      padding: 20px 22px;
      box-shadow: 0 14px 36px rgba(20, 22, 19, 0.06);
    }
    .cv-tailor-panel.hidden,
    .cv-tailor-banner.hidden,
    .cv-section.hidden { display: none; }
    .cv-tailor-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 12px;
    }
    .cv-tailor-head h2 {
      font-family: "Plus Jakarta Sans", sans-serif;
      font-size: 15.5px;
      font-weight: 700;
      color: #141613;
    }
    .cv-tailor-head p {
      font-size: 12.5px;
      color: #525850;
      margin-top: 2px;
    }
    .cv-tailor-close {
      border: none;
      background: rgba(20, 22, 19, 0.06);
      color: #4b5049;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 13px;
      flex-shrink: 0;
    }
    .cv-tailor-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 12px;
    }
    .cv-preset-chip {
      padding: 5px 11px;
      border-radius: 9999px;
      border: 1px solid rgba(20, 22, 19, 0.11);
      background: #f5f7f4;
      color: #2f352e;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      transition: all 160ms ease;
    }
    .cv-preset-chip:hover {
      border-color: #77b614;
      background: rgba(139, 200, 32, 0.14);
      color: #141613;
    }
    .cv-tailor-row {
      display: grid;
      grid-template-columns: 1fr 180px;
      gap: 10px;
      margin-bottom: 10px;
    }
    .cv-input,
    .cv-select,
    .cv-textarea {
      width: 100%;
      padding: 10px 12px;
      border-radius: 11px;
      border: 1px solid rgba(20, 22, 19, 0.13);
      background: #ffffff;
      color: #141613;
      font: inherit;
      font-size: 13px;
      outline: none;
    }
    .cv-input:focus,
    .cv-select:focus,
    .cv-textarea:focus {
      border-color: #141613;
      box-shadow: 0 0 0 3px rgba(139, 200, 32, 0.22);
    }
    .cv-textarea {
      min-height: 82px;
      resize: vertical;
      margin-bottom: 12px;
    }
    .cv-tailor-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .cv-tailor-status {
      font-size: 12px;
      color: #4b5049;
    }
    .cv-tailor-status.is-error { color: #b91c1c; font-weight: 600; }

    .cv-tailor-banner {
      max-width: 820px;
      margin: 0 auto 16px;
      background: #141613;
      color: #ffffff;
      border-radius: 14px;
      padding: 13px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .cv-banner-info {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12.5px;
    }
    .cv-score-pill {
      padding: 3px 10px;
      border-radius: 9999px;
      background: #8bc820;
      color: #141613;
      font-family: "Plus Jakarta Sans", sans-serif;
      font-size: 11.5px;
      font-weight: 700;
    }
    .cv-banner-btns {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .cv-banner-btn {
      padding: 6px 13px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }
    .cv-banner-btn.primary {
      background: #a3dc34;
      color: #141613;
      border-color: transparent;
    }
    .cv-keywords-line {
      margin-top: 8px;
      font-size: 12px;
      color: #3f443d;
    }
    .cv-keywords-line strong {
      display: inline;
      font-size: 12px;
      color: #141613;
    }
    .cv-sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 18px;
      padding: 44px 48px;
      box-shadow: 0 18px 48px rgba(20, 22, 19, 0.08);
    }
    .cv-header {
      text-align: center;
      border-bottom: 1.5px solid #e4e4e7;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .cv-header h1 {
      font-family: "Plus Jakarta Sans", sans-serif;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.025em;
      color: #141613;
    }
    .cv-role {
      font-size: 14.5px;
      color: #4b5049;
      margin-top: 4px;
      font-weight: 500;
    }
    .cv-contact {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
      gap: 6px 10px;
      margin-top: 12px;
      font-size: 12.5px;
      color: #52525b;
    }
    .cv-contact a {
      color: inherit;
      text-decoration: none;
    }
    .cv-contact a:hover {
      color: #141613;
      text-decoration: underline;
    }
    .cv-sep {
      color: #c4c9c1;
      user-select: none;
    }
    .cv-section {
      margin-bottom: 24px;
    }
    .cv-section:last-child {
      margin-bottom: 0;
    }
    .cv-section h2 {
      font-family: "Plus Jakarta Sans", sans-serif;
      font-size: 11.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #5a8f10;
      padding-bottom: 6px;
      border-bottom: 1px solid #eef0ec;
      margin-bottom: 12px;
    }
    .cv-item {
      margin-bottom: 14px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .cv-item:last-child {
      margin-bottom: 0;
    }
    .cv-item strong {
      display: block;
      font-family: "Plus Jakarta Sans", sans-serif;
      font-size: 14px;
      font-weight: 700;
      color: #141613;
    }
    .cv-item small {
      display: block;
      font-size: 12px;
      color: #6e746b;
      margin-top: 1px;
      margin-bottom: 4px;
    }
    .cv-item p {
      color: #3f443d;
      font-size: 13px;
      line-height: 1.65;
      text-align: justify;
      text-justify: inter-word;
      -webkit-hyphens: auto;
      hyphens: auto;
    }
    .cv-skills {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px 24px;
    }
    .cv-skills .cv-item {
      margin-bottom: 0;
    }
    @media (max-width: 640px) {
      body { padding: 18px 12px; }
      .cv-toolbar { gap: 8px; }
      .cv-btn { padding: 8px 14px; font-size: 12.5px; }
      .cv-tailor-panel { padding: 16px 14px; border-radius: 14px; }
      .cv-tailor-row { grid-template-columns: 1fr; }
      .cv-input, .cv-select, .cv-textarea { font-size: 16px; }
      .cv-sheet { padding: 26px 20px; border-radius: 14px; }
      .cv-header h1 { font-size: 22px; }
      .cv-role { font-size: 13.5px; }
      .cv-contact { font-size: 11.5px; gap: 4px 8px; }
      .cv-skills { grid-template-columns: 1fr; gap: 12px; }
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .cv-toolbar,
      .cv-tailor-panel,
      .cv-tailor-banner { display: none !important; }
      .cv-sheet { box-shadow: none; padding: 0; border-radius: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="cv-toolbar">
    <a href="{{ route('home') }}" class="cv-btn">← Back to Portfolio</a>
    <div class="cv-toolbar-right">
      <button type="button" id="toggleTailorBtn" class="cv-btn ai">✨ Tailor CV with AI</button>
      <button type="button" onclick="window.print()" class="cv-btn dark">Save as PDF / Print</button>
    </div>
  </div>

  <!-- Collapsible AI CV Tailor Studio (Hidden on Print / PDF) -->
  <section id="cvTailorPanel" class="cv-tailor-panel hidden" aria-label="AI CV Tailor">
    <div class="cv-tailor-head">
      <div>
        <h2>AI CV Tailor &amp; ATS Optimizer</h2>
        <p>Masukkan posisi target atau paste Job Description — Groq AI akan menyusun ringkasan ATS, keyword, dan mengurutkan project paling relevan secara faktual.</p>
      </div>
      <button type="button" id="closeTailorBtn" class="cv-tailor-close" aria-label="Tutup panel">✕</button>
    </div>

    <div class="cv-tailor-presets" aria-label="Role presets">
      <button type="button" class="cv-preset-chip" data-role="AI & Computer Vision Engineer" data-jd="Looking for an AI/ML Engineer experienced in Python, TensorFlow/Keras, PyTorch, OpenCV, CNN/ResNet/YOLO, medical image analysis, and Explainable AI (Grad-CAM).">AI / Computer Vision</button>
      <button type="button" class="cv-preset-chip" data-role="Full-Stack Laravel & Web Engineer" data-jd="Seeking a Full-Stack Developer skilled in PHP, Laravel, CodeIgniter, JavaScript, React, REST APIs, PostgreSQL/MySQL, Git, and cloud deployment.">Full-Stack Laravel</button>
      <button type="button" class="cv-preset-chip" data-role="Machine Learning & Data Analyst" data-jd="Hiring a Data & ML Analyst proficient in Python, SQL analytics, data preprocessing, K-Means clustering, NLP/Transformers, and end-to-end model evaluation.">ML &amp; Data Analyst</button>
      <button type="button" class="cv-preset-chip" data-role="Software Engineer (AI Integration)" data-jd="Building production web applications integrating AI models, FastAPI/Laravel backend services, database design, and clean responsive frontend interfaces.">Software + AI</button>
    </div>

    <form id="cvTailorForm">
      <div class="cv-tailor-row">
        <input
          type="text"
          id="tailorRoleInput"
          class="cv-input"
          placeholder="Target Role (cth: Computer Vision Engineer / Full-Stack Developer)"
          maxlength="120"
        />
        <select id="tailorLangSelect" class="cv-select" aria-label="Output language">
          <option value="en">English (ATS)</option>
          <option value="id">Bahasa Indonesia</option>
        </select>
      </div>
      <textarea
        id="tailorJdInput"
        class="cv-textarea"
        placeholder="Opsional: Paste Job Description atau requirements lowongan di sini agar CV makin tajam & ATS-friendly..."
        maxlength="3500"
      ></textarea>
      <div class="cv-tailor-actions">
        <span id="tailorStatus" class="cv-tailor-status">100% faktual berdasarkan data portofolio asli — tanpa mengarang pengalaman.</span>
        <button type="submit" id="tailorSubmitBtn" class="cv-btn dark">Generate Tailored CV ✨</button>
      </div>
    </form>
  </section>

  <!-- Active Tailored Banner (Hidden on Print / PDF) -->
  <div id="cvTailorBanner" class="cv-tailor-banner hidden" role="status">
    <div class="cv-banner-info">
      <span id="cvBannerScore" class="cv-score-pill">ATS Match 90%</span>
      <span>CV disesuaikan untuk: <strong id="cvBannerRole">AI Engineer</strong></span>
    </div>
    <div class="cv-banner-btns">
      <button type="button" id="resetTailorBtn" class="cv-banner-btn">Reset Default</button>
      <button type="button" onclick="window.print()" class="cv-banner-btn primary">Download Tailored PDF</button>
    </div>
  </div>

  <article class="cv-sheet">
    <header class="cv-header">
      <h1>{{ $profile['name'] }}</h1>
      <p id="cvHeadline" class="cv-role" data-default="{{ $profile['title'] }} · {{ $profile['subtitle'] }}">{{ $profile['title'] }} · {{ $profile['subtitle'] }}</p>
      <div class="cv-contact">
        <span>{{ $profile['location'] }}</span>
        <span class="cv-sep" aria-hidden="true">·</span>
        <a href="mailto:{{ $profile['email'] }}">{{ $profile['email'] }}</a>
        <span class="cv-sep" aria-hidden="true">·</span>
        <span>{{ $profile['phone_display'] }}</span>
        <span class="cv-sep" aria-hidden="true">·</span>
        <a href="{{ $profile['linkedin_url'] }}" target="_blank" rel="noreferrer">{{ $profile['linkedin_label'] }}</a>
        @if(!empty($profile['github_url']))
          <span class="cv-sep" aria-hidden="true">·</span>
          <a href="{{ $profile['github_url'] }}" target="_blank" rel="noreferrer">github.com/{{ $profile['github_username'] ?? 'taufikfy' }}</a>
        @endif
      </div>
    </header>

    <!-- Dynamic AI-Tailored Summary Section (only shown when tailored) -->
    <section id="cvSummarySection" class="cv-section hidden">
      <h2 id="cvSummaryHeading">Professional Summary</h2>
      <div class="cv-item">
        <p id="cvSummaryText"></p>
        <p id="cvKeywordsLine" class="cv-keywords-line"></p>
      </div>
    </section>

    <section class="cv-section">
      <h2>Education</h2>
      <div class="cv-item">
        <strong>Sultan Agung Islamic University (UNISSULA)</strong>
        <small>B.Sc. Informatics Engineering · GPA 3.52 / 4.00 · KIP-College Scholarship Recipient</small>
      </div>
      <div class="cv-item">
        <strong>University of Lambung Mangkurat (ULM)</strong>
        <small>National Student Exchange (PMM) · GPA 3.39 / 4.00</small>
      </div>
    </section>

    <section class="cv-section">
      <h2>Technical Skills</h2>
      <div class="cv-skills">
        @foreach($skills as $skill)
          <div class="cv-item">
            <strong>{{ $skill['title'] }}</strong>
            <p>{{ $skill['description'] }}</p>
          </div>
        @endforeach
      </div>
    </section>

    <section class="cv-section">
      <h2>Key Projects &amp; Publications</h2>
      <div id="cvProjectsContainer">
        @foreach($projects as $idx => $project)
          <div class="cv-item" data-project-title="{{ $project['title'] }}" data-default-index="{{ $idx }}">
            <strong>{{ $project['title'] }}</strong>
            <small>{{ $project['subtitle'] }} @if(!empty($project['deliverables'])) · {{ $project['deliverables'] }} @endif</small>
            <p data-default-summary="{{ $project['summary'] }}">{{ $project['summary'] }}</p>
          </div>
        @endforeach
      </div>
    </section>

    <section class="cv-section">
      <h2>Experience &amp; Leadership</h2>
      @foreach($experiences as $exp)
        <div class="cv-item">
          <strong>{{ $exp['org'] }}</strong>
          <small>{{ $exp['role'] }}</small>
          <p>{{ $exp['summary'] }}</p>
        </div>
      @endforeach
    </section>
  </article>

  <script>
    (function () {
      var csrfToken = '{{ csrf_token() }}';
      var defaultDocTitle = document.title;

      // 1. Non-blocking cv_view analytics
      var fireAnalytics = function () {
        fetch('/analytics/event', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': csrfToken
          },
          body: JSON.stringify({ event_type: 'cv_view', target: '/cv' }),
          keepalive: true
        }).catch(function () {});
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(fireAnalytics);
      } else {
        setTimeout(fireAnalytics, 400);
      }

      // 2. AI CV Tailor UI & Live DOM Tailoring
      var toggleBtn = document.getElementById('toggleTailorBtn');
      var closeBtn = document.getElementById('closeTailorBtn');
      var panel = document.getElementById('cvTailorPanel');
      var form = document.getElementById('cvTailorForm');
      var roleInput = document.getElementById('tailorRoleInput');
      var langSelect = document.getElementById('tailorLangSelect');
      var jdInput = document.getElementById('tailorJdInput');
      var submitBtn = document.getElementById('tailorSubmitBtn');
      var statusEl = document.getElementById('tailorStatus');

      var banner = document.getElementById('cvTailorBanner');
      var bannerScore = document.getElementById('cvBannerScore');
      var bannerRole = document.getElementById('cvBannerRole');
      var resetBtn = document.getElementById('resetTailorBtn');

      var headlineEl = document.getElementById('cvHeadline');
      var summarySection = document.getElementById('cvSummarySection');
      var summaryHeading = document.getElementById('cvSummaryHeading');
      var summaryText = document.getElementById('cvSummaryText');
      var keywordsLine = document.getElementById('cvKeywordsLine');
      var projectsContainer = document.getElementById('cvProjectsContainer');

      toggleBtn?.addEventListener('click', function () {
        panel?.classList.toggle('hidden');
        if (panel && !panel.classList.contains('hidden')) {
          roleInput?.focus();
        }
      });

      closeBtn?.addEventListener('click', function () {
        panel?.classList.add('hidden');
      });

      document.querySelectorAll('.cv-preset-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          if (roleInput) roleInput.value = chip.dataset.role || '';
          if (jdInput) jdInput.value = chip.dataset.jd || '';
          roleInput?.focus();
        });
      });

      var applyTailoredCv = function (data) {
        if (headlineEl && data.headline) {
          headlineEl.textContent = data.headline;
        }

        if (summarySection && summaryText && data.summary) {
          summaryHeading.textContent = data.language === 'id' ? 'Ringkasan Profesional' : 'Professional Summary';
          summaryText.textContent = data.summary;
          if (keywordsLine && Array.isArray(data.atsKeywords) && data.atsKeywords.length > 0) {
            var kwLabel = data.language === 'id' ? 'Kata Kunci Utama: ' : 'Core Keywords: ';
            keywordsLine.innerHTML = '<strong>' + kwLabel + '</strong>' + data.atsKeywords.map(function (k) {
              return String(k).replace(/</g, '&lt;');
            }).join(' · ');
          } else if (keywordsLine) {
            keywordsLine.textContent = '';
          }
          summarySection.classList.remove('hidden');
        }

        // Re-order projects & apply tailored factual pitches
        if (projectsContainer) {
          var cards = Array.from(projectsContainer.querySelectorAll('.cv-item'));
          var orderList = Array.isArray(data.projectOrder) ? data.projectOrder.map(function (t) { return String(t).toLowerCase(); }) : [];
          var pitches = data.projectSummaries || {};

          cards.sort(function (a, b) {
            var ta = (a.dataset.projectTitle || '').toLowerCase();
            var tb = (b.dataset.projectTitle || '').toLowerCase();
            var ia = orderList.indexOf(ta);
            var ib = orderList.indexOf(tb);
            if (ia === -1) ia = 999 + Number(a.dataset.defaultIndex || 0);
            if (ib === -1) ib = 999 + Number(b.dataset.defaultIndex || 0);
            return ia - ib;
          });

          cards.forEach(function (card) {
            var title = card.dataset.projectTitle || '';
            var pEl = card.querySelector('p');
            if (pEl) {
              pEl.textContent = pitches[title] || pEl.dataset.defaultSummary || pEl.textContent;
            }
            projectsContainer.appendChild(card);
          });
        }

        if (banner) {
          bannerScore.textContent = 'ATS Match ' + (data.matchScore || 85) + '%';
          bannerRole.textContent = data.targetRole || 'Target Role';
          banner.classList.remove('hidden');
        }

        document.title = defaultDocTitle + ' — ' + (data.targetRole || 'Tailored');
      };

      var resetCv = function () {
        if (headlineEl) headlineEl.textContent = headlineEl.dataset.default || headlineEl.textContent;
        summarySection?.classList.add('hidden');
        banner?.classList.add('hidden');

        if (projectsContainer) {
          var cards = Array.from(projectsContainer.querySelectorAll('.cv-item'));
          cards.sort(function (a, b) {
            return Number(a.dataset.defaultIndex || 0) - Number(b.dataset.defaultIndex || 0);
          });
          cards.forEach(function (card) {
            var pEl = card.querySelector('p');
            if (pEl && pEl.dataset.defaultSummary) {
              pEl.textContent = pEl.dataset.defaultSummary;
            }
            projectsContainer.appendChild(card);
          });
        }
        document.title = defaultDocTitle;
      };

      resetBtn?.addEventListener('click', resetCv);

      form?.addEventListener('submit', async function (e) {
        e.preventDefault();
        var roleVal = (roleInput?.value || '').trim();
        var jdVal = (jdInput?.value || '').trim();
        var langVal = langSelect?.value || 'en';

        if (roleVal.length < 2 && jdVal.length < 10) {
          statusEl.textContent = 'Pilih preset, isi Target Role, atau paste Job Description terlebih dahulu.';
          statusEl.classList.add('is-error');
          roleInput?.focus();
          return;
        }

        statusEl.classList.remove('is-error');
        statusEl.textContent = 'Groq AI sedang menyesuaikan CV & mengurutkan project terbaik...';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Tailoring...';

        try {
          var res = await fetch('{{ route('cv.tailor') }}', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({
              target_role: roleVal,
              job_description: jdVal,
              language: langVal
            })
          });

          var payload = await res.json().catch(function () { return {}; });
          if (!res.ok) {
            statusEl.textContent = payload.message || 'Gagal menyesuaikan CV. Coba lagi sebentar.';
            statusEl.classList.add('is-error');
            return;
          }

          applyTailoredCv(payload);
          statusEl.textContent = 'Selesai! CV sudah disesuaikan — klik "Download Tailored PDF" untuk menyimpan.';
          panel?.classList.add('hidden');
        } catch (err) {
          statusEl.textContent = 'Koneksi bermasalah. Silakan coba lagi.';
          statusEl.classList.add('is-error');
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Generate Tailored CV ✨';
        }
      });
    })();
  </script>
</body>
</html>
