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
          <span class="ask-avatar">
            <img src="{{ asset('images/ask-taufik-avatar.jpg') }}" alt="Ask Taufik" />
          </span>
          <div>
            <h3 class="ask-title">Ask Taufik</h3>
            <span class="ask-status">
              <span class="ask-status-dot" aria-hidden="true"></span>
              Online · AI Assistant
            </span>
          </div>
        </div>
        <div class="ask-header-actions">
          <button
            type="button"
            id="askVoiceReplyToggle"
            class="ask-icon-btn"
            aria-label="Toggle voice replies"
            aria-pressed="false"
            title="Auto-bacakan jawaban AI (Voice Reply)"
          >
            <svg class="ask-icon-sound-off" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M3.5 7H6.2L9.8 4V14L6.2 11H3.5V7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M12.2 7L15.2 11M15.2 7L12.2 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg class="ask-icon-sound-on" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M3.5 7H6.2L9.8 4V14L6.2 11H3.5V7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
              <path d="M12.2 6.6C13.1 7.4 13.6 8.2 13.6 9C13.6 9.8 13.1 10.6 12.2 11.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              <path d="M14.2 4.8C15.5 6 16.2 7.4 16.2 9C16.2 10.6 15.5 12 14.2 13.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
          <button type="button" id="askCloseBtn" class="ask-close-btn" aria-label="Close chat">✕</button>
        </div>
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

      <!-- Live Voice Listening Banner -->
      <div id="askVoiceBanner" class="ask-voice-banner hidden" role="status" aria-live="polite">
        <div class="ask-voice-wave" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="ask-voice-meta">
          <strong id="askVoiceStateLabel">Mendengarkan...</strong>
          <span id="askVoiceTranscript">Silakan bicara pertanyaanmu</span>
        </div>
        <button type="button" id="askVoiceLangBtn" class="ask-voice-lang" title="Ganti bahasa suara (ID / EN)">ID</button>
        <button type="button" id="askVoiceStopBtn" class="ask-voice-stop" aria-label="Stop listening">Stop</button>
      </div>

      <form id="askForm" class="ask-input-bar">
        <input
          type="text"
          id="askInput"
          class="ask-input"
          placeholder="Tanya lewat ketik atau klik mic..."
          autocomplete="off"
          aria-label="Ask Taufik a question"
        />
        <button
          type="button"
          id="askMicBtn"
          class="ask-mic-btn"
          aria-label="Voice input (Talk to Taufik)"
          aria-pressed="false"
          title="Bicara langsung ke Ask Taufik (Voice Mode)"
        >
          <svg viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <rect x="6.5" y="2.5" width="5" height="8" rx="2.5" stroke="currentColor" stroke-width="1.5"/>
            <path d="M4.2 8.8C4.2 11.4 6.3 13.4 9 13.4C11.7 13.4 13.8 11.4 13.8 8.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M9 13.4V15.8M6.8 15.8H11.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </button>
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
    <img
      src="{{ asset('images/ask-taufik-avatar.jpg') }}"
      alt="Ask Taufik"
      class="ask-fab-avatar ask-fab-icon-chat"
    />
    <svg class="ask-fab-icon-close" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
    </svg>
    <span class="ask-fab-dot" aria-hidden="true"></span>
  </button>
</div>
