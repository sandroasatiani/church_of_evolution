import * as THREE from 'three';

/**
 * Three.js Volumetric Lighthouse Hero Scene (Multi-Layer Parallax)
 * - Layer 1 (Deepest): Procedural Milky Way galactic band + fine star cluster (slowest parallax)
 * - Layer 2 (Sky): Twinkling starfield (mid-far parallax)
 * - Layer 3 (Midground): Photorealistic lighthouse photo + locked Three.js volumetric sweeping beam
 * - Layer 4 (Foreground): Independent drifting sea mist veil with strong mouse & scroll parallax
 * - Triggers sequential beam-lit reveal of the hero narrative text.
 * - Respects prefers-reduced-motion and simplifies automatically on mobile.
 */
export function initHeroScene(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  const heroEl = document.getElementById('home');
  const bgLayer = document.getElementById('hero-bg-layer');
  const revealEls = Array.from(document.querySelectorAll<HTMLElement>('.beam-reveal'));

  if (!canvas || !heroEl) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-lit'));
    return;
  }

  const isMobile = window.innerWidth < 768;

  // Sequential beam-pass reveal for the hero text
  revealEls.forEach((el, idx) => {
    window.setTimeout(() => {
      el.classList.add('is-lit');
    }, 350 + idx * 340);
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
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 5;

  const sharedNoiseGLSL = /* glsl */ `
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
  `;

  // =========================================================================
  // LAYER 1: Milky Way ("ირმის ნახტომი") Sky Band + Galactic Star Dust
  // Moves subtly at the slowest depth parallax speed on mouse & scroll.
  // =========================================================================
  const milkyUniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uResolution: { value: new THREE.Vector2(heroEl.clientWidth, heroEl.clientHeight) },
  };

  const milkyMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: milkyUniforms,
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
      uniform vec2 uMouse;
      uniform float uScroll;
      uniform vec2 uResolution;

      ${sharedNoiseGLSL}

      void main() {
        // Deep-sky parallax offset (slowest layer)
        vec2 skyUv = vUv + uMouse * vec2(0.016, 0.012) + vec2(0.0, uScroll * 0.035);

        // Keep Milky Way strictly in the upper night sky above the horizon
        float skyMask = smoothstep(0.38, 0.68, skyUv.y);
        if (skyMask <= 0.001) {
          gl_FragColor = vec4(0.0);
          return;
        }

        // Diagonal galactic plane sweeping from upper-left toward mid-right
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 p = vec2((skyUv.x - 0.45) * aspect, skyUv.y - 0.72);
        float angle = -0.46;
        vec2 rot = vec2(
          p.x * cos(angle) - p.y * sin(angle),
          p.x * sin(angle) + p.y * cos(angle)
        );

        // Galactic core bulge + band width
        float band = exp(-pow(rot.y / 0.24, 2.0));
        float coreBulge = exp(-pow((rot.x - 0.12) / 0.65, 2.0)) * 0.7 + 0.3;

        // Organic cosmic dust clouds and dark Great Rift lane through the middle
        float cloud1 = fbm(rot * vec2(2.6, 5.2) + vec2(uTime * 0.003, 1.4));
        float cloud2 = fbm(rot * vec2(6.5, 11.0) - vec2(2.1, uTime * 0.002));
        float darkRift = smoothstep(0.32, 0.68, fbm(rot * vec2(3.8, 9.5) + 4.2));
        float riftCarve = 1.0 - darkRift * exp(-pow(rot.y / 0.075, 2.0)) * 0.78;

        float density = band * coreBulge * (0.42 + 0.68 * cloud1) * (0.65 + 0.35 * cloud2) * riftCarve;
        density *= skyMask;

        // Subtle photographic astrophotography palette (cool sea-blue outer halo + warm star-dust core)
        vec3 outerBlue = vec3(0.36, 0.48, 0.68);
        vec3 coreWarm = vec3(0.86, 0.78, 0.62);
        vec3 color = mix(outerBlue, coreWarm, clamp(coreBulge * cloud1 * 0.85, 0.0, 1.0));

        // Mask down right over the lighthouse lantern glow so the beam stays dominant
        float lanternClear = smoothstep(0.08, 0.26, length(vUv - vec2(0.68, 0.36)));
        float alpha = clamp(density * 0.34 * lanternClear, 0.0, 0.42);

        gl_FragColor = vec4(color * alpha, alpha);
      }
    `,
  });

  const milkyPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), milkyMaterial);
  milkyPlane.position.z = 0.0;
  scene.add(milkyPlane);

  // Fine dense stars aligned along the Milky Way band (same slow parallax)
  const mwStarCount = isMobile ? 160 : 420;
  const mwPositions = new Float32Array(mwStarCount * 3);
  const mwSizes = new Float32Array(mwStarCount);
  const mwWarmth = new Float32Array(mwStarCount);

  for (let i = 0; i < mwStarCount; i++) {
    const along = (Math.random() - 0.5) * 2.4;
    // Gaussian-like spread around galactic axis
    const across = (Math.random() + Math.random() + Math.random() - 1.5) * 0.17;
    const angle = 0.38;
    const x = along * Math.cos(angle) - across * Math.sin(angle);
    const y = 0.44 + along * Math.sin(angle) + across * Math.cos(angle);
    mwPositions[i * 3] = x;
    mwPositions[i * 3 + 1] = Math.max(-0.15, Math.min(1.05, y));
    mwPositions[i * 3 + 2] = Math.random();
    mwSizes[i] = 0.65 + Math.random() * 1.65;
    mwWarmth[i] = Math.random();
  }

  const mwGeo = new THREE.BufferGeometry();
  mwGeo.setAttribute('position', new THREE.BufferAttribute(mwPositions, 3));
  mwGeo.setAttribute('aSize', new THREE.BufferAttribute(mwSizes, 1));
  mwGeo.setAttribute('aWarmth', new THREE.BufferAttribute(mwWarmth, 1));

  const mwStarMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aWarmth;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uScroll;
      varying float vAlpha;
      varying float vWarmth;
      void main() {
        vec3 pos = position;
        // Same slow deep-sky parallax as Milky Way shader
        pos.x -= uMouse.x * 0.032;
        pos.y -= uMouse.y * 0.024 - uScroll * 0.07;
        float skyFade = smoothstep(-0.18, 0.25, pos.y);
        float twinkle = 0.55 + 0.45 * sin(uTime * 1.1 + pos.z * 25.0 + pos.x * 11.0);
        vAlpha = skyFade * twinkle;
        vWarmth = aWarmth;
        gl_Position = vec4(pos.xy, 0.0, 1.0);
        gl_PointSize = aSize * (0.9 + twinkle * 0.35);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      varying float vAlpha;
      varying float vWarmth;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.05, d);
        vec3 col = mix(vec3(0.76, 0.85, 0.98), vec3(0.96, 0.87, 0.68), vWarmth);
        gl_FragColor = vec4(col, glow * vAlpha * 0.65);
      }
    `,
  });

  const mwStars = new THREE.Points(mwGeo, mwStarMat);
  mwStars.position.z = 0.2;
  scene.add(mwStars);

  // =========================================================================
  // LAYER 2: Mid-Sky Parallax Starfield
  // =========================================================================
  const starCount = isMobile ? 70 : 180;
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 2.2;
    starPositions[i * 3 + 1] = Math.random() * 1.15 - 0.15;
    starPositions[i * 3 + 2] = Math.random() * 0.5;
    starSizes[i] = Math.random() * 2.2 + 0.8;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));

  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uScroll;
      varying float vTwinkle;
      void main() {
        vec3 pos = position;
        pos.x -= uMouse.x * 0.052 * (0.4 + pos.z);
        pos.y -= uMouse.y * 0.036 * (0.4 + pos.z) - uScroll * 0.11;
        vTwinkle = 0.55 + 0.45 * sin(uTime * 1.4 + pos.x * 18.0 + pos.y * 12.0);
        gl_Position = vec4(pos.xy, 0.0, 1.0);
        gl_PointSize = aSize * (1.2 + vTwinkle * 0.4);
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float glow = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(0.95, 0.90, 0.78, glow * vTwinkle * 0.58);
      }
    `,
  });

  const stars = new THREE.Points(starGeo, starMat);
  stars.position.z = 0.5;
  scene.add(stars);

  // =========================================================================
  // LAYER 3: Volumetric Sweeping Golden Beam + Midground Sea Mist
  // Anchored to the lighthouse lantern on #hero-bg-layer.
  // =========================================================================
  const beamUniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(heroEl.clientWidth, heroEl.clientHeight) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uOrigin: { value: new THREE.Vector2(isMobile ? 0.62 : 0.68, 0.36) },
    uScroll: { value: 0 },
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
      uniform vec2 uOrigin;
      uniform float uScroll;

      ${sharedNoiseGLSL}

      void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 origin = uOrigin + uMouse * vec2(-0.012, 0.012) + vec2(0.0, uScroll * 0.055);

        vec2 delta = vUv - origin;
        delta.x *= aspect;

        float dist = length(delta);
        float angle = atan(delta.y, delta.x);

        // Slow, hypnotic lighthouse sweep across the left text area and sea
        float sweepAngle = 2.95 + sin(uTime * 0.32) * 0.42 + uMouse.x * 0.06;
        float angleDiff = atan(sin(angle - sweepAngle), cos(angle - sweepAngle));

        // Secondary fainter counter-beam (opposite Fresnel lens face)
        float backAngle = sweepAngle + 3.14159;
        float backDiff = atan(sin(angle - backAngle), cos(angle - backAngle));

        // Volumetric beam cone falloff
        float coneWidth = 0.14 + dist * 0.16;
        float mainCone = exp(-pow(angleDiff / coneWidth, 2.0));
        float backCone = exp(-pow(backDiff / (coneWidth * 1.1), 2.0)) * 0.28;

        // Atmospheric mist turbulence catching the beam
        vec2 mistUv = vec2(vUv.x * 3.2 - uTime * 0.035 + uMouse.x * 0.04, vUv.y * 2.4 + uTime * 0.01);
        float mist = fbm(mistUv);
        float lowSeaMist = smoothstep(0.52, 0.02, vUv.y) * (0.45 + 0.55 * fbm(vec2(vUv.x * 4.5 + uTime * 0.04, vUv.y * 3.5)));

        float radialAtten = exp(-dist * 1.05) * smoothstep(0.015, 0.09, dist);
        float lanternHalo = exp(-dist * 8.5) * 0.72;

        float beamIntensity = (mainCone + backCone) * radialAtten * (0.58 + 0.55 * mist);
        beamIntensity *= (1.0 + lowSeaMist * 0.65);

        vec3 gold = vec3(0.949, 0.761, 0.188);
        vec3 warmCore = vec3(1.0, 0.89, 0.58);
        vec3 mistTint = vec3(0.498, 0.576, 0.671);

        vec3 color = mix(gold, warmCore, clamp(lanternHalo + mainCone * 0.25, 0.0, 1.0)) * (beamIntensity * 0.54 + lanternHalo * 0.55);
        color += mistTint * lowSeaMist * 0.075;

        float alpha = clamp(beamIntensity * 0.58 + lanternHalo * 0.6 + lowSeaMist * 0.09, 0.0, 0.88);
        gl_FragColor = vec4(color, alpha);
      }
    `,
  });

  const beamPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), beamMaterial);
  beamPlane.position.z = 1.0;
  scene.add(beamPlane);

  // =========================================================================
  // LAYER 4: Independent Foreground Sea Mist Veil
  // Moves independently with stronger mouse & scroll parallax across the foreground.
  // =========================================================================
  const fgMistUniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uResolution: { value: new THREE.Vector2(heroEl.clientWidth, heroEl.clientHeight) },
    uOrigin: { value: new THREE.Vector2(isMobile ? 0.62 : 0.68, 0.36) },
  };

  const fgMistMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: fgMistUniforms,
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
      uniform vec2 uMouse;
      uniform float uScroll;
      uniform vec2 uResolution;
      uniform vec2 uOrigin;

      ${sharedNoiseGLSL}

      void main() {
        // Strong independent foreground parallax shift on mouse & scroll
        vec2 fgUv = vUv + uMouse * vec2(-0.095, 0.045) + vec2(0.0, uScroll * 0.14);

        // Two overlapping drifting mist wisps hugging the lower sea & headland
        vec2 drift1 = vec2(fgUv.x * 2.4 + uTime * 0.048, fgUv.y * 3.1 - uTime * 0.012);
        vec2 drift2 = vec2(fgUv.x * 4.2 - uTime * 0.032 + 3.7, fgUv.y * 5.0 + uTime * 0.008);

        float wisp1 = fbm(drift1);
        float wisp2 = fbm(drift2);
        float mistShape = smoothstep(0.34, 0.86, wisp1 * 0.65 + wisp2 * 0.45);

        // Concentrate near bottom 62% of viewport with soft feathering
        float heightMask = smoothstep(0.64, 0.04, fgUv.y);
        float density = mistShape * heightMask;

        // Catch warm golden light when the rotating lighthouse beam sweeps past this mist
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 origin = uOrigin + uMouse * vec2(-0.012, 0.012) + vec2(0.0, uScroll * 0.055);
        vec2 delta = vUv - origin;
        delta.x *= aspect;
        float dist = length(delta);
        float angle = atan(delta.y, delta.x);
        float sweepAngle = 2.95 + sin(uTime * 0.32) * 0.42 + uMouse.x * 0.06;
        float angleDiff = atan(sin(angle - sweepAngle), cos(angle - sweepAngle));
        float beamCatch = exp(-pow(angleDiff / (0.20 + dist * 0.18), 2.0)) * exp(-dist * 0.9);

        vec3 seaMistCol = vec3(0.42, 0.51, 0.63); // cool twilight sea-blue mist
        vec3 goldTint = vec3(0.949, 0.761, 0.188); // golden beam scatter
        vec3 col = mix(seaMistCol, goldTint, clamp(beamCatch * 0.78, 0.0, 0.85));

        float alpha = clamp(density * (0.28 + beamCatch * 0.24), 0.0, 0.44);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const fgMistPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fgMistMaterial);
  fgMistPlane.position.z = 2.0;
  scene.add(fgMistPlane);

  // Smooth mouse & scroll parallax targets
  const mouseTarget = { x: 0, y: 0 };
  const mouseCurrent = { x: 0, y: 0 };
  // Separate smoothed state for foreground mist so it trails slightly with inertia
  const mistMouse = { x: 0, y: 0 };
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

  const updateBackgroundTransform = () => {
    if (!bgLayer) return;
    const yOffset = scrollFactor * 44;
    const mx = mouseCurrent.x * -14;
    const my = mouseCurrent.y * 10;
    bgLayer.style.transform = `translate3d(${mx}px, ${yOffset + my}px, 0) scale(${1.05 + scrollFactor * 0.04})`;
  };

  window.addEventListener(
    'scroll',
    () => {
      const rect = heroEl.getBoundingClientRect();
      scrollFactor = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      beamUniforms.uScroll.value = scrollFactor;
      milkyUniforms.uScroll.value = scrollFactor;
      mwStarMat.uniforms.uScroll.value = scrollFactor;
      starMat.uniforms.uScroll.value = scrollFactor;
      fgMistUniforms.uScroll.value = scrollFactor;
      updateBackgroundTransform();
    },
    { passive: true },
  );

  const onResize = () => {
    const w = heroEl.clientWidth;
    const h = heroEl.clientHeight;
    renderer.setSize(w, h, false);
    const originX = w < 768 ? 0.62 : 0.68;
    beamUniforms.uResolution.value.set(w, h);
    beamUniforms.uOrigin.value.set(originX, 0.36);
    milkyUniforms.uResolution.value.set(w, h);
    fgMistUniforms.uResolution.value.set(w, h);
    fgMistUniforms.uOrigin.value.set(originX, 0.36);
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

    // Independent slower damping for foreground mist veil for organic fluid separation
    mistMouse.x += (mouseTarget.x - mistMouse.x) * 0.028;
    mistMouse.y += (mouseTarget.y - mistMouse.y) * 0.028;

    milkyUniforms.uTime.value = elapsed;
    milkyUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    mwStarMat.uniforms.uTime.value = elapsed;
    mwStarMat.uniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    starMat.uniforms.uTime.value = elapsed;
    starMat.uniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    beamUniforms.uTime.value = elapsed;
    beamUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    fgMistUniforms.uTime.value = elapsed;
    fgMistUniforms.uMouse.value.set(mistMouse.x, mistMouse.y);

    if (!isMobile) {
      updateBackgroundTransform();
    }

    renderer.render(scene, camera);
  };

  animate();
}
