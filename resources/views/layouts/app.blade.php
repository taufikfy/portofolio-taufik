<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}" />
  <title>{{ $profile['short_name'] }}© — {{ $profile['title'] }} | {{ $profile['subtitle'] }}</title>
  <meta name="description" content="Portfolio of {{ $profile['name'] }} — {{ $profile['title'] }} specializing in Applied Machine Learning, Computer Vision, Explainable AI, and Full-Stack Development." />
  <meta name="theme-color" content="#eff1ee" />
  <link rel="canonical" href="{{ url()->current() }}" />
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}" />
  <link rel="apple-touch-icon" href="{{ asset('images/ask-taufik-avatar.jpg') }}" />

  <!-- Open Graph / Social Preview -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="{{ $profile['name'] }}" />
  <meta property="og:title" content="{{ $profile['name'] }} — {{ $profile['title'] }}" />
  <meta property="og:description" content="Applied Machine Learning, Computer Vision, Explainable AI (Grad-CAM), and Full-Stack Software Engineering portfolio." />
  <meta property="og:url" content="{{ url()->current() }}" />
  <meta property="og:image" content="{{ asset('images/ask-taufik-avatar.jpg') }}" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{{ $profile['name'] }} — {{ $profile['title'] }}" />
  <meta name="twitter:description" content="Applied Machine Learning, Computer Vision, Explainable AI, and Full-Stack Software Engineering portfolio." />
  <meta name="twitter:image" content="{{ asset('images/ask-taufik-avatar.jpg') }}" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/portfolio.css') }}?v=30" />
</head>
<body>
  @include('partials.navbar')

  <main>
    @yield('content')
  </main>

  @include('partials.footer')
  @include('partials.modals')
  @include('partials.command-palette')
  @include('partials.ask-taufik-chat')

  @stack('scripts')
  <script src="{{ asset('js/portfolio.js') }}?v=24" defer></script>
  <script src="{{ asset('js/github-snake.js') }}?v=2" defer></script>
  <script src="{{ asset('js/command-palette.js') }}?v=1" defer></script>
  <script src="{{ asset('js/gradcam-demo.js') }}?v=4" defer></script>
  <script src="{{ asset('js/knowledgeBase.js') }}?v=2" defer></script>
  <script src="{{ asset('js/ask-taufik-chat.js') }}?v=7" defer></script>
</body>
</html>
