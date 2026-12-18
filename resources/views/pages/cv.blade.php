<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CV — {{ $profile['name'] }}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #eff1ee; color: #141613; font-family: "Inter", sans-serif; font-size: 13.5px; line-height: 1.6; padding: 32px 16px; }
    .cv-toolbar { max-width: 820px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .cv-btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 18px; border-radius: 9999px; font-size: 13px; font-weight: 600; text-decoration: none; cursor: pointer; border: 1px solid rgba(20,22,19,.12); background: #fff; color: #141613; }
    .cv-btn.dark { background: #141613; color: #fff; border-color: #141613; }
    .cv-sheet { max-width: 820px; margin: 0 auto; background: #fff; border-radius: 18px; padding: 42px 46px; box-shadow: 0 18px 48px rgba(20,22,19,.08); }
    .cv-header { border-bottom: 1.5px solid #e4e4e7; padding-bottom: 18px; margin-bottom: 22px; }
    .cv-header h1 { font-family: "Plus Jakarta Sans", sans-serif; font-size: 26px; letter-spacing: -0.02em; }
    .cv-role { font-size: 14.5px; color: #4b5049; margin-top: 3px; font-weight: 500; }
    .cv-contact { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-top: 10px; font-size: 12.5px; color: #52525b; }
    .cv-section { margin-bottom: 22px; }
    .cv-section h2 { font-family: "Plus Jakarta Sans", sans-serif; font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: #5a8f10; margin-bottom: 10px; }
    .cv-item { margin-bottom: 12px; }
    .cv-item strong { display: block; font-size: 14px; color: #141613; }
    .cv-item small { display: block; font-size: 12px; color: #6e746b; margin-bottom: 3px; }
    .cv-item p { color: #3f443d; font-size: 13px; }
    .cv-skills { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 20px; }
    @media print {
      body { background: #fff; padding: 0; }
      .cv-toolbar { display: none; }
      .cv-sheet { box-shadow: none; padding: 0; border-radius: 0; }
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
        <span>{{ $profile['email'] }}</span>
        <span>{{ $profile['phone_display'] }}</span>
        <span>{{ $profile['linkedin_label'] }}</span>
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
</body>
</html>
