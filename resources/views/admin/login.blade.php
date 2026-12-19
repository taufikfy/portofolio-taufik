<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Login — {{ $profile['short_name'] }}© Portfolio</title>
  <link rel="icon" type="image/svg+xml" href="{{ asset('favicon.svg') }}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="{{ asset('css/admin.css') }}?v=5" />
</head>
<body>
  <main class="login-shell">
    <div class="login-card">
      <span class="eyebrow-pill"><span class="status-dot" aria-hidden="true"></span>PORTFOLIO ADMIN</span>
      <h1 class="login-title">Manage Your <em class="serif-italic">Portfolio</em></h1>
      <p class="login-sub">Masukkan password admin untuk mengelola Projects, Experience, dan Technical Skills tanpa perlu ngoding.</p>

      @if(session('status'))
        <div class="alert alert-success">{{ session('status') }}</div>
      @endif

      @if(session('error'))
        <div class="alert alert-error">{{ session('error') }}</div>
      @endif

      @if($errors->any())
        <div class="alert alert-error">{{ $errors->first() }}</div>
      @endif

      <form action="{{ route('admin.login.submit') }}" method="POST" class="admin-form">
        @csrf
        <div class="field">
          <label for="password">Admin Password</label>
          <input
            type="password"
            id="password"
            name="password"
            required
            autofocus
            placeholder="Masukkan password admin..."
          />
        </div>
        <button type="submit" class="btn-primary">Masuk ke Dashboard →</button>
      </form>

      <div class="login-footer">
        <a href="{{ route('home') }}">← Kembali ke Halaman Portofolio</a>
      </div>
    </div>
  </main>
</body>
</html>
