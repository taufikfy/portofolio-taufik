/**
 * Modular Command Palette (Cmd+K / Ctrl+K)
 * Supports section jumps, project/tech-stack search & highlight,
 * quick actions (Download CV, Copy Email), and full keyboard navigation.
 */
(() => {
  const backdrop = document.getElementById("commandPaletteBackdrop");
  const input = document.getElementById("cmdkInput");
  const listEl = document.getElementById("cmdkList");
  const triggerBtn = document.getElementById("openCommandPalette");
  const shortcutBadge = document.getElementById("cmdkShortcutBadge");
  const toastEl = document.getElementById("portfolioToast");

  if (!backdrop || !input || !listEl) return;

  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  if (shortcutBadge) {
    shortcutBadge.textContent = isMac ? "⌘K" : "Ctrl + K";
  }

  const projects = Array.isArray(window.__PORTFOLIO_PROJECTS__)
    ? window.__PORTFOLIO_PROJECTS__
    : [];
  const meta = window.__PORTFOLIO_META__ || {};
  const email = meta.email || "mohtaufikfb923@gmail.com";
  const cvUrl = meta.cvUrl || "/cv";

  let isOpen = false;
  let activeIndex = 0;
  let visibleItems = [];
  let toastTimer = null;
  let highlightTimer = null;

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2600);
  };

  const jumpToSection = (sectionId, label) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    closePalette();
    const navMap = { home: "home", about: "about", expertise: "about", projects: "projects", experience: "projects", faq: "contact", contact: "contact" };
    if (navMap[sectionId]) {
      window.PortfolioNav?.lockActiveNav(navMap[sectionId]);
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(`Jumped to ${label}`);
  };

  const focusAndHighlightProject = (project) => {
    closePalette();

    // Ensure all projects are visible if a category filter was active
    const allFilterBtn = document.querySelector('.filter-pill[data-filter="all"]');
    if (allFilterBtn && !allFilterBtn.classList.contains("active")) {
      allFilterBtn.click();
    }

    const cards = Array.from(document.querySelectorAll(".project-card"));
    cards.forEach((c) => c.classList.remove("is-highlighted"));

    const matchCard = cards.find(
      (c) => String(c.dataset.projectId) === String(project.id)
    );

    if (matchCard) {
      matchCard.classList.remove("hidden");
      const projectsSec = document.getElementById("projects");
      if (projectsSec) {
        projectsSec.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        matchCard.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      window.clearTimeout(highlightTimer);
      // Rotate 3D Stage carousel to focus the selected project + apply highlight pulse
      window.setTimeout(() => {
        window.Projects3D?.focusCard(matchCard);
        matchCard.classList.add("is-highlighted");
        matchCard.focus({ preventScroll: true });
      }, 140);

      highlightTimer = window.setTimeout(() => {
        matchCard.classList.remove("is-highlighted");
      }, 3600);

      showToast(`Selected project: ${project.title}`);
    } else {
      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const copyEmailAction = async () => {
    closePalette();
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Email copied: ${email}`);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = email;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      showToast(`Email copied: ${email}`);
    }
  };

  const downloadCvAction = () => {
    closePalette();
    showToast("Opening CV...");
    window.open(cvUrl, "_blank", "noopener,noreferrer");
  };

  // Build command catalog
  const navigationItems = [
    {
      id: "nav-home",
      group: "Navigation",
      title: "Home",
      subtitle: "Back to hero overview",
      keywords: "home top hero start",
      icon: "nav",
      action: () => jumpToSection("home", "Home"),
    },
    {
      id: "nav-about",
      group: "Navigation",
      title: "About",
      subtitle: "Education, UNISSULA, ULM Exchange & focus",
      keywords: "about bio education unissula ulm gpa",
      icon: "nav",
      action: () => jumpToSection("about", "About"),
    },
    {
      id: "nav-projects",
      group: "Navigation",
      title: "Projects",
      subtitle: "Key Data, AI & Software Engineering showcase",
      keywords: "projects portfolio work case study",
      icon: "nav",
      action: () => jumpToSection("projects", "Projects"),
    },
    {
      id: "nav-experience",
      group: "Navigation",
      title: "Experience",
      subtitle: "Internships, fellowships & leadership",
      keywords: "experience leadership internship bootcamp work",
      icon: "nav",
      action: () => jumpToSection("experience", "Experience"),
    },
    {
      id: "nav-contact",
      group: "Navigation",
      title: "Contact",
      subtitle: "Email, WhatsApp & LinkedIn",
      keywords: "contact email whatsapp linkedin hire",
      icon: "nav",
      action: () => jumpToSection("contact", "Contact"),
    },
  ];

  const projectItems = projects.map((proj) => {
    const metricText = Array.isArray(proj.metrics)
      ? proj.metrics.map((m) => `${m.value} ${m.label}`).join(" ")
      : "";
    const filterTag = proj.filter === "ai" ? "AI & ML" : "Web & App";
    const techPreview = proj.deliverables || proj.subtitle || "";

    return {
      id: `proj-${proj.id}`,
      group: "Projects & Tech Stack",
      title: proj.title,
      subtitle: techPreview,
      badge: filterTag,
      keywords: [
        proj.title,
        proj.subtitle,
        proj.category,
        proj.deliverables,
        proj.summary,
        metricText,
        filterTag,
        proj.filter === "ai" ? "deep learning machine learning computer vision nlp" : "web app full-stack php react",
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      icon: "project",
      action: () => focusAndHighlightProject(proj),
    };
  });

  const actionItems = [
    {
      id: "act-cv",
      group: "Quick Actions",
      title: "Download CV",
      subtitle: "View or download Moh. Taufik Febriansah resume",
      badge: "PDF",
      keywords: "download cv resume curriculum vitae pdf",
      icon: "cv",
      action: downloadCvAction,
    },
    {
      id: "act-email",
      group: "Quick Actions",
      title: "Copy Email",
      subtitle: email,
      badge: "Clipboard",
      keywords: `copy email mail address ${email}`,
      icon: "mail",
      action: copyEmailAction,
    },
  ];

  const allItems = [...navigationItems, ...projectItems, ...actionItems];

  const iconSvg = (type) => {
    switch (type) {
      case "project":
        return `<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 6.5L7.5 8.2L5.5 10M8.8 10H10.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      case "cv":
        return `<svg viewBox="0 0 16 16" fill="none"><path d="M8 2.5V10M8 10L5.2 7.2M8 10L10.8 7.2M3 12.5H13" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      case "mail":
        return `<svg viewBox="0 0 16 16" fill="none"><rect x="2" y="3.5" width="12" height="9" rx="1.8" stroke="currentColor" stroke-width="1.4"/><path d="M2.8 4.8L8 8.6L13.2 4.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      default:
        return `<svg viewBox="0 0 16 16" fill="none"><path d="M3.5 8H12.5M12.5 8L8.8 4.3M12.5 8L8.8 11.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }
  };

  const filterItems = (rawQuery) => {
    const query = rawQuery.trim().toLowerCase();
    if (!query) {
      return allItems;
    }

    const tokens = query.split(/\s+/).filter(Boolean);
    return allItems.filter((item) => {
      const haystack = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  };

  const renderList = () => {
    visibleItems = filterItems(input.value);

    if (visibleItems.length === 0) {
      activeIndex = -1;
      listEl.innerHTML = `
        <div class="cmdk-empty">
          <p>No matches for "<strong>${escapeHtml(input.value)}</strong>"</p>
          <span>Try searching Python, Deep Learning, Grad-CAM, React, PHP, or a section name.</span>
        </div>
      `;
      return;
    }

    if (activeIndex < 0 || activeIndex >= visibleItems.length) {
      activeIndex = 0;
    }

    const groups = new Map();
    visibleItems.forEach((item, idx) => {
      if (!groups.has(item.group)) groups.set(item.group, []);
      groups.get(item.group).push({ item, idx });
    });

    let html = "";
    groups.forEach((entries, groupName) => {
      html += `<div class="cmdk-group-label">${escapeHtml(groupName)}</div>`;
      entries.forEach(({ item, idx }) => {
        const isActive = idx === activeIndex;
        html += `
          <button
            type="button"
            class="cmdk-item ${isActive ? "is-active" : ""}"
            role="option"
            aria-selected="${isActive ? "true" : "false"}"
            data-cmdk-index="${idx}"
          >
            <span class="cmdk-item-icon" aria-hidden="true">${iconSvg(item.icon)}</span>
            <span class="cmdk-item-text">
              <strong>${escapeHtml(item.title)}</strong>
              <small>${escapeHtml(item.subtitle)}</small>
            </span>
            ${item.badge ? `<span class="cmdk-item-badge">${escapeHtml(item.badge)}</span>` : ""}
          </button>
        `;
      });
    });

    listEl.innerHTML = html;
  };

  const updateActiveSelection = (newIndex) => {
    if (visibleItems.length === 0) return;
    activeIndex = (newIndex + visibleItems.length) % visibleItems.length;

    const buttons = listEl.querySelectorAll(".cmdk-item");
    buttons.forEach((btn) => {
      const idx = Number(btn.dataset.cmdkIndex);
      const selected = idx === activeIndex;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-selected", selected ? "true" : "false");
      if (selected) {
        btn.scrollIntoView({ block: "nearest" });
      }
    });
  };

  const openPalette = () => {
    isOpen = true;
    activeIndex = 0;
    input.value = "";
    renderList();
    backdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => input.focus());
  };

  const closePalette = () => {
    if (!isOpen) return;
    isOpen = false;
    backdrop.classList.add("hidden");
    document.body.style.overflow = "";
  };

  const executeActive = () => {
    if (activeIndex < 0 || activeIndex >= visibleItems.length) return;
    visibleItems[activeIndex].action();
  };

  // Triggers
  const closeBtn = document.getElementById("cmdkCloseBtn");
  closeBtn?.addEventListener("click", closePalette);

  triggerBtn?.addEventListener("click", () => {
    if (isOpen) {
      closePalette();
    } else {
      openPalette();
    }
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (isOpen) {
        closePalette();
      } else {
        openPalette();
      }
      return;
    }

    if (!isOpen) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closePalette();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      updateActiveSelection(activeIndex + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      updateActiveSelection(activeIndex - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeActive();
    }
  });

  input.addEventListener("input", () => {
    activeIndex = 0;
    renderList();
  });

  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) {
      closePalette();
    }
  });

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".cmdk-item");
    if (!btn) return;
    const idx = Number(btn.dataset.cmdkIndex);
    if (visibleItems[idx]) {
      visibleItems[idx].action();
    }
  });

  listEl.addEventListener("mousemove", (e) => {
    const btn = e.target.closest(".cmdk-item");
    if (!btn) return;
    const idx = Number(btn.dataset.cmdkIndex);
    if (idx !== activeIndex) {
      updateActiveSelection(idx);
    }
  });
})();
