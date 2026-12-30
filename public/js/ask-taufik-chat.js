/**
 * Modular Floating Chatbot: "Ask Taufik"
 * Supports two modes ("ask" & "recruiter"), typing indicator, quick prompt chips,
 * and an async `sendMessageToAI(message, mode)` handler ready for FastAPI / Gemini API.
 */
(() => {
  const KB = window.TAUFIK_KNOWLEDGE_BASE || {};
  const liveProjects = Array.isArray(window.__PORTFOLIO_PROJECTS__)
    ? window.__PORTFOLIO_PROJECTS__
    : [];

  const fab = document.getElementById("askTaufikFab");
  const win = document.getElementById("askTaufikWindow");
  const closeBtn = document.getElementById("askCloseBtn");
  const modeTabs = document.querySelectorAll(".ask-mode-tab");
  const askPanel = document.getElementById("askModePanel");
  const recruiterPanel = document.getElementById("recruiterModePanel");
  const messagesEl = document.getElementById("askMessages");
  const chipsEl = document.getElementById("askQuickChips");
  const form = document.getElementById("askForm");
  const input = document.getElementById("askInput");
  const sendBtn = document.getElementById("askSendBtn");
  const jdInput = document.getElementById("recruiterJdInput");
  const sampleBtn = document.getElementById("recruiterSampleBtn");
  const analyzeBtn = document.getElementById("recruiterAnalyzeBtn");
  const recruiterResultEl = document.getElementById("recruiterResult");

  // Voice Mode elements
  const micBtn = document.getElementById("askMicBtn");
  const voiceReplyToggle = document.getElementById("askVoiceReplyToggle");
  const voiceBanner = document.getElementById("askVoiceBanner");
  const voiceStateLabel = document.getElementById("askVoiceStateLabel");
  const voiceTranscriptEl = document.getElementById("askVoiceTranscript");
  const voiceLangBtn = document.getElementById("askVoiceLangBtn");
  const voiceStopBtn = document.getElementById("askVoiceStopBtn");

  if (!fab || !win || !messagesEl || !form || !input) return;

  let isOpen = false;
  let currentMode = "ask";
  let isBusy = false;
  const conversationHistory = [];

  // Voice Mode state (STT via Web Speech API + Neural TTS via ElevenLabs /ask-taufik/speak with browser fallback)
  const SpeechRecognitionCtor =
    window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const hasBrowserTTS = typeof window !== "undefined" && "speechSynthesis" in window;
  const hasTTS = typeof Audio !== "undefined" || hasBrowserTTS;
  const audioUrlCache = new Map();
  let recognition = null;
  let isListening = false;
  let autoSpeakReplies = false;
  let voiceLang = "id-ID"; // Toggleable between id-ID and en-US
  let activeSpeakBtn = null;
  let currentAudio = null;
  let speakRequestSeq = 0;
  let finalSpeechBuffer = "";
  let latestSpeechPreview = "";
  let speechErrorHappened = false;

  const stripForSpeech = (text) =>
    String(text ?? "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/\*([^*\n]+?)\*/g, "$1")
      .replace(/[#•·→←↗]/g, " ")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const detectSpeechLang = (text) => {
    const sample = String(text || "").toLowerCase();
    const idHits = (
      sample.match(/\b(yang|dengan|untuk|adalah|saya|kamu|bisa|dari|dan|atau|di|ke|project|pengalaman|kuliah|lulusan|halo)\b/g) || []
    ).length;
    const enHits = (
      sample.match(/\b(the|with|for|and|is|are|can|from|experience|skills|projects|hello|built|using|software)\b/g) || []
    ).length;
    if (enHits > idHits + 1) return "en-US";
    if (idHits > enHits) return "id-ID";
    return voiceLang;
  };

  const resetSpeakBtn = (btn) => {
    if (!btn) return;
    btn.classList.remove("is-speaking", "is-loading");
    btn.setAttribute("aria-pressed", "false");
  };

  const stopSpeaking = () => {
    speakRequestSeq += 1;
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
      currentAudio = null;
    }
    if (hasBrowserTTS) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser speech synthesis cancel errors
      }
    }
    if (activeSpeakBtn) {
      resetSpeakBtn(activeSpeakBtn);
      activeSpeakBtn = null;
    }
  };

  const speakWithBrowserFallback = (clean, triggerBtn, seqId) => {
    if (!hasBrowserTTS || seqId !== speakRequestSeq) {
      if (seqId === speakRequestSeq) stopSpeaking();
      return;
    }

    try {
      const utter = new SpeechSynthesisUtterance(clean);
      const targetLang = detectSpeechLang(clean);
      utter.lang = targetLang;
      utter.rate = 1.02;
      utter.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices?.() || [];
      const langPrefix = targetLang.slice(0, 2).toLowerCase();
      const matchedVoice =
        voices.find((v) => v.lang?.toLowerCase().startsWith(langPrefix) && /natural|online|google|ardi|samantha|damayanti/i.test(v.name)) ||
        voices.find((v) => v.lang?.toLowerCase().startsWith(langPrefix));
      if (matchedVoice) {
        utter.voice = matchedVoice;
      }

      const cleanup = () => {
        if (seqId === speakRequestSeq) {
          resetSpeakBtn(activeSpeakBtn);
          activeSpeakBtn = null;
        }
      };

      utter.onend = cleanup;
      utter.onerror = cleanup;
      window.speechSynthesis.speak(utter);
    } catch {
      if (seqId === speakRequestSeq) stopSpeaking();
    }
  };

  const playAudioBlobUrl = (blobUrl, triggerBtn, seqId, fallbackClean) => {
    if (seqId !== speakRequestSeq) return;
    try {
      const audio = new Audio(blobUrl);
      currentAudio = audio;

      const cleanup = () => {
        window.HeroVoiceMotion?.setSpeaking(false);
        if (currentAudio === audio) {
          currentAudio = null;
        }
        if (seqId === speakRequestSeq) {
          resetSpeakBtn(activeSpeakBtn);
          activeSpeakBtn = null;
        }
      };

      audio.onplaying = () => window.HeroVoiceMotion?.setSpeaking(true, audio);
      audio.onended = cleanup;
      audio.onerror = () => {
        cleanup();
        speakWithBrowserFallback(fallbackClean, triggerBtn, seqId);
      };

      const playPromise = audio.play();
      if (triggerBtn && seqId === speakRequestSeq) {
        triggerBtn.classList.remove("is-loading");
        triggerBtn.classList.add("is-speaking");
      }
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          if (currentAudio === audio) currentAudio = null;
          speakWithBrowserFallback(fallbackClean, triggerBtn, seqId);
        });
      }
    } catch {
      speakWithBrowserFallback(fallbackClean, triggerBtn, seqId);
    }
  };

  const speakText = async (rawText, triggerBtn = null) => {
    if (!hasTTS) return;
    const clean = stripForSpeech(rawText);
    if (!clean) return;

    const wasSameBtn = triggerBtn && activeSpeakBtn === triggerBtn;
    stopSpeaking();
    if (wasSameBtn) return;

    const seqId = speakRequestSeq;
    if (triggerBtn) {
      activeSpeakBtn = triggerBtn;
      triggerBtn.classList.add("is-loading");
      triggerBtn.setAttribute("aria-pressed", "true");
    }

    // 1. Instant replay from in-memory tab cache (0ms, 0 API credits)
    const cachedUrl = audioUrlCache.get(clean);
    if (cachedUrl) {
      playAudioBlobUrl(cachedUrl, triggerBtn, seqId, clean);
      return;
    }

    // 2. Try ElevenLabs Neural TTS endpoint (/ask-taufik/speak)
    try {
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";
      const res = await fetch("/ask-taufik/speak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "audio/wav, audio/mpeg, application/json",
          "X-CSRF-TOKEN": csrfToken,
        },
        body: JSON.stringify({ text: clean }),
      });

      if (seqId !== speakRequestSeq) return;

      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      if (res.ok && contentType.includes("audio/")) {
        const blob = await res.blob();
        if (seqId !== speakRequestSeq) return;
        if (blob.size > 256) {
          const url = URL.createObjectURL(blob);
          if (audioUrlCache.size > 20) {
            const firstKey = audioUrlCache.keys().next().value;
            URL.revokeObjectURL(audioUrlCache.get(firstKey));
            audioUrlCache.delete(firstKey);
          }
          audioUrlCache.set(clean, url);
          playAudioBlobUrl(url, triggerBtn, seqId, clean);
          return;
        }
      }
    } catch {
      // Fall through cleanly to browser TTS fallback below
    }

    // 3. Seamless browser fallback when server TTS is unavailable
    if (triggerBtn && seqId === speakRequestSeq) {
      triggerBtn.classList.remove("is-loading");
      triggerBtn.classList.add("is-speaking");
    }
    speakWithBrowserFallback(clean, triggerBtn, seqId);
  };

  const syncVoiceReplyUI = () => {
    if (!voiceReplyToggle) return;
    if (!hasTTS) {
      voiceReplyToggle.classList.add("hidden");
      return;
    }
    voiceReplyToggle.classList.toggle("is-active", autoSpeakReplies);
    voiceReplyToggle.setAttribute("aria-pressed", autoSpeakReplies ? "true" : "false");
  };

  const stopListening = () => {
    isListening = false;
    micBtn?.classList.remove("is-listening");
    micBtn?.setAttribute("aria-pressed", "false");
    voiceBanner?.classList.add("hidden");
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors
      }
    }
  };

  const startListening = () => {
    if (!SpeechRecognitionCtor || isBusy) return;
    stopSpeaking();

    // Pre-warm speechSynthesis inside user gesture so Safari/iOS allows speaking after async fetch
    if (hasBrowserTTS) {
      try {
        window.speechSynthesis.getVoices?.();
        const unlock = new SpeechSynthesisUtterance("");
        unlock.volume = 0;
        window.speechSynthesis.speak(unlock);
      } catch {
        // Ignore unlock errors
      }
    }

    try {
      recognition = new SpeechRecognitionCtor();
      recognition.lang = voiceLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      finalSpeechBuffer = "";
      latestSpeechPreview = "";
      speechErrorHappened = false;

      // Show listening UI immediately on click so feedback feels instant
      isListening = true;
      micBtn?.classList.add("is-listening");
      micBtn?.setAttribute("aria-pressed", "true");
      voiceBanner?.classList.remove("hidden");
      if (voiceStateLabel) {
        voiceStateLabel.textContent = voiceLang === "id-ID" ? "Mendengarkan (ID)..." : "Listening (EN)...";
      }
      if (voiceTranscriptEl) {
        voiceTranscriptEl.textContent =
          voiceLang === "id-ID" ? "Bicara pertanyaanmu sekarang..." : "Speak your question now...";
      }

      recognition.onstart = () => {
        isListening = true;
      };

      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const piece = event.results[i][0]?.transcript || "";
          if (event.results[i].isFinal) {
            finalSpeechBuffer += `${piece} `;
          } else {
            interim += piece;
          }
        }
        const preview = (finalSpeechBuffer + interim).trim();
        if (preview) {
          latestSpeechPreview = preview;
          if (voiceTranscriptEl) {
            voiceTranscriptEl.textContent = `"${preview}"`;
          }
        }
      };

      recognition.onerror = (event) => {
        const err = event?.error || "";
        speechErrorHappened = true;
        stopListening();
        if (err === "not-allowed" || err === "service-not-allowed") {
          appendMessage(
            "bot",
            "Izin mikrofon belum aktif di browser. Klik ikon gembok/mic di address bar lalu pilih **Allow Microphone**, atau langsung ketik pertanyaanmu."
          );
        } else if (err === "no-speech") {
          appendMessage(
            "bot",
            "Suara belum terdengar. Coba klik ikon **Mic** lagi dan bicara lebih dekat ke mikrofon ya."
          );
        } else if (err === "audio-capture") {
          appendMessage(
            "bot",
            "Mikrofon tidak terdeteksi di perangkat ini. Pastikan mikrofon tersambung atau ketik pertanyaanmu langsung."
          );
        } else if (err && err !== "aborted") {
          appendMessage(
            "bot",
            `Voice Mode terkendala (${err}). Coba lagi atau ketik langsung pertanyaannya ya.`
          );
        }
      };

      recognition.onend = () => {
        const spoken = (finalSpeechBuffer.trim() || latestSpeechPreview.trim());
        isListening = false;
        micBtn?.classList.remove("is-listening");
        micBtn?.setAttribute("aria-pressed", "false");
        voiceBanner?.classList.add("hidden");

        if (!speechErrorHappened && spoken.length >= 2) {
          if (hasTTS && !autoSpeakReplies) {
            autoSpeakReplies = true;
            syncVoiceReplyUI();
          }
          handleAskSubmit(spoken, { speakResponse: true });
        }
      };

      recognition.start();
    } catch {
      stopListening();
      appendMessage(
        "bot",
        "Voice Mode tidak bisa dijalankan di browser ini. Coba pakai Chrome/Safari versi terbaru atau ketik langsung pertanyaanmu."
      );
    }
  };

  if (!SpeechRecognitionCtor && micBtn) {
    micBtn.classList.add("hidden");
  }
  syncVoiceReplyUI();

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const formatRichText = (text) =>
    escapeHtml(text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*\n]+?)\*/g, "<em>$1</em>")
      .replace(/\n/g, "<br/>");

  const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  /**
   * ============================================================================
   * ASYNC AI HANDLER (Connected to Laravel POST /ask-taufik -> Groq Llama 3.3 70B)
   * Automatically falls back to local responder if API key is missing or throttled.
   * ============================================================================
   */
  async function sendMessageToAI(message, mode = "ask") {
    const endpoint = KB.apiEndpoint;

    if (endpoint) {
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "X-CSRF-TOKEN": csrfToken,
          },
          body: JSON.stringify({
            message,
            mode,
            history: mode === "ask" ? conversationHistory.slice(-8) : [],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          if (!data?.fallback && (data?.reply || data?.analysis)) {
            return data;
          }
        }
      } catch {
        // Fall through cleanly to local responder below.
      }
    }

    // Automatic local fallback responder
    await sleep(mode === "recruiter" ? 550 : 420);

    if (mode === "recruiter") {
      return { analysis: buildMockRecruiterAnalysis(message), powered_by: "local" };
    }

    return { reply: buildMockAskReply(message), powered_by: "local" };
  }

  function buildMockAskReply(rawQuestion) {
    const q = rawQuestion.toLowerCase();
    const profile = KB.profile || {};
    const projects = liveProjects.length > 0 ? liveProjects : KB.projects || [];

    if (/(project|proyek|ai|ml|neurovision|grad-cam|skripsi|terbaik|best|cv|vision)/.test(q)) {
      const topList = projects
        .slice(0, 3)
        .map((p) => `• **${p.title}** — ${p.subtitle || p.type || p.highlight || ""}`)
        .join("\n");

      return (
        `Beberapa project AI unggulan Taufik:\n${topList}\n\n` +
        `Project paling menonjol adalah **NeuroVision AI** (klasifikasi MRI tumor otak multi-kelas dengan ResNet-50, CLAHE & Grad-CAM XAI — kamu bisa coba demo interaktif Grad-CAM-nya langsung dengan klik kartu NeuroVision AI di section Projects!).`
      );
    }

    if (/(stack|skill|bahasa|tech|framework|tools|python|laravel|react|database|postgres)/.test(q)) {
      return (
        `Tech stack utama Taufik mencakup:\n` +
        `• **AI & Machine Learning:** Python, TensorFlow/Keras, PyTorch, OpenCV, Scikit-Learn, ResNet-50, YOLOv11, DeepFace AI, Grad-CAM, BERTopic.\n` +
        `• **Backend & Database:** Laravel, PHP, FastAPI, CodeIgniter 4, PostgreSQL, MySQL, AWS.\n` +
        `• **Frontend & Mobile:** JavaScript, React.js, Next.js, Vue.js, Tailwind CSS, Flutter/Dart.`
      );
    }

    if (/(magang|intern|pengalaman|experience|kerja|organisasi|bootcamp|silab)/.test(q)) {
      return (
        `Pengalaman utama Taufik:\n` +
        `• **Intern Software Engineer — UNISSULA Informatics Lab (Mar–Jun 2025):** Membangun sistem absensi berbasis web dengan DeepFace AI facial recognition & database migrations.\n` +
        `• **Intelligo Indonesia (Sep 2024):** Data Science Bootcamp (ML preprocessing & modeling).\n` +
        `• **IDCamp Scholarship (Sep–Dec 2024):** Back-End Cohort (JavaScript, Back-End APIs, AWS Cloud).\n` +
        `• **Leadership:** BEM FTI UNISSULA, Head of PR GARUDA UNISSULA, serta Deputy Chief & LO PMM Batch 3–4.`
      );
    }

    if (/(pendidikan|kuliah|kampus|ipk|gpa|unissula|ulm|education|beasiswa|kip)/.test(q)) {
      return (
        `Taufik adalah lulusan **S1 Teknik Informatika — UNISSULA** dengan **IPK 3.52 / 4.00** (penerima beasiswa **KIP-Kuliah**) serta mengikuti pertukaran mahasiswa nasional (**PMM**) di **Universitas Lambung Mangkurat (ULM)** dengan **IPK 3.39 / 4.00**.`
      );
    }

    if (/(publikasi|paper|jurnal|ieee|eecsi|bertopic|nlp|riset)/.test(q)) {
      return (
        `Taufik merupakan **Co-Author** paper konferensi internasional **EECSI (September 2024)** berjudul *"Leveraging Transformer-Based Topic Modeling using BERTopic for Publication Venue Recommendation"*, selain juga mengerjakan riset klasifikasi citra medis CT Scan & Mammography.`
      );
    }

    if (/(kontak|contact|email|wa|whatsapp|hire|available|kerja sama|cv|linkedin)/.test(q)) {
      return (
        `Taufik saat ini **terbuka untuk peluang full-time** (Software Engineer, AI/ML Engineer, Data Analyst) maupun kolaborasi project!\n` +
        `• **Email:** ${profile.email || "mohtaufikfb923@gmail.com"}\n` +
        `• **WhatsApp:** ${profile.whatsapp || "+62 8577 0149 657"}\n` +
        `• **LinkedIn:** linkedin.com/in/taufikfy`
      );
    }

    return (
      `Halo! Saya asisten portofolio **${profile.name || "Moh. Taufik Febriansah"}** (${profile.role || "Software & AI Engineer"}).\n\n` +
      `Kamu bisa tanya soal **project AI terbaik** (seperti NeuroVision AI & Silab DeepFace), **tech stack utama**, **pengalaman magang**, **publikasi EECSI 2024**, atau pindah ke **Recruiter Mode** untuk mencocokkan profil dengan Job Description.`
    );
  }

  function buildMockRecruiterAnalysis(jdText) {
    const lowerJd = jdText.toLowerCase();
    const stackGroups = KB.techStack || {};
    const allKnownSkills = [
      ...(stackGroups.aiMl || []),
      ...(stackGroups.backend || []),
      ...(stackGroups.frontend || []),
      ...(stackGroups.tools || []),
    ];

    const matchedSet = new Set();
    allKnownSkills.forEach((skill) => {
      const normalized = skill.toLowerCase();
      if (normalized.length >= 2 && lowerJd.includes(normalized)) {
        matchedSet.add(skill);
      }
    });

    // Broad domain keyword boosts
    const domainChecks = [
      { pattern: /machine learning|\bml\b/, label: "Machine Learning" },
      { pattern: /deep learning|\bcnn\b|neural/, label: "Deep Learning" },
      { pattern: /computer vision|image|mri|ocr|face/, label: "Computer Vision" },
      { pattern: /full[\s-]?stack|web app|web dev/, label: "Full-Stack Web" },
      { pattern: /backend|back-end|\bapi\b/, label: "Back-End API" },
      { pattern: /data analy|data scien|analytics/, label: "Data Analysis" },
      { pattern: /\bcloud\b|aws/, label: "AWS Cloud" },
    ];
    domainChecks.forEach(({ pattern, label }) => {
      if (pattern.test(lowerJd)) matchedSet.add(label);
    });

    const matchedSkills = Array.from(matchedSet).slice(0, 9);

    // Pick most relevant projects
    const sourceProjects = KB.projects || [];
    const scoredProjects = sourceProjects
      .map((proj) => {
        const hay = `${proj.title} ${proj.type} ${(proj.stack || []).join(" ")} ${proj.highlight}`.toLowerCase();
        let hits = 0;
        matchedSkills.forEach((sk) => {
          if (hay.includes(sk.toLowerCase())) hits += 1;
        });
        return { proj, hits };
      })
      .sort((a, b) => b.hits - a.hits);

    const relevantProjects = scoredProjects
      .filter((item) => item.hits > 0)
      .slice(0, 2)
      .map((item) => item.proj.title);

    if (relevantProjects.length === 0) {
      relevantProjects.push("NeuroVision AI", "Silab Face Recognition Attendance");
    }

    // Detect potential growth/ramp-up areas mentioned in JD
    const stretchCandidates = [
      { pattern: /kubernetes|k8s/, label: "Kubernetes" },
      { pattern: /golang|\bgo\b/, label: "Go" },
      { pattern: /rust/, label: "Rust" },
      { pattern: /spark|kafka|airflow/, label: "Big Data (Spark/Kafka)" },
      { pattern: /senior|5\+\s*years|7\+\s*years/, label: "Senior-level tenure (5+ yrs)" },
    ];
    const gaps = stretchCandidates
      .filter(({ pattern }) => pattern.test(lowerJd))
      .map(({ label }) => label);

    let score = 62 + matchedSkills.length * 5;
    if (gaps.length > 0) score -= gaps.length * 6;
    score = Math.max(54, Math.min(96, score));

    const verdict =
      score >= 82
        ? "Strong Fit"
        : score >= 70
          ? "Good Fit"
          : "Potential Fit (Fast Learner)";

    const summary =
      matchedSkills.length > 0
        ? `Profil Taufik cocok untuk posisi ini dengan kekuatan langsung di ${matchedSkills.slice(0, 4).join(", ")}, didukung pengalaman membangun pipeline AI end-to-end hingga integrasi aplikasi web produksi.`
        : `Taufik memiliki fondasi kuat di Applied AI/ML (Python, TensorFlow, OpenCV) dan Full-Stack Engineering (Laravel, PHP, FastAPI, React, PostgreSQL) yang cepat beradaptasi dengan kebutuhan tim.`;

    const note =
      gaps.length > 0
        ? `Catatan transparan: area seperti ${gaps.join(", ")} membutuhkan ramp-up singkat, namun fondasi engineering & riset Taufik sangat solid.`
        : `Siap berkontribusi langsung untuk pengembangan model AI, integrasi API/database, dan pengiriman aplikasi web end-to-end.`;

    return {
      score,
      verdict,
      matchedSkills: matchedSkills.length > 0 ? matchedSkills : ["Python", "Applied AI", "Laravel/PHP", "PostgreSQL"],
      relevantProjects,
      summary,
      note,
    };
  }

  // Expose handler globally for easy inspection or future backend hookup
  window.sendMessageToAI = sendMessageToAI;

  // UI helpers
  const scrollToBottom = () => {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const appendMessage = (role, text, options = {}) => {
    const row = document.createElement("div");
    row.className = `ask-msg ask-msg-${role}`;
    const speakButtonHtml =
      role === "bot" && hasTTS && options.speakable !== false
        ? `<button type="button" class="ask-speak-btn" aria-label="Bacakan jawaban" aria-pressed="false" title="Dengarkan jawaban">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M2.8 6.2H5.2L8.4 3.6V12.4L5.2 9.8H2.8V6.2Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>
              <path d="M10.8 5.9C11.6 6.6 12 7.3 12 8C12 8.7 11.6 9.4 10.8 10.1" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>
            </svg>
          </button>`
        : "";

    row.innerHTML = `<div class="ask-bubble"><div class="ask-bubble-text">${formatRichText(text)}</div>${speakButtonHtml}</div>`;

    const speakBtn = row.querySelector(".ask-speak-btn");
    if (speakBtn) {
      speakBtn.addEventListener("click", () => speakText(text, speakBtn));
    }

    messagesEl.appendChild(row);
    scrollToBottom();
    return { row, speakBtn };
  };

  const showTypingIndicator = () => {
    const row = document.createElement("div");
    row.className = "ask-msg ask-msg-bot ask-typing-row";
    row.innerHTML = `
      <div class="ask-bubble ask-typing-bubble" aria-label="Ask Taufik is typing">
        <span></span><span></span><span></span>
      </div>
    `;
    messagesEl.appendChild(row);
    scrollToBottom();
    return row;
  };

  const renderQuickChips = () => {
    if (!chipsEl) return;
    const prompts = Array.isArray(KB.quickPrompts)
      ? KB.quickPrompts
      : ["Project AI terbaik?", "Tech stack utama?", "Pengalaman magang?"];

    chipsEl.innerHTML = prompts
      .map(
        (prompt) =>
          `<button type="button" class="ask-chip" data-prompt="${escapeHtml(prompt)}">${escapeHtml(prompt)}</button>`
      )
      .join("");
  };

  const handleAskSubmit = async (rawText, opts = {}) => {
    const text = rawText.trim();
    if (!text || isBusy) return;

    if (isListening) stopListening();
    stopSpeaking();

    isBusy = true;
    input.value = "";
    sendBtn.disabled = true;
    if (micBtn) micBtn.disabled = true;

    appendMessage("user", text);
    const typingEl = showTypingIndicator();

    try {
      const data = await sendMessageToAI(text, "ask");
      typingEl.remove();
      const replyText = data?.reply || "Maaf, saya belum mendapat respons. Silakan coba lagi.";
      const { speakBtn } = appendMessage("bot", replyText);
      conversationHistory.push({ role: "user", content: text });
      conversationHistory.push({ role: "assistant", content: replyText });
      if (conversationHistory.length > 12) {
        conversationHistory.splice(0, conversationHistory.length - 12);
      }
      if (autoSpeakReplies || opts.speakResponse) {
        speakText(replyText, speakBtn);
      }
    } catch {
      typingEl.remove();
      appendMessage("bot", "Koneksi ke layanan AI sedang bermasalah. Silakan coba lagi beberapa saat.");
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
      if (micBtn) micBtn.disabled = false;
      input.focus();
    }
  };

  const handleRecruiterAnalyze = async () => {
    const jd = (jdInput?.value || "").trim();
    if (jd.length < 12) {
      recruiterResultEl.innerHTML = `<p class="ask-recruiter-warn">Tempel Job Description minimal 1–2 kalimat (atau klik "Isi Contoh JD").</p>`;
      jdInput?.focus();
      return;
    }

    if (isBusy) return;
    isBusy = true;
    analyzeBtn.disabled = true;
    recruiterResultEl.innerHTML = `
      <div class="ask-recruiter-loading">
        <div class="ask-typing-bubble"><span></span><span></span><span></span></div>
        <span>Menganalisis kecocokan profil dengan JD...</span>
      </div>
    `;

    try {
      const data = await sendMessageToAI(jd, "recruiter");
      const a = data?.analysis;
      if (!a) {
        recruiterResultEl.innerHTML = `<div class="ask-fit-card"><p>${formatRichText(data?.reply || "Analisis selesai.")}</p></div>`;
        return;
      }

      const skillsHtml = (a.matchedSkills || [])
        .map((sk) => `<span class="ask-fit-chip">${escapeHtml(sk)}</span>`)
        .join("");

      const projHtml = (a.relevantProjects || [])
        .map((p) => `<li>${escapeHtml(p)}</li>`)
        .join("");

      recruiterResultEl.innerHTML = `
        <div class="ask-fit-card">
          <div class="ask-fit-head">
            <div>
              <span class="ask-fit-label">Profile Match</span>
              <strong class="ask-fit-verdict">${escapeHtml(a.verdict)}</strong>
            </div>
            <span class="ask-fit-score">${escapeHtml(a.score)}%</span>
          </div>
          <p class="ask-fit-summary">${escapeHtml(a.summary)}</p>
          <div class="ask-fit-section">
            <span class="ask-fit-label">Matched Skills</span>
            <div class="ask-fit-chips">${skillsHtml}</div>
          </div>
          <div class="ask-fit-section">
            <span class="ask-fit-label">Relevant Portfolio Proof</span>
            <ul class="ask-fit-list">${projHtml}</ul>
          </div>
          <p class="ask-fit-note">${escapeHtml(a.note)}</p>
          <button type="button" class="ask-fit-cta" data-open-contact="1">Hubungi Taufik →</button>
        </div>
      `;
    } catch {
      recruiterResultEl.innerHTML = `<p class="ask-recruiter-warn">Gagal menganalisis JD. Silakan coba lagi.</p>`;
    } finally {
      isBusy = false;
      analyzeBtn.disabled = false;
    }
  };

  const setMode = (mode) => {
    currentMode = mode === "recruiter" ? "recruiter" : "ask";
    modeTabs.forEach((tab) => {
      const active = tab.dataset.askMode === currentMode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    askPanel?.classList.toggle("hidden", currentMode !== "ask");
    recruiterPanel?.classList.toggle("hidden", currentMode !== "recruiter");

    if (currentMode === "ask") {
      window.requestAnimationFrame(() => input.focus());
    } else {
      window.requestAnimationFrame(() => jdInput?.focus());
    }
  };

  const openWindow = () => {
    isOpen = true;
    win.classList.remove("hidden");
    win.setAttribute("aria-hidden", "false");
    fab.classList.add("is-open");
    fab.setAttribute("aria-expanded", "true");
    if (currentMode === "ask") {
      window.requestAnimationFrame(() => input.focus());
    } else {
      window.requestAnimationFrame(() => jdInput?.focus());
    }
  };

  const closeWindow = () => {
    if (!isOpen) return;
    isOpen = false;
    stopListening();
    stopSpeaking();
    // Move focus out of the dialog before setting aria-hidden="true"
    if (win.contains(document.activeElement)) {
      fab.focus({ preventScroll: true });
    }
    win.classList.add("hidden");
    win.setAttribute("aria-hidden", "true");
    fab.classList.remove("is-open");
    fab.setAttribute("aria-expanded", "false");
  };

  // Voice Mode listeners
  micBtn?.addEventListener("click", () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  });

  voiceStopBtn?.addEventListener("click", stopListening);

  voiceLangBtn?.addEventListener("click", () => {
    voiceLang = voiceLang === "id-ID" ? "en-US" : "id-ID";
    voiceLangBtn.textContent = voiceLang === "id-ID" ? "ID" : "EN";
    if (isListening) {
      stopListening();
      setTimeout(startListening, 180);
    }
  });

  voiceReplyToggle?.addEventListener("click", () => {
    autoSpeakReplies = !autoSpeakReplies;
    if (!autoSpeakReplies) {
      stopSpeaking();
    }
    syncVoiceReplyUI();
  });

  // Event listeners
  fab.addEventListener("click", () => {
    if (isOpen) {
      closeWindow();
    } else {
      openWindow();
    }
  });

  closeBtn?.addEventListener("click", closeWindow);

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => setMode(tab.dataset.askMode));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    handleAskSubmit(input.value);
  });

  chipsEl?.addEventListener("click", (e) => {
    const chip = e.target.closest(".ask-chip");
    if (!chip) return;
    handleAskSubmit(chip.dataset.prompt || chip.textContent || "");
  });

  sampleBtn?.addEventListener("click", () => {
    if (!jdInput) return;
    jdInput.value = KB.sampleJobDescription || "";
    jdInput.focus();
  });

  analyzeBtn?.addEventListener("click", handleRecruiterAnalyze);

  recruiterResultEl?.addEventListener("click", (e) => {
    const cta = e.target.closest('[data-open-contact="1"]');
    if (!cta) return;
    closeWindow();
    document.getElementById("openContactModalHero")?.click();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) {
      closeWindow();
    }
  });

  // Initial welcome message + quick chips
  renderQuickChips();
  appendMessage(
    "bot",
    "Halo! 👋 Saya asisten virtual **Taufik**. Ketik pertanyaan, klik ikon **🎙️ Mic** untuk ngobrol pakai suara, atau pindah ke **Recruiter Mode** untuk cek kecocokan Job Description."
  );
})();
