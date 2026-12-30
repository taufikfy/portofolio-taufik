/**
 * UI Polish Pack:
 * 1. Top Scroll Progress Bar (rAF-throttled scaleX)
 * 2. Staggered Scroll-Reveal choreography (IntersectionObserver)
 * 3. Subtle Magnetic CTA buttons on desktop fine pointers
 * 4. Light / Dark Mode Switcher with localStorage persistence
 */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ---------------------------------------------------------------------------
  // 1. Top Scroll Progress Bar
  // ---------------------------------------------------------------------------
  const progressBar = document.getElementById("scrollProgressBar");
  if (progressBar) {
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  // ---------------------------------------------------------------------------
  // 2. Light / Dark Theme Switcher
  // ---------------------------------------------------------------------------
  const themeBtn = document.getElementById("themeToggleBtn");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme, persist = false) => {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
      themeBtn.title = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#0e100d" : "#eff1ee");
    }
    if (persist) {
      try {
        localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
      } catch {
        /* ignore storage errors */
      }
    }
  };

  // Sync button state with initial <head> theme
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", false);

  themeBtn?.addEventListener("click", () => {
    const currentlyDark = document.documentElement.getAttribute("data-theme") === "dark";
    applyTheme(currentlyDark ? "light" : "dark", true);
  });

  // ---------------------------------------------------------------------------
  // 3. Staggered Scroll-Reveal Choreography
  // ---------------------------------------------------------------------------
  if (!reduceMotion && "IntersectionObserver" in window) {
    const groups = [
      ".about-top",
      ".about-bento .about-metric-card",
      ".expertise-header",
      ".expertise-grid .expertise-card",
      ".tech-stack-section, .github-contrib-panel",
      ".projects-headline, .projects-subrow",
      ".testimonials-header",
      ".testimonials-track .testimonial-card",
      ".faq-left",
      ".faq-list .faq-item",
      ".cta-banner",
    ];

    const targets = [];
    groups.forEach((selector) => {
      const nodes = document.querySelectorAll(selector);
      nodes.forEach((el, idx) => {
        el.classList.add("reveal-up");
        el.style.setProperty("--reveal-delay", `${Math.min(idx * 65, 260)}ms`);
        targets.push(el);
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
  }

  // ---------------------------------------------------------------------------
  // 4. Subtle Magnetic Pull on Primary CTA Buttons
  // ---------------------------------------------------------------------------
  if (!reduceMotion && finePointer) {
    const magneticBtns = document.querySelectorAll("#openContactModalHero, #openContactModal");
    magneticBtns.forEach((btn) => {
      btn.classList.add("is-magnetic");
      btn.addEventListener(
        "pointermove",
        (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
          const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
          btn.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
        },
        { passive: true }
      );
      btn.addEventListener("pointerleave", () => {
        btn.style.translate = "0px 0px";
      });
    });
  }
})();
