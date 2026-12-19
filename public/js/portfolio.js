(() => {
  // 1. Project Case Study Data (injected from Laravel PortfolioData)
  const projects = Array.isArray(window.__PORTFOLIO_PROJECTS__)
    ? window.__PORTFOLIO_PROJECTS__
    : [];

  // 2. Floating Nav Active State on Scroll + Hero Entrance Replay
  const navPills = document.querySelectorAll(".nav-pill");
  const sections = ["home", "about", "projects", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveNav = (id) => {
    navPills.forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.section === id);
    });
  };

  const updateActiveNavOnScroll = () => {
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
      setActiveNav(pill.dataset.section);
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

    const isNeuroVision =
      item.slug === "neurovision" ||
      String(item.title || "").toLowerCase().includes("neurovision");
    if (isNeuroVision) {
      window.GradCamDemo?.show();
    } else {
      window.GradCamDemo?.hide();
    }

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
  });

  // 5. Experience & Leadership Carousel
  const track = document.getElementById("testimonialsTrack");
  const prevBtn = document.getElementById("prevTestimonial");
  const nextBtn = document.getElementById("nextTestimonial");
  let slideIndex = 0;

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

  prevBtn?.addEventListener("click", () => {
    slideIndex -= 1;
    updateCarousel();
  });

  nextBtn?.addEventListener("click", () => {
    if (!track) return;
    const maxIndex = Math.max(0, track.children.length - getVisibleCount());
    slideIndex = slideIndex >= maxIndex ? 0 : slideIndex + 1;
    updateCarousel();
  });

  window.addEventListener("resize", updateCarousel);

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

  [projectModal, contactModal].forEach((modal) => {
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.classList.add("hidden");
        if (modal === projectModal) window.GradCamDemo?.hide();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      projectModal?.classList.add("hidden");
      contactModal?.classList.add("hidden");
      window.GradCamDemo?.hide();
    }
  });

  // 8. Custom Portrait Upload (Optional Photo Swap)
  const swapPhotoBtn = document.getElementById("swapPhotoBtn");
  const photoUploadInput = document.getElementById("photoUploadInput");
  const heroPortraitWrap = document.querySelector(".hero-portrait-wrap");
  const heroCustomPhoto = document.getElementById("heroCustomPhoto");

  const triggerUpload = () => photoUploadInput?.click();
  swapPhotoBtn?.addEventListener("click", triggerUpload);
  heroPortraitWrap?.addEventListener("click", triggerUpload);

  photoUploadInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const dataUrl = evt.target?.result;
      if (typeof dataUrl !== "string") return;
      if (heroCustomPhoto) heroCustomPhoto.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });

  // 9. Non-blocking page_view analytics (keeps SSR HTML instant)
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
