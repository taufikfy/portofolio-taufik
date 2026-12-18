<!-- Floating Chatbot: Ask Taufik -->
<div class="ask-widget" id="askTaufikWidget">
  <!-- Compact Chat Window -->
  <section
    id="askTaufikWindow"
    class="ask-window hidden"
    role="dialog"
    aria-label="Ask Taufik AI Assistant"
    aria-hidden="true"
  >
    <header class="ask-header">
      <div class="ask-header-top">
        <div class="ask-identity">
          <span class="ask-avatar" aria-hidden="true">T</span>
          <div>
            <h3 class="ask-title">Ask Taufik</h3>
            <span class="ask-status">
              <span class="ask-status-dot" aria-hidden="true"></span>
              Online · AI Assistant
            </span>
          </div>
        </div>
        <button type="button" id="askCloseBtn" class="ask-close-btn" aria-label="Close chat">✕</button>
      </div>

      <!-- Mode Switcher Tabs -->
      <div class="ask-mode-tabs" role="tablist" aria-label="Chat mode">
        <button
          type="button"
          class="ask-mode-tab is-active"
          role="tab"
          aria-selected="true"
          data-ask-mode="ask"
        >Ask Me</button>
        <button
          type="button"
          class="ask-mode-tab"
          role="tab"
          aria-selected="false"
          data-ask-mode="recruiter"
        >Recruiter Mode</button>
      </div>
    </header>

    <!-- Panel 1: Ask Me (Default) -->
    <div id="askModePanel" class="ask-panel">
      <div id="askMessages" class="ask-messages" aria-live="polite"></div>

      <div id="askQuickChips" class="ask-chips" aria-label="Quick questions"></div>

      <form id="askForm" class="ask-input-bar">
        <input
          type="text"
          id="askInput"
          class="ask-input"
          placeholder="Tanya soal project, skill, atau background..."
          autocomplete="off"
          aria-label="Ask Taufik a question"
        />
        <button type="submit" id="askSendBtn" class="ask-send-btn" aria-label="Send message">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 12.5V3.5M8 3.5L4.2 7.3M8 3.5L11.8 7.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </form>
    </div>

    <!-- Panel 2: Recruiter Mode -->
    <div id="recruiterModePanel" class="ask-panel ask-recruiter-panel hidden">
      <div class="ask-recruiter-intro">
        <p>Tempel <strong>Job Description (JD)</strong> di bawah untuk menilai kecocokan profil Taufik dengan posisi yang dicari.</p>
        <button type="button" id="recruiterSampleBtn" class="ask-sample-link">Isi Contoh JD</button>
      </div>

      <textarea
        id="recruiterJdInput"
        class="ask-jd-textarea"
        rows="5"
        placeholder="Paste Job Description, requirements, atau tech stack (contoh: Python, TensorFlow, Laravel, PostgreSQL, React)..."
        aria-label="Job Description input"
      ></textarea>

      <div class="ask-recruiter-actions">
        <button type="button" id="recruiterAnalyzeBtn" class="ask-analyze-btn">
          <span>Analyze Fit</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div id="recruiterResult" class="ask-recruiter-result" aria-live="polite"></div>
    </div>
  </section>

  <!-- Minimalist Floating Bubble Trigger -->
  <button
    type="button"
    id="askTaufikFab"
    class="ask-fab"
    aria-label="Open Ask Taufik chatbot"
    aria-expanded="false"
    title="Ask Taufik"
  >
    <svg class="ask-fab-icon-chat" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M4.5 16.8L3.8 18.6C3.6 19.1 4.1 19.5 4.6 19.3L7.2 18.2C8.3 18.6 9.6 18.8 11 18.8C15.7 18.8 19.2 15.6 19.2 11.4C19.2 7.2 15.7 4 11 4C6.3 4 2.8 7.2 2.8 11.4C2.8 13.5 3.5 15.4 4.5 16.8Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/>
      <circle cx="8.2" cy="11.4" r="1" fill="currentColor"/>
      <circle cx="11" cy="11.4" r="1" fill="currentColor"/>
      <circle cx="13.8" cy="11.4" r="1" fill="currentColor"/>
    </svg>
    <svg class="ask-fab-icon-close" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    </svg>
    <span class="ask-fab-dot" aria-hidden="true"></span>
  </button>
</div>
