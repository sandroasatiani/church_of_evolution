import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface StoryStageMeta {
  id: string;
  image: string;
  yearNumber: number;
  yearDisplay: string;
}

/**
 * 3.2 The Journey Back in Time
 * Apple-style pinned scroll-scrubbed experience driven by GSAP ScrollTrigger
 * and a custom Three.js WebGL shader that morphs smoothly across all 9
 * photorealistic evolutionary stages with volumetric golden light sweep,
 * organic mist displacement, and subtle camera depth dolly.
 */
export function initScrollStory(
  stageImages: string[],
  getLocalizedYear: (progress: number, stageIndex: number) => string,
): { refreshLanguage: () => void } {
  const section = document.getElementById('journey');
  const wrapper = document.getElementById('story-stage-wrapper');
  const canvas = document.getElementById('story-webgl-canvas') as HTMLCanvasElement | null;
  const yearCounterEl = document.getElementById('story-year-counter');
  const railFillEl = document.getElementById('timeline-rail-fill');
  const glowDotEl = document.getElementById('timeline-glow-dot');
  const nextStageBtn = document.getElementById('story-next-btn');
  const captionCards = Array.from(document.querySelectorAll<HTMLElement>('.story-caption-card'));
  const timelineStops = Array.from(document.querySelectorAll<HTMLButtonElement>('.timeline-stop'));

  if (!section || !wrapper || !canvas) {
    return { refreshLanguage: () => {} };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    return { refreshLanguage: () => {} };
  }

  const totalStages = stageImages.length;
  const totalTransitions = Math.max(1, totalStages - 1);
  const isMobile = window.innerWidth < 768;

  // Set up Three.js WebGL renderer
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      powerPreference: 'high-performance',
    });
  } catch {
    return { refreshLanguage: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(wrapper.clientWidth, wrapper.clientHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  // Load stage textures: preload Stage 1 immediately, lazy-load remaining stages
  const loader = new THREE.TextureLoader();
  const textures: (THREE.Texture | null)[] = new Array(totalStages).fill(null);
  const textureAspects: number[] = new Array(totalStages).fill(16 / 9);

  const loadTexture = (index: number) => {
    if (textures[index]) return;
    const tex = loader.load(stageImages[index], (loaded) => {
      if (loaded.image && loaded.image.width && loaded.image.height) {
        textureAspects[index] = loaded.image.width / loaded.image.height;
      }
      renderFrame();
    });
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    textures[index] = tex;
  };

  // Preload only the first stage immediately (performance requirement)
  loadTexture(0);

  // 4-Layer "One Family" Tree of Life parallax textures (for final stage)
  const baseUrl = document.body.dataset.baseUrl || '/';
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const treeUrls = [
    `${base}images/tree-layer-1-bg.webp`,
    `${base}images/tree-layer-2-branches.webp`,
    `${base}images/tree-layer-3-mid.webp`,
    `${base}images/tree-layer-4-fg.webp`,
  ];
  const treeTextures: (THREE.Texture | null)[] = [null, null, null, null];
  let treeLoadedCount = 0;

  const loadTreeLayers = () => {
    treeUrls.forEach((url, idx) => {
      if (treeTextures[idx]) return;
      const tex = loader.load(url, () => {
        treeLoadedCount++;
        if (treeLoadedCount >= 4) {
          uniforms.uTreeBg.value = treeTextures[0];
          uniforms.uTreeBranches.value = treeTextures[1];
          uniforms.uTreeMid.value = treeTextures[2];
          uniforms.uTreeFg.value = treeTextures[3];
          uniforms.uTreeReady.value = 1.0;
          renderFrame();
        }
      });
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      treeTextures[idx] = tex;
    });
  };

  // Lazy-load remaining stages + 4 Tree of Life layers as user approaches
  const preloadObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        for (let i = 1; i < totalStages; i++) {
          loadTexture(i);
        }
        loadTreeLayers();
        preloadObserver.disconnect();
      }
    },
    { rootMargin: '600px 0px' },
  );
  preloadObserver.observe(section);

  const uniforms = {
    uTexFrom: { value: textures[0] },
    uTexTo: { value: textures[0] },
    uAspectFrom: { value: 16 / 9 },
    uAspectTo: { value: 16 / 9 },
    uViewportAspect: { value: wrapper.clientWidth / Math.max(wrapper.clientHeight, 1) },
    uMix: { value: 0 },
    uTime: { value: 0 },
    uStageProgress: { value: 0 },
    uIsToTree: { value: 0 },
    uTreePhase: { value: 0 },
    uTreeReady: { value: 0 },
    uTreeBg: { value: textures[0] },
    uTreeBranches: { value: textures[0] },
    uTreeMid: { value: textures[0] },
    uTreeFg: { value: textures[0] },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uMouseFg: { value: new THREE.Vector2(0, 0) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTexFrom;
      uniform sampler2D uTexTo;
      uniform float uAspectFrom;
      uniform float uAspectTo;
      uniform float uViewportAspect;
      uniform float uMix;
      uniform float uTime;
      uniform float uStageProgress;
      uniform float uIsToTree;
      uniform float uTreePhase;
      uniform float uTreeReady;
      uniform sampler2D uTreeBg;
      uniform sampler2D uTreeBranches;
      uniform sampler2D uTreeMid;
      uniform sampler2D uTreeFg;
      uniform vec2 uMouse;
      uniform vec2 uMouseFg;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      vec2 coverUvShift(vec2 uv, float imgAspect, float viewAspect, float zoom, vec2 shift) {
        vec2 centered = (uv - 0.5) / zoom;
        if (viewAspect > imgAspect) {
          centered.y *= imgAspect / viewAspect;
        } else {
          centered.x *= viewAspect / imgAspect;
        }
        return clamp(centered + 0.5 + shift, 0.001, 0.999);
      }

      vec3 screenBlend(vec3 dst, vec3 src) {
        return 1.0 - (1.0 - dst) * (1.0 - src);
      }

      vec3 sampleTreeParallax(vec2 uv, float phase) {
        float treeAsp = 16.0 / 9.0;
        // Continuous slow 3D pull-back & vertical drift across the entire Tree of Life hold
        float pull = 1.0 - phase;

        // Subtle living breathing motion (works on touch/mobile too)
        vec2 breathMid = vec2(sin(uTime * 0.45) * 0.004, cos(uTime * 0.38) * 0.003);
        vec2 breathFg = vec2(cos(uTime * 0.52) * 0.007, sin(uTime * 0.44) * 0.005);

        // 4 distinct depth parallax speeds driven by BOTH scroll phase & mouse movement
        vec2 uvBg = coverUvShift(
          uv,
          treeAsp,
          uViewportAspect,
          1.03 + pull * 0.05,
          uMouse * vec2(-0.010, 0.007) + vec2(0.0, (phase - 0.5) * -0.012)
        );
        vec2 uvBranches = coverUvShift(
          uv,
          treeAsp,
          uViewportAspect,
          1.05 + pull * 0.11,
          uMouse * vec2(-0.028, 0.018) + vec2(0.0, (phase - 0.5) * -0.032)
        );
        vec2 uvMid = coverUvShift(
          uv,
          treeAsp,
          uViewportAspect,
          1.07 + pull * 0.19,
          uMouse * vec2(-0.058, 0.036) + breathMid + vec2(0.0, (phase - 0.5) * -0.062)
        );
        vec2 uvFg = coverUvShift(
          uv,
          treeAsp,
          uViewportAspect,
          1.10 + pull * 0.28,
          uMouseFg * vec2(-0.100, 0.060) + breathFg + vec2(0.0, (phase - 0.5) * -0.098)
        );

        vec3 bg = texture2D(uTreeBg, uvBg).rgb;
        vec3 branches = texture2D(uTreeBranches, uvBranches).rgb;
        vec3 mid = texture2D(uTreeMid, uvMid).rgb;
        vec3 fg = texture2D(uTreeFg, uvFg).rgb;

        // Layer-by-layer progressive reveal as the user scrolls through the finale:
        // Beat 1 (0.00 -> 0.34): Golden branches light up upward from the bottom origin drop
        float branchAlpha = smoothstep(0.00, 0.34, phase * 1.15 - uv.y * 0.26);
        // Beat 2 (0.28 -> 0.56): Lower & middle ancestors emerge in 3D depth
        float midAlpha = smoothstep(0.28, 0.56, phase);
        // Beat 3 (0.50 -> 0.76): Upper crown cousins (oak, blackbird, humans, spores) emerge in foreground
        float fgAlpha = smoothstep(0.50, 0.76, phase);
        // Beat 4 (0.76 -> 1.00): Hold & breathe — all 4 layers stay 100% visible with ongoing mouse + scroll parallax

        vec3 comp = screenBlend(bg, branches * branchAlpha);
        comp = screenBlend(comp, mid * midAlpha);
        comp = screenBlend(comp, fg * fgAlpha);
        return comp;
      }

      void main() {
        float t = smoothstep(0.0, 1.0, uMix);
        float transitionEnergy = sin(t * 3.14159265);

        // Organic mist/current displacement during transition
        float n = noise(vUv * 4.2 + vec2(uTime * 0.12, uStageProgress * 2.5));
        float n2 = noise(vUv * 8.5 - vec2(uTime * 0.08, uStageProgress * 4.0));
        vec2 disp = (vec2(n, n2) - 0.5) * 0.045 * transitionEnergy;

        // Subtle continuous camera dolly backwards in time
        float zoomFrom = 1.02 + t * 0.08;
        float zoomTo = 1.10 - t * 0.08;

        vec2 uvFrom = coverUvShift(vUv + disp, uAspectFrom, uViewportAspect, zoomFrom, vec2(0.0));
        vec2 uvTo = coverUvShift(vUv - disp * 0.8, uAspectTo, uViewportAspect, zoomTo, vec2(0.0));

        vec3 colFrom = texture2D(uTexFrom, uvFrom).rgb;
        vec3 colTo = (uIsToTree > 0.5 && uTreeReady > 0.5)
          ? sampleTreeParallax(vUv - disp * 0.35, uTreePhase)
          : texture2D(uTexTo, uvTo).rgb;

        // Directional golden lighthouse beam sweep across the frame during morph
        float beamSweepPos = mix(1.35, -0.35, t);
        float beamBand = exp(-pow((vUv.x - beamSweepPos + (n - 0.5) * 0.22) / 0.24, 2.0));
        float wipeMask = smoothstep(beamSweepPos - 0.32, beamSweepPos + 0.32, vUv.x + (n - 0.5) * 0.18);
        float blendFactor = mix(t, 1.0 - wipeMask, 0.45 * transitionEnergy);

        vec3 color = mix(colFrom, colTo, clamp(blendFactor, 0.0, 1.0));

        // Add warm golden lighthouse shimmer (#f2c230) along the transition edge
        vec3 gold = vec3(0.949, 0.761, 0.188);
        color += gold * beamBand * transitionEnergy * 0.24;

        // Subtle ambient golden dust glow on the right edge
        float rightGlow = exp(-pow((vUv.x - 0.92) / 0.35, 2.0)) * 0.045;
        color += gold * rightGlow;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(plane);

  const railEl = railFillEl?.parentElement as HTMLElement | null;
  const trackWrapEl = railEl?.parentElement as HTMLElement | null;
  const stopPips = timelineStops.map((btn) =>
    btn.querySelector<HTMLElement>('.timeline-stop-pip'),
  );

  // Sync rail endpoints and compute exact pixel Y of each pip center so the glow dot lands dead-center
  const syncRailGeometry = () => {
    if (!railEl || !trackWrapEl || stopPips.length < 2) return;
    const wrapRect = trackWrapEl.getBoundingClientRect();
    const firstPip = stopPips[0];
    const lastPip = stopPips[stopPips.length - 1];
    if (!firstPip || !lastPip || wrapRect.height <= 0) return;

    const firstRect = firstPip.getBoundingClientRect();
    const lastRect = lastPip.getBoundingClientRect();
    const topOffset = firstRect.top + firstRect.height / 2 - wrapRect.top;
    const bottomOffset = wrapRect.bottom - (lastRect.top + lastRect.height / 2);

    railEl.style.top = `${topOffset}px`;
    railEl.style.bottom = `${bottomOffset}px`;
  };

  // Dedicate 0.00 -> 0.74 to stages 0..11 (Today -> 4B Protocell)
  // and 0.74 -> 1.00 (~290vh) to the 4-layer Tree of Life progressive reveal + hold
  const PRE_TREE_END = 0.74;
  const preTreeTransitions = Math.max(1, totalStages - 2);

  let currentProgress = 0;
  let activeStageIdx = 0;

  const updateUI = (progress: number) => {
    currentProgress = Math.max(0, Math.min(1, progress));

    let fromIdx = 0;
    let toIdx = 1;
    let localMix = 0;
    let pipMix = 0;
    let nearestIdx = 0;
    let yearProgress = 0;

    if (currentProgress <= PRE_TREE_END) {
      const preNorm = currentProgress / PRE_TREE_END;
      const exactStage = preNorm * preTreeTransitions;
      fromIdx = Math.min(Math.floor(exactStage), preTreeTransitions - 1);
      toIdx = Math.min(fromIdx + 1, totalStages - 2);
      localMix = exactStage - fromIdx;
      pipMix = localMix;
      nearestIdx = Math.min(totalStages - 2, Math.round(exactStage));
      yearProgress = exactStage / totalTransitions;
      uniforms.uIsToTree.value = 0.0;
      uniforms.uTreePhase.value = 0.0;
    } else {
      const treePhase = (currentProgress - PRE_TREE_END) / (1 - PRE_TREE_END);
      fromIdx = totalStages - 2;
      toIdx = totalStages - 1;
      // Smoothly cross-morph from 4B Protocell into the Tree of Life during the first 24% of the finale
      localMix = Math.min(1, treePhase / 0.24);
      // Timeline dot glides to Tree of Life pip across the 3 layer beats (0.0 -> 0.76), then holds at 1.0
      pipMix = Math.min(1, treePhase / 0.76);
      nearestIdx = treePhase >= 0.16 ? totalStages - 1 : totalStages - 2;
      yearProgress = (fromIdx + pipMix) / totalTransitions;
      uniforms.uIsToTree.value = 1.0;
      uniforms.uTreePhase.value = treePhase;
      loadTreeLayers();
    }

    loadTexture(fromIdx);
    loadTexture(toIdx);

    if (textures[fromIdx]) uniforms.uTexFrom.value = textures[fromIdx];
    if (textures[toIdx]) uniforms.uTexTo.value = textures[toIdx];
    uniforms.uAspectFrom.value = textureAspects[fromIdx];
    uniforms.uAspectTo.value = textureAspects[toIdx];
    uniforms.uMix.value = localMix;
    uniforms.uStageProgress.value = currentProgress;

    activeStageIdx = nearestIdx;

    captionCards.forEach((card, i) => {
      card.classList.toggle('is-active', i === nearestIdx);
    });

    timelineStops.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === nearestIdx);
      btn.setAttribute('aria-current', i === nearestIdx ? 'step' : 'false');
    });

    // Position glow dot & rail fill by interpolating exact DOM pip centers
    const pipFrom = stopPips[fromIdx];
    const pipTo = stopPips[toIdx];
    if (railEl && pipFrom && pipTo) {
      const railRect = railEl.getBoundingClientRect();
      if (railRect.height > 0) {
        const rFrom = pipFrom.getBoundingClientRect();
        const rTo = pipTo.getBoundingClientRect();
        const yFrom = rFrom.top + rFrom.height / 2 - railRect.top;
        const yTo = rTo.top + rTo.height / 2 - railRect.top;
        const exactY = yFrom + (yTo - yFrom) * pipMix;
        const px = `${exactY.toFixed(2)}px`;
        if (railFillEl) railFillEl.style.height = px;
        if (glowDotEl) glowDotEl.style.top = px;
      }
    } else {
      const pct = `${(yearProgress * 100).toFixed(2)}%`;
      if (railFillEl) railFillEl.style.height = pct;
      if (glowDotEl) glowDotEl.style.top = pct;
    }

    if (yearCounterEl) {
      yearCounterEl.textContent = getLocalizedYear(yearProgress, nearestIdx);
    }

    renderFrame();
  };

  const renderFrame = () => {
    renderer.render(scene, camera);
  };

  // GSAP ScrollTrigger pin & scrub across all 13 stages + extended finale hold
  const scrollLength = isMobile ? '+=820%' : '+=1120%';
  const st = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: scrollLength,
    pin: wrapper,
    scrub: 0.45,
    anticipatePin: 1,
    onUpdate: (self) => {
      updateUI(self.progress);
    },
  });

  // Jump helper for timeline clicks, keyboard navigation, and beam arrow
  const jumpToStage = (stageIndex: number) => {
    const clamped = Math.max(0, Math.min(totalStages - 1, stageIndex));
    const targetProgress =
      clamped < totalStages - 1
        ? (clamped / preTreeTransitions) * PRE_TREE_END
        : PRE_TREE_END + (1 - PRE_TREE_END) * 0.84;
    const targetScrollY = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  timelineStops.forEach((btn, idx) => {
    btn.addEventListener('click', () => jumpToStage(idx));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = Math.min(totalStages - 1, idx + 1);
        timelineStops[next]?.focus();
        jumpToStage(next);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = Math.max(0, idx - 1);
        timelineStops[prev]?.focus();
        jumpToStage(prev);
      }
    });
  });

  if (nextStageBtn) {
    nextStageBtn.addEventListener('click', () => {
      if (activeStageIdx < totalStages - 1) {
        jumpToStage(activeStageIdx + 1);
      } else {
        document.getElementById('faith')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Mouse tracking for 4-layer Tree of Life parallax
  const mouseTarget = { x: 0, y: 0 };
  const mouseCurrent = { x: 0, y: 0 };
  const mouseFg = { x: 0, y: 0 };

  if (!isMobile) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseTarget.y = -(e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true },
    );
  }

  // Subtle ambient animation tick + smooth mouse parallax damping when in viewport
  let inView = false;
  const viewObs = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? false;
    },
    { threshold: 0.01 },
  );
  viewObs.observe(section);

  const clock = new THREE.Clock();
  const tick = () => {
    requestAnimationFrame(tick);
    if (!inView) return;

    mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.055;
    mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.055;
    mouseFg.x += (mouseTarget.x - mouseFg.x) * 0.028;
    mouseFg.y += (mouseTarget.y - mouseFg.y) * 0.028;

    uniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);
    uniforms.uMouseFg.value.set(mouseFg.x, mouseFg.y);
    uniforms.uTime.value = clock.getElapsedTime();
    renderFrame();
  };
  tick();

  window.addEventListener(
    'resize',
    () => {
      renderer.setSize(wrapper.clientWidth, wrapper.clientHeight, false);
      uniforms.uViewportAspect.value = wrapper.clientWidth / Math.max(wrapper.clientHeight, 1);
      syncRailGeometry();
      ScrollTrigger.refresh();
      updateUI(currentProgress);
    },
    { passive: true },
  );

  // Initial draw
  syncRailGeometry();
  updateUI(0);

  return {
    refreshLanguage: () => {
      if (yearCounterEl) {
        yearCounterEl.textContent = getLocalizedYear(currentProgress, activeStageIdx);
      }
    },
  };
}
