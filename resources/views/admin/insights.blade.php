<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Inbox &amp; Analytics — {{ $profile['short_name'] }}© Admin</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/admin.css') }}?v=4" />
</head>
<body>
  @include('admin.partials.topbar', ['activeTab' => 'insights', 'previewHash' => 'home'])

  <main class="admin-main">
    <div class="admin-container">
      <div class="admin-header">
        <div>
          <span class="eyebrow-pill"><span class="status-dot" aria-hidden="true"></span>INBOX &amp; ANALYTICS</span>
          <h1>Pesan Masuk &amp; <em class="serif-italic">Insights</em></h1>
        </div>
        <p>Pantau pesan dari form Get in Touch, trafik pengunjung, unduhan CV, klik project, dan topik yang ditanyakan ke Ask Taufik AI.</p>
      </div>

      @if(session('status'))
        <div class="alert alert-success">{{ session('status') }}</div>
      @endif

      @php
        $totals = $analytics['totals'] ?? [];
        $dailyViews = $analytics['daily_views'] ?? [];
        $maxDaily = max(1, ...array_map(fn ($d) => (int) ($d['views'] ?? 0), $dailyViews ?: [['views' => 1]]));
        $topProjects = $analytics['top_projects'] ?? [];
        $maxClicks = max(1, ...array_map(fn ($p) => (int) ($p['clicks'] ?? 0), $topProjects ?: [['clicks' => 1]]));
        $recentQuestions = $analytics['recent_questions'] ?? [];
      @endphp

      <!-- 4 KPI Metric Cards -->
      <section class="insights-kpi-grid" aria-label="Portfolio analytics overview">
        <article class="kpi-card">
          <span class="kpi-label">Total Page Views</span>
          <strong class="kpi-value">{{ number_format($totals['page_views'] ?? 0) }}</strong>
          <span class="kpi-sub">{{ number_format($totals['page_views_7d'] ?? 0) }} dalam 7 hari terakhir</span>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">CV Opened (/cv)</span>
          <strong class="kpi-value">{{ number_format($totals['cv_views'] ?? 0) }}</strong>
          <span class="kpi-sub">Rekruter membuka halaman CV</span>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Ask Taufik AI Chats</span>
          <strong class="kpi-value">{{ number_format($totals['ai_chats'] ?? 0) }}</strong>
          <span class="kpi-sub">Total pertanyaan &amp; analisis JD</span>
        </article>
        <article class="kpi-card">
          <span class="kpi-label">Pesan Masuk</span>
          <strong class="kpi-value">{{ count($messages) }}</strong>
          <span class="kpi-sub">
            @if(($unreadMessagesCount ?? 0) > 0)
              <span class="kpi-highlight">{{ $unreadMessagesCount }} belum dibaca</span>
            @else
              Semua pesan sudah dibaca
            @endif
          </span>
        </article>
      </section>

      <div class="insights-grid">
        <!-- Left: Inbox Messages -->
        <section class="panel-card">
          <div class="panel-head">
            <h2>Inbox Get in Touch ({{ count($messages) }})</h2>
          </div>

          @if(count($messages) === 0)
            <div class="empty-state">
              Belum ada pesan masuk dari form Get in Touch.
            </div>
          @else
            <div class="inbox-list">
              @foreach($messages as $msg)
                <article class="inbox-card {{ $msg['is_read'] ? 'is-read' : 'is-unread' }}">
                  <div class="inbox-head">
                    <div>
                      <div class="inbox-sender-row">
                        <strong>{{ $msg['name'] }}</strong>
                        @if(! $msg['is_read'])
                          <span class="unread-pill">Baru</span>
                        @endif
                      </div>
                      <a href="mailto:{{ $msg['email'] }}" class="inbox-email">{{ $msg['email'] }}</a>
                    </div>
                    <span class="inbox-date">
                      {{ $msg['created_at'] ? \Carbon\Carbon::parse($msg['created_at'])->timezone('Asia/Jakarta')->format('d M Y · H:i') . ' WIB' : '' }}
                    </span>
                  </div>

                  <p class="inbox-body">{{ $msg['message'] }}</p>

                  <div class="inbox-actions">
                    <a
                      href="mailto:{{ $msg['email'] }}?subject={{ rawurlencode('Re: Portfolio Inquiry — ' . $profile['name']) }}"
                      class="btn-primary btn-sm"
                    >Balas Email ↗</a>

                    <form action="{{ route('admin.insights.messages.toggle', ['id' => $msg['id']]) }}" method="POST">
                      @csrf
                      <button type="submit" class="btn-secondary btn-sm">
                        {{ $msg['is_read'] ? 'Tandai Belum Dibaca' : 'Tandai Dibaca' }}
                      </button>
                    </form>

                    <form
                      action="{{ route('admin.insights.messages.destroy', ['id' => $msg['id']]) }}"
                      method="POST"
                      onsubmit="return confirm('Hapus pesan dari {{ addslashes($msg['name']) }}?');"
                    >
                      @csrf
                      @method('DELETE')
                      <button type="submit" class="btn-danger-sm">Hapus</button>
                    </form>
                  </div>
                </article>
              @endforeach
            </div>
          @endif
        </section>

        <!-- Right: Analytics Charts -->
        <div class="insights-side">
          <!-- 7-Day Visits Sparkline -->
          <section class="panel-card">
            <div class="panel-head">
              <h2>Pengunjung 7 Hari Terakhir</h2>
            </div>
            <div class="sparkline-chart" aria-label="7-day page views chart">
              @foreach($dailyViews as $day)
                @php $pct = max(6, round((($day['views'] ?? 0) / $maxDaily) * 100)); @endphp
                <div class="spark-col">
                  <span class="spark-val">{{ $day['views'] }}</span>
                  <div class="spark-bar-wrap">
                    <div class="spark-bar {{ ($day['views'] ?? 0) > 0 ? 'has-val' : '' }}" style="height: {{ $pct }}%"></div>
                  </div>
                  <span class="spark-day">{{ $day['label'] }}</span>
                </div>
              @endforeach
            </div>
          </section>

          <!-- Top Clicked Projects -->
          <section class="panel-card">
            <div class="panel-head">
              <h2>Project Paling Sering Diklik</h2>
            </div>
            @if(count($topProjects) === 0)
              <p class="insights-empty">Belum ada data klik project.</p>
            @else
              <div class="rank-list">
                @foreach($topProjects as $proj)
                  @php $pct = max(8, round(($proj['clicks'] / $maxClicks) * 100)); @endphp
                  <div class="rank-item">
                    <div class="rank-meta">
                      <span>{{ $proj['title'] }}</span>
                      <strong>{{ $proj['clicks'] }}×</strong>
                    </div>
                    <div class="rank-track">
                      <div class="rank-fill" style="width: {{ $pct }}%"></div>
                    </div>
                  </div>
                @endforeach
              </div>
            @endif
          </section>

          <!-- Recent Ask Taufik Questions -->
          <section class="panel-card">
            <div class="panel-head">
              <h2>Pertanyaan Terbaru (Ask Taufik AI)</h2>
            </div>
            @if(count($recentQuestions) === 0)
              <p class="insights-empty">Belum ada riwayat pertanyaan ke Ask Taufik.</p>
            @else
              <div class="prompt-log-list">
                @foreach($recentQuestions as $q)
                  <div class="prompt-log-item">
                    <div class="prompt-log-top">
                      <span class="mode-tag {{ $q['mode'] === 'recruiter' ? 'is-recruiter' : '' }}">
                        {{ $q['mode'] === 'recruiter' ? 'Recruiter JD' : 'Ask Me' }}
                      </span>
                      <span class="prompt-log-time">
                        {{ $q['created_at'] ? \Carbon\Carbon::parse($q['created_at'])->timezone('Asia/Jakarta')->format('d M, H:i') : '' }}
                      </span>
                    </div>
                    <p>{{ $q['prompt'] }}</p>
                  </div>
                @endforeach
              </div>
            @endif
          </section>
        </div>
      </div>
    </div>
  </main>
</body>
</html>
