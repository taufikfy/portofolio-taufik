<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="csrf-token" content="{{ csrf_token() }}" />
  <title>{{ $profile['short_name'] }}© — {{ $profile['title'] }} | {{ $profile['subtitle'] }}</title>
  <meta name="description" content="Portfolio of {{ $profile['name'] }} — {{ $profile['title'] }} specializing in Applied Machine Learning, Computer Vision, Explainable AI, and Full-Stack Development." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/portfolio.css') }}?v=23" />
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
  <script src="{{ asset('js/portfolio.js') }}?v=22"></script>
  <script src="{{ asset('js/github-snake.js') }}?v=1"></script>
  <script src="{{ asset('js/command-palette.js') }}?v=1"></script>
  <script src="{{ asset('js/gradcam-demo.js') }}?v=1"></script>
  <script src="{{ asset('js/knowledgeBase.js') }}?v=1"></script>
  <script src="{{ asset('js/ask-taufik-chat.js') }}?v=1"></script>
</body>
</html>
