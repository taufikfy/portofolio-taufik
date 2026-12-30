/**
 * Hero 3D AI-Themed Moving Objects (Three.js)
 * Cleanly positioned in the open left & right flanks of the Hero — ZERO overlap with text or portrait:
 * 1. LEFT FLANK  — 3D Multi-Layer Neural Network (Input -> Hidden -> Output nodes + live firing signal pulses)
 * 2. RIGHT FLANK — 3D Deep Learning Tensor Cube (3x3x3 nested tensor lattice + counter-rotating glowing AI core)
 * 3. LOWER FLOOR — Subtle 3D Perspective Wave Grid
 * Theme-aware (automatically adapts crisp contrast for both Light Mode & Dark Mode),
 * smooth mouse parallax, paused off-screen / hidden tab, static for prefers-reduced-motion.
 */
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const hero = document.getElementById("home");
const mount = document.getElementById("heroNeural3d");

const supportsWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
};

if (hero && mount && supportsWebGL()) {
  import(THREE_URL)
    .then((THREE) => initHeroAi3D(THREE))
    .catch(() => {
      /* CDN blocked/offline: keep original CSS glow cleanly */
    });
}

function initHeroAi3D(THREE) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = window.matchMedia("(max-width: 768px)").matches;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.15, 7.8);

  // Studio Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  scene.add(new THREE.HemisphereLight(0xf6f8f4, 0x263416, 0.85));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const limeLight = new THREE.PointLight(0xa3dc34, 10, 18, 1.5);
  limeLight.position.set(0, 0.6, 3.5);
  scene.add(limeLight);

  const root = new THREE.Group();
  scene.add(root);

  // Theme-aware shared materials
  const isDarkTheme = () => document.documentElement.getAttribute("data-theme") === "dark";

  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x161a14,
    emissive: 0x365908,
    emissiveIntensity: 0.25,
    metalness: 0.55,
    roughness: 0.24,
  });

  const activeNodeMat = new THREE.MeshStandardMaterial({
    color: 0x9ae024,
    emissive: 0x77b614,
    emissiveIntensity: 0.75,
    metalness: 0.2,
    roughness: 0.2,
  });

  const synapseMat = new THREE.LineBasicMaterial({
    color: 0x1b2416,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });

  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0xd9ff70,
  });

  const tensorEdgeMat = new THREE.LineBasicMaterial({
    color: 0x1a2215,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });

  const tensorCoreMat = new THREE.MeshPhysicalMaterial({
    color: 0x8bc820,
    emissive: 0x5c8f0e,
    emissiveIntensity: 0.45,
    metalness: 0.2,
    roughness: 0.14,
    transmission: 0.45,
    transparent: true,
    opacity: 0.86,
  });

  const gridMat = new THREE.MeshBasicMaterial({
    color: 0x263119,
    wireframe: true,
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  });

  const syncThemePalette = () => {
    const dark = isDarkTheme();
    const compact = window.innerWidth <= 768;
    nodeMat.color.setHex(dark ? 0xe9f2e4 : 0x161a14);
    nodeMat.emissive.setHex(dark ? 0x6ea814 : 0x2b4508);
    nodeMat.emissiveIntensity = dark ? 0.55 : 0.24;

    synapseMat.color.setHex(dark ? 0xa3dc34 : 0x1a2215);
    synapseMat.opacity = dark ? (compact ? 0.44 : 0.36) : 0.32;

    tensorEdgeMat.color.setHex(dark ? 0xa3dc34 : 0x1a2215);
    tensorEdgeMat.opacity = dark ? (compact ? 0.44 : 0.36) : 0.3;

    pulseMat.color.setHex(dark ? 0xe8ff9c : 0xf4ffe0);

    gridMat.color.setHex(dark ? 0x9ae024 : 0x263119);
    gridMat.opacity = dark ? (compact ? 0.2 : 0.14) : (compact ? 0.11 : 0.075);
  };
  syncThemePalette();

  // Watch Light <-> Dark theme toggle live
  new MutationObserver(syncThemePalette).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  // ---------------------------------------------------------------------------
  // 1. LEFT FLANK OBJECT: 3D Multi-Layer Neural Network + Live Firing Pulses
  // ---------------------------------------------------------------------------
  const neuralGroup = new THREE.Group();
  const neuralPulses = [];

  {
    const layers = [
      { x: -0.58, count: 3, radius: 0.34 }, // Input layer
      { x: 0.0, count: 5, radius: 0.44 },   // Hidden layer
      { x: 0.58, count: 3, radius: 0.32 },  // Output layer
    ];

    const layerNodes = [];
    const sphereGeo = new THREE.SphereGeometry(0.052, 14, 14);
    const pulseGeo = new THREE.SphereGeometry(0.032, 10, 10);

    layers.forEach((layer, lIdx) => {
      const pts = [];
      for (let i = 0; i < layer.count; i++) {
        const angle = (i / layer.count) * Math.PI * 2 + lIdx * 0.55;
        const y = Math.cos(angle) * layer.radius;
        const z = Math.sin(angle) * layer.radius;
        const pos = new THREE.Vector3(layer.x, y, z);
        pts.push(pos);

        const isHighlight = lIdx === 1 && i % 2 === 0;
        const mesh = new THREE.Mesh(sphereGeo, isHighlight ? activeNodeMat : nodeMat);
        mesh.position.copy(pos);
        neuralGroup.add(mesh);
      }
      layerNodes.push(pts);
    });

    // Connect adjacent layers with 3D synaptic edges
    const edgeVerts = [];
    const edgePairs = [];
    for (let l = 0; l < layerNodes.length - 1; l++) {
      for (const a of layerNodes[l]) {
        for (const b of layerNodes[l + 1]) {
          edgeVerts.push(a.x, a.y, a.z, b.x, b.y, b.z);
          edgePairs.push([a, b]);
        }
      }
    }

    const synGeo = new THREE.BufferGeometry();
    synGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgeVerts, 3));
    neuralGroup.add(new THREE.LineSegments(synGeo, synapseMat));

    // Create live signal pulses travelling through the neural network
    const pulseCount = isSmall ? 5 : 8;
    for (let p = 0; p < pulseCount; p++) {
      const pair = edgePairs[(p * 3) % edgePairs.length];
      const dot = new THREE.Mesh(pulseGeo, pulseMat);
      neuralGroup.add(dot);
      neuralPulses.push({
        mesh: dot,
        a: pair[0],
        b: pair[1],
        t: p / pulseCount,
        speed: 0.55 + (p % 3) * 0.18,
        edgePairs,
      });
    }

    // Positioned cleanly in the open left pocket
    neuralGroup.position.set(-4.05, -0.22, 0.25);
    neuralGroup.scale.setScalar(0.92);
    root.add(neuralGroup);
  }

  // ---------------------------------------------------------------------------
  // 2. RIGHT FLANK OBJECT: 3D Deep Learning Tensor Matrix Cube + Glowing Core
  // ---------------------------------------------------------------------------
  const tensorGroup = new THREE.Group();
  let tensorCore = null;
  const tensorCells = [];

  {
    const step = 0.28;
    const cellGeo = new THREE.BoxGeometry(0.068, 0.068, 0.068);
    const outerFrameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.68, 0.68, 0.68));
    tensorGroup.add(new THREE.LineSegments(outerFrameGeo, tensorEdgeMat));

    // 3x3x3 tensor lattice nodes (skip center for glowing convolutional core)
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          if (ix === 0 && iy === 0 && iz === 0) continue;
          // Only corners & face centers for airy, clean architectural look
          const manhattan = Math.abs(ix) + Math.abs(iy) + Math.abs(iz);
          if (manhattan === 2) continue;

          const isCorner = manhattan === 3;
          const cell = new THREE.Mesh(cellGeo, isCorner ? nodeMat : activeNodeMat);
          cell.position.set(ix * step, iy * step, iz * step);
          cell.scale.setScalar(isCorner ? 0.92 : 0.78);
          tensorGroup.add(cell);
          tensorCells.push({ mesh: cell, phase: (ix + iy + iz) * 0.9 });
        }
      }
    }

    // Inner glowing counter-rotating AI core cube
    tensorCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), tensorCoreMat);
    tensorGroup.add(tensorCore);

    // Subtle thin orbital accent ring around tensor cube
    const orbitGeo = new THREE.TorusGeometry(0.56, 0.008, 10, 64);
    const orbitMesh = new THREE.Mesh(orbitGeo, activeNodeMat);
    orbitMesh.rotation.x = Math.PI * 0.38;
    tensorGroup.add(orbitMesh);

    // Positioned cleanly in the open right pocket (between copy & Get in Touch CTA)
    tensorGroup.position.set(4.05, -0.18, 0.25);
    tensorGroup.scale.setScalar(0.95);
    root.add(tensorGroup);
  }

  // ---------------------------------------------------------------------------
  // 3. LOWER HORIZON: Subtle 3D Perspective Wave Grid
  // ---------------------------------------------------------------------------
  const segX = isSmall ? 16 : 30;
  const segY = isSmall ? 8 : 14;
  const gridGeo = new THREE.PlaneGeometry(16, 7.5, segX, segY);
  const waveGrid = new THREE.Mesh(gridGeo, gridMat);
  waveGrid.rotation.x = -Math.PI / 2.24;
  waveGrid.position.set(0, -2.08, -0.7);
  root.add(waveGrid);

  const gridPos = gridGeo.attributes.position;
  const gridBaseZ = new Float32Array(gridPos.count);
  for (let i = 0; i < gridPos.count; i++) {
    gridBaseZ[i] = gridPos.getZ(i);
  }

  // ---------------------------------------------------------------------------
  // Sizing & Pointer Parallax
  // ---------------------------------------------------------------------------
  let neuralBaseY = -0.22;
  let tensorBaseY = -0.18;

  const resize = () => {
    const w = mount.clientWidth || hero.clientWidth;
    const h = mount.clientHeight || hero.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    syncThemePalette();

    const compact = w <= 768;
    if (compact) {
      // Fit both 3D AI objects cleanly on the left & right flanks of the mobile portrait
      const halfVisH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const halfVisW = halfVisH * camera.aspect;
      const spreadX = Math.max(0.88, halfVisW * 0.78);
      neuralBaseY = 0.56;
      tensorBaseY = 0.52;
      neuralGroup.position.set(-spreadX, neuralBaseY, 0.1);
      neuralGroup.scale.setScalar(0.48);
      tensorGroup.position.set(spreadX, tensorBaseY, 0.1);
      tensorGroup.scale.setScalar(0.52);
      waveGrid.position.set(0, -1.78, -0.7);
    } else {
      // Keep both AI objects neatly tucked in the open flanks across desktop widths
      const spread = Math.min(4.2, Math.max(3.15, camera.aspect * 2.15));
      neuralBaseY = -0.22;
      tensorBaseY = -0.18;
      neuralGroup.position.set(-spread, neuralBaseY, 0.25);
      neuralGroup.scale.setScalar(0.92);
      tensorGroup.position.set(spread, tensorBaseY, 0.25);
      tensorGroup.scale.setScalar(0.95);
      waveGrid.position.set(0, -2.08, -0.7);
    }
  };

  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };

  hero.addEventListener(
    "pointermove",
    (e) => {
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    },
    { passive: true }
  );

  hero.addEventListener("pointerleave", () => {
    pointer.x = 0;
    pointer.y = 0;
  });

  // ---------------------------------------------------------------------------
  // Render Loop
  // ---------------------------------------------------------------------------
  const clock = new THREE.Clock();
  let visible = true;
  let rafId = 0;

  const renderFrame = (dt, elapsed) => {
    eased.x += (pointer.x - eased.x) * Math.min(1, dt * 3.4);
    eased.y += (pointer.y - eased.y) * Math.min(1, dt * 3.4);

    root.rotation.y = eased.x * 0.14;
    root.rotation.x = eased.y * 0.08;
    root.position.x = -eased.x * 0.12;
    root.position.y = eased.y * 0.08;

    // Animate 3D Neural Network + live firing signal pulses
    neuralGroup.rotation.y = elapsed * 0.34 + eased.x * 0.35;
    neuralGroup.rotation.x = Math.sin(elapsed * 0.5) * 0.16 + eased.y * 0.2;
    neuralGroup.position.y = neuralBaseY + Math.sin(elapsed * 0.95) * 0.08;

    for (const pulse of neuralPulses) {
      pulse.t += dt * pulse.speed;
      if (pulse.t >= 1) {
        pulse.t = 0;
        const next = pulse.edgePairs[Math.floor(Math.random() * pulse.edgePairs.length)];
        pulse.a = next[0];
        pulse.b = next[1];
      }
      pulse.mesh.position.lerpVectors(pulse.a, pulse.b, pulse.t);
    }

    // Animate 3D AI Tensor Matrix Cube + counter-rotating core
    tensorGroup.rotation.y = -elapsed * 0.36 + eased.x * 0.35;
    tensorGroup.rotation.x = elapsed * 0.22 + eased.y * 0.2;
    tensorGroup.position.y = tensorBaseY + Math.sin(elapsed * 0.95 + 1.8) * 0.08;

    if (tensorCore) {
      tensorCore.rotation.y = elapsed * 1.1;
      tensorCore.rotation.z = elapsed * 0.8;
    }

    for (const item of tensorCells) {
      const s = 0.84 + 0.18 * Math.sin(elapsed * 2.2 + item.phase);
      item.mesh.scale.setScalar(s);
    }

    // Gentle wave undulation on perspective grid
    for (let i = 0; i < gridPos.count; i++) {
      const gx = gridPos.getX(i);
      const gy = gridPos.getY(i);
      const wave =
        Math.sin(gx * 0.52 + elapsed * 0.75) * 0.14 +
        Math.cos(gy * 0.6 + elapsed * 0.6) * 0.1;
      gridPos.setZ(i, gridBaseZ[i] + wave);
    }
    gridPos.needsUpdate = true;

    renderer.render(scene, camera);
  };

  const loop = () => {
    rafId = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    renderFrame(dt, clock.elapsedTime);
    rafId = requestAnimationFrame(loop);
  };

  const start = () => {
    if (rafId || reduceMotion) return;
    clock.getDelta();
    rafId = requestAnimationFrame(loop);
  };

  resize();
  window.addEventListener(
    "resize",
    () => {
      resize();
      if (reduceMotion) renderFrame(0, 0);
    },
    { passive: true }
  );

  if (reduceMotion) {
    renderFrame(0, 0.6);
  } else {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) start();
        },
        { threshold: 0 }
      ).observe(hero);
    }
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) start();
    });
    start();
  }

  mount.classList.add("is-ready");
}
