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

  // Elevation (in cellSize multiples) ONLY for active contribution days (level 1..4)
  // Level 0 renders as a whisper-clean micro-dot — zero bulky empty tiles!
  const PILLAR_HEIGHT_MULT = [0, 0.55, 1.05, 1.58, 2.15];

  // Clean 3D pillar palettes (top face, front extruded body, right bevel, glow)
  const PALETTE_DARK = [
    null,
    { top: "#4f8a1c", front: "#2c5012", side: "#1f3a0d", glow: "rgba(110, 185, 32, 0.22)" },
    { top: "#77bd1d", front: "#487c11", side: "#345b0c", glow: "rgba(139, 200, 32, 0.34)" },
    { top: "#9fe32b", front: "#639c16", side: "#497510", glow: "rgba(163, 220, 52, 0.45)" },
    { top: "#ccff57", front: "#88c422", side: "#669617", glow: "rgba(204, 255, 87, 0.58)" },
  ];

  const PALETTE_LIGHT = [
    null,
    { top: "#c7ea86", front: "#a1ca58", side: "#88b140", glow: "rgba(139, 200, 32, 0.16)" },
    { top: "#9bd62d", front: "#76ad18", side: "#5e8f10", glow: "rgba(119, 182, 20, 0.22)" },
    { top: "#6ea912", front: "#50800b", side: "#3d6407", glow: "rgba(92, 146, 16, 0.26)" },
    { top: "#3f7a0b", front: "#2c5907", side: "#1f4204", glow: "rgba(63, 122, 11, 0.28)" },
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
  const RESET_PAUSE_MS = 1000;

  let cellSize = 14;
  let cellGap = 4;
  let boardPadX = 12;
  let boardPadTop = 34;
  let boardPadBottom = 10;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Subtle 3D oblique extrusion offset for pillars (creates crisp 3D depth without distorting the clean grid)
  let sideDepthX = 3;
  let sideDepthY = 2;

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

  const cellCenter = (col, row) => {
    const step = cellSize + cellGap;
    return {
      x: boardPadX + col * step + cellSize * 0.5,
      y: boardPadTop + row * step + cellSize * 0.5,
    };
  };

  const samplePillarHeight = (col, row) => {
    const c0 = Math.max(0, Math.min(cols - 1, Math.floor(col)));
    const r0 = Math.max(0, Math.min(rows - 1, Math.floor(row)));
    const c1 = Math.max(0, Math.min(cols - 1, Math.ceil(col)));
    const r1 = Math.max(0, Math.min(rows - 1, Math.ceil(row)));
    const fc = col - Math.floor(col);
    const fr = row - Math.floor(row);

    const h00 = grid[r0]?.[c0]?.displayH ?? 0;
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
        const cell = grid[r][c];
        if (!cell) continue;
        cell.level = cell.baseLevel;
        cell.pop = 0;
        if (instantHeights || prefersReducedMotion) {
          cell.displayH = cellSize * PILLAR_HEIGHT_MULT[cell.level];
        }
      }
    }

    snake = [];
    for (let i = 0; i < SNAKE_LENGTH; i++) {
      snake.push({ row: 3, col: Math.max(0, SNAKE_LENGTH - 1 - i) });
    }
    prevSnake = snake.map((s) => ({ ...s }));
    particles = [];
    botAngle = 0;
    targetBotAngle = 0;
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
    const center = cellCenter(col, row);
    const ox = center.x;
    const oy = center.y - heightPx;
    const count = 9 + Math.min(5, level);
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = (0.95 + Math.random() * 1.9) * (cellSize / 12);
      particles.push({
        x: ox,
        y: oy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.72 - (1.0 + Math.random() * 1.4) * (cellSize / 12),
        size: 1.5 + Math.random() * 1.9,
        life: 1,
        decay: 0.036 + Math.random() * 0.024,
        bright: i % 3 === 0,
      });
    }
    if (particles.length > 90) {
      particles.splice(0, particles.length - 90);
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
    const dx = nextHead.col - snake[0].col;
    const dy = nextHead.row - snake[0].row;
    if (dx !== 0 || dy !== 0) {
      targetBotAngle = Math.atan2(dy, dx);
    }

    snake.unshift(nextHead);
    snake.pop();

    const cell = grid[nextHead.row]?.[nextHead.col];
    if (cell && cell.level > 0) {
      const eatenLevel = cell.level;
      const eatenH = cell.displayH || cellSize * PILLAR_HEIGHT_MULT[eatenLevel];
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

  const drawRoundedRect = (x, y, w, h, r) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  };

  const layoutCanvas = () => {
    const availableWidth = Math.max(280, stage.clientWidth);
    const minCell = 9.5;
    const gapRatio = 0.3;
    const rawStep = (availableWidth - 16) / (cols + (cols - 1) * gapRatio);

    if (rawStep < minCell) {
      cellSize = minCell;
      cellGap = 3.5;
    } else {
      cellGap = Math.max(3.5, Math.min(5.5, Math.round(rawStep * 0.25)));
      cellSize = Math.floor((availableWidth - 16 - (cols - 1) * cellGap) / cols);
      cellSize = Math.max(minCell, Math.min(17, cellSize));
    }

    sideDepthX = Math.max(2.2, cellSize * 0.22);
    sideDepthY = Math.max(1.6, cellSize * 0.14);

    const maxPillarH = cellSize * PILLAR_HEIGHT_MULT[4];
    boardPadTop = Math.ceil(maxPillarH + cellSize * 0.85);
    boardPadBottom = Math.ceil(cellSize * 0.75);

    const totalGridW = cols * cellSize + (cols - 1) * cellGap + sideDepthX;
    const totalGridH = rows * cellSize + (rows - 1) * cellGap;

    const cssW = Math.max(availableWidth, Math.ceil(totalGridW + 16));
    const cssH = Math.ceil(totalGridH + boardPadTop + boardPadBottom);
    boardPadX = Math.max(8, Math.floor((cssW - totalGridW) * 0.5));

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r]?.[c];
        if (cell && (prefersReducedMotion || cell.displayH > 0)) {
          cell.displayH = cellSize * PILLAR_HEIGHT_MULT[cell.level];
        }
      }
    }
  };

  // Render an extruded 3D neon pillar rising vertically from its clean grid coordinate
  const drawNeonPillar = (x, y, size, h, level, isDark, isHovered, pop) => {
    const pal = (isDark ? PALETTE_DARK : PALETTE_LIGHT)[level];
    if (!pal) return;

    const pad = Math.max(0.5, size * 0.04);
    const w = size - pad * 2;
    const bx = x + pad;
    const by = y + pad;
    const topY = by - h;
    const radius = Math.max(2, w * 0.22);

    // Subtle soft ground shadow cast slightly down-right on the matrix floor
    ctx.save();
    ctx.fillStyle = isDark ? "rgba(0, 0, 0, 0.44)" : "rgba(20, 22, 19, 0.11)";
    drawRoundedRect(bx + sideDepthX * 0.85, by + sideDepthY * 0.9, w, w * 0.92, radius);
    ctx.fill();
    ctx.restore();

    // Right 3D oblique bevel face (connects top-right edge to base-right edge)
    ctx.beginPath();
    ctx.moveTo(bx + w - 0.5, topY + radius * 0.4);
    ctx.lineTo(bx + w + sideDepthX, topY + sideDepthY + radius * 0.4);
    ctx.lineTo(bx + w + sideDepthX, by + w - radius * 0.35 + sideDepthY);
    ctx.lineTo(bx + w - 0.5, by + w - radius * 0.35);
    ctx.closePath();
    ctx.fillStyle = pal.side;
    ctx.fill();

    // Front vertical extruded pillar body
    ctx.beginPath();
    ctx.moveTo(bx, topY + w * 0.5);
    ctx.lineTo(bx + w, topY + w * 0.5);
    ctx.lineTo(bx + w, by + w - radius * 0.35);
    ctx.quadraticCurveTo(bx + w, by + w, bx + w - radius * 0.5, by + w);
    ctx.lineTo(bx + radius * 0.5, by + w);
    ctx.quadraticCurveTo(bx, by + w, bx, by + w - radius * 0.35);
    ctx.closePath();
    ctx.fillStyle = pal.front;
    ctx.fill();

    // Illuminated top cap face
    ctx.save();
    if (isDark && level >= 3) {
      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = level === 4 ? 12 : 7;
    }
    drawRoundedRect(bx, topY, w, w, radius);
    ctx.fillStyle = pal.top;
    ctx.fill();
    ctx.restore();

    // Crisp specular top highlight rim
    drawRoundedRect(bx + 0.5, topY + 0.5, w - 1, w - 1, Math.max(1.5, radius - 0.4));
    ctx.strokeStyle = isHovered
      ? isDark ? "#ffffff" : "#141613"
      : pop > 0.05
        ? `rgba(218, 255, 115, ${Math.min(1, pop).toFixed(2)})`
        : isDark
          ? level === 4 ? "rgba(240, 255, 185, 0.7)" : "rgba(255, 255, 255, 0.16)"
          : "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = isHovered ? 1.5 : 0.9;
    ctx.stroke();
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

    const step = cellSize + cellGap;
    const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark";
    const elapsedSinceReset = (now - cycleStartedAt) * 0.001;
    const dotRadius = Math.max(1.7, cellSize * 0.16);

    // 1. Pass 1 — Subtle precision micro-dot matrix on the floor (empty days stay super airy & clean)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (!cell) continue;

        const cx = boardPadX + c * step + cellSize * 0.5;
        const cy = boardPadTop + r * step + cellSize * 0.5;
        const isHovered = hoveredCell && hoveredCell.row === r && hoveredCell.col === c;

        ctx.beginPath();
        ctx.arc(cx, cy, isHovered && cell.level === 0 ? dotRadius * 1.85 : dotRadius, 0, Math.PI * 2);
        if (cell.pop > 0.04 && cell.level === 0) {
          ctx.fillStyle = isDarkTheme
            ? `rgba(198, 255, 79, ${(0.25 + cell.pop * 0.75).toFixed(2)})`
            : `rgba(119, 182, 20, ${(0.3 + cell.pop * 0.65).toFixed(2)})`;
          cell.pop = Math.max(0, cell.pop - 0.055);
        } else if (isHovered && cell.level === 0) {
          ctx.fillStyle = isDarkTheme ? "#e8f2e4" : "#141613";
        } else {
          ctx.fillStyle = isDarkTheme
            ? "rgba(210, 228, 202, 0.14)"
            : "rgba(20, 22, 19, 0.13)";
        }
        ctx.fill();
      }
    }

    // 2. Pass 2 — 3D Extruded Neon Pillars drawn top-row -> bottom-row so front pillars cleanly overlap behind ones
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (!cell) continue;

        const baseTarget = cellSize * PILLAR_HEIGHT_MULT[cell.level];
        const waveReady = prefersReducedMotion || elapsedSinceReset > c * 0.01 + r * 0.018;
        const breathe =
          !prefersReducedMotion && cell.level >= 2
            ? Math.sin(now * 0.0024 + c * 0.3 + r * 0.6) * cellSize * 0.06 * (cell.level / 4)
            : 0;
        const targetH = waveReady ? Math.max(0, baseTarget + breathe) : 0;

        if (prefersReducedMotion) {
          cell.displayH = baseTarget;
        } else {
          cell.displayH += (targetH - cell.displayH) * 0.18;
        }

        if (cell.displayH > 0.6 || cell.level > 0) {
          const x = boardPadX + c * step;
          const y = boardPadTop + r * step;
          const isHovered = hoveredCell && hoveredCell.row === r && hoveredCell.col === c;
          const drawLevel = cell.level > 0 ? cell.level : 1;
          drawNeonPillar(x, y, cellSize, cell.displayH, drawLevel, isDarkTheme, isHovered, cell.pop);
          if (cell.pop > 0 && cell.level > 0) {
            cell.pop = Math.max(0, cell.pop - 0.055);
          }
        }
      }
    }

    // 3. Draw 3D neon eat-burst sparks
    if (!prefersReducedMotion && particles.length > 0) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.93;
        p.vy = p.vy * 0.93 + 0.068;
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

    // 4. Draw Cyber Serpent / Digital Dragon gliding over the micro-dot matrix & climbing 3D neon pillars
    if (!prefersReducedMotion && snake.length > 0) {
      const angleDiff =
        ((targetBotAngle - botAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      botAngle += angleDiff * 0.28;
      if (eatFlash > 0) eatFlash = Math.max(0, eatFlash - 0.08);

      const pts = snake.map((cur, idx) => {
        const prev = prevSnake[idx] || cur;
        const ic = prev.col + (cur.col - prev.col) * t;
        const ir = prev.row + (cur.row - prev.row) * t;
        const lift = samplePillarHeight(ic, ir);
        const bob = Math.sin(now * 0.008 - idx * 0.65) * (cellSize * 0.05);
        const cPos = cellCenter(ic, ir);
        return {
          x: cPos.x,
          y: cPos.y - lift - (lift > 2 ? cellSize * 0.14 : 0) + bob,
          gx: cPos.x,
          gy: cPos.y + 1,
          lift,
        };
      });

      // Soft contact shadow on the matrix floor when dragon elevates over a 3D pillar
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        if (p.lift < 2) continue;
        const ratio = 1 - i / pts.length;
        ctx.save();
        ctx.fillStyle = isDarkTheme
          ? `rgba(0, 0, 0, ${(0.22 + ratio * 0.22).toFixed(2)})`
          : `rgba(20, 22, 19, ${(0.1 + ratio * 0.12).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(p.gx, p.gy, cellSize * (0.28 + ratio * 0.18), cellSize * (0.14 + ratio * 0.08), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Tapered glowing spine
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
            ? `rgba(176, 244, 56, ${0.3 + ratio * 0.56})`
            : `rgba(20, 22, 19, ${0.26 + ratio * 0.62})`;
          ctx.lineWidth = Math.max(1.6, cellSize * (0.18 + ratio * 0.3));
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        }
      }

      // Diamond cyber-scale body segments
      for (let i = pts.length - 1; i >= 1; i--) {
        const pt = pts[i];
        const nextPt = pts[i - 1];
        const segAngle = Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x);
        const ratio = 1 - i / pts.length;
        const len = cellSize * (0.34 + ratio * 0.34);
        const wid = cellSize * (0.2 + ratio * 0.24);
        const alpha = Math.max(0.4, 0.95 - i * 0.13);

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
          ctx.fillStyle = `rgba(15, 24, 15, ${Math.min(1, alpha + 0.15)})`;
          ctx.shadowColor = "rgba(184, 255, 60, 0.58)";
          ctx.shadowBlur = 7;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = `rgba(196, 255, 77, ${alpha})`;
          ctx.lineWidth = Math.max(1.0, cellSize * 0.085);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(20, 22, 19, ${alpha})`;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(len * 0.55, 0);
          ctx.lineTo(-len * 0.35, 0);
          ctx.strokeStyle = `rgba(163, 220, 52, ${alpha})`;
          ctx.lineWidth = Math.max(1.1, cellSize * 0.11);
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.restore();
      }

      // Cyber Serpent Head
      const head = pts[0];
      const s = cellSize;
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

      // Swept horns
      ctx.save();
      ctx.fillStyle = isDarkTheme ? "#c4ff4d" : "#77b614";
      ctx.shadowColor = isDarkTheme
        ? "rgba(196, 255, 77, 0.85)"
        : "rgba(119, 182, 20, 0.35)";
      ctx.shadowBlur = isDarkTheme ? 8 : 3;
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

      // Head silhouette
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
        ? `rgba(196, 255, 77, ${0.8 + eatFlash * 0.2})`
        : "rgba(119, 182, 20, 0.42)";
      ctx.shadowBlur = isDarkTheme ? 13 + eatFlash * 6 : 7;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = isDarkTheme ? "#c4ff4d" : "#8bc820";
      ctx.lineWidth = Math.max(1.2, s * 0.105);
      ctx.lineJoin = "round";
      ctx.stroke();

      // Crown ridge
      ctx.beginPath();
      ctx.moveTo(s * 0.38, 0);
      ctx.lineTo(-s * 0.34, 0);
      ctx.strokeStyle = isDarkTheme
        ? "rgba(196, 255, 77, 0.55)"
        : "rgba(163, 220, 52, 0.65)";
      ctx.lineWidth = Math.max(1.0, s * 0.08);
      ctx.lineCap = "round";
      ctx.stroke();

      // Glowing slanted eyes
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

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const step = cellSize + cellGap;

    const col = Math.floor((mx - boardPadX) / step);
    let cell = null;

    // Check elevated pillars in this column front-to-back first
    if (col >= 0 && col < cols) {
      for (let r = rows - 1; r >= 0; r--) {
        const candidate = grid[r]?.[col];
        if (!candidate) continue;
        const baseY = boardPadTop + r * step;
        const topY = baseY - (candidate.displayH || 0);
        if (my >= topY - 2 && my <= baseY + cellSize + 2) {
          cell = candidate;
          break;
        }
      }
    }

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
