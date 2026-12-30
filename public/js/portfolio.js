(() => {
  // 1. Project Case Study Data (injected from Laravel PortfolioData)
  const projects = Array.isArray(window.__PORTFOLIO_PROJECTS__)
    ? window.__PORTFOLIO_PROJECTS__
    : [];

  // 2. Floating Nav Active State on Scroll + Smooth-Scroll Click Lock + Hero Entrance Replay
  const navPills = document.querySelectorAll(".nav-pill");
  const sections = ["home", "about", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let navLockId = null;
  let navLockIdleTimer = 0;
  let navLockMaxTimer = 0;

  const setActiveNav = (id) => {
    navPills.forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.section === id);
    });
  };

  const clearNavLock = () => {
    navLockId = null;
    window.clearTimeout(navLockIdleTimer);
    window.clearTimeout(navLockMaxTimer);
  };

  const lockActiveNav = (id) => {
    if (!id) return;
    navLockId = id;
    setActiveNav(id);
    window.clearTimeout(navLockIdleTimer);
    window.clearTimeout(navLockMaxTimer);
    // Unlock smoothly after scroll settles (or safety max 1.1s for long jumps)
    navLockIdleTimer = window.setTimeout(clearNavLock, 650);
    navLockMaxTimer = window.setTimeout(clearNavLock, 1100);
  };

  window.PortfolioNav = { lockActiveNav };

  const updateActiveNavOnScroll = () => {
    if (navLockId) {
      // Keep clicked pill locked while smooth scrolling; extend idle timer until scroll finishes
      window.clearTimeout(navLockIdleTimer);
      navLockIdleTimer = window.setTimeout(clearNavLock, 140);
      return;
    }

    const scrollBottom = window.innerHeight + window.scrollY;
    const docHeight = document.documentElement.scrollHeight;
    if (docHeight - scrollBottom < 80) {
      setActiveNav("contact");
      return;
    }

    const anchorY = window.innerHeight * 0.35;
    let currentId = sections[0]?.id || "home";
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= anchorY) {
        currentId = sec.id;
      }
    }
    setActiveNav(currentId);
  };

  window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
  window.addEventListener("scrollend", () => {
    if (navLockId) clearNavLock();
  }, { passive: true });
  // Immediately release lock if user starts manual scrolling mid-flight
  window.addEventListener("wheel", () => {
    if (navLockId) clearNavLock();
  }, { passive: true });
  window.addEventListener("touchmove", () => {
    if (navLockId) clearNavLock();
  }, { passive: true });

  updateActiveNavOnScroll();

  const heroSection = document.getElementById("home");
  let wasHeroOut = false;

  const replayHeroAnimation = () => {
    if (!heroSection) return;
    heroSection.classList.remove("is-animated");
    void heroSection.offsetWidth;
    heroSection.classList.add("is-animated");
  };

  if (heroSection && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio === 0) {
            wasHeroOut = true;
            heroSection.classList.remove("is-animated");
          } else if (entry.intersectionRatio >= 0.22 && wasHeroOut) {
            wasHeroOut = false;
            replayHeroAnimation();
          }
        }
      },
      { threshold: [0, 0.22] }
    );
    heroObserver.observe(heroSection);
  }

  navPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      lockActiveNav(pill.dataset.section);
      if (pill.dataset.section === "home" && window.scrollY < 120) {
        replayHeroAnimation();
      }
    });
  });

  // 3. Project Category Filter
  const filterPills = document.querySelectorAll(".filter-pill");
  const projectCards = document.querySelectorAll(".project-card");

  filterPills.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterPills.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;

      projectCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // 4. Project Case Study Modal
  const projectModal = document.getElementById("projectModal");
  const closeProjectModal = document.getElementById("closeProjectModal");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalMetrics = document.getElementById("modalMetrics");
  const modalDeliverables = document.getElementById("modalDeliverables");
  const modalProjectLink = document.getElementById("modalProjectLink");
  const modalInquireBtn = document.getElementById("modalInquireBtn");

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const openProject = (projectId) => {
    const item =
      projects.find((p) => String(p.id) === String(projectId)) ||
      projects[Number(projectId)];
    if (!item) return;

    modalCategory.textContent = item.category || item.subtitle || "";
    modalTitle.textContent = item.title || "";
    modalSummary.textContent = item.summary || "";
    modalDeliverables.textContent = item.deliverables || "";

    const metrics = Array.isArray(item.metrics) ? item.metrics : [];
    if (metrics.length > 0) {
      modalMetrics.classList.remove("hidden");
      modalMetrics.innerHTML = metrics
        .map(
          (m) =>
            `<div class="metric-box"><strong>${escapeHtml(m.value)}</strong><span>${escapeHtml(m.label)}</span></div>`
        )
        .join("");
    } else {
      modalMetrics.innerHTML = "";
      modalMetrics.classList.add("hidden");
    }

    if (modalProjectLink) {
      if (item.project_url) {
        modalProjectLink.href = item.project_url;
        modalProjectLink.classList.remove("hidden");
      } else {
        modalProjectLink.href = "#";
        modalProjectLink.classList.add("hidden");
      }
    }

    const slugLower = String(item.slug || "").toLowerCase();
    const titleLower = String(item.title || "").toLowerCase();
    const isNeuroVision = slugLower === "neurovision" || titleLower.includes("neurovision");
    const isBertopic = slugLower === "bertopic" || titleLower.includes("bertopic");

    if (isNeuroVision) {
      window.GradCamDemo?.show();
    } else {
      window.GradCamDemo?.hide();
    }

    if (isBertopic) {
      window.BertopicDemo?.show();
    } else {
      window.BertopicDemo?.hide();
    }

    window.ProjectArchitecture?.load(item);

    // Lightweight fire-and-forget project click analytics
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";
    fetch("/analytics/event", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-CSRF-TOKEN": csrfToken,
      },
      body: JSON.stringify({
        event_type: "project_click",
        target: item.title || item.slug || "",
      }),
      keepalive: true,
    }).catch(() => {});

    projectModal.classList.remove("hidden");
  };

  projectCards.forEach((card) => {
    const openHandler = () => openProject(card.dataset.projectId);
    card.addEventListener("click", openHandler);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHandler();
      }
    });
  });

  closeProjectModal?.addEventListener("click", () => {
    projectModal.classList.add("hidden");
    window.GradCamDemo?.hide();
    window.BertopicDemo?.hide();
    window.ProjectArchitecture?.reset();
  });

  // 5. Experience & Leadership Carousel (with smooth auto-slide to the left)
  const experienceSection = document.getElementById("experience");
  const track = document.getElementById("testimonialsTrack");
  const prevBtn = document.getElementById("prevTestimonial");
  const nextBtn = document.getElementById("nextTestimonial");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let slideIndex = 0;
  let autoSlideTimer = null;
  let isExpHovered = false;

  const getVisibleCount = () => {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 4;
  };

  const updateCarousel = () => {
    if (!track) return;
    const total = track.children.length;
    const visible = getVisibleCount();
    const maxIndex = Math.max(0, total - visible);
    slideIndex = Math.max(0, Math.min(slideIndex, maxIndex));

    const card = track.children[0];
    if (!card) return;
    const gap = 20;
    const offset = slideIndex * (card.getBoundingClientRect().width + gap);
    track.style.transform = `translateX(-${offset}px)`;
  };

  const stepLeft = () => {
    if (!track) return;
    const maxIndex = Math.max(0, track.children.length - getVisibleCount());
    if (maxIndex <= 0) return;
    slideIndex = slideIndex >= maxIndex ? 0 : slideIndex + 1;
    updateCarousel();
  };

  const stopAutoSlide = () => {
    if (autoSlideTimer) {
      window.clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  };

  const startAutoSlide = () => {
    if (reduceMotion || !track || isExpHovered || document.hidden) return;
    stopAutoSlide();
    autoSlideTimer = window.setInterval(stepLeft, 3800);
  };

  prevBtn?.addEventListener("click", () => {
    if (!track) return;
    const maxIndex = Math.max(0, track.children.length - getVisibleCount());
    slideIndex = slideIndex <= 0 ? maxIndex : slideIndex - 1;
    updateCarousel();
    startAutoSlide();
  });

  nextBtn?.addEventListener("click", () => {
    stepLeft();
    startAutoSlide();
  });

  experienceSection?.addEventListener("pointerenter", () => {
    isExpHovered = true;
    stopAutoSlide();
  });

  experienceSection?.addEventListener("pointerleave", () => {
    isExpHovered = false;
    startAutoSlide();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoSlide();
    } else {
      startAutoSlide();
    }
  });

  window.addEventListener("resize", updateCarousel);
  startAutoSlide();

  // 6. FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    trigger?.addEventListener("click", () => {
      const isOpen = item.classList.contains("active");
      faqItems.forEach((el) => {
        el.classList.remove("active");
        el.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("active");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  // 7. Contact Modal, Laravel POST /contact & Copy Email
  const contactModal = document.getElementById("contactModal");
  const openContactModalBtn = document.getElementById("openContactModal");
  const openContactModalHeroBtn = document.getElementById("openContactModalHero");
  const closeContactModalBtn = document.getElementById("closeContactModal");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const contactForm = document.getElementById("contactForm");
  const contactStatus = document.getElementById("contactStatus");

  const openContact = () => {
    contactStatus.textContent = "";
    contactModal.classList.remove("hidden");
  };

  openContactModalBtn?.addEventListener("click", openContact);
  openContactModalHeroBtn?.addEventListener("click", openContact);
  modalInquireBtn?.addEventListener("click", () => {
    projectModal.classList.add("hidden");
    openContact();
  });

  closeContactModalBtn?.addEventListener("click", () => {
    contactModal.classList.add("hidden");
  });

  copyEmailBtn?.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email || "mohtaufikfb923@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      contactStatus.textContent = `Email copied to clipboard: ${email}`;
    } catch {
      contactStatus.textContent = `Email: ${email}`;
    }
  });

  contactForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";
    const endpoint = contactForm.getAttribute("action") || "/contact";
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalLabel = submitBtn?.textContent || "Send Message";
    const formData = new FormData(contactForm);

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    contactStatus.textContent = "";

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "X-CSRF-TOKEN": csrfToken,
        },
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        contactStatus.textContent =
          data.message || "Thanks! Your inquiry has been received—I'll reply within 24h.";
        contactForm.reset();
        return;
      }

      const err = await res.json().catch(() => ({}));
      contactStatus.textContent =
        err.message || "Please check your inputs and try again.";
    } catch {
      contactStatus.textContent =
        "Unable to send right now. Please reach out via WhatsApp or copy my email above.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });

  const cleanupProjectModal = () => {
    window.GradCamDemo?.hide();
    window.BertopicDemo?.hide();
    window.ProjectArchitecture?.reset();
  };

  [projectModal, contactModal].forEach((modal) => {
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.add("hidden");
        if (modal === projectModal) cleanupProjectModal();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      projectModal?.classList.add("hidden");
      contactModal?.classList.add("hidden");
      cleanupProjectModal();
    }
  });

  // 8. Non-blocking page_view analytics (keeps SSR HTML instant)
  const scheduleAnalytics = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
  scheduleAnalytics(() => {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";
    if (!csrfToken) return;
    fetch("/analytics/event", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-CSRF-TOKEN": csrfToken,
      },
      body: JSON.stringify({ event_type: "page_view", target: "/" }),
      keepalive: true,
    }).catch(() => {});
  });
})();
