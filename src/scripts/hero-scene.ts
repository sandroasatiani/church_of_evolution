import * as THREE from 'three';

/**
 * Three.js 5-Layer Photorealistic Parallax Hero + Volumetric Sweeping Beam
 * Uses Karl's 5 separated LightHouse layers in one synchronized WebGL compositor:
 *   1. hero-sky-horizon.webp       (deep sky & flat horizon — slowest parallax)
 *   2. hero-milkyway.webp          (Milky Way band — slow deep-sky parallax)
 *   3. hero-lighthouse-cutout.webp (alpha-extracted lighthouse & rocks — midground parallax)
 *   3.5 Volumetric Beam Shader     (rotates around exact lantern pixel, locked to Layer 3)
 *   4. hero-mist-sea.webp          (low sea mist & ripples — mid-foreground parallax + drift)
 *   5. hero-mist-fg.webp           (foreground fog wisps — independent fast mouse parallax + beam scatter)
 */
export function initHeroScene(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  const heroEl = document.getElementById('home');
  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.beam-reveal'));

  if (!canvas || !heroEl) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-lit'));
    return;
  }

  const isMobile = window.innerWidth < 768;
  const baseUrl = document.body.dataset.baseUrl || '/';
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  // Sequential beam-pass reveal for hero copy
  revealEls.forEach((el, idx) => {
    window.setTimeout(() => {
      el.classList.add('is-lit');
    }, 320 + idx * 320);
  });

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance',
    });
  } catch {
    revealEls.forEach((el) => el.classList.add('is-lit'));
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(heroEl.clientWidth, heroEl.clientHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  camera.position.z = 10;

  // Load all 5 separated LightHouse textures
  const loader = new THREE.TextureLoader();
  let loadedCount = 0;
  const totalTex = 5;

  const loadTex = (filename: string): THREE.Texture => {
    const tex = loader.load(`${base}images/${filename}`, () => {
      loadedCount++;
      if (loadedCount >= totalTex) {
        heroEl.classList.add('is-3d-ready');
      }
    });
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  const texSky = loadTex('hero-sky-horizon.webp');
  const texMilky = loadTex('hero-milkyway.webp');
  const texLighthouse = loadTex('hero-lighthouse-cutout.webp');
  const texMistSea = loadTex('hero-mist-sea.webp');
  const texMistFg = loadTex('hero-mist-fg.webp');

  const imgAspect = 1920 / 1072;
  // Measured lantern core on hero-lighthouse-cutout.webp (1574/1920, 1 - 225/1072)
  const lanternTexUv = new THREE.Vector2(0.8198, 0.7901);

  const sharedCoverGLSL = /* glsl */ `
    vec2 coverUv(vec2 uv, float imgAsp, float viewAsp, float zoom, float focusX, vec2 shift) {
      vec2 centered = (uv - 0.5) / zoom;
      if (viewAsp > imgAsp) {
        centered.y *= imgAsp / viewAsp;
      } else {
        centered.x *= viewAsp / imgAsp;
      }
      vec2 res = centered + vec2(focusX, 0.5) + shift;
      return clamp(res, 0.001, 0.999);
    }
  `;

  // Helper to build a parallax photo layer shader
  const createPhotoLayer = (
    tex: THREE.Texture,
    options: {
      z: number;
      blending: THREE.Blending;
      opacity: number;
      zoom: number;
      mouseStrength: [number, number];
      scrollStrength: number;
      driftSpeed?: number;
      vignetteDarken?: number;
    },
  ) => {
    const uniforms = {
      uTex: { value: tex },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
      uViewAspect: { value: heroEl.clientWidth / Math.max(heroEl.clientHeight, 1) },
      uImgAspect: { value: imgAspect },
      uZoom: { value: options.zoom },
      uFocusX: { value: isMobile ? 0.68 : 0.5 },
      uMouseStrength: { value: new THREE.Vector2(options.mouseStrength[0], options.mouseStrength[1]) },
      uScrollStrength: { value: options.scrollStrength },
      uOpacity: { value: options.opacity },
      uDrift: { value: options.driftSpeed ?? 0 },
      uVignette: { value: options.vignetteDarken ?? 0 },
    };

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: options.blending,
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
        uniform sampler2D uTex;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uScroll;
        uniform float uViewAspect;
        uniform float uImgAspect;
        uniform float uZoom;
        uniform float uFocusX;
        uniform vec2 uMouseStrength;
        uniform float uScrollStrength;
        uniform float uOpacity;
        uniform float uDrift;
        uniform float uVignette;

        ${sharedCoverGLSL}

        void main() {
          vec2 shift = uMouse * uMouseStrength + vec2(sin(uTime * 0.25) * uDrift, -uScroll * uScrollStrength);
          vec2 uv = coverUv(vUv, uImgAspect, uViewAspect, uZoom, uFocusX, shift);
          vec4 col = texture2D(uTex, uv);

          if (uVignette > 0.0) {
            // Subtle left-side readability shadow over Milky Way so cream Hero text stays crisp
            float leftFade = smoothstep(0.0, 0.58, vUv.x);
            col.rgb *= mix(1.0 - uVignette, 1.0, leftFade);
          }

          gl_FragColor = vec4(col.rgb, col.a * uOpacity);
        }
      `,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    mesh.position.z = options.z;
    scene.add(mesh);
    return uniforms;
  };

  // LAYER 1: Night sky & calm ocean horizon (deepest)
  const skyUniforms = createPhotoLayer(texSky, {
    z: 0,
    blending: THREE.NormalBlending,
    opacity: 1.0,
    zoom: 1.05,
    mouseStrength: [-0.008, 0.005],
    scrollStrength: 0.018,
  });

  // LAYER 2: Milky Way ("ირმის ნახტომი") — slow independent sky parallax
  const milkyUniforms = createPhotoLayer(texMilky, {
    z: 1,
    blending: THREE.AdditiveBlending,
    opacity: 0.66,
    zoom: 1.07,
    mouseStrength: [-0.022, 0.014],
    scrollStrength: 0.045,
    vignetteDarken: 0.35,
  });

  // LAYER 3: Isolated Striped Lighthouse & Basalt Cliff (alpha cutout)
  const lhMouseStrength: [number, number] = [-0.038, 0.02];
  const lhScrollStrength = 0.095;
  const lhZoom = 1.08;
  const lhUniforms = createPhotoLayer(texLighthouse, {
    z: 2,
    blending: THREE.NormalBlending,
    opacity: 1.0,
    zoom: lhZoom,
    mouseStrength: lhMouseStrength,
    scrollStrength: lhScrollStrength,
  });

  // LAYER 3.5: Volumetric Sweeping Golden Beam locked to Layer 3's exact lantern coordinate
  const beamUniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(heroEl.clientWidth, heroEl.clientHeight) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uViewAspect: { value: heroEl.clientWidth / Math.max(heroEl.clientHeight, 1) },
    uImgAspect: { value: imgAspect },
    uZoom: { value: lhZoom },
    uFocusX: { value: isMobile ? 0.68 : 0.5 },
    uMouseStrength: { value: new THREE.Vector2(lhMouseStrength[0], lhMouseStrength[1]) },
    uScrollStrength: { value: lhScrollStrength },
    uLanternTexUv: { value: lanternTexUv },
  };

  const beamMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: beamUniforms,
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
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform float uScroll;
      uniform float uViewAspect;
      uniform float uImgAspect;
      uniform float uZoom;
      uniform float uFocusX;
      uniform vec2 uMouseStrength;
      uniform float uScrollStrength;
      uniform vec2 uLanternTexUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        // Compute exact screen-space UV of the lantern room matching Layer 3's coverUv + parallax
        vec2 shift = uMouse * uMouseStrength + vec2(0.0, -uScroll * uScrollStrength);
        vec2 centered = uLanternTexUv - vec2(uFocusX, 0.5) - shift;
        if (uViewAspect > uImgAspect) {
          centered.y *= uViewAspect / uImgAspect;
        } else {
          centered.x *= uImgAspect / uViewAspect;
        }
        vec2 origin = centered * uZoom + 0.5;

        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 delta = vUv - origin;
        delta.x *= aspect;

        float dist = length(delta);
        float angle = atan(delta.y, delta.x);

        // Sweeping volumetric lighthouse cone across the mist and left narrative space
        float sweepAngle = 3.04 + sin(uTime * 0.34) * 0.36 + uMouse.x * 0.06;
        float angleDiff = atan(sin(angle - sweepAngle), cos(angle - sweepAngle));

        float backAngle = sweepAngle + 3.14159;
        float backDiff = atan(sin(angle - backAngle), cos(angle - backAngle));

        float coneWidth = 0.11 + dist * 0.14;
        float mainCone = exp(-pow(angleDiff / coneWidth, 2.0));
        float backCone = exp(-pow(backDiff / (coneWidth * 1.15), 2.0)) * 0.28;

        // Atmospheric mist turbulence illuminated inside the beam
        vec2 mistUv = vec2(vUv.x * 3.4 - uTime * 0.035, vUv.y * 2.5 + uTime * 0.01);
        float mist = fbm(mistUv);

        float radialAtten = exp(-dist * 0.92) * smoothstep(0.01, 0.065, dist);
        float lanternHalo = exp(-dist * 11.0) * 0.62;

        float intensity = (mainCone + backCone) * radialAtten * (0.62 + 0.55 * mist);

        vec3 gold = vec3(0.949, 0.761, 0.188);
        vec3 warmCore = vec3(1.0, 0.91, 0.64);
        vec3 col = mix(gold, warmCore, clamp(lanternHalo + mainCone * 0.25, 0.0, 1.0)) * (intensity * 0.55 + lanternHalo * 0.55);

        float alpha = clamp(intensity * 0.60 + lanternHalo * 0.58, 0.0, 0.85);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const beamMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), beamMaterial);
  beamMesh.position.z = 3;
  scene.add(beamMesh);

  // LAYER 4: Low Sea Mist & Calm Water Ripples (mid-foreground parallax + subtle drift)
  const mistSeaUniforms = createPhotoLayer(texMistSea, {
    z: 4,
    blending: THREE.AdditiveBlending,
    opacity: 0.9,
    zoom: 1.1,
    mouseStrength: [-0.064, 0.028],
    scrollStrength: 0.14,
    driftSpeed: 0.012,
  });

  // LAYER 5: Independent Foreground Sea Mist Veil (strongest mouse & scroll parallax + fluid inertia)
  const mistFgUniforms = createPhotoLayer(texMistFg, {
    z: 5,
    blending: THREE.AdditiveBlending,
    opacity: 0.52,
    zoom: 1.15,
    mouseStrength: [-0.115, 0.048],
    scrollStrength: 0.22,
    driftSpeed: -0.02,
  });

  // Mouse & scroll targets
  const mouseTarget = { x: 0, y: 0 };
  const mouseCurrent = { x: 0, y: 0 };
  // Independent slower damping for foreground mist so it floats with its own organic momentum
  const fgMouse = { x: 0, y: 0 };
  let scrollFactor = 0;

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

  window.addEventListener(
    'scroll',
    () => {
      const rect = heroEl.getBoundingClientRect();
      scrollFactor = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      skyUniforms.uScroll.value = scrollFactor;
      milkyUniforms.uScroll.value = scrollFactor;
      lhUniforms.uScroll.value = scrollFactor;
      beamUniforms.uScroll.value = scrollFactor;
      mistSeaUniforms.uScroll.value = scrollFactor;
      mistFgUniforms.uScroll.value = scrollFactor;
    },
    { passive: true },
  );

  const onResize = () => {
    const w = heroEl.clientWidth;
    const h = heroEl.clientHeight;
    const asp = w / Math.max(h, 1);
    const focus = w < 768 ? 0.68 : 0.5;
    renderer.setSize(w, h, false);

    [skyUniforms, milkyUniforms, lhUniforms, mistSeaUniforms, mistFgUniforms].forEach((u) => {
      u.uViewAspect.value = asp;
      u.uFocusX.value = focus;
    });
    beamUniforms.uResolution.value.set(w, h);
    beamUniforms.uViewAspect.value = asp;
    beamUniforms.uFocusX.value = focus;
  };
  window.addEventListener('resize', onResize, { passive: true });

  let isVisible = true;
  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.02 },
  );
  observer.observe(heroEl);

  const clock = new THREE.Clock();
  const animate = () => {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const elapsed = clock.getElapsedTime();
    mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.05;
    mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.05;

    fgMouse.x += (mouseTarget.x - fgMouse.x) * 0.026;
    fgMouse.y += (mouseTarget.y - fgMouse.y) * 0.026;

    skyUniforms.uTime.value = elapsed;
    skyUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    milkyUniforms.uTime.value = elapsed;
    milkyUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    lhUniforms.uTime.value = elapsed;
    lhUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    beamUniforms.uTime.value = elapsed;
    beamUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    mistSeaUniforms.uTime.value = elapsed;
    mistSeaUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    mistFgUniforms.uTime.value = elapsed;
    mistFgUniforms.uMouse.value.set(fgMouse.x, fgMouse.y);

    renderer.render(scene, camera);
  };

  animate();
}
