/**
 * Hero 3D Spatial Photo (Depth-Map WebGL Shader)
 * - 100% client-side & free: generates a smooth volumetric depth map directly from
 *   the portrait's alpha silhouette + anatomical face/shoulder contour + luminance relief
 *   (or loads `/images/hero-portrait-depth.png` automatically if provided).
 * - Multi-step GLSL depth parallax displacement (true iOS Spatial Photo / 3D Photo effect)
 * - Depth-derived surface normals for subtle mouse-tracking lime rim-light along 3D contours
 * - Subtle 3D perspective tilt + gentle idle breathing; pauses off-screen / hidden tab
 * - Automatically updates if a custom portrait is uploaded via #photoUploadInput
 */
(() => {
  const hero = document.getElementById("home");
  const wrap = document.querySelector(".hero-portrait-wrap");
  const imgEl = document.getElementById("heroCustomPhoto");
  const canvas = document.getElementById("heroSpatialCanvas");
  const voiceAura = document.getElementById("heroVoiceAura");
  const voiceBtn = document.getElementById("heroVoiceBtn");
  const voiceBtnLabel = document.getElementById("heroVoiceBtnLabel");

  if (!hero || !wrap || !imgEl || !canvas) return;

  const gl =
    canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true }) ||
    canvas.getContext("experimental-webgl", { alpha: true, premultipliedAlpha: true, antialias: true });

  if (!gl) return; // Fallback silently to the original <img>

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = window.matchMedia("(max-width: 768px)").matches;

  // ---------------------------------------------------------------------------
  // GLSL Shaders (Iterative Depth Parallax + 3D Normal Rim-Light + Editorial Tone)
  // ---------------------------------------------------------------------------
  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      vUv.y = 1.0 - vUv.y;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uImage;
    uniform sampler2D uDepth;
    uniform vec2 uMouse;
    uniform float uStrength;
    uniform float uMouthOpen;
    uniform float uBlink;
    uniform float uBrowRaise;
    uniform float uSmile;
    uniform float uFaceAnim;

    // Subtle eyebrow raise on speech emphasis (lifts brow arch cleanly without disturbing eyes)
    void applyBrowRaise(inout vec2 uv, vec2 center, vec2 rad, float amount) {
      if (amount <= 0.002) return;
      vec2 d = (uv - center) / rad;
      float r2 = dot(d, d);
      if (r2 >= 1.0) return;
      float w = (1.0 - r2);
      w = w * w;
      // Sampling slightly lower in UV pulls the eyebrow arch upward on screen
      uv.y += amount * 0.0052 * w;
    }

    // Subtle warm smile lift at mouth corners + lower-cheek Duchenne crinkle
    void applySmileLift(inout vec2 uv, vec2 corner, vec2 rad, float amount) {
      if (amount <= 0.002) return;
      vec2 d = (uv - corner) / rad;
      float r2 = dot(d, d);
      if (r2 >= 1.0) return;
      float w = (1.0 - r2);
      w = w * w;
      uv.y += amount * 0.0044 * w;
    }

    // Smooth upper-eyelid blink helper (pulls real upper eyelid skin down + lash crease)
    void applyEyeBlink(inout vec2 uv, inout float lashDarken, vec2 center, vec2 rad, float blink) {
      if (blink <= 0.002) return;
      float ex = (uv.x - center.x) / rad.x;
      if (abs(ex) >= 1.12) return;

      float arch = sqrt(max(0.0, 1.0 - min(1.0, ex * ex)));
      float hEdge = 1.0 - smoothstep(0.86, 1.12, abs(ex));
      float yTop = center.y - rad.y * arch;
      float yBot = center.y + rad.y * 0.72 * arch;
      float span = max(0.001, yBot - yTop);
      float lidY = mix(yTop, yBot + 0.0015, blink);

      // Inside the region now covered by the descending upper eyelid
      if (uv.y > yTop - 0.004 && uv.y < lidY + 0.0035) {
        float cover = smoothstep(yTop - 0.004, yTop + 0.002, uv.y) *
                      (1.0 - smoothstep(lidY - 0.002, lidY + 0.0025, uv.y)) *
                      hEdge * blink;
        // Sample clean skin from upper lid area above the eye
        float pull = (uv.y - (yTop - 0.0035)) * 0.76 + span * 0.22 * blink;
        uv.y -= pull * cover;

        // Crisp dark lash-line crease along the descending lid edge
        float lash = exp(-pow((uv.y + pull * cover - lidY) / 0.0020, 2.0)) * hEdge * smoothstep(0.12, 0.75, blink);
        lashDarken = max(lashDarken, lash * 0.42);
      }
    }

    void main() {
      // Multi-step iterative depth parallax (prevents silhouette tearing)
      vec2 uv = vUv;
      float d = texture2D(uDepth, uv).r;
      for (int i = 0; i < 4; i++) {
        vec2 shifted = vUv - uMouse * (d - 0.32) * uStrength;
        shifted = clamp(shifted, vec2(0.002), vec2(0.998));
        d = mix(d, texture2D(uDepth, shifted).r, 0.6);
        uv = shifted;
      }

      // -----------------------------------------------------------------------
      // Facial Animation (Blink + Audio-Synced Talking Mouth) for hero-portrait
      // -----------------------------------------------------------------------
      float lashDarken = 0.0;
      float insideMouth = 0.0;
      float mouthTeeth = 0.0;
      float teethDetail = 1.0;
      float mouthCavityShade = 0.0;

      if (uFaceAnim > 0.5) {
        // 1. Expressive eyebrow raise + warm Duchenne cheek/corner smile lift
        applyBrowRaise(uv, vec2(0.458, 0.184), vec2(0.042, 0.017), uBrowRaise);
        applyBrowRaise(uv, vec2(0.576, 0.178), vec2(0.042, 0.017), uBrowRaise);
        applySmileLift(uv, vec2(0.472, 0.323), vec2(0.026, 0.020), uSmile);
        applySmileLift(uv, vec2(0.564, 0.321), vec2(0.026, 0.020), uSmile);
        applySmileLift(uv, vec2(0.454, 0.228), vec2(0.030, 0.014), uSmile * 0.55);
        applySmileLift(uv, vec2(0.578, 0.222), vec2(0.030, 0.014), uSmile * 0.55);

        // 2. Natural dual-eye blink (exact measured eye centers on hero-portrait.png)
        applyEyeBlink(uv, lashDarken, vec2(0.460, 0.210), vec2(0.0295, 0.0115), uBlink);
        applyEyeBlink(uv, lashDarken, vec2(0.573, 0.204), vec2(0.0295, 0.0115), uBlink);

        // 3. Natural talking mouth + visible upper teeth + jaw drop along measured mouth seam
        if (uMouthOpen > 0.004) {
          float mx = (uv.x - 0.518) / 0.0485;
          float mArch = pow(max(0.0, 1.0 - min(1.0, mx * mx)), 0.70);
          float seamY = 0.3230 - (uv.x - 0.518) * 0.014 + 0.0018 * mx * mx - uSmile * 0.0012 * (mx * mx);

          float openH = uMouthOpen * 0.0285 * mArch;
          float topEdge = seamY - openH * 0.24;
          float botEdge = seamY + openH * 0.94;

          // Smooth horizontal/vertical falloff for jaw & lower lip so collar never moves
          float jawHoriz = 1.0 - smoothstep(0.038, 0.105, abs(uv.x - 0.518));
          float jawVert = 1.0 - smoothstep(0.354, 0.405, uv.y);

          if (uv.y >= topEdge && uv.y <= botEdge && abs(mx) < 1.0 && openH > 0.0006) {
            // Inside the open oral cavity (feathering scales with openH so medium syllables stay crisp)
            float softTop = min(0.0014, openH * 0.20);
            float softBot = min(0.0016, openH * 0.22);
            float edgeSoftTop = smoothstep(topEdge, topEdge + softTop, uv.y);
            float edgeSoftBot = 1.0 - smoothstep(botEdge - softBot, botEdge, uv.y);
            float cornerSoft = 1.0 - smoothstep(0.76, 1.0, abs(mx));
            insideMouth = edgeSoftTop * edgeSoftBot * cornerSoft;

            float tCav = clamp((uv.y - topEdge) / max(0.0006, botEdge - topEdge), 0.0, 1.0);
            // Natural upper teeth row peeking cleanly beneath upper lip (subtle tooth spacing + rim shadow)
            float teethBand = smoothstep(0.05, 0.16, tCav) * (1.0 - smoothstep(0.34, 0.52, tCav));
            float teethHoriz = 1.0 - smoothstep(0.52, 0.88, abs(mx));
            float lipShadow = mix(0.68, 1.0, smoothstep(0.05, 0.24, tCav));
            float toothGroove = 0.92 + 0.08 * cos(mx * 11.5);
            teethDetail = lipShadow * toothGroove;
            mouthTeeth = teethBand * teethHoriz * smoothstep(0.14, 0.44, uMouthOpen);
            // Crisp dark oral cavity contrast matching editorial B&W tone
            mouthCavityShade = mix(0.032, 0.105, smoothstep(0.45, 0.95, tCav));
          } else if (uv.y > botEdge && uv.y < 0.408) {
            // Lower lip & chin smoothly descend with the jaw
            float lowerFollow = smoothstep(botEdge, botEdge + 0.004, uv.y);
            float jawShift = uMouthOpen * 0.0235 * mix(0.55, 1.0, mArch) * jawHoriz * jawVert * lowerFollow;
            uv.y -= jawShift;
          } else if (uv.y < topEdge && uv.y > 0.304 && abs(mx) < 1.15) {
            // Subtle upper-lip flex while keeping nose & cheeks rock solid
            float upMask = (1.0 - smoothstep(0.0, 0.015, topEdge - uv.y)) * (1.0 - smoothstep(0.75, 1.15, abs(mx)));
            uv.y += openH * 0.24 * upMask;
          }
        }
      }

      uv = clamp(uv, vec2(0.002), vec2(0.998));
      vec4 tex = texture2D(uImage, uv);
      float alpha = tex.a;

      // Soft bottom editorial fade matching original .hero-portrait-cutout mask
      float bottomFade = 1.0 - smoothstep(0.72, 0.99, vUv.y);
      alpha *= bottomFade;

      if (alpha < 0.01) {
        gl_FragColor = vec4(0.0);
        return;
      }

      // Editorial B&W + crisp contrast (matches grayscale(100%) contrast(1.06))
      float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
      luma = clamp((luma - 0.5) * 1.08 + 0.5, 0.0, 1.0);

      // Apply eyelash crease darkening & realistic oral cavity + natural teeth shading
      luma *= (1.0 - lashDarken);
      if (insideMouth > 0.01) {
        float teethTone = 0.78 * teethDetail;
        float cavLuma = mix(mouthCavityShade, teethTone, mouthTeeth * 0.86);
        luma = mix(luma, cavLuma, insideMouth);
      }

      vec3 color = vec3(luma);

      // Compute 3D surface normal from depth gradient for subtle dynamic rim-light
      float eps = 0.007;
      float dL = texture2D(uDepth, clamp(uv - vec2(eps, 0.0), 0.0, 1.0)).r;
      float dR = texture2D(uDepth, clamp(uv + vec2(eps, 0.0), 0.0, 1.0)).r;
      float dU = texture2D(uDepth, clamp(uv - vec2(0.0, eps), 0.0, 1.0)).r;
      float dD = texture2D(uDepth, clamp(uv + vec2(0.0, eps), 0.0, 1.0)).r;

      vec3 normal = normalize(vec3((dL - dR) * 2.6, (dU - dD) * 2.6, 0.42));
      vec3 lightDir = normalize(vec3(uMouse.x * 1.35 + 0.25, -uMouse.y * 0.9 + 0.45, 0.75));
      vec3 viewDir = vec3(0.0, 0.0, 1.0);

      // Subtle grazing-angle rim highlight tinted with signature portfolio lime
      float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.4);
      float keyDiff = clamp(dot(normal, lightDir), 0.0, 1.0);
      float rim = fresnel * (0.35 + 0.65 * keyDiff) * smoothstep(0.08, 0.45, d);

      vec3 limeTint = vec3(0.68, 0.88, 0.24);
      color += limeTint * rim * 0.34;
      color += vec3(0.06) * (keyDiff - 0.5) * d;
      color = clamp(color, 0.0, 1.0);

      // Premultiplied alpha output for clean compositing over Hero glow
      gl_FragColor = vec4(color * alpha, alpha);
    }
  `;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uImage = gl.getUniformLocation(prog, "uImage");
  const uDepth = gl.getUniformLocation(prog, "uDepth");
  const uMouse = gl.getUniformLocation(prog, "uMouse");
  const uStrength = gl.getUniformLocation(prog, "uStrength");
  const uMouthOpen = gl.getUniformLocation(prog, "uMouthOpen");
  const uBlink = gl.getUniformLocation(prog, "uBlink");
  const uBrowRaise = gl.getUniformLocation(prog, "uBrowRaise");
  const uSmile = gl.getUniformLocation(prog, "uSmile");
  const uFaceAnim = gl.getUniformLocation(prog, "uFaceAnim");

  gl.uniform1i(uImage, 0);
  gl.uniform1i(uDepth, 1);

  const createTexture = (unit) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  };

  const colorTex = createTexture(0);
  const depthTex = createTexture(1);

  // ---------------------------------------------------------------------------
  // Automatic Volumetric Portrait Depth Map Generator (Offscreen Canvas)
  // ---------------------------------------------------------------------------
  const generateVolumetricDepth = (image) => {
    const S = 256;
    const off = document.createElement("canvas");
    off.width = S;
    off.height = S;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, S, S);
    const { data } = ctx.getImageData(0, 0, S, S);

    // 1. Two-pass Chamfer distance transform from transparent silhouette edges
    const dist = new Float32Array(S * S);
    const INF = 1e5;
    for (let i = 0; i < S * S; i++) {
      dist[i] = data[i * 4 + 3] > 28 ? INF : 0;
    }

    // Forward pass
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (dist[idx] === 0) continue;
        let m = dist[idx];
        m = Math.min(m, dist[idx - 1] + 1);
        m = Math.min(m, dist[idx - S] + 1);
        m = Math.min(m, dist[idx - S - 1] + 1.414);
        m = Math.min(m, dist[idx - S + 1] + 1.414);
        dist[idx] = m;
      }
    }

    // Backward pass
    let maxDist = 1;
    for (let y = S - 2; y >= 1; y--) {
      for (let x = S - 2; x >= 1; x--) {
        const idx = y * S + x;
        if (dist[idx] === 0) continue;
        let m = dist[idx];
        m = Math.min(m, dist[idx + 1] + 1);
        m = Math.min(m, dist[idx + S] + 1);
        m = Math.min(m, dist[idx + S - 1] + 1.414);
        m = Math.min(m, dist[idx + S + 1] + 1.414);
        dist[idx] = m;
        if (m < INF && m > maxDist) maxDist = m;
      }
    }

    // 2. Combine cylindrical silhouette curve + anatomical face/chest relief + luminance micro-detail
    const raw = new Float32Array(S * S);
    for (let y = 0; y < S; y++) {
      const ny = y / (S - 1);
      for (let x = 0; x < S; x++) {
        const nx = x / (S - 1);
        const idx = y * S + x;
        const a = data[idx * 4 + 3] / 255;
        if (a < 0.05) {
          raw[idx] = 0;
          continue;
        }

        // Smooth cylindrical dome from silhouette distance
        const normD = Math.min(1, dist[idx] / (maxDist * 0.72));
        const dome = Math.sqrt(Math.max(0, 1 - (1 - normD) * (1 - normD)));

        // Rigid flat-plateau depth for head/face so facial features NEVER warp or distort
        const dxFace = (nx - 0.51) / 0.19;
        const dyFace = (ny - 0.23) / 0.18;
        const faceR = Math.sqrt(dxFace * dxFace + dyFace * dyFace);
        const facePlateau = 1.0 - Math.min(1, Math.max(0, (faceR - 0.65) / 0.55));
        const faceSmooth = facePlateau * facePlateau * (3 - 2 * facePlateau);

        // Gently stepped depth between torso and outer edges
        const dxTorso = (nx - 0.48) / 0.36;
        const dyTorso = (ny - 0.68) / 0.36;
        const torsoBump = Math.exp(-(dxTorso * dxTorso + dyTorso * dyTorso) * 0.7);

        const val = dome * 0.42 + faceSmooth * 0.42 + torsoBump * 0.16;
        raw[idx] = Math.min(1, Math.max(0.05, val));
      }
    }

    // 3. Separable box-blur smoothing (3 passes ≈ Gaussian) for silky-smooth 3D normals
    const tmp = new Float32Array(S * S);
    const radius = 4;
    for (let pass = 0; pass < 3; pass++) {
      // Horizontal
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          let sum = 0;
          let cnt = 0;
          for (let k = -radius; k <= radius; k++) {
            const xx = Math.min(S - 1, Math.max(0, x + k));
            sum += raw[y * S + xx];
            cnt++;
          }
          tmp[y * S + x] = sum / cnt;
        }
      }
      // Vertical
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          let sum = 0;
          let cnt = 0;
          for (let k = -radius; k <= radius; k++) {
            const yy = Math.min(S - 1, Math.max(0, y + k));
            sum += tmp[yy * S + x];
            cnt++;
          }
          raw[y * S + x] = sum / cnt;
        }
      }
    }

    // Write grayscale depth to offscreen canvas
    const out = ctx.createImageData(S, S);
    for (let i = 0; i < S * S; i++) {
      const v = Math.round(Math.min(1, Math.max(0, raw[i])) * 255);
      out.data[i * 4] = v;
      out.data[i * 4 + 1] = v;
      out.data[i * 4 + 2] = v;
      out.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(out, 0, 0);
    return off;
  };

  let ready = false;
  let naturalAspect = 768 / 810;
  let enableFaceAnim = true;

  const resize = () => {
    const w = wrap.clientWidth || 340;
    const h = Math.round(w / naturalAspect);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const uploadSourceImage = (sourceImg) => {
    if (!sourceImg.naturalWidth || !sourceImg.naturalHeight) return;
    naturalAspect = sourceImg.naturalWidth / sourceImg.naturalHeight;
    enableFaceAnim = sourceImg.src.includes("hero-portrait.png");
    resize();

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, colorTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceImg);

    const customDepthUrl = (canvas.dataset.depthUrl || "").trim();
    const applyDepthSource = (depthSource) => {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, depthTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, depthSource);
      ready = true;
      wrap.classList.add("is-spatial-ready");
      render(0, 0);
      startLoop();
    };

    if (customDepthUrl && sourceImg.src.includes("hero-portrait.png")) {
      const depthImg = new Image();
      depthImg.crossOrigin = "anonymous";
      depthImg.onload = () => applyDepthSource(depthImg);
      depthImg.onerror = () => applyDepthSource(generateVolumetricDepth(sourceImg));
      depthImg.src = customDepthUrl;
    } else {
      applyDepthSource(generateVolumetricDepth(sourceImg));
    }
  };

  // ---------------------------------------------------------------------------
  // Interactive Pointer Tracking + Audio-Reactive Talking Motion
  // ---------------------------------------------------------------------------
  const target = { x: 0, y: 0 };
  const current = { x: 0, y: 0 };
  let visible = true;
  let rafId = 0;
  let startTime = performance.now();

  // Audio-reactive speech + facial animation state (lip-sync + blinking + brow/smile expression)
  let isSpeaking = false;
  let voiceEnergy = 0;
  let mouthOpen = 0;
  let blinkAmount = 0;
  let browRaise = 0;
  let smileAmount = 0;
  let blinkPhaseStart = -10;
  let nextBlinkAt = 1.6;
  let wordPulse = 0;
  let audioCtx = null;
  let analyser = null;
  let analyserData = null;
  const connectedAudios = new WeakSet();

  const triggerBlinkNow = (elapsedSec) => {
    blinkPhaseStart = elapsedSec;
    nextBlinkAt = elapsedSec + (isSpeaking ? 1.8 + Math.random() * 1.5 : 3.0 + Math.random() * 2.2);
  };

  const computeBlink = (elapsedSec) => {
    if (elapsedSec >= nextBlinkAt) {
      triggerBlinkNow(elapsedSec);
    }
    const dt = elapsedSec - blinkPhaseStart;
    if (dt < 0 || dt > 0.23) return 0;
    // Human blink curve: fast close (75ms), brief hold (35ms), smooth open (120ms)
    if (dt < 0.075) {
      const t = dt / 0.075;
      return t * t * (3 - 2 * t);
    }
    if (dt < 0.11) return 1.0;
    const t = (dt - 0.11) / 0.12;
    return 1.0 - t * t * (3 - 2 * t);
  };

  const attachAudioAnalyser = (audioEl) => {
    if (!audioEl || connectedAudios.has(audioEl)) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
      if (!analyser) {
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        analyserData = new Uint8Array(analyser.frequencyBinCount);
      }
      const source = audioCtx.createMediaElementSource(audioEl);
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      connectedAudios.add(audioEl);
    } catch {
      /* Fallback to organic speech envelope if AudioContext is restricted */
    }
  };

  const sampleVoiceEnergy = (elapsed) => {
    if (!isSpeaking) return 0;
    if (analyser && analyserData) {
      analyser.getByteTimeDomainData(analyserData);
      let sum = 0;
      for (let i = 0; i < analyserData.length; i++) {
        const v = (analyserData[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / analyserData.length);
      if (rms > 0.006) {
        return Math.min(1, rms * 5.6);
      }
    }
    // Natural cadence envelope for browser speechSynthesis fallback
    wordPulse *= 0.86;
    const syllable = Math.max(0, Math.sin(elapsed * 14.5)) * (0.55 + 0.45 * Math.sin(elapsed * 5.2 + 0.7));
    const cadence =
      0.16 +
      0.58 * syllable +
      0.24 * Math.abs(Math.sin(elapsed * 9.8 + 1.4)) +
      wordPulse * 0.42;
    return Math.min(1, cadence);
  };

  const render = (mx, my, elapsed = 0) => {
    if (!ready) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uMouse, mx, my);
    // Keep UV displacement ultra-subtle so facial proportions stay 100% natural (zero warp)
    gl.uniform1f(uStrength, isSmall ? 0.005 : 0.0085);
    gl.uniform1f(uFaceAnim, enableFaceAnim ? 1.0 : 0.0);
    gl.uniform1f(uMouthOpen, mouthOpen);
    gl.uniform1f(uBlink, blinkAmount);
    gl.uniform1f(uBrowRaise, browRaise);
    gl.uniform1f(uSmile, smileAmount);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Expressive talking head nods & gestures driven by live voice energy (zero face warp)
    const talkNodX = isSpeaking ? Math.sin(elapsed * 6.2) * 3.5 * voiceEnergy : 0;
    const talkTurnY = isSpeaking ? Math.sin(elapsed * 2.9) * 5.2 * voiceEnergy : 0;
    const talkTiltZ = isSpeaking ? Math.cos(elapsed * 2.5) * 2.1 * voiceEnergy : 0;
    const talkLiftY = isSpeaking ? -voiceEnergy * 5.2 : 0;
    const talkScale = isSpeaking ? 1 + voiceEnergy * 0.022 : 1;

    if (!reduceMotion) {
      const baseRx = isSmall ? 0 : -my * 5.0;
      const baseRy = isSmall ? 0 : mx * 6.0;
      const rx = (baseRx + talkNodX).toFixed(2);
      const ry = (baseRy + talkTurnY).toFixed(2);
      const rz = talkTiltZ.toFixed(2);
      const sx = (-mx * 16).toFixed(1);
      const sy = (20 - my * 10).toFixed(1);

      canvas.style.transform =
        `perspective(950px) translateY(${talkLiftY.toFixed(2)}px) scale(${talkScale.toFixed(4)}) ` +
        `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
      canvas.style.filter = `drop-shadow(${sx}px ${sy}px 34px rgba(0, 0, 0, 0.22))`;
    }

    if (voiceAura) {
      voiceAura.style.setProperty("--voice-level", voiceEnergy.toFixed(3));
    }
  };

  const loop = (now) => {
    rafId = 0;
    if (!visible || document.hidden || !ready) return;

    const elapsed = (now - startTime) * 0.001;
    // Gentle idle breathing orbit so the 3D depth feels subtly alive even at rest
    const idleX = Math.sin(elapsed * 0.75) * 0.14;
    const idleY = Math.cos(elapsed * 0.55) * 0.08;

    const goalX = target.x + idleX;
    const goalY = target.y + idleY;

    current.x += (goalX - current.x) * 0.09;
    current.y += (goalY - current.y) * 0.09;

    const targetEnergy = sampleVoiceEnergy(elapsed);
    voiceEnergy += (targetEnergy - voiceEnergy) * (isSpeaking ? 0.34 : 0.16);

    // Snappy syllable-level mouth open/close synced with live voice energy
    let targetMouth = 0;
    if (isSpeaking && voiceEnergy > 0.025) {
      const syllMod = 0.38 + 0.62 * Math.abs(Math.sin(elapsed * 12.2 + Math.sin(elapsed * 3.9)));
      targetMouth = Math.min(1, Math.max(0, (voiceEnergy - 0.025) * 1.65 * syllMod));
    }
    mouthOpen += (targetMouth - mouthOpen) * (targetMouth > mouthOpen ? 0.48 : 0.32);
    if (!isSpeaking && mouthOpen < 0.003) mouthOpen = 0;

    // Natural eye blinking (both while talking & gently while idle)
    blinkAmount = computeBlink(elapsed);

    // Expressive eyebrow emphasis & warm friendly smile while talking
    const targetBrow = isSpeaking
      ? Math.min(1, 0.28 + voiceEnergy * 0.65 + 0.25 * Math.max(0, Math.sin(elapsed * 2.6)))
      : 0;
    const targetSmile = isSpeaking
      ? Math.min(1, 0.62 + 0.38 * Math.min(1, voiceEnergy * 1.1 + 0.2 * Math.sin(elapsed * 1.8)))
      : 0;
    browRaise += (targetBrow - browRaise) * (isSpeaking ? 0.16 : 0.08);
    smileAmount += (targetSmile - smileAmount) * (isSpeaking ? 0.12 : 0.07);
    if (!isSpeaking && browRaise < 0.003) browRaise = 0;
    if (!isSpeaking && smileAmount < 0.003) smileAmount = 0;

    render(current.x, current.y, elapsed);
    rafId = window.requestAnimationFrame(loop);
  };

  // Expose API so Ask Taufik chatbot can also animate the Hero portrait when speaking
  window.HeroVoiceMotion = {
    setSpeaking(active, audioEl = null) {
      const wasSpeaking = isSpeaking;
      isSpeaking = Boolean(active);
      wrap.classList.toggle("is-speaking", isSpeaking);
      if (isSpeaking && !wasSpeaking) {
        // Trigger an immediate friendly blink as Taufik starts speaking
        triggerBlinkNow((performance.now() - startTime) * 0.001 + 0.06);
      }
      if (isSpeaking && audioEl) {
        attachAudioAnalyser(audioEl);
      }
      if (isSpeaking) startLoop();
    },
    pulseWord() {
      wordPulse = 1;
    },
    blink() {
      triggerBlinkNow((performance.now() - startTime) * 0.001);
    },
  };

  // ---------------------------------------------------------------------------
  // Built-in "Say Hi" Hero Greeting (uses /ask-taufik/speak with Web Speech fallback)
  // ---------------------------------------------------------------------------
  const GREETING_TEXT =
    "Halo! Saya Taufik, Software dan AI Engineer. Selamat datang di portofolio saya. Kamu bisa cek project AI, coba demo Grad-CAM, atau ngobrol langsung lewat Ask Taufik.";
  let heroAudio = null;
  let cachedGreetingUrl = null;
  let heroSpeakingSelf = false;

  const stopHeroGreeting = () => {
    heroSpeakingSelf = false;
    if (heroAudio) {
      try {
        heroAudio.pause();
        heroAudio.currentTime = 0;
      } catch {}
      heroAudio = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    window.HeroVoiceMotion?.setSpeaking(false);
    if (voiceBtn) {
      voiceBtn.classList.remove("is-active", "is-loading");
      voiceBtn.setAttribute("aria-pressed", "false");
    }
    if (voiceBtnLabel) voiceBtnLabel.textContent = "Say Hi";
  };

  const speakWithBrowserFallback = () => {
    if (!("speechSynthesis" in window)) {
      stopHeroGreeting();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(GREETING_TEXT);
    const voices = window.speechSynthesis.getVoices?.() || [];
    const idVoice = voices.find((v) => /id[-_]ID/i.test(v.lang)) || voices[0];
    if (idVoice) utter.voice = idVoice;
    utter.lang = "id-ID";
    utter.rate = 1.02;

    utter.onstart = () => {
      voiceBtn?.classList.remove("is-loading");
      voiceBtn?.classList.add("is-active");
      if (voiceBtnLabel) voiceBtnLabel.textContent = "Stop";
      window.HeroVoiceMotion?.setSpeaking(true);
    };
    utter.onboundary = () => window.HeroVoiceMotion?.pulseWord();
    utter.onend = stopHeroGreeting;
    utter.onerror = stopHeroGreeting;
    window.speechSynthesis.speak(utter);
  };

  const playGreetingBlob = (url) => {
    const audio = new Audio(url);
    audio.crossOrigin = "anonymous";
    heroAudio = audio;
    audio.onplaying = () => {
      voiceBtn?.classList.remove("is-loading");
      voiceBtn?.classList.add("is-active");
      if (voiceBtnLabel) voiceBtnLabel.textContent = "Stop";
      window.HeroVoiceMotion?.setSpeaking(true, audio);
    };
    audio.onended = stopHeroGreeting;
    audio.onerror = () => speakWithBrowserFallback();
    audio.play().catch(() => speakWithBrowserFallback());
  };

  voiceBtn?.addEventListener("click", async (e) => {
    e.stopPropagation(); // Never open photo upload picker
    if (heroSpeakingSelf) {
      stopHeroGreeting();
      return;
    }

    heroSpeakingSelf = true;
    window.HeroVoiceMotion?.blink();
    voiceBtn.classList.add("is-loading");
    voiceBtn.setAttribute("aria-pressed", "true");
    if (voiceBtnLabel) voiceBtnLabel.textContent = "Loading...";

    if (cachedGreetingUrl) {
      playGreetingBlob(cachedGreetingUrl);
      return;
    }

    try {
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content || "";
      const res = await fetch("/ask-taufik/speak", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "audio/wav, audio/mpeg, application/json",
          "X-CSRF-TOKEN": csrfToken,
        },
        body: JSON.stringify({ text: GREETING_TEXT }),
      });

      if (!heroSpeakingSelf) return;

      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (res.ok && ct.includes("audio/")) {
        const blob = await res.blob();
        if (blob.size > 256 && heroSpeakingSelf) {
          cachedGreetingUrl = URL.createObjectURL(blob);
          playGreetingBlob(cachedGreetingUrl);
          return;
        }
      }
    } catch {
      /* Fall back cleanly to browser TTS */
    }

    if (heroSpeakingSelf) {
      speakWithBrowserFallback();
    }
  });

  const startLoop = () => {
    if (rafId || reduceMotion || !ready) return;
    rafId = window.requestAnimationFrame(loop);
  };

  hero.addEventListener(
    "pointermove",
    (e) => {
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      target.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    },
    { passive: true }
  );

  hero.addEventListener("pointerleave", () => {
    target.x = 0;
    target.y = 0;
  });

  window.addEventListener(
    "resize",
    () => {
      if (!ready) return;
      resize();
      render(current.x, current.y);
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible) startLoop();
      },
      { threshold: 0 }
    ).observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) startLoop();
  });

  // Boot on initial portrait load + re-run whenever user uploads a custom portrait
  const bootFromImg = () => uploadSourceImage(imgEl);
  imgEl.addEventListener("load", bootFromImg);
  if (imgEl.complete && imgEl.naturalWidth > 0) {
    bootFromImg();
  }
})();
