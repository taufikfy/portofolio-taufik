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

  // Map grid[row][col] -> { date, baseLevel, level }
  let grid = [];
  let activeCoords = [];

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

  // Light & Dark editorial palettes
  const LEVEL_COLORS_LIGHT = [
    "#e5e9e2", // 0 - empty
    "#d4f1a0", // 1 - low
    "#a3dc34", // 2 - medium
    "#77b614", // 3 - high
    "#3f7a0b", // 4 - very high
  ];

  const LEVEL_COLORS_DARK = [
    "#1c231b", // 0 - empty (dark charcoal-moss)
    "#284517", // 1 - low
    "#4d8216", // 2 - medium
    "#7ec01d", // 3 - high
    "#b4f13e", // 4 - very high
  ];

  const getLevelColors = () =>
    document.documentElement.getAttribute("data-theme") === "dark"
      ? LEVEL_COLORS_DARK
      : LEVEL_COLORS_LIGHT;

  const LEVEL_LABELS = [
    "No contributions",
    "Light activity",
    "Moderate activity",
    "High activity",
    "Very high activity",
  ];

  const SNAKE_LENGTH = 5;
  const STEP_MS = 95;
  const RESET_PAUSE_MS = 900;

  let cellSize = 14;
  let cellGap = 4;
  let boardPadX = 0;
  let boardPadY = 2;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let snake = [];
  let prevSnake = [];
  let targetQueue = [];
  let currentPath = [];
  let totalCycleSteps = 1;
  let completedSteps = 0;
  let lastStepAt = 0;
  let resetUntil = 0;
  let hoveredCell = null;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = prefersReducedMotion;

  const keyOf = (r, c) => `${r},${c}`;

  const buildWaypoints = () => {
    const remaining = activeCoords.map((p) => ({ ...p }));
    const ordered = [];

    // Scenic patrol waypoints ensure lively movement across the full calendar even when few cells are active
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

    // Fallback: ignore body collisions if completely boxed in
    if (blockedSet.size > 0) {
      return bfsPath(start, goal, new Set());
    }
    return [];
  };

  const resetCycle = () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c]) {
          grid[r][c].level = grid[r][c].baseLevel;
          grid[r][c].pop = 0;
        }
      }
    }

    snake = [];
    for (let i = 0; i < SNAKE_LENGTH; i++) {
      snake.push({ row: 3, col: Math.max(0, SNAKE_LENGTH - 1 - i) });
    }
    prevSnake = snake.map((s) => ({ ...s }));
    targetQueue = buildWaypoints();
    currentPath = [];

    // Estimate cycle length for smooth progress bar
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

  const stepSnake = (now) => {
    if (resetUntil > 0) {
      if (now >= resetUntil) {
        resetUntil = 0;
        resetCycle();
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
    snake.unshift(nextHead);
    snake.pop();

    const cell = grid[nextHead.row]?.[nextHead.col];
    if (cell && cell.level > 0) {
      cell.level = 0;
      cell.pop = 1;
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
    const minCell = 9;
    const gapRatio = 0.28;
    const rawStep = availableWidth / (cols + (cols - 1) * gapRatio);

    if (rawStep < minCell) {
      cellSize = minCell;
      cellGap = 3;
    } else {
      cellGap = Math.max(3, Math.min(5, Math.round(rawStep * 0.24)));
      cellSize = Math.floor((availableWidth - (cols - 1) * cellGap) / cols);
      cellSize = Math.max(minCell, Math.min(18, cellSize));
    }

    const totalGridW = cols * cellSize + (cols - 1) * cellGap;
    const totalGridH = rows * cellSize + (rows - 1) * cellGap;

    const cssW = Math.max(availableWidth, totalGridW);
    const cssH = totalGridH + boardPadY * 2;
    boardPadX = Math.max(0, Math.floor((cssW - totalGridW) / 2));

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const render = (now) => {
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
      resetCycle();
      lastStepAt = now;
    }

    const step = cellSize + cellGap;
    const radius = Math.max(2.5, cellSize * 0.24);
    const isDarkTheme = document.documentElement.getAttribute("data-theme") === "dark";
    const levelColors = getLevelColors();

    // Draw calendar grid
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = grid[r][c];
        if (!cell) continue;

        const x = boardPadX + c * step;
        const y = boardPadY + r * step;

        drawRoundedRect(x, y, cellSize, cellSize, radius);
        ctx.fillStyle = levelColors[cell.level] || levelColors[0];
        ctx.fill();

        if (cell.pop > 0) {
          ctx.strokeStyle = `rgba(139, 200, 32, ${cell.pop * 0.85})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          cell.pop = Math.max(0, cell.pop - 0.06);
        }

        if (hoveredCell && hoveredCell.row === r && hoveredCell.col === c) {
          ctx.strokeStyle = isDarkTheme ? "#f2f5ef" : "#141613";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    }

    // Draw smoothly interpolated snake (tail -> head)
    if (!prefersReducedMotion && snake.length > 0) {
      for (let i = snake.length - 1; i >= 0; i--) {
        const cur = snake[i];
        const prev = prevSnake[i] || cur;
        const interpCol = prev.col + (cur.col - prev.col) * t;
        const interpRow = prev.row + (cur.row - prev.row) * t;

        const cx = boardPadX + interpCol * step + cellSize / 2;
        const cy = boardPadY + interpRow * step + cellSize / 2;

        const scale = i === 0 ? 0.56 : Math.max(0.32, 0.52 - i * 0.045);
        const segR = cellSize * scale;

        ctx.beginPath();
        ctx.arc(cx, cy, segR, 0, Math.PI * 2);

        if (i === 0) {
          ctx.fillStyle = isDarkTheme ? "#c4ff4d" : "#141613";
          ctx.shadowColor = isDarkTheme
            ? "rgba(180, 255, 64, 0.88)"
            : "rgba(139, 200, 32, 0.55)";
          ctx.shadowBlur = isDarkTheme ? 14 : 10;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Bright core dot on snake head
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(2, segR * 0.42), 0, Math.PI * 2);
          ctx.fillStyle = isDarkTheme ? "#ffffff" : "#a3dc34";
          ctx.fill();
        } else {
          const alpha = Math.max(0.36, 0.92 - i * 0.13);
          if (isDarkTheme) {
            ctx.fillStyle = `rgba(176, 242, 58, ${alpha})`;
            ctx.shadowColor = "rgba(163, 220, 52, 0.38)";
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = `rgba(20, 22, 19, ${alpha})`;
            ctx.fill();
          }
        }
      }
    }

    requestAnimationFrame(render);
  };

  // Hover tooltip showing real GitHub date & activity level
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
    const row = Math.floor((my - boardPadY) / step);

    const cell = grid[row]?.[col];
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
      const left = Math.min(
        Math.max(12, e.clientX - stageRect.left),
        Math.max(12, stageRect.width - 12)
      );
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${Math.max(0, e.clientY - stageRect.top - 12)}px`;
    }
  });

  canvas.addEventListener("mouseleave", () => {
    hoveredCell = null;
    tooltip?.classList.add("hidden");
  });

  // Pause / resume toggle on LIVE SNAKE pill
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
  resetCycle();
  syncToggleUI();

  if (payload.source === "loading") {
    fetch("/github-contributions", { headers: { Accept: "application/json" } })
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (!live || !Array.isArray(live.cells) || live.cells.length === 0) return;
        hydratePayload(live);
        layoutCanvas();
        resetCycle();
      })
      .catch(() => {});
  }

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => layoutCanvas());
    ro.observe(stage);
  } else {
    window.addEventListener("resize", layoutCanvas);
  }

  requestAnimationFrame(render);
})();
