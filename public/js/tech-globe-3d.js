(() => {
  const stage = document.getElementById("techGlobeStage");
  const cloud = document.getElementById("techGlobeCloud");
  const bgCanvas = document.getElementById("techGlobeCanvas");
  if (!stage || !cloud) return;

  const nodes = Array.from(cloud.querySelectorAll(".tech-globe-node"));
  if (nodes.length === 0) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = bgCanvas ? bgCanvas.getContext("2d") : null;

  // Fibonacci lattice distribution on a unit 3D sphere for even coverage across all angles
  const count = nodes.length;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const items = nodes.map((el, i) => {
    const t = count > 1 ? i / (count - 1) : 0.5;
    // Slight polar compression keeps icons from stacking right on the top/bottom poles
    const y = (1 - 2 * t) * 0.9;
    const radial = Math.sqrt(Math.max(0.04, 1 - y * y));
    const theta = goldenAngle * i;
    return {
      el,
      category: el.dataset.category || "core",
      x: Math.cos(theta) * radial,
      y,
      z: Math.sin(theta) * radial,
      sx: 0,
      sy: 0,
      depth: 0.5,
    };
  });

  // 3 great-circle orbital wireframe rings that rotate in lockstep with the sphere
  const buildRing = (tiltX, tiltZ, segs = 72) => {
    const pts = [];
    const cx = Math.cos(tiltX);
    const sx = Math.sin(tiltX);
    const cz = Math.cos(tiltZ);
    const sz = Math.sin(tiltZ);
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      let x = Math.cos(a);
      let y = 0;
      let z = Math.sin(a);
      // Tilt around X
      const y1 = y * cx - z * sx;
      const z1 = y * sx + z * cx;
      // Tilt around Z
      const x2 = x * cz - y1 * sz;
      const y2 = x * sz + y1 * cz;
      pts.push({ x: x2, y: y2, z: z1 });
    }
    return pts;
  };

  const orbitRings = [
    buildRing(0.32, 0.14),
    buildRing(-0.78, 0.52),
    buildRing(1.08, -0.46),
  ];

  // Rodrigues vector rotation around an arbitrary normalized axis (ax, ay, az) by angle
  const rotateVec = (p, ax, ay, az, angle) => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const t = 1 - c;
    const dot = p.x * ax + p.y * ay + p.z * az;
    const cx = ay * p.z - az * p.y;
    const cy = az * p.x - ax * p.z;
    const cz = ax * p.y - ay * p.x;
    const nx = p.x * c + cx * s + ax * dot * t;
    const ny = p.y * c + cy * s + ay * dot * t;
    const nz = p.z * c + cz * s + az * dot * t;
    p.x = nx;
    p.y = ny;
    p.z = nz;
  };

  const rotateScene = (dxAngle, dyAngle) => {
    // dxAngle rotates around Y axis (horizontal spin), dyAngle around X axis (vertical pitch)
    const mag = Math.hypot(dxAngle, dyAngle);
    if (mag < 1e-6) return;
    const ax = -dyAngle / mag;
    const ay = dxAngle / mag;
    const az = 0;

    for (let i = 0; i < items.length; i++) {
      rotateVec(items[i], ax, ay, az, mag);
    }
    for (let r = 0; r < orbitRings.length; r++) {
      const ring = orbitRings[r];
      for (let i = 0; i < ring.length; i++) {
        rotateVec(ring[i], ax, ay, az, mag);
      }
    }
  };

  // Slight initial aesthetic tilt so the sphere starts angled dynamically
  rotateScene(0.45, -0.22);

  let stageW = 600;
  let stageH = 420;
  let rx = 220;
  let ry = 155;
  let rz = 180;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const measure = () => {
    const rect = stage.getBoundingClientRect();
    stageW = Math.max(260, rect.width || stage.clientWidth || 600);
    stageH = Math.max(280, rect.height || stage.clientHeight || 400);

    const isMobile = stageW < 640;
    const baseR = isMobile
      ? Math.min(stageW * 0.37, stageH * 0.36, 148)
      : Math.min(stageW * 0.28, stageH * 0.41, 205);

    rx = isMobile ? baseR * 1.08 : Math.min(baseR * 1.48, stageW * 0.39);
    ry = baseR * 0.88;
    rz = baseR * 0.96;

    if (bgCanvas && ctx) {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      bgCanvas.width = Math.round(stageW * dpr);
      bgCanvas.height = Math.round(stageH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };

  // Smooth orbital velocity with inertia + pointer drag
  const BASE_VEL_X = 0.0044;
  const BASE_VEL_Y = 0.00075;
  let velX = BASE_VEL_X;
  let velY = BASE_VEL_Y;
  let isDragging = false;
  let isHoveringNode = false;
  let activePointerId = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let isVisible = true;
  let rafId = null;

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isDragging = true;
    activePointerId = e.pointerId;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    stage.classList.add("is-dragging");
    if (e.pointerType === "mouse") {
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {}
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging || e.pointerId !== activePointerId) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    const sensitivity = e.pointerType === "touch" ? 0.0072 : 0.0056;
    const spinX = dx * sensitivity;
    // On touch devices, keep vertical pitch gentler so page pan-y stays effortless
    const spinY = e.pointerType === "touch" ? dy * sensitivity * 0.35 : dy * sensitivity;

    rotateScene(spinX, spinY);
    velX = spinX * 0.85;
    velY = spinY * 0.85;

    if (prefersReducedMotion) {
      drawFrame(false);
    }
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) {
      return;
    }
    isDragging = false;
    activePointerId = null;
    stage.classList.remove("is-dragging");
  };

  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  nodes.forEach((node) => {
    node.addEventListener("pointerenter", () => {
      isHoveringNode = true;
    });
    node.addEventListener("pointerleave", () => {
      isHoveringNode = false;
    });
  });

  const drawWireframe = (isDark) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, stageW, stageH);

    const cx = stageW * 0.5;
    const cy = stageH * 0.5;
    const fov = 760;

    // Soft glowing spherical core backdrop
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry) * 1.08);
    if (isDark) {
      grad.addColorStop(0, "rgba(163, 220, 52, 0.14)");
      grad.addColorStop(0.45, "rgba(119, 182, 20, 0.06)");
      grad.addColorStop(1, "rgba(10, 14, 10, 0)");
    } else {
      grad.addColorStop(0, "rgba(139, 200, 32, 0.16)");
      grad.addColorStop(0.48, "rgba(139, 200, 32, 0.05)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(rx, ry) * 1.08, 0, Math.PI * 2);
    ctx.fill();

    // Rotating 3D orbital rings
    for (let r = 0; r < orbitRings.length; r++) {
      const ring = orbitRings[r];
      ctx.beginPath();
      for (let i = 0; i <= ring.length; i++) {
        const p = ring[i % ring.length];
        const persp = fov / (fov - p.z * rz);
        const px = cx + p.x * rx * 1.05 * persp;
        const py = cy + p.y * ry * 1.05 * persp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = isDark
        ? r === 0 ? "rgba(163, 220, 52, 0.18)" : "rgba(255, 255, 255, 0.065)"
        : r === 0 ? "rgba(103, 163, 15, 0.22)" : "rgba(20, 22, 19, 0.075)";
      ctx.lineWidth = r === 0 ? 1.2 : 0.9;
      ctx.stroke();
    }

    // Subtle constellation links between nearby front-hemisphere nodes
    ctx.lineWidth = 0.85;
    for (let i = 0; i < items.length; i++) {
      const a = items[i];
      if (a.z < 0.08) continue;
      for (let j = i + 1; j < items.length; j++) {
        const b = items[j];
        if (b.z < 0.08) continue;
        const dist3 = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        if (dist3 < 0.68) {
          const alpha = (1 - dist3 / 0.68) * Math.min(a.depth, b.depth) * (isDark ? 0.24 : 0.22);
          ctx.strokeStyle = isDark
            ? `rgba(176, 240, 56, ${alpha.toFixed(3)})`
            : `rgba(100, 156, 16, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }
    }
  };

  const drawFrame = (advancePhysics = true) => {
    if (advancePhysics && !isDragging) {
      const targetVx = isHoveringNode ? BASE_VEL_X * 0.28 : BASE_VEL_X;
      const targetVy = isHoveringNode ? BASE_VEL_Y * 0.25 : BASE_VEL_Y;
      velX += (targetVx - velX) * 0.045;
      velY += (targetVy - velY) * 0.045;
      rotateScene(velX, velY);
    }

    const cx = stageW * 0.5;
    const cy = stageH * 0.5;
    const fov = 760;
    const isMobile = stageW < 640;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const persp = fov / (fov - item.z * rz);
      const px = item.x * rx * persp;
      const py = item.y * ry * persp;

      item.sx = cx + px;
      item.sy = cy + py;

      const depth = Math.max(0, Math.min(1, (item.z + 1) * 0.5));
      item.depth = depth;

      const scale = (isMobile ? 0.52 : 0.56) + depth * (isMobile ? 0.50 : 0.54);
      const opacity = 0.16 + Math.pow(depth, 1.45) * 0.84;
      const blurPx = depth > 0.62 ? 0 : ((0.62 - depth) / 0.62) * 3.2;

      const style = item.el.style;
      style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      style.opacity = opacity.toFixed(3);
      style.zIndex = String(Math.round(depth * 100));
      style.filter = blurPx > 0.18 ? `blur(${blurPx.toFixed(2)}px)` : "none";
      item.el.classList.toggle("is-front", depth > 0.66);
    }

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    drawWireframe(isDark);
  };

  const loop = () => {
    if (!isVisible) {
      rafId = null;
      return;
    }
    drawFrame(!prefersReducedMotion);
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  };

  const startLoop = () => {
    if (rafId !== null) return;
    if (prefersReducedMotion) {
      drawFrame(false);
      return;
    }
    rafId = requestAnimationFrame(loop);
  };

  measure();
  drawFrame(false);

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
      measure();
      drawFrame(false);
    });
    ro.observe(stage);
  } else {
    window.addEventListener("resize", () => {
      measure();
      drawFrame(false);
    });
  }

  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      },
      { rootMargin: "120px" }
    );
    io.observe(stage);
  }

  // Redraw wireframe promptly when theme switches between dark & light
  const mo = new MutationObserver(() => drawFrame(false));
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  startLoop();
})();
