/**
 * Projects Section 3D Enhancements:
 * 1. Interactive Cursor Spotlight across the dark #projects band
 * 2. 3D Coverflow Stage mode (Grid <-> 3D Stage toggle) with drag/swipe, arrows, dots & keyboard
 * 3. 3D Flip Cards (rotateY 180deg) for instant quick specs on the back face
 * 4. Animated 3D Filter transitions when switching All / AI & ML / Web & App
 */
(() => {
  const section = document.getElementById("projects");
  const grid = document.getElementById("projectsGrid");
  const viewBtns = document.querySelectorAll("[data-projects-view]");
  const filterPills = document.querySelectorAll(".filter-pill");
  const stageControls = document.getElementById("projectsStageControls");
  const prevBtn = document.getElementById("stagePrevBtn");
  const nextBtn = document.getElementById("stageNextBtn");
  const stageDots = document.getElementById("stageDots");
  const stageCounter = document.getElementById("stageCounter");

  if (!section || !grid) return;

  const allCards = Array.from(grid.querySelectorAll(".project-card"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let viewMode = "stage"; // Always 3D Coverflow Stage
  let activeStageIdx = 0;

  // ---------------------------------------------------------------------------
  // 1. Cursor Spotlight on dark #projects band
  // ---------------------------------------------------------------------------
  if (!reduceMotion && finePointer) {
    section.addEventListener(
      "pointermove",
      (e) => {
        const rect = section.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        section.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
        section.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
        section.classList.add("has-spotlight");
      },
      { passive: true }
    );

    section.addEventListener("pointerleave", () => {
      section.classList.remove("has-spotlight");
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 3D Flip Card Toggle (Quick Specs on Back Face)
  // ---------------------------------------------------------------------------
  grid.addEventListener(
    "click",
    (e) => {
      const flipBtn = e.target.closest('[data-flip-toggle="1"]');
      if (!flipBtn) return;
      e.preventDefault();
      e.stopPropagation();

      const card = flipBtn.closest(".project-card");
      if (!card) return;
      const willFlip = !card.classList.contains("is-flipped");

      // Unflip sibling cards for a tidy visual state
      allCards.forEach((c) => {
        if (c !== card) c.classList.remove("is-flipped");
      });

      card.classList.toggle("is-flipped", willFlip);
      if (viewMode === "grid") {
        card.style.transform = "";
      }
      card.classList.remove("tilt-3d-active");
      const backFace = card.querySelector(".project-face-back");
      backFace?.setAttribute("aria-hidden", willFlip ? "false" : "true");
    },
    true
  );

  // ---------------------------------------------------------------------------
  // 3. 3D Coverflow Stage Engine
  // ---------------------------------------------------------------------------
  const getVisibleCards = () =>
    allCards.filter((card) => !card.classList.contains("hidden"));

  const renderStageDots = (count) => {
    if (!stageDots) return;
    stageDots.innerHTML = Array.from({ length: count }, (_, i) => {
      const active = i === activeStageIdx;
      return `<button type="button" class="stage-dot ${active ? "is-active" : ""}" data-stage-dot="${i}" aria-label="Slide ${i + 1}" aria-selected="${active ? "true" : "false"}"></button>`;
    }).join("");
  };

  const layoutStage = () => {
    const visible = getVisibleCards();
    const count = visible.length;

    if (count === 0) {
      if (stageCounter) stageCounter.textContent = "0 / 0";
      if (stageDots) stageDots.innerHTML = "";
      return;
    }

    activeStageIdx = ((activeStageIdx % count) + count) % count;

    const isMobile = window.innerWidth <= 768;
    const stepX = isMobile ? 76 : 58;

    visible.forEach((card, i) => {
      // Shortest circular offset for smooth wrap-around
      let offset = i - activeStageIdx;
      if (count > 2) {
        if (offset > count / 2) offset -= count;
        if (offset < -count / 2) offset += count;
      }

      const abs = Math.abs(offset);
      card.classList.toggle("is-stage-center", offset === 0);
      card.classList.toggle("is-stage-far", abs > 2);

      if (offset !== 0) {
        card.classList.remove("is-flipped");
      }

      const tx = offset * stepX;
      // Keep center card at translateZ(0) and scale(1) so Chrome renders text & images at 100% native sharpness
      const tz = offset === 0 ? 0 : -Math.min(abs, 3) * 115;
      const ry = offset === 0 ? 0 : Math.max(-44, Math.min(44, -offset * 28));
      const sc = offset === 0 ? 1 : Math.max(0.68, 1 - abs * 0.14);
      const op = abs > 2 ? 0 : offset === 0 ? 1 : abs === 1 ? 0.76 : 0.34;

      card.style.zIndex = String(20 - abs * 4);
      card.style.opacity = String(op);
      card.style.pointerEvents = abs > 2 ? "none" : "auto";
      card.style.transform =
        offset === 0
          ? "translate(-50%, -50%)"
          : `translate(-50%, -50%) translateX(${tx}%) translateZ(${tz}px) rotateY(${ry}deg) scale(${sc.toFixed(3)})`;
    });

    if (stageCounter) {
      stageCounter.textContent = `${activeStageIdx + 1} / ${count}`;
    }
    renderStageDots(count);
  };

  const clearStageStyles = () => {
    allCards.forEach((card) => {
      card.classList.remove("is-stage-center", "is-stage-far");
      card.style.transform = "";
      card.style.opacity = "";
      card.style.zIndex = "";
      card.style.pointerEvents = "";
    });
  };

  const setViewMode = (mode) => {
    viewMode = mode === "stage" ? "stage" : "grid";
    const isStage = viewMode === "stage";

    grid.classList.toggle("is-stage-3d", isStage);
    stageControls?.classList.toggle("hidden", !isStage);

    viewBtns.forEach((btn) => {
      const active = btn.dataset.projectsView === viewMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    allCards.forEach((c) => {
      c.classList.remove("is-flipped", "is-filter-enter", "tilt-3d-active");
    });

    if (isStage) {
      activeStageIdx = 0;
      layoutStage();
    } else {
      clearStageStyles();
      animateGridEntrance();
    }
  };

  // Capture clicks on non-center cards in 3D Stage mode so clicking a side card focuses it first
  grid.addEventListener(
    "click",
    (e) => {
      if (viewMode !== "stage") return;
      if (e.target.closest('[data-flip-toggle="1"]')) return;
      const card = e.target.closest(".project-card");
      if (!card || card.classList.contains("is-stage-center")) return;

      e.preventDefault();
      e.stopPropagation();
      const visible = getVisibleCards();
      const idx = visible.indexOf(card);
      if (idx >= 0) {
        activeStageIdx = idx;
        layoutStage();
      }
    },
    true
  );

  viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => setViewMode(btn.dataset.projectsView));
  });

  prevBtn?.addEventListener("click", () => {
    activeStageIdx -= 1;
    layoutStage();
  });

  nextBtn?.addEventListener("click", () => {
    activeStageIdx += 1;
    layoutStage();
  });

  stageDots?.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-stage-dot]");
    if (!dot) return;
    activeStageIdx = Number(dot.dataset.stageDot);
    layoutStage();
  });

  // Drag / Swipe support in 3D Stage mode
  let dragStartX = null;
  grid.addEventListener("pointerdown", (e) => {
    if (viewMode !== "stage") return;
    if (e.target.closest("button")) return;
    dragStartX = e.clientX;
  });

  grid.addEventListener("pointerup", (e) => {
    if (viewMode !== "stage" || dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    dragStartX = null;
    if (Math.abs(dx) > 42) {
      activeStageIdx += dx < 0 ? 1 : -1;
      layoutStage();
    }
  });

  // Keyboard arrows when 3D Stage is visible in viewport
  document.addEventListener("keydown", (e) => {
    if (viewMode !== "stage") return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const rect = section.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.2;
    if (!inView) return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      activeStageIdx -= 1;
      layoutStage();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      activeStageIdx += 1;
      layoutStage();
    }
  });

  // ---------------------------------------------------------------------------
  // 4. Animated 3D Filter Transitions (syncs with portfolio.js filter clicks)
  // ---------------------------------------------------------------------------
  const animateGridEntrance = () => {
    if (reduceMotion) return;
    const visible = getVisibleCards();
    visible.forEach((card, i) => {
      card.classList.remove("is-filter-enter");
      void card.offsetWidth;
      card.style.setProperty("--enter-delay", `${Math.min(i * 45, 240)}ms`);
      card.classList.add("is-filter-enter");
      card.addEventListener(
        "animationend",
        () => card.classList.remove("is-filter-enter"),
        { once: true }
      );
    });
  };

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      // Run right after portfolio.js toggles .hidden on cards
      window.requestAnimationFrame(() => {
        allCards.forEach((c) => c.classList.remove("is-flipped"));
        if (viewMode === "stage") {
          activeStageIdx = 0;
          layoutStage();
        } else {
          animateGridEntrance();
        }
      });
    });
  });

  window.addEventListener(
    "resize",
    () => {
      if (viewMode === "stage") layoutStage();
    },
    { passive: true }
  );

  // Initialize directly in 3D Stage mode
  setViewMode("stage");
})();
