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

  if (!fab || !win || !messagesEl || !form || !input) return;

  let isOpen = false;
  let currentMode = "ask";
  let isBusy = false;
  const conversationHistory = [];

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

  const appendMessage = (role, text) => {
    const row = document.createElement("div");
    row.className = `ask-msg ask-msg-${role}`;
    row.innerHTML = `<div class="ask-bubble">${formatRichText(text)}</div>`;
    messagesEl.appendChild(row);
    scrollToBottom();
    return row;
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

  const handleAskSubmit = async (rawText) => {
    const text = rawText.trim();
    if (!text || isBusy) return;

    isBusy = true;
    input.value = "";
    sendBtn.disabled = true;

    appendMessage("user", text);
    const typingEl = showTypingIndicator();

    try {
      const data = await sendMessageToAI(text, "ask");
      typingEl.remove();
      const replyText = data?.reply || "Maaf, saya belum mendapat respons. Silakan coba lagi.";
      appendMessage("bot", replyText);
      conversationHistory.push({ role: "user", content: text });
      conversationHistory.push({ role: "assistant", content: replyText });
      if (conversationHistory.length > 12) {
        conversationHistory.splice(0, conversationHistory.length - 12);
      }
    } catch {
      typingEl.remove();
      appendMessage("bot", "Koneksi ke layanan AI sedang bermasalah. Silakan coba lagi beberapa saat.");
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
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
    win.classList.add("hidden");
    win.setAttribute("aria-hidden", "true");
    fab.classList.remove("is-open");
    fab.setAttribute("aria-expanded", "false");
  };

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
    "Halo! 👋 Saya asisten virtual **Taufik**. Pilih pertanyaan cepat di bawah, tanyakan apa saja, atau pindah ke **Recruiter Mode** untuk cek kecocokan Job Description."
  );
})();
