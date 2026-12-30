/**
 * Lightweight 3D Spatial Hero Parallax + Card 3D Tilt & Specular Sheen
 * - Layered spatial depth on Hero elements following mouse movement
 * - Smooth rAF-driven perspective tilt on .project-card, .about-metric-card, .expertise-card
 * - Automatically disabled on touch devices and prefers-reduced-motion
 */
(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (prefersReduced || !finePointer) return;

  // ---------------------------------------------------------------------------
  // 1. 3D Spatial Hero Parallax (Layered Depth)
  // ---------------------------------------------------------------------------
  const hero = document.getElementById("home");
  if (hero) {
    const layers = [
      { el: hero.querySelector(".hero-skyline"), depthX: -12, depthY: -5 },
      { el: hero.querySelector(".hero-headline-group"), depthX: -7, depthY: -5 },
      { el: hero.querySelector(".hero-portrait-wrap"), depthX: 9, depthY: 6 },
      { el: hero.querySelector(".hero-side-left"), depthX: 13, depthY: 8 },
      { el: hero.querySelector(".hero-side-right"), depthX: 13, depthY: 8 },
    ].filter((item) => item.el);

    if (layers.length > 0) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let rafId = 0;

      const tickHero = () => {
        rafId = 0;
        currentX += (targetX - currentX) * 0.1;
        currentY += (targetY - currentY) * 0.1;

        const settled =
          Math.abs(targetX - currentX) < 0.002 && Math.abs(targetY - currentY) < 0.002;

        layers.forEach(({ el, depthX, depthY }) => {
          const tx = (currentX * depthX).toFixed(2);
          const ty = (currentY * depthY).toFixed(2);
          el.style.setProperty("--spatial-x", `${tx}px`);
          el.style.setProperty("--spatial-y", `${ty}px`);
        });

        if (!settled) {
          rafId = window.requestAnimationFrame(tickHero);
        }
      };

      const scheduleHero = () => {
        if (!rafId) rafId = window.requestAnimationFrame(tickHero);
      };

      hero.classList.add("has-spatial-3d");

      hero.addEventListener(
        "pointermove",
        (e) => {
          const rect = hero.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
          targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
          scheduleHero();
        },
        { passive: true }
      );

      hero.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        scheduleHero();
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 3D Tilt + Dynamic Specular Sheen across ALL Tactile Portfolio Surfaces
  // ---------------------------------------------------------------------------
  const configs = [
    { selector: ".project-card", maxTilt: 7, lift: -6, perspective: 950 },
    { selector: ".about-metric-card", maxTilt: 5.5, lift: -4, perspective: 900 },
    { selector: ".expertise-card", maxTilt: 5, lift: -4, perspective: 900 },
    { selector: ".testimonial-card", maxTilt: 4.5, lift: -4, perspective: 920 },
    { selector: ".github-contrib-panel", maxTilt: 2.2, lift: -3, perspective: 1200 },
    { selector: ".cta-banner", maxTilt: 2.0, lift: -2, perspective: 1200 },
  ];

  const attachTilt = (el, { maxTilt, lift, perspective }) => {
    el.classList.add("tilt-3d");
    let rafId = 0;
    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;
    let hovering = false;

    const isBlocked = () =>
      el.classList.contains("is-flipped") ||
      el.classList.contains("is-filter-enter") ||
      Boolean(el.closest(".projects-grid.is-stage-3d"));

    const tick = () => {
      rafId = 0;
      if (isBlocked()) {
        hovering = false;
        currentRx = 0;
        currentRy = 0;
        el.classList.remove("tilt-3d-active");
        return;
      }

      const ease = hovering ? 0.18 : 0.12;
      currentRx += (targetRx - currentRx) * ease;
      currentRy += (targetRy - currentRy) * ease;

      const settled =
        !hovering && Math.abs(currentRx) < 0.04 && Math.abs(currentRy) < 0.04;

      if (settled) {
        currentRx = 0;
        currentRy = 0;
        el.style.transform = "";
        el.classList.remove("tilt-3d-active");
        return;
      }

      const ty = hovering ? lift : 0;
      el.style.transform =
        `perspective(${perspective}px) translateY(${ty}px) ` +
        `rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;

      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    el.addEventListener("pointerenter", () => {
      if (isBlocked()) return;
      hovering = true;
      el.classList.add("tilt-3d-active");
      schedule();
    });

    el.addEventListener(
      "pointermove",
      (e) => {
        if (isBlocked()) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        targetRy = (px - 0.5) * 2 * maxTilt;
        targetRx = -(py - 0.5) * 2 * maxTilt;

        el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        schedule();
      },
      { passive: true }
    );

    el.addEventListener("pointerleave", () => {
      if (isBlocked()) return;
      hovering = false;
      targetRx = 0;
      targetRy = 0;
      schedule();
    });
  };

  configs.forEach((cfg) => {
    document.querySelectorAll(cfg.selector).forEach((el) => attachTilt(el, cfg));
  });

  // ---------------------------------------------------------------------------
  // 3. Subtle Global Ambient Cursor Light Aura (Desktop fine pointer only)
  // ---------------------------------------------------------------------------
  const aura = document.createElement("div");
  aura.className = "cursor-ambient-glow";
  aura.setAttribute("aria-hidden", "true");
  document.body.appendChild(aura);

  let ax = window.innerWidth * 0.5;
  let ay = window.innerHeight * 0.35;
  let tx = ax;
  let ty = ay;
  let auraRaf = 0;

  const tickAura = () => {
    auraRaf = 0;
    ax += (tx - ax) * 0.12;
    ay += (ty - ay) * 0.12;
    aura.style.transform = `translate3d(${(ax - 210).toFixed(1)}px, ${(ay - 210).toFixed(1)}px, 0)`;
    if (Math.abs(tx - ax) > 0.5 || Math.abs(ty - ay) > 0.5) {
      auraRaf = window.requestAnimationFrame(tickAura);
    }
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      aura.classList.add("is-visible");
      if (!auraRaf) auraRaf = window.requestAnimationFrame(tickAura);
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    aura.classList.remove("is-visible");
  });
})();
