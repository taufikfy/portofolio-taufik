<!-- Command Palette Modal (Cmd+K / Ctrl+K) -->
<div
  id="commandPaletteBackdrop"
  class="cmdk-backdrop hidden"
  role="dialog"
  aria-modal="true"
  aria-labelledby="cmdkInput"
>
  <div class="cmdk-dialog">
    <div class="cmdk-header">
      <svg class="cmdk-search-icon" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="8.25" cy="8.25" r="5.25" stroke="currentColor" stroke-width="1.6"/>
        <path d="M12.2 12.2L15.75 15.75" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      </svg>
      <input
        type="text"
        id="cmdkInput"
        class="cmdk-input"
        placeholder="Jump to section, search projects or tech stack (Python, Grad-CAM, PHP)..."
        autocomplete="off"
        spellcheck="false"
        aria-label="Command palette search"
      />
      <button type="button" id="cmdkCloseBtn" class="cmdk-esc-kbd" aria-label="Close command palette">ESC ✕</button>
    </div>

    <div id="cmdkList" class="cmdk-list" role="listbox" aria-label="Command results"></div>

    <div class="cmdk-footer">
      <div class="cmdk-hints">
        <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
        <span><kbd>↵</kbd> Select</span>
        <span><kbd>Esc</kbd> Close</span>
      </div>
      <span id="cmdkShortcutBadge" class="cmdk-shortcut-badge">Ctrl + K</span>
    </div>
  </div>
</div>

<!-- Minimalist Toast Notification -->
<div id="portfolioToast" class="portfolio-toast" role="status" aria-live="polite"></div>
