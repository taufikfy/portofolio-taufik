<header class="admin-topbar">
  <div class="admin-container admin-topbar-inner">
    <div class="admin-brand">
      <div class="admin-brand-mark">{{ strtoupper(substr($profile['short_name'], 0, 1)) }}</div>
      <div class="admin-brand-text">
        <strong>{{ $profile['short_name'] }}© Studio</strong>
        <span>Portfolio Manager</span>
      </div>
    </div>

    <nav class="admin-tabs" aria-label="Admin sections">
      <a href="{{ route('admin.projects.index') }}" class="admin-tab {{ ($activeTab ?? '') === 'projects' ? 'active' : '' }}">Projects</a>
      <a href="{{ route('admin.experiences.index') }}" class="admin-tab {{ ($activeTab ?? '') === 'experiences' ? 'active' : '' }}">Experience</a>
      <a href="{{ route('admin.skills.index') }}" class="admin-tab {{ ($activeTab ?? '') === 'skills' ? 'active' : '' }}">Skills</a>
    </nav>

    <div class="admin-topbar-actions">
      <a href="{{ route('home') }}#{{ $previewHash ?? 'projects' }}" target="_blank" rel="noreferrer" class="btn-secondary">Lihat Portofolio ↗</a>
      <form action="{{ route('admin.logout') }}" method="POST">
        @csrf
        <button type="submit" class="btn-secondary">Logout</button>
      </form>
    </div>
  </div>
  @if(!empty($dbStatus))
    <div class="db-status-bar {{ $dbStatus['connected'] ? 'is-connected' : 'is-fallback' }}">
      <div class="admin-container db-status-inner">
        <span class="db-status-dot" aria-hidden="true"></span>
        <span>{{ $dbStatus['message'] }}</span>
      </div>
    </div>
  @endif
</header>
