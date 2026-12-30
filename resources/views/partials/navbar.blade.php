<!-- Top Scroll Progress Line -->
<div class="scroll-progress-track" aria-hidden="true">
  <div id="scrollProgressBar" class="scroll-progress-bar"></div>
</div>

<!-- Floating Pill Navigation -->
<header class="nav-wrapper">
  <nav class="floating-nav" aria-label="Primary Navigation">
    <a href="#home" class="nav-pill active" data-section="home">
      <svg class="nav-home-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.5"/>
        <rect x="9" y="2" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.5"/>
        <rect x="2" y="9" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.5"/>
        <rect x="9" y="9" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.5"/>
      </svg>
      <span>Home</span>
    </a>
    <a href="#about" class="nav-pill" data-section="about">About</a>
    <a href="#projects" class="nav-pill" data-section="projects">Projects</a>
    <a href="#contact" class="nav-pill" data-section="contact">Contact</a>
    <button
      type="button"
      id="openCommandPalette"
      class="nav-search-btn"
      aria-label="Open Command Palette (Ctrl+K or Cmd+K)"
      title="Quick Search (Ctrl+K / ⌘K)"
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="7.25" cy="7.25" r="4.5" stroke="currentColor" stroke-width="1.5"/>
        <path d="M10.7 10.7L13.75 13.75" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
    <button
      type="button"
      id="themeToggleBtn"
      class="nav-theme-btn"
      aria-label="Toggle dark mode"
      aria-pressed="false"
      title="Switch Light / Dark Mode"
    >
      <svg class="theme-icon-moon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M13.2 9.9A5.4 5.4 0 0 1 6.1 2.8a5.5 5.5 0 1 0 7.1 7.1Z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>
      </svg>
      <svg class="theme-icon-sun" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="3" stroke="currentColor" stroke-width="1.45"/>
        <path d="M8 2V3.3M8 12.7V14M2 8H3.3M12.7 8H14M3.8 3.8L4.7 4.7M11.3 11.3L12.2 12.2M12.2 3.8L11.3 4.7M4.7 11.3L3.8 12.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
      </svg>
    </button>
  </nav>
</header>
