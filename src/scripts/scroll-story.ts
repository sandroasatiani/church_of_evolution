import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createEvoMorphController } from './evo-morph';

gsap.registerPlugin(ScrollTrigger);

export interface StoryStageMeta {
  id: string;
  image: string;
  yearNumber: number;
  yearDisplay: string;
}

/**
 * 3.2 The Journey Back in Time
 * Apple-style pinned scroll-scrubbed experience driven by GSAP ScrollTrigger:
 * - Custom Three.js WebGL shader smoothly morphing across the photorealistic anchor backdrops
 * - Continuous 9-stage anatomical SVG contour morph (inspired by coe_evo1_morph_test_1.html)
 *   interpolating pixel-by-pixel from Homo sapiens → Homo erectus → Australopithecus →
 *   Chimpanzee-like ancestor → Early mammal → Tiktaalik → Cambrian chordate → First Cell → Tree of Life.
 */
export function initScrollStory(
  backdropImages: string[],
  totalNarrativeStages: number,
  getLocalizedYear: (progress: number, stageIndex: number) => string,
): { refreshLanguage: () => void } {
  const section = document.getElementById('journey');
  const wrapper = document.getElementById('story-stage-wrapper');
  const canvas = document.getElementById('story-webgl-canvas') as HTMLCanvasElement | null;
  const morphGroup = document.getElementById('evo-morph-fig') as SVGGElement | null;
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

  const morphController = createEvoMorphController(morphGroup);

  const totalBackdrops = backdropImages.length; // 5 photorealistic anchor backdrops
  const backdropTransitions = totalBackdrops - 1;
  const narrativeTransitions = Math.max(1, totalNarrativeStages - 1); // 9 stages -> 8 transitions
  const isMobile = window.innerWidth < 768;

  // Map 9 narrative stage indices [0..8] onto continuous backdrop position [0..4]
  // 0:Human(0.0), 1:Erectus(0.32), 2:Australo(0.68), 3:Ape(1.0), 4:Mammal(1.5),
  // 5:Tiktaalik(2.0), 6:Chordate(2.5), 7:Cell(3.0), 8:Tree(4.0)
  const backdropStops = [0.0, 0.32, 0.68, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0];

  const getBackdropPos = (progress: number): number => {
    const exactStage = progress * narrativeTransitions;
    const i0 = Math.min(Math.floor(exactStage), narrativeTransitions - 1);
    const i1 = Math.min(i0 + 1, narrativeTransitions);
    const localT = exactStage - i0;
    const b0 = backdropStops[i0] ?? (i0 / narrativeTransitions) * backdropTransitions;
    const b1 = backdropStops[i1] ?? (i1 / narrativeTransitions) * backdropTransitions;
    return b0 + (b1 - b0) * localT;
  };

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

  // Load backdrop textures: preload Stage 1 immediately, lazy-load Stages 2–5
  const loader = new THREE.TextureLoader();
  const textures: (THREE.Texture | null)[] = new Array(totalBackdrops).fill(null);
  const textureAspects: number[] = new Array(totalBackdrops).fill(16 / 9);

  const loadTexture = (index: number) => {
    if (textures[index]) return;
    const tex = loader.load(backdropImages[index], (loaded) => {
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

  // Lazy-load remaining stages as user approaches
  const preloadObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        for (let i = 1; i < totalBackdrops; i++) {
          loadTexture(i);
        }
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

      vec2 coverUv(vec2 uv, float imgAspect, float viewAspect, float zoom) {
        vec2 centered = (uv - 0.5) / zoom;
        if (viewAspect > imgAspect) {
          centered.y *= imgAspect / viewAspect;
        } else {
          centered.x *= viewAspect / imgAspect;
        }
        return clamp(centered + 0.5, 0.001, 0.999);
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

        vec2 uvFrom = coverUv(vUv + disp, uAspectFrom, uViewportAspect, zoomFrom);
        vec2 uvTo = coverUv(vUv - disp * 0.8, uAspectTo, uViewportAspect, zoomTo);

        vec4 colFrom = texture2D(uTexFrom, uvFrom);
        vec4 colTo = texture2D(uTexTo, uvTo);

        // Directional golden lighthouse beam sweep across the frame during morph
        float beamSweepPos = mix(1.35, -0.35, t);
        float beamBand = exp(-pow((vUv.x - beamSweepPos + (n - 0.5) * 0.22) / 0.24, 2.0));
        float wipeMask = smoothstep(beamSweepPos - 0.32, beamSweepPos + 0.32, vUv.x + (n - 0.5) * 0.18);
        float blendFactor = mix(t, 1.0 - wipeMask, 0.45 * transitionEnergy);

        vec3 color = mix(colFrom.rgb, colTo.rgb, clamp(blendFactor, 0.0, 1.0));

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

  let currentProgress = 0;
  let activeStageIdx = 0;

  const updateUI = (progress: number) => {
    currentProgress = Math.max(0, Math.min(1, progress));

    // 1. Update continuous 9-stage anatomical SVG morph
    morphController.update(currentProgress);

    // 2. Update photorealistic WebGL backdrop cross-morph
    const bgPos = getBackdropPos(currentProgress);
    const fromIdx = Math.min(Math.floor(bgPos), backdropTransitions - 1);
    const toIdx = Math.min(fromIdx + 1, totalBackdrops - 1);
    const localMix = bgPos - fromIdx;

    loadTexture(fromIdx);
    loadTexture(toIdx);

    if (textures[fromIdx]) uniforms.uTexFrom.value = textures[fromIdx];
    if (textures[toIdx]) uniforms.uTexTo.value = textures[toIdx];
    uniforms.uAspectFrom.value = textureAspects[fromIdx];
    uniforms.uAspectTo.value = textureAspects[toIdx];
    uniforms.uMix.value = localMix;
    uniforms.uStageProgress.value = currentProgress;

    // 3. Active narrative stage (0..8)
    const exactNarrative = currentProgress * narrativeTransitions;
    const nearestIdx = Math.min(totalNarrativeStages - 1, Math.round(exactNarrative));
    activeStageIdx = nearestIdx;

    captionCards.forEach((card, i) => {
      card.classList.toggle('is-active', i === nearestIdx);
    });

    timelineStops.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === nearestIdx);
      btn.setAttribute('aria-current', i === nearestIdx ? 'step' : 'false');
    });

    const pct = `${(currentProgress * 100).toFixed(2)}%`;
    if (railFillEl) railFillEl.style.height = pct;
    if (glowDotEl) glowDotEl.style.top = pct;

    if (yearCounterEl) {
      yearCounterEl.textContent = getLocalizedYear(currentProgress, nearestIdx);
    }

    renderFrame();
  };

  const renderFrame = () => {
    renderer.render(scene, camera);
  };

  // GSAP ScrollTrigger pin & scrub — unhurried pacing across all 9 evolutionary stages
  const scrollLength = isMobile ? '+=500%' : '+=660%';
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
    const clamped = Math.max(0, Math.min(totalNarrativeStages - 1, stageIndex));
    const targetProgress = clamped / narrativeTransitions;
    const targetScrollY = st.start + (st.end - st.start) * targetProgress;
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  timelineStops.forEach((btn, idx) => {
    btn.addEventListener('click', () => jumpToStage(idx));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = Math.min(totalNarrativeStages - 1, idx + 1);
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
      if (activeStageIdx < totalNarrativeStages - 1) {
        jumpToStage(activeStageIdx + 1);
      } else {
        document.getElementById('faith')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Subtle ambient animation tick when in viewport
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
    uniforms.uTime.value = clock.getElapsedTime();
    renderFrame();
  };
  tick();

  window.addEventListener(
    'resize',
    () => {
      renderer.setSize(wrapper.clientWidth, wrapper.clientHeight, false);
      uniforms.uViewportAspect.value = wrapper.clientWidth / Math.max(wrapper.clientHeight, 1);
      ScrollTrigger.refresh();
      renderFrame();
    },
    { passive: true },
  );

  // Initial draw
  updateUI(0);

  return {
    refreshLanguage: () => {
      if (yearCounterEl) {
        yearCounterEl.textContent = getLocalizedYear(currentProgress, activeStageIdx);
      }
    },
  };
}
