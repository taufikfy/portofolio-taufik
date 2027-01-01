(() => {
  const dataEl = document.getElementById("githubContributionsData");
  const canvas = document.getElementById("githubSnakeCanvas");
  const stage = document.getElementById("githubSnakeStage");
  const tooltip = document.getElementById("githubSnakeTooltip");
  const progressBar = document.getElementById("githubSnakeProgress");
  const toggleBtn = document.getElementById("githubSnakeToggle");
  const toggleLabel = document.getElementById("githubSnakeBadgeLabel");
  const totalEl = document.getElementById("githubContribTotal");

  if (!dataEl || !canvas || !stage) return;

  let payload;
  try {
    payload = JSON.parse(dataEl.textContent || "{}");
  } catch {
    return;
  }

  let cols = Number(payload.cols) || 53;
  let rows = Number(payload.rows) || 7;
  const rawCells = Array.isArray(payload.cells) ? payload.cells : [];
  if (rawCells.length === 0) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let grid = [];
  let activeCoords = [];
  let cycleStartedAt = performance.now();

  // Isometric 3D height multipliers per contribution intensity level (0..4)
  const LEVEL_HEIGHT_MULT = [0.14, 0.68, 1.32, 1.98, 2.66];

  // 3-face shading palettes (top, left-front, right-front) for Dark & Light mode
  const PALETTE_DARK = [
    { top: "#1e261d", left: "#151c14", right: "#10150f" }, // 0 - base pad
    { top: "#38631d", left: "#284914", right: "#1e370f" }, // 1 - low
    { top: "#62a619", left: "#487e11", right: "#365f0c" }, // 2 - medium
    { top: "#8fd924", left: "#6ba817", right: "#528211" }, // 3 - high
    { top: "#c6ff4f", left: "#95cf26", right: "#71a11a" }, // 4 - skyline peak
  ];

  const PALETTE_LIGHT = [
    { top: "#e3e8e0", left: "#d1d9cc", right: "#c0cab9" }, // 0 - base pad
    { top: "#c7ea86", left: "#a7d05f", right: "#8db846" }, // 1 - low
    { top: "#9bd62d", left: "#7eb61d", right: "#669813" }, // 2 - medium
    { top: "#6ea912", left: "#55870c", right: "#426c08" }, // 3 - high
    { top: "#427d0b", left: "#316007", right: "#244905" }, // 4 - skyline peak
  ];

  const LEVEL_LABELS = [
    "No contributions",
    "Light activity",
    "Moderate activity",
    "High activity",
    "Very high activity",
  ];

  const SNAKE_LENGTH = 5;
  const STEP_MS = 95;
  const RESET_PAUSE_MS = 1050;

  // Isometric basis & layout metrics
  let unit = 16;
  let ux = 14.4;
  let uy = 2.6;
  let rx = 9.0;
  let ry = 8.3;
  let originX = 80;
  let originY = 90;
  let plinthDepth = 8;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let snake = [];
  let prevSnake = [];
  let targetQueue = [];
  let particles = [];
  let botAngle = 0;
  let targetBotAngle = 0;
  let eatFlash = 0;
  let currentPath = [];
  let totalCycleSteps = 1;
  let completedSteps = 0;
  let lastStepAt = 0;
  let resetUntil = 0;
  let hoveredCell = null;
  let isVisible = true;
  let rafId = null;
  let hasAutoScrolledMobile = false;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = prefersReducedMotion;

  const keyOf = (r, c) => `${r},${c}`;

  const hydratePayload = (nextPayload) => {
    cols = Number(nextPayload.cols) || 53;
    rows = Number(nextPayload.rows) || 7;
    const cells = Array.isArray(nextPayload.cells) ? nextPayload.cells : [];
    grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    activeCoords = [];

    for (const cell of cells) {
      const r = Number(cell.row);
      const c = Number(cell.col);
      const level = Math.max(0, Math.min(4, Number(cell.level) || 0));
      if (r >= 0 && r < rows && c >= 0 && c < cols) {
        grid[r][c] = {
          row: r,
          col: c,
          date: String(cell.date || ""),
          baseLevel: level,
          level,
          displayH: 0,
          pop: 0,
        };
        if (level > 0) {
          activeCoords.push({ row: r, col: c });
        }
      }
    }

    if (totalEl && typeof nextPayload.total === "number" && nextPayload.total >= 0) {
      totalEl.textContent = `${nextPayload.total.toLocaleString("en-US")} contributions / yr`;
      totalEl.classList.remove("hidden");
    }
  };

  hydratePayload(payload);

  // Project 3D grid coordinates (col, row, heightPx) -> 2D screen coordinates
  const isoProject = (col, row, heightPx = 0) => ({
    x: originX + col * ux - row * rx,
    y: originY + col * uy + row * ry - heightPx,
  });

  // Sample interpolated rooftop elevation at fractional grid coordinate (col, row)
  const sampleSurfaceHeight = (col, row) => {
    const c0 = Math.max(0, Math.min(cols - 1, Math.floor(col)));
    const r0 = Math.max(0, Math.min(rows - 1, Math.floor(row)));
    const c1 = Math.max(0, Math.min(cols - 1, Math.ceil(col)));
    const r1 = Math.max(0, Math.min(rows - 1, Math.ceil(row)));
    const fc = col - Math.floor(col);
    const fr = row - Math.floor(row);

    const h00 = grid[r0]?.[c0]?.displayH ?? unit * LEVEL_HEIGHT_MULT[0];
    const h10 = grid[r0]?.[c1]?.displayH ?? h00;
    const h01 = grid[r1]?.[c0]?.displayH ?? h00;
    const h11 = grid[r1]?.[c1]?.displayH ?? h00;

    const top = h00 + (h10 - h00) * fc;
    const bot = h01 + (h11 - h01) * fc;
    return top + (bot - top) * fr;
  };

  const buildWaypoints = () => {
    const remaining = activeCoords.map((p) => ({ ...p }));
    const ordered = [];

    if (remaining.length < 18) {
      const patrolCols = [4, 12, 20, 28, 36, 44, Math.min(cols - 2, 50)];
      patrolCols.forEach((col, idx) => {
        const row = idx % 2 === 0 ? 1 : 5;
        if (grid[row]?.[col]) {
          remaining.push({ row, col, patrol: true });
        }
      });
    }

    let cur = { row: 3, col: 0 };
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = Math.abs(remaining[i].row - cur.row) + Math.abs(remaining[i].col - cur.col);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const next = remaining.splice(bestIdx, 1)[0];
      ordered.push(next);
      cur = next;
    }

    return ordered;
  };

  const bfsPath = (start, goal, blockedSet) => {
    if (start.row === goal.row && start.col === goal.col) return [];

    const queue = [start];
    const visited = new Set([keyOf(start.row, start.col)]);
    const parent = new Map();
    const dirs = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ];

    while (queue.length > 0) {
      const cur = queue.shift();
      for (const [dr, dc] of dirs) {
        const nr = cur.row + dr;
        const nc = cur.col + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const k = keyOf(nr, nc);
        if (visited.has(k)) continue;
        if (blockedSet.has(k) && !(nr === goal.row && nc === goal.col)) continue;

        visited.add(k);
        parent.set(k, cur);

        if (nr === goal.row && nc === goal.col) {
          const path = [];
          let step = { row: nr, col: nc };
          while (step && !(step.row === start.row && step.col === start.col)) {
            path.push(step);
            step = parent.get(keyOf(step.row, step.col));
          }
          return path.reverse();
        }
        queue.push({ row: nr, col: nc });
      }
    }

    if (blockedSet.size > 0) {
      return bfsPath(start, goal, new Set());
    }
    return [];
  };

  const resetCycle = (instantHeights = false) => {
    cycleStartedAt = performance.now();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c]) {
          grid[r][c].level = grid[r][c].baseLevel;
          grid[r][c].pop = 0;
          if (instantHeights || prefersReducedMotion) {
            grid[r][c].displayH = unit * LEVEL_HEIGHT_MULT[grid[r][c].level];
          }
        }
      }
    }

    snake = [];
    for (let i = 0; i < SNAKE_LENGTH; i++) {
      snake.push({ row: 3, col: Math.max(0, SNAKE_LENGTH - 1 - i) });
    }
    prevSnake = snake.map((s) => ({ ...s }));
    particles = [];
    botAngle = Math.atan2(uy, ux);
    targetBotAngle = botAngle;
    eatFlash = 0;
    targetQueue = buildWaypoints();
    currentPath = [];

    let est = 0;
    let cursor = snake[0];
    for (const wp of targetQueue) {
      est += Math.abs(wp.row - cursor.row) + Math.abs(wp.col - cursor.col);
      cursor = wp;
    }
    totalCycleSteps = Math.max(1, est);
    completedSteps = 0;

    if (progressBar) {
      progressBar.style.width = "0%";
    }
  };

  const spawnEatBurst = (row, col, level, heightPx) => {
    const pt = isoProject(col + 0.42, row + 0.42, heightPx + 2);
    const count = 9 + Math.min(5, level);
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (0.9 + Math.random() * 1.9) * (unit / 14);
      particles.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.65 - (1.2 + Math.random() * 1.7) * (unit / 14),
        size: 1.5 + Math.random() * 2.0,
        life: 1,
        decay: 0.032 + Math.random() * 0.024,
        bright: i % 3 === 0,
      });
    }
    if (particles.length > 96) {
      particles.splice(0, particles.length - 96);
    }
  };

  const stepSnake = (now) => {
    if (resetUntil > 0) {
      if (now >= resetUntil) {
        resetUntil = 0;
        resetCycle(false);
      }
      return;
    }

    while (currentPath.length === 0 && targetQueue.length > 0) {
      const nextTarget = targetQueue.shift();
      const blocked = new Set(snake.slice(0, -1).map((s) => keyOf(s.row, s.col)));
      currentPath = bfsPath(snake[0], nextTarget, blocked);
    }

    if (currentPath.length === 0) {
      if (progressBar) progressBar.style.width = "100%";
      resetUntil = now + RESET_PAUSE_MS;
      return;
    }

    prevSnake = snake.map((s) => ({ ...s }));
    const nextHead = currentPath.shift();
    const dc = nextHead.col - snake[0].col;
    const dr = nextHead.row - snake[0].row;
    if (dc !== 0 || dr !== 0) {
      // Compute projected 2D screen direction along isometric axes
      const screenDx = dc * ux - dr * rx;
      const screenDy = dc * uy + dr * ry;
      targetBotAngle = Math.atan2(screenDy, screenDx);
    }

    snake.unshift(nextHead);
    snake.pop();

    const cell = grid[nextHead.row]?.[nextHead.col];
    if (cell && cell.level > 0) {
      const eatenLevel = cell.level;
      const eatenH = cell.displayH || unit * LEVEL_HEIGHT_MULT[eatenLevel];
      cell.level = 0;
      cell.pop = 1;
      eatFlash = 1;
      spawnEatBurst(nextHead.row, nextHead.col, eatenLevel, eatenH);
    }

    completedSteps += 1;
    if (progressBar) {
      const pct = Math.min(100, Math.round((completedSteps / totalCycleSteps) * 100));
      progressBar.style.width = `${pct}%`;
    }
  };

  const layoutCanvas = () => {
    const availableWidth = Math.max(280, stage.clientWidth);
    const spanUnitsX = cols * 0.9 + rows * 0.56 + 1.4;
    const isNarrow = availableWidth < 580;
    const minUnit = isNarrow ? 11.4 : 12.6;
    const maxUnit = 19.2;

    unit = Math.max(minUnit, Math.min(maxUnit, (availableWidth - 28) / spanUnitsX));
    ux = unit * 0.9;
    uy = unit * 0.16;
    rx = unit * 0.56;
    ry = unit * 0.52;
    plinthDepth = Math.max(6, unit * 0.48);

    const maxTowerH = unit * LEVEL_HEIGHT_MULT[4];
    const padX = Math.max(14, unit * 0.95);
    const padTop = Math.max(16, unit * 1.15);
    const padBottom = Math.max(16, unit * 1.15);

    const gridW = cols * ux + rows * rx;
    const gridH = cols * uy + rows * ry;

    const cssW = Math.max(availableWidth, Math.ceil(gridW + padX * 2));
    const cssH = Math.ceil(gridH + maxTowerH + plinthDepth + padTop + padBottom);

    const extraX = Math.max(0, (cssW - (gridW + padX * 2)) * 0.5);
    originX = padX + extraX + rows * rx;
    originY = padTop + maxTowerH;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Sync heights smoothly if resized while static
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r]?.[c];
        if (cell && (prefersReducedMotion || cell.displayH > 0)) {
          cell.displayH = unit * LEVEL_HEIGHT_MULT[cell.level];
        }
      }
    }

    // On mobile horizontal-scroll view, start framed nicely near the active/recent skyline
    if (!hasAutoScrolledMobile && cssW > availableWidth + 24) {
      hasAutoScrolledMobile = true;
      stage.scrollLeft = Math.round((cssW - availableWidth) * 0.52);
    }
  };

  const fillQuad = (p0, p1, p2, p3, fillStyle, strokeStyle = null, lineWidth = 0.75) => {
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  };

  const drawPlinth = (isDark) => {
    const m = 0.46;
    const cMin = -m;
    const cMax = cols + m - 0.18;
    const rMin = -m;
    const rMax = rows + m - 0.18;

    const T0 = isoProject(cMin, rMin, 0);
    const T1 = isoProject(cMax, rMin, 0);
    const T2 = isoProject(cMax, rMax, 0);
    const T3 = isoProject(cMin, rMax, 0);

    const B1 = { x: T1.x, y: T1.y + plinthDepth };
    const B2 = { x: T2.x, y: T2.y + plinthDepth };
    const B3 = { x: T3.x, y: T3.y + plinthDepth };

    // Soft floating drop shadow beneath the 3D architectural slab
    ctx.save();
    ctx.shadowColor = isDark ? "rgba(0, 0, 0, 0.65)" : "rgba(20, 22, 19, 0.16)";
    ctx.shadowBlur = isDark ? 24 : 16;
    ctx.shadowOffsetY = isDark ? 10 : 7;
    fillQuad(
      { x: T0.x, y: T0.y + plinthDepth * 0.65 },
      { x: B1.x, y: B1.y + 1 },
      { x: B2.x, y: B2.y + 1 },
      { x: B3.x, y: B3.y + 1 },
      isDark ? "rgba(4, 7, 4, 0.55)" : "rgba(20, 22, 19, 0.08)"
    );
    ctx.restore();

    // Base plinth side skirts (front-left & front-right)
    fillQuad(
      T3,
      T2,
      B2,
      B3,
      isDark ? "#0d120c" : "#cfd7c9"
    );
    fillQuad(
      T1,
      T2,
      B2,
      B1,
      isDark ? "#080b07" : "#bec8b7"
    );

    // Top deck surface of the isometric plinth
    fillQuad(
      T0,
      T1,
      T2,
      T3,
      isDark ? "#131912" : "#ecefe9",
      isDark ? "rgba(163, 220, 52, 0.22)" : "rgba(20, 22, 19, 0.11)",
      1
    );

    // Subtle specular bevel along the front crest of the plinth
    ctx.beginPath();
    ctx.moveTo(T3.x, T3.y);
    ctx.lineTo(T2.x, T2.y);
    ctx.lineTo(T1.x, T1.y);
    ctx.strokeStyle = isDark ? "rgba(196, 255, 77, 0.18)" : "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  const drawTower = (cell, r, c, h, isDark, palette, isHovered) => {
    const s = 0.78; // crisp gap between adjacent 3D towers
    const c0 = c + 0.02;
    const r0 = r + 0.02;
    const c1 = c0 + s;
    const r1 = r0 + s;

    // Base corners (z = 0)
    const B1 = isoProject(c1, r0, 0);
    const B2 = isoProject(c1, r1, 0);
    const B3 = isoProject(c0, r1, 0);

    // Elevated top corners (z = h)
    const T0 = isoProject(c0, r0, h);
    const T1 = isoProject(c1, r0, h);
    const T2 = isoProject(c1, r1, h);
    const T3 = isoProject(c0, r1, h);

    const colors = palette[cell.level] || palette[0];

    // Front-left face (slightly brighter side light)
    fillQuad(T3, T2, B2, B3, colors.left);
    // Front-right face (deeper shadow side)
    fillQuad(T1, T2, B2, B1, colors.right);

    // Top diamond rooftop face
    let topStroke = null;
    let topStrokeW = 0.75;
    if (isHovered) {
      topStroke = isDark ? "#ffffff" : "#141613";
      topStrokeW = 1.6;
    } else if (cell.pop > 0.05) {
      topStroke = isDark
        ? `rgba(220, 255, 120, ${Math.min(1, cell.pop).toFixed(2)})`
        : `rgba(119, 182, 20, ${Math.min(1, cell.pop).toFixed(2)})`;
      topStrokeW = 1.5;
    } else if (isDark && cell.level >= 3) {
      topStroke = cell.level === 4 ? "rgba(235, 255, 165, 0.55)" : "rgba(186, 245, 76, 0.28)";
    } else if (!isDark && cell.level >= 2) {
      topStroke = "rgba(255, 255, 255, 0.34)";
    }

    fillQuad(T0, T1, T2, T3, colors.top, topStroke, topStrokeW);

    // Subtle neon roof flash right when eaten
    if (cell.pop > 0.05) {
      fillQuad(
        T0,
        T1,
        T2,
        T3,
        isDark
          ? `rgba(210, 255, 102, ${(cell.pop * 0.42).toFixed(3)})`
          : `rgba(163, 220, 52, ${(cell.pop * 0.45).toFixed(3)})`
      );
      cell.pop = Math.max(0, cell.pop - 0.055);
    }
  };

  const render = (now) => {
    if (!isVisible) {
      rafId = null;
      return;
    }

    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    ctx.clearRect(0, 0, cssW, cssH);

    let t = 1;
    if (!paused && resetUntil === 0) {
      if (lastStepAt === 0) lastStepAt = now;
      if (now - lastStepAt >= STEP_MS) {
        stepSnake(now);
        lastStepAt = now;
      }
      t = Math.min(1, Math.max(0, (now - lastStepAt) / STEP_MS));
    } else if (!paused && resetUntil > 0 && now >= resetUntil) {
      resetUntil = 0;
      resetCycle(false);
      lastStepAt = now;
    }

    const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark";
    const palette = isDarkTheme ? PALETTE_DARK : PALETTE_LIGHT;

    // 1. Draw floating 3D isometric platform plinth
    drawPlinth(isDarkTheme);

    // 2. Draw all 3D contribution towers strictly back-to-front (exact Painter's order)
    const elapsedSinceReset = (now - cycleStartedAt) * 0.001;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (!cell) continue;

        const baseTarget = unit * LEVEL_HEIGHT_MULT[cell.level];
        const waveReady = prefersReducedMotion || elapsedSinceReset > c * 0.011 + r * 0.02;
        const breathe =
          !prefersReducedMotion && cell.level >= 2
            ? Math.sin(now * 0.0023 + c * 0.32 + r * 0.65) * unit * 0.05 * (cell.level / 4)
            : 0;
        const targetH = waveReady ? Math.max(unit * 0.12, baseTarget + breathe) : unit * 0.12;

        if (prefersReducedMotion) {
          cell.displayH = baseTarget;
        } else {
          cell.displayH += (targetH - cell.displayH) * 0.17;
        }

        const isHovered = hoveredCell && hoveredCell.row === r && hoveredCell.col === c;
        drawTower(cell, r, c, cell.displayH, isDarkTheme, palette, isHovered);
      }
    }

    // 3. Draw 3D fountain neon eat-burst particles
    if (!prefersReducedMotion && particles.length > 0) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy = p.vy * 0.94 + 0.075; // subtle 3D gravity arc
        p.life -= p.decay;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = isDarkTheme
          ? p.bright ? "#ffffff" : "#c6ff4f"
          : p.bright ? "#141613" : "#67a30f";
        ctx.shadowColor = isDarkTheme
          ? "rgba(198, 255, 79, 0.9)"
          : "rgba(103, 163, 15, 0.45)";
        ctx.shadowBlur = isDarkTheme ? 8 : 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.9, p.size * p.life), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Draw Cyber Serpent / Digital Dragon gliding over the 3D skyline rooftops
    if (!prefersReducedMotion && snake.length > 0) {
      const angleDiff =
        ((targetBotAngle - botAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      botAngle += angleDiff * 0.28;
      if (eatFlash > 0) eatFlash = Math.max(0, eatFlash - 0.08);

      const s = unit * 0.86;
      const hoverLift = unit * 0.36;

      const pts = snake.map((cur, idx) => {
        const prev = prevSnake[idx] || cur;
        const ic = prev.col + (cur.col - prev.col) * t;
        const ir = prev.row + (cur.row - prev.row) * t;
        const surfaceH = sampleSurfaceHeight(ic, ir);
        const bob = Math.sin(now * 0.008 - idx * 0.7) * (unit * 0.06);
        const pos = isoProject(ic + 0.42, ir + 0.42, surfaceH + hoverLift + bob);
        const shadow = isoProject(ic + 0.42, ir + 0.42, surfaceH + 1);
        return { x: pos.x, y: pos.y, sx: shadow.x, sy: shadow.y };
      });

      // Projected rooftop contact shadows beneath the hovering dragon
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        const ratio = 1 - i / pts.length;
        ctx.save();
        ctx.fillStyle = isDarkTheme
          ? `rgba(0, 0, 0, ${(0.22 + ratio * 0.24).toFixed(2)})`
          : `rgba(20, 22, 19, ${(0.12 + ratio * 0.14).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, s * (0.28 + ratio * 0.22), s * (0.14 + ratio * 0.1), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Continuous tapered glowing spine
      if (pts.length > 1) {
        for (let i = pts.length - 1; i >= 1; i--) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const ratio = 1 - i / pts.length;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = isDarkTheme
            ? `rgba(176, 244, 56, ${0.32 + ratio * 0.56})`
            : `rgba(20, 22, 19, ${0.28 + ratio * 0.6})`;
          ctx.lineWidth = Math.max(1.8, s * (0.18 + ratio * 0.3));
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        }
      }

      // Cyber diamond-scale body segments
      for (let i = pts.length - 1; i >= 1; i--) {
        const pt = pts[i];
        const nextPt = pts[i - 1];
        const segAngle = Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x);
        const ratio = 1 - i / pts.length;
        const len = s * (0.34 + ratio * 0.34);
        const wid = s * (0.21 + ratio * 0.23);
        const alpha = Math.max(0.42, 0.96 - i * 0.12);

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(segAngle);
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(0, -wid);
        ctx.lineTo(-len * 0.9, 0);
        ctx.lineTo(0, wid);
        ctx.closePath();

        if (isDarkTheme) {
          ctx.fillStyle = `rgba(14, 23, 14, ${Math.min(1, alpha + 0.15)})`;
          ctx.shadowColor = "rgba(184, 255, 60, 0.58)";
          ctx.shadowBlur = 7;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = `rgba(196, 255, 77, ${alpha})`;
          ctx.lineWidth = Math.max(1.0, s * 0.085);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(20, 22, 19, ${alpha})`;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(len * 0.55, 0);
          ctx.lineTo(-len * 0.35, 0);
          ctx.strokeStyle = `rgba(163, 220, 52, ${alpha})`;
          ctx.lineWidth = Math.max(1.1, s * 0.11);
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.restore();
      }

      // Cyber Serpent / Digital Dragon Head
      const head = pts[0];
      const tongueFlick =
        eatFlash > 0.12 || Math.sin(now * 0.0065) > 0.91 ? 1 : 0;

      ctx.save();
      ctx.translate(head.x, head.y);
      ctx.rotate(botAngle);

      if (tongueFlick > 0) {
        const tLen = s * (0.48 + eatFlash * 0.25);
        const fork = s * 0.17;
        ctx.save();
        ctx.strokeStyle = isDarkTheme ? "#d9ff66" : "#6ea810";
        ctx.lineWidth = Math.max(1.0, s * 0.08);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s * 0.66, 0);
        ctx.lineTo(s * 0.66 + tLen * 0.65, 0);
        ctx.moveTo(s * 0.66 + tLen * 0.65, 0);
        ctx.lineTo(s * 0.66 + tLen, -fork);
        ctx.moveTo(s * 0.66 + tLen * 0.65, 0);
        ctx.lineTo(s * 0.66 + tLen, fork);
        ctx.stroke();
        ctx.restore();
      }

      // Swept-back cyber dragon horns
      ctx.save();
      ctx.fillStyle = isDarkTheme ? "#c4ff4d" : "#77b614";
      ctx.shadowColor = isDarkTheme
        ? "rgba(196, 255, 77, 0.85)"
        : "rgba(119, 182, 20, 0.35)";
      ctx.shadowBlur = isDarkTheme ? 9 : 3;
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, -s * 0.36);
      ctx.lineTo(-s * 0.86, -s * 0.64);
      ctx.lineTo(-s * 0.44, -s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, s * 0.36);
      ctx.lineTo(-s * 0.86, s * 0.64);
      ctx.lineTo(-s * 0.44, s * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Pointed polygonal head
      ctx.beginPath();
      ctx.moveTo(s * 0.78, 0);
      ctx.lineTo(s * 0.26, -s * 0.44);
      ctx.lineTo(-s * 0.36, -s * 0.48);
      ctx.lineTo(-s * 0.56, 0);
      ctx.lineTo(-s * 0.36, s * 0.48);
      ctx.lineTo(s * 0.26, s * 0.44);
      ctx.closePath();

      ctx.fillStyle = isDarkTheme ? "#101a10" : "#141613";
      ctx.shadowColor = isDarkTheme
        ? `rgba(196, 255, 77, ${0.82 + eatFlash * 0.18})`
        : "rgba(119, 182, 20, 0.44)";
      ctx.shadowBlur = isDarkTheme ? 14 + eatFlash * 6 : 7;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = isDarkTheme ? "#c4ff4d" : "#8bc820";
      ctx.lineWidth = Math.max(1.2, s * 0.105);
      ctx.lineJoin = "round";
      ctx.stroke();

      // Crown crest
      ctx.beginPath();
      ctx.moveTo(s * 0.38, 0);
      ctx.lineTo(-s * 0.34, 0);
      ctx.strokeStyle = isDarkTheme
        ? "rgba(196, 255, 77, 0.55)"
        : "rgba(163, 220, 52, 0.68)";
      ctx.lineWidth = Math.max(1.0, s * 0.08);
      ctx.lineCap = "round";
      ctx.stroke();

      // Slanted glowing eyes
      ctx.fillStyle =
        eatFlash > 0.3 ? "#ffffff" : isDarkTheme ? "#e8ff78" : "#b4f13e";
      ctx.shadowColor = isDarkTheme ? "#c4ff4d" : "#8bc820";
      ctx.shadowBlur = isDarkTheme ? 9 : 4;

      ctx.beginPath();
      ctx.moveTo(s * 0.34, -s * 0.14);
      ctx.lineTo(s * 0.04, -s * 0.3);
      ctx.lineTo(s * 0.02, -s * 0.15);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(s * 0.34, s * 0.14);
      ctx.lineTo(s * 0.04, s * 0.3);
      ctx.lineTo(s * 0.02, s * 0.15);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.restore();
    }

    rafId = requestAnimationFrame(render);
  };

  const startLoop = () => {
    if (rafId !== null) return;
    rafId = requestAnimationFrame(render);
  };

  const formatDate = (iso) => {
    if (!iso) return "";
    const parts = iso.split("-").map(Number);
    if (parts.length !== 3) return iso;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // Accurate 3D isometric picking: check nearest cell front-to-back accounting for tower height
  const pickCellAt = (mx, my) => {
    const det = ux * ry + uy * rx;
    if (Math.abs(det) < 1e-6) return null;

    // First test elevated towers front-to-back by testing their bounding diamond at top height
    for (let r = rows - 1; r >= 0; r--) {
      for (let c = cols - 1; c >= 0; c--) {
        const cell = grid[r]?.[c];
        if (!cell) continue;
        const h = cell.displayH || unit * LEVEL_HEIGHT_MULT[cell.level];
        const dx = mx - originX;
        const dy = my - (originY - h);
        const fc = (dx * ry + dy * rx) / det;
        const fr = (-dx * uy + dy * ux) / det;
        if (fc >= c && fc <= c + 0.85 && fr >= r && fr <= r + 0.85) {
          return cell;
        }
      }
    }

    // Fallback to base plane pick
    const dx = mx - originX;
    const dy = my - originY;
    const col = Math.floor((dx * ry + dy * rx) / det);
    const row = Math.floor((-dx * uy + dy * ux) / det);
    return grid[row]?.[col] || null;
  };

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cell = pickCellAt(mx, my);

    if (!cell) {
      hoveredCell = null;
      tooltip?.classList.add("hidden");
      return;
    }

    hoveredCell = cell;
    if (tooltip) {
      const label = LEVEL_LABELS[cell.baseLevel] || LEVEL_LABELS[0];
      tooltip.textContent = `${formatDate(cell.date)} · ${label}`;
      tooltip.classList.remove("hidden");
      const stageRect = stage.getBoundingClientRect();
      const halfTip = Math.min(stageRect.width * 0.45, Math.max(72, (tooltip.offsetWidth || 140) * 0.5 + 8));
      const left = Math.min(
        Math.max(halfTip, e.clientX - stageRect.left),
        Math.max(halfTip, stageRect.width - halfTip)
      );
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${Math.max(28, e.clientY - stageRect.top - 12)}px`;
    }
  });

  canvas.addEventListener("mouseleave", () => {
    hoveredCell = null;
    tooltip?.classList.add("hidden");
  });

  const syncToggleUI = () => {
    if (!toggleBtn || !toggleLabel) return;
    toggleBtn.setAttribute("aria-pressed", paused ? "true" : "false");
    toggleBtn.classList.toggle("is-paused", paused);
    toggleLabel.textContent = paused ? "PAUSED" : "LIVE SNAKE";
  };

  toggleBtn?.addEventListener("click", () => {
    paused = !paused;
    lastStepAt = performance.now();
    syncToggleUI();
  });

  layoutCanvas();
  resetCycle(false);
  syncToggleUI();

  if (payload.source === "loading") {
    fetch("/github-contributions", { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (!live || !Array.isArray(live.cells) || live.cells.length === 0) return;
        hydratePayload(live);
        layoutCanvas();
        resetCycle(false);
      })
      .catch(() => {});
  }

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => layoutCanvas());
    ro.observe(stage);
  } else {
    window.addEventListener("resize", layoutCanvas);
  }

  if (typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      },
      { rootMargin: "140px" }
    );
    io.observe(stage);
  }

  startLoop();
})();
