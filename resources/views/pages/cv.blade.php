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
      .cv-sheet { padding: 26px 20px; border-radius: 14px; }
      .cv-header h1 { font-size: 22px; }
      .cv-role { font-size: 13.5px; }
      .cv-contact { font-size: 11.5px; gap: 4px 8px; }
      .cv-skills { grid-template-columns: 1fr; gap: 12px; }
    }
    @media print {
      body { background: #ffffff; padding: 0; }
      .cv-toolbar { display: none; }
      .cv-sheet { box-shadow: none; padding: 0; border-radius: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="cv-toolbar">
    <a href="{{ route('home') }}" class="cv-btn">← Back to Portfolio</a>
    <button type="button" onclick="window.print()" class="cv-btn dark">Save as PDF / Print</button>
  </div>

  <article class="cv-sheet">
    <header class="cv-header">
      <h1>{{ $profile['name'] }}</h1>
      <p class="cv-role">{{ $profile['title'] }} · {{ $profile['subtitle'] }}</p>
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
      @foreach($projects as $project)
        <div class="cv-item">
          <strong>{{ $project['title'] }}</strong>
          <small>{{ $project['subtitle'] }} @if(!empty($project['deliverables'])) · {{ $project['deliverables'] }} @endif</small>
          <p>{{ $project['summary'] }}</p>
        </div>
      @endforeach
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
      var fire = function () {
        fetch('/analytics/event', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': '{{ csrf_token() }}'
          },
          body: JSON.stringify({ event_type: 'cv_view', target: '/cv' }),
          keepalive: true
        }).catch(function () {});
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(fire);
      } else {
        setTimeout(fire, 400);
      }
    })();
  </script>
</body>
</html>
