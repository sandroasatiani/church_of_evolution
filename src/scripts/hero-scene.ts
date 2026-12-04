import * as THREE from 'three';

/**
 * Three.js Volumetric Lighthouse Hero Scene
 * - Layered 3D depth: parallax starfield, volumetric sweeping golden beam shader,
 *   and drifting low sea mist that catches the warm golden light (#f2c230).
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

  // Initialize Three.js WebGL renderer with alpha so the photorealistic hero sits cleanly behind
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance',
    });
  } catch {
    // Graceful fallback if WebGL is unavailable
    revealEls.forEach((el) => el.classList.add('is-lit'));
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(heroEl.clientWidth, heroEl.clientHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 2;

  // 1. Volumetric Sweeping Golden Beam + Drifting Sea Mist Shader Plane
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

      void main() {
        float aspect = uResolution.x / max(uResolution.y, 1.0);
        vec2 origin = uOrigin + uMouse * vec2(-0.025, 0.02) + vec2(0.0, uScroll * 0.12);

        // Aspect-corrected vector from lighthouse lantern to pixel
        vec2 delta = vUv - origin;
        delta.x *= aspect;

        float dist = length(delta);
        float angle = atan(delta.y, delta.x);

        // Slow, hypnotic lighthouse sweep across the left text area and sea
        float sweepAngle = 2.95 + sin(uTime * 0.32) * 0.42 + uMouse.x * 0.08;
        float angleDiff = atan(sin(angle - sweepAngle), cos(angle - sweepAngle));

        // Secondary fainter counter-beam (opposite Fresnel lens face)
        float backAngle = sweepAngle + 3.14159;
        float backDiff = atan(sin(angle - backAngle), cos(angle - backAngle));

        // Volumetric beam cone falloff
        float coneWidth = 0.14 + dist * 0.16;
        float mainCone = exp(-pow(angleDiff / coneWidth, 2.0));
        float backCone = exp(-pow(backDiff / (coneWidth * 1.1), 2.0)) * 0.28;

        // Atmospheric mist turbulence catching the beam
        vec2 mistUv = vec2(vUv.x * 3.2 - uTime * 0.035, vUv.y * 2.4 + uTime * 0.01);
        float mist = fbm(mistUv);
        float lowSeaMist = smoothstep(0.52, 0.02, vUv.y) * (0.45 + 0.55 * fbm(vec2(vUv.x * 4.5 + uTime * 0.04, vUv.y * 3.5)));

        float radialAtten = exp(-dist * 1.05) * smoothstep(0.015, 0.09, dist);
        float lanternHalo = exp(-dist * 8.5) * 0.72;

        float beamIntensity = (mainCone + backCone) * radialAtten * (0.58 + 0.55 * mist);
        beamIntensity *= (1.0 + lowSeaMist * 0.65);

        // Brand beam yellow (#f2c230) with warm orange-gold core
        vec3 gold = vec3(0.949, 0.761, 0.188);
        vec3 warmCore = vec3(1.0, 0.89, 0.58);
        vec3 mistTint = vec3(0.498, 0.576, 0.671); // muted sea blue #7f93ab

        vec3 color = mix(gold, warmCore, clamp(lanternHalo + mainCone * 0.25, 0.0, 1.0)) * (beamIntensity * 0.52 + lanternHalo * 0.55);
        // Subtle drifting sea mist near the bottom
        color += mistTint * lowSeaMist * 0.075;

        float alpha = clamp(beamIntensity * 0.58 + lanternHalo * 0.6 + lowSeaMist * 0.09, 0.0, 0.88);
        gl_FragColor = vec4(color, alpha);
      }
    `,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), beamMaterial);
  scene.add(quad);

  // 2. Parallax Starfield & Floating Dust Motes in 3D space
  const starCount = isMobile ? 70 : 180;
  const starPositions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 2.2;
    starPositions[i * 3 + 1] = Math.random() * 1.15 - 0.15; // mostly upper sky & mist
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
    },
    vertexShader: /* glsl */ `
      attribute float aSize;
      uniform float uTime;
      uniform vec2 uMouse;
      varying float vTwinkle;
      void main() {
        vec3 pos = position;
        pos.x += uMouse.x * 0.04 * (0.4 + pos.z);
        pos.y += uMouse.y * 0.03 * (0.4 + pos.z);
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
        gl_FragColor = vec4(0.95, 0.90, 0.78, glow * vTwinkle * 0.55);
      }
    `,
  });

  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Smooth mouse & scroll parallax targets
  const mouseTarget = { x: 0, y: 0 };
  const mouseCurrent = { x: 0, y: 0 };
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

  const onScroll = () => {
    const rect = heroEl.getBoundingClientRect();
    scrollFactor = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
    beamUniforms.uScroll.value = scrollFactor;
    if (bgLayer) {
      const yOffset = scrollFactor * 42;
      const mx = mouseCurrent.x * -10;
      const my = mouseCurrent.y * 8;
      bgLayer.style.transform = `translate3d(${mx}px, ${yOffset + my}px, 0) scale(${1.04 + scrollFactor * 0.04})`;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  const onResize = () => {
    const w = heroEl.clientWidth;
    const h = heroEl.clientHeight;
    renderer.setSize(w, h, false);
    beamUniforms.uResolution.value.set(w, h);
    beamUniforms.uOrigin.value.set(w < 768 ? 0.62 : 0.68, 0.36);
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
    mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.045;
    mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.045;

    beamUniforms.uTime.value = elapsed;
    beamUniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);
    starMat.uniforms.uTime.value = elapsed;
    starMat.uniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);

    if (bgLayer && !isMobile) {
      const yOffset = scrollFactor * 42;
      bgLayer.style.transform = `translate3d(${mouseCurrent.x * -12}px, ${yOffset + mouseCurrent.y * 8}px, 0) scale(${1.04 + scrollFactor * 0.04})`;
    }

    renderer.render(scene, camera);
  };

  animate();
}
