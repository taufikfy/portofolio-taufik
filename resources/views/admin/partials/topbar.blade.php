<div id="adminNavProgress" class="admin-nav-progress" aria-hidden="true"></div>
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
      <a href="{{ route('admin.insights.index') }}" class="admin-tab {{ ($activeTab ?? '') === 'insights' ? 'active' : '' }}">
        <span>Inbox &amp; Analytics</span>
        @if(($unreadMessagesCount ?? 0) > 0)
          <span class="tab-badge">{{ $unreadMessagesCount }}</span>
        @endif
      </a>
    </nav>

    <div class="admin-topbar-actions">
      <a href="{{ route('home') }}#{{ $previewHash ?? 'projects' }}" target="_blank" rel="noreferrer" class="btn-secondary"><span class="hide-xs">Lihat </span>Portofolio ↗</a>
      <form action="{{ route('admin.logout') }}" method="POST">
        @csrf
        <button type="submit" class="btn-secondary">Logout</button>
      </form>
    </div>
  </div>
  @if(!empty($dbStatus))
    <div class="db-status-bar {{ $dbStatus['connected'] ? 'is-connected' : 'is-fallback' }}">
      <div class="admin-container db-status-inner db-status-split">
        <div class="db-status-item">
          <span class="db-status-dot" aria-hidden="true"></span>
          <span>{{ $dbStatus['message'] }}</span>
        </div>
        @if(!empty($cloudStatus))
          <div class="db-status-item db-cloud-badge {{ $cloudStatus['enabled'] ? 'is-cloud-on' : '' }}">
            <span class="db-status-dot" aria-hidden="true"></span>
            <span>{{ $cloudStatus['message'] }}</span>
          </div>
        @endif
      </div>
    </div>
  @endif
</header>
<script>
  document.addEventListener('DOMContentLoaded', function () {
    var activeTab = document.querySelector('.admin-tabs .admin-tab.active');
    if (activeTab && typeof activeTab.scrollIntoView === 'function') {
      activeTab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
    }

    // Hover & touchstart prefetch so switching Admin tabs feels near-instant
    var prefetched = {};
    var prefetchUrl = function (href) {
      if (!href || prefetched[href]) return;
      prefetched[href] = true;
      var link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = href;
      document.head.appendChild(link);
    };

    var progressBar = document.getElementById('adminNavProgress');
    var startProgress = function () {
      if (!progressBar) return;
      progressBar.classList.add('is-loading');
    };

    document.querySelectorAll('.admin-tabs .admin-tab').forEach(function (tab) {
      if (tab.classList.contains('active')) return;
      var href = tab.getAttribute('href');
      tab.addEventListener('mouseenter', function () { prefetchUrl(href); }, { passive: true, once: true });
      tab.addEventListener('touchstart', function () { prefetchUrl(href); }, { passive: true, once: true });
      tab.addEventListener('click', startProgress);
    });

    document.querySelectorAll('form.admin-form').forEach(function (form) {
      form.addEventListener('submit', startProgress);
    });
  });
</script>
