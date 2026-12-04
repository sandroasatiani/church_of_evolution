import * as THREE from 'three';

/**
 * Generates procedural weathered striped lighthouse masonry albedo + bump maps
 * so the 3D tower feels tactile and photographic under the golden lantern light.
 */
function createLighthouseTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 1024;
  const albedo = document.createElement('canvas');
  albedo.width = w;
  albedo.height = h;
  const actx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = w;
  bump.height = h;
  const bctx = bump.getContext('2d')!;

  // White-and-dark striped lighthouse bands matching Karl's prompt
  const stripes = [
    { y0: 0.0, y1: 0.16, color: '#172033' },
    { y0: 0.16, y1: 0.42, color: '#dcd4c2' },
    { y0: 0.42, y1: 0.68, color: '#172033' },
    { y0: 0.68, y1: 0.9, color: '#dcd4c2' },
    { y0: 0.9, y1: 1.0, color: '#172033' },
  ];

  for (const s of stripes) {
    actx.fillStyle = s.color;
    actx.fillRect(0, s.y0 * h, w, (s.y1 - s.y0) * h + 1);
  }

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Subtle weathered stone courses & salt-spray grain
  for (let row = 0; row < 48; row++) {
    const y = (row / 48) * h;
    actx.fillStyle = 'rgba(10, 14, 24, 0.12)';
    actx.fillRect(0, y, w, 2);
    bctx.fillStyle = 'rgba(40, 40, 40, 0.45)';
    bctx.fillRect(0, y, w, 2);
  }

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 1 + Math.random() * 3;
    const dark = Math.random() > 0.45;
    actx.fillStyle = dark ? 'rgba(12, 18, 30, 0.09)' : 'rgba(240, 232, 214, 0.07)';
    actx.fillRect(x, y, r, r);
    bctx.fillStyle = dark ? 'rgba(60, 60, 60, 0.25)' : 'rgba(195, 195, 195, 0.22)';
    bctx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Generates a soft radial mist/glow texture for drifting sea mist sprites.
 */
function createMistTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, 'rgba(200, 215, 232, 0.36)');
  g.addColorStop(0.45, 'rgba(127, 147, 171, 0.16)');
  g.addColorStop(1, 'rgba(13, 19, 32, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/**
 * Builds an articulated 3D bird (blackbird / coastal seabird) with inner & outer
 * wing segments so flapping & banking feel fluid and organic.
 */
function createBirdRig() {
  const root = new THREE.Group();
  const bodyTiltGroup = new THREE.Group();
  root.add(bodyTiltGroup);

  const featherMat = new THREE.MeshStandardMaterial({
    color: 0x161b26,
    roughness: 0.58,
    metalness: 0.18,
  });

  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    roughness: 0.45,
    metalness: 0.1,
  });

  // Streamlined torso (aligned along +Z forward)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), featherMat);
  torso.scale.set(0.78, 0.72, 2.35);
  bodyTiltGroup.add(torso);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), featherMat);
  head.position.set(0, 0.06, 0.31);
  head.scale.set(0.88, 0.9, 1.12);
  bodyTiltGroup.add(head);

  // Warm golden-amber blackbird beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.11, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.052, 0.42);
  bodyTiltGroup.add(beak);

  // Fanned tail feathers
  const tailGeo = new THREE.BufferGeometry();
  const tailVerts = new Float32Array([
    0, 0.01, -0.25,
    -0.14, 0.03, -0.58,
    0.14, 0.03, -0.58,
  ]);
  tailGeo.setAttribute('position', new THREE.BufferAttribute(tailVerts, 3));
  tailGeo.computeVertexNormals();
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0x161b26,
    roughness: 0.6,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const tail = new THREE.Mesh(tailGeo, tailMat);
  bodyTiltGroup.add(tail);

  // Helper for articulated swept wing (inner wing + outer primary wingtip)
  const buildWing = (side: 1 | -1) => {
    const innerPivot = new THREE.Group();
    innerPivot.position.set(side * 0.07, 0.04, 0.07);

    const innerGeo = new THREE.BufferGeometry();
    const iv = new Float32Array([
      0, 0, 0.14,
      0, 0, -0.14,
      side * 0.46, 0.02, 0.05,
      side * 0.46, 0.01, -0.15,
    ]);
    innerGeo.setAttribute('position', new THREE.BufferAttribute(iv, 3));
    innerGeo.setIndex(side === 1 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]);
    innerGeo.computeVertexNormals();
    const innerMesh = new THREE.Mesh(innerGeo, tailMat);
    innerPivot.add(innerMesh);

    const outerPivot = new THREE.Group();
    outerPivot.position.set(side * 0.46, 0.015, -0.02);

    const outerGeo = new THREE.BufferGeometry();
    const ov = new Float32Array([
      0, 0, 0.07,
      0, 0, -0.13,
      side * 0.44, 0.01, -0.14,
      side * 0.34, 0.0, -0.22,
    ]);
    outerGeo.setAttribute('position', new THREE.BufferAttribute(ov, 3));
    outerGeo.setIndex(side === 1 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]);
    outerGeo.computeVertexNormals();
    const outerMesh = new THREE.Mesh(outerGeo, tailMat);
    outerPivot.add(outerMesh);

    innerPivot.add(outerPivot);
    bodyTiltGroup.add(innerPivot);

    return { innerPivot, outerPivot };
  };

  const leftWing = buildWing(-1);
  const rightWing = buildWing(1);

  return {
    root,
    bodyTiltGroup,
    leftWing,
    rightWing,
    featherMat,
    tailMat,
  };
}

/**
 * Full 3D Three.js Hero Scene:
 * - Rocky basalt coastal headland & animated dark reflective sea
 * - Detailed 3D striped lighthouse with glowing Fresnel lens & dual rotating volumetric beams
 * - Drifting sea mist & 3D parallax starfield
 * - Articulated blackbird circling the lighthouse in an upward-climbing spiral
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
      alpha: false,
      antialias: !isMobile,
      powerPreference: 'high-performance',
    });
  } catch {
    revealEls.forEach((el) => el.classList.add('is-lit'));
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.setSize(heroEl.clientWidth, heroEl.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b101d);
  scene.fog = new THREE.FogExp2(0x0d1424, 0.0175);

  const camera = new THREE.PerspectiveCamera(
    42,
    heroEl.clientWidth / Math.max(heroEl.clientHeight, 1),
    0.2,
    180,
  );
  const baseCamPos = new THREE.Vector3(
    isMobile ? -1.2 : -3.4,
    isMobile ? 4.8 : 5.4,
    isMobile ? 25.5 : 21.5,
  );
  const lookTarget = new THREE.Vector3(isMobile ? 0.8 : 1.5, 5.1, 0);
  camera.position.copy(baseCamPos);
  camera.lookAt(lookTarget);

  // =========================================================================
  // Lighting: Twilight Ambient + Cool Moonlight + Rotating Golden Lantern
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0x4c6285, 0x090e18, 0.72);
  scene.add(hemiLight);

  const moonRim = new THREE.DirectionalLight(0x88a4c9, 0.9);
  moonRim.position.set(-14, 18, -10);
  scene.add(moonRim);

  // =========================================================================
  // 1. Night Sky Starfield Dome
  // =========================================================================
  const starCount = isMobile ? 420 : 950;
  const starPos = new Float32Array(starCount * 3);
  const starSize = new Float32Array(starCount);
  const starSeed = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48; // upper hemisphere
    const r = 72 + Math.random() * 14;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 1.5;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 18;
    starSize[i] = 0.8 + Math.random() * 2.4;
    starSeed[i] = Math.random() * 10;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
  starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeed, 1));

  const starMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vTwinkle = 0.48 + 0.52 * sin(uTime * 1.5 + aSeed * 6.28);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (95.0 / max(-mv.z, 1.0));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision mediump float;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.05, d) * vTwinkle * 0.85;
        gl_FragColor = vec4(0.95, 0.91, 0.82, alpha);
      }
    `,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // =========================================================================
  // 2. Calm Dark Reflective 3D Sea (Custom Animated Ripple + Beam Reflection)
  // =========================================================================
  const towerX = isMobile ? 1.5 : 4.2;
  const towerZ = -1.2;

  const seaUniforms = {
    uTime: { value: 0 },
    uBeamDir: { value: new THREE.Vector2(-1, 0) },
    uTowerXZ: { value: new THREE.Vector2(towerX, towerZ) },
  };

  const seaMat = new THREE.ShaderMaterial({
    uniforms: seaUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vWorldPos;
      uniform float uTime;
      uniform vec2 uBeamDir;
      uniform vec2 uTowerXZ;

      float wave(vec2 p) {
        float w = 0.0;
        w += sin(p.x * 1.6 + uTime * 0.75 + sin(p.y * 0.9)) * 0.45;
        w += sin(p.y * 2.4 - uTime * 0.55 + p.x * 0.5) * 0.35;
        w += sin((p.x - p.y) * 4.2 + uTime * 1.1) * 0.2;
        return w;
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float eps = 0.08;
        float h0 = wave(p);
        float hx = wave(p + vec2(eps, 0.0));
        float hz = wave(p + vec2(0.0, eps));
        vec3 n = normalize(vec3(h0 - hx, 0.32, h0 - hz));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.6);

        // Deep calm navy-black ocean base
        vec3 deepWater = vec3(0.032, 0.052, 0.095);
        vec3 horizonSky = vec3(0.11, 0.16, 0.27);
        vec3 col = mix(deepWater, horizonSky, fresnel * 0.42);

        // Sweeping golden lighthouse reflection path across the waves
        vec2 fromTower = p - uTowerXZ;
        float distTower = length(fromTower);
        vec2 dirTower = fromTower / max(distTower, 0.001);
        float alignMain = max(dot(dirTower, normalize(uBeamDir)), 0.0);
        float alignBack = max(dot(dirTower, -normalize(uBeamDir)), 0.0);

        float rippleGlint = pow(max(n.x * 0.6 + n.z * 0.8 + 0.55, 0.0), 7.0);
        float beamPatch = (pow(alignMain, 10.0) + pow(alignBack, 12.0) * 0.32) * exp(-distTower * 0.052);
        vec3 gold = vec3(0.949, 0.761, 0.188);
        col += gold * beamPatch * (0.28 + 0.85 * rippleGlint);

        // Subtle warm lantern shimmer near the base of the headland
        float baseGlow = exp(-distTower * 0.16) * 0.14;
        col += gold * baseGlow * (0.4 + 0.6 * rippleGlint);

        // Distance atmospheric fog into deep navy
        float camDist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(camDist * 0.017, 2.0));
        col = mix(col, vec3(0.051, 0.075, 0.129), clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const seaMesh = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), seaMat);
  seaMesh.rotation.x = -Math.PI / 2;
  seaMesh.position.y = 0;
  scene.add(seaMesh);

  // =========================================================================
  // 3. Rocky Headland & Full 3D Striped Lighthouse
  // =========================================================================
  const lighthouseGroup = new THREE.Group();
  lighthouseGroup.position.set(towerX, 0, towerZ);
  scene.add(lighthouseGroup);

  // Sculpted jagged basalt headland rocks
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x1a2130,
    roughness: 0.92,
    metalness: 0.06,
    flatShading: true,
  });

  const rockConfigs = [
    { x: 0, y: 0.45, z: 0, rx: 3.8, ry: 1.55, rz: 3.1, rot: 0.2 },
    { x: -2.4, y: 0.2, z: 0.9, rx: 2.3, ry: 1.05, rz: 1.9, rot: 0.8 },
    { x: 2.2, y: 0.25, z: -0.6, rx: 2.4, ry: 1.15, rz: 2.1, rot: 1.4 },
    { x: -0.9, y: 0.1, z: 2.0, rx: 1.9, ry: 0.75, rz: 1.6, rot: 2.1 },
    { x: 1.3, y: 0.05, z: 1.7, rx: 1.6, ry: 0.65, rz: 1.5, rot: 0.5 },
    { x: -3.9, y: -0.05, z: 0.4, rx: 1.4, ry: 0.55, rz: 1.2, rot: 1.1 },
  ];

  for (const rc of rockConfigs) {
    const geo = new THREE.IcosahedronGeometry(1, 2);
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const n =
        1 +
        0.22 * Math.sin(vx * 3.7 + rc.rot) * Math.cos(vz * 4.1) +
        0.14 * Math.sin(vy * 5.2);
      posAttr.setXYZ(i, vx * n, vy * n, vz * n);
    }
    geo.computeVertexNormals();
    const rock = new THREE.Mesh(geo, rockMat);
    rock.position.set(rc.x, rc.y, rc.z);
    rock.scale.set(rc.rx, rc.ry, rc.rz);
    rock.rotation.y = rc.rot;
    lighthouseGroup.add(rock);
  }

  // Stone foundation plinth
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x242d3f,
    roughness: 0.85,
    metalness: 0.08,
  });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.72, 1.3, 32), plinthMat);
  plinth.position.y = 1.65;
  lighthouseGroup.add(plinth);

  // Small keeper's doorway glowing warmly at the base
  const doorGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.58, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xf2c230 }),
  );
  doorGlow.position.set(-1.35, 1.58, 0.62);
  doorGlow.rotation.y = -Math.PI * 0.36;
  lighthouseGroup.add(doorGlow);

  // Main Tapered Striped Lighthouse Tower
  const { map: towerMap, bumpMap: towerBump } = createLighthouseTextures();
  const towerMat = new THREE.MeshStandardMaterial({
    map: towerMap,
    bumpMap: towerBump,
    bumpScale: 0.06,
    roughness: 0.78,
    metalness: 0.05,
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 1.38, 7.6, 48, 12), towerMat);
  tower.position.y = 6.0;
  lighthouseGroup.add(tower);

  // Tiny warm tower staircase windows
  const winMat = new THREE.MeshBasicMaterial({ color: 0xf7cf56 });
  for (const wy of [4.2, 6.2, 8.0]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.12), winMat);
    const angle = -Math.PI * 0.34;
    const radiusAtY = 1.38 - ((wy - 2.2) / 7.6) * (1.38 - 0.84);
    win.position.set(Math.cos(angle) * radiusAtY * -1, wy, Math.sin(angle) * radiusAtY * -1);
    win.lookAt(win.position.x * 2, wy, win.position.z * 2);
    lighthouseGroup.add(win);
  }

  // Corbelled Gallery Deck & Iron Railing
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x111724,
    roughness: 0.45,
    metalness: 0.65,
  });

  const galleryDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 0.86, 0.38, 36),
    plinthMat,
  );
  galleryDeck.position.y = 9.95;
  lighthouseGroup.add(galleryDeck);

  const railTop = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.025, 8, 36), darkMetalMat);
  railTop.rotation.x = Math.PI / 2;
  railTop.position.y = 10.48;
  lighthouseGroup.add(railTop);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), darkMetalMat);
    post.position.set(Math.cos(a) * 1.08, 10.3, Math.sin(a) * 1.08);
    lighthouseGroup.add(post);
  }

  // Lantern Room (Glass + Mullions + Glowing Fresnel Core)
  const lanternY = 10.72;
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfbe39a,
    emissive: 0xf2c230,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.48,
    roughness: 0.15,
    metalness: 0.2,
  });
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 1.15, 24, 1, true),
    glassMat,
  );
  lanternGlass.position.y = lanternY;
  lighthouseGroup.add(lanternGlass);

  // Vertical metal lantern frames
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.18, 6), darkMetalMat);
    strut.position.set(Math.cos(a) * 0.7, lanternY, Math.sin(a) * 0.7);
    lighthouseGroup.add(strut);
  }

  // Cupola Dome & Lightning Spire
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    darkMetalMat,
  );
  dome.position.y = 11.28;
  lighthouseGroup.add(dome);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.72, 10), darkMetalMat);
  spire.position.y = 12.18;
  lighthouseGroup.add(spire);

  // Glowing Fresnel Lens Core + Real 3D Lights
  const fresnelCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xfff2c2 }),
  );
  fresnelCore.position.y = lanternY;
  lighthouseGroup.add(fresnelCore);

  const lanternPoint = new THREE.PointLight(0xf2c230, 14, 24, 1.5);
  lanternPoint.position.y = lanternY;
  lighthouseGroup.add(lanternPoint);

  // =========================================================================
  // 4. Rotating Volumetric 3D Lighthouse Beams (Custom Fresnel + Mist Shader)
  // =========================================================================
  const beamRig = new THREE.Group();
  beamRig.position.y = lanternY;
  lighthouseGroup.add(beamRig);

  const beamShaderMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      uniform float uTime;

      void main() {
        // vUv.y = 1 at lantern apex, 0 at far open mouth of the cone
        float along = pow(vUv.y, 1.45);
        float edgeSoft = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.75);

        // Subtle atmospheric mist shimmer inside the light cone
        float mist = 0.82 + 0.18 * sin(vUv.y * 14.0 - uTime * 0.9 + vUv.x * 6.28);

        vec3 gold = vec3(0.949, 0.761, 0.188);
        vec3 warmWhite = vec3(1.0, 0.92, 0.66);
        vec3 col = mix(gold, warmWhite, smoothstep(0.68, 1.0, vUv.y));

        float alpha = along * edgeSoft * mist * 0.42;
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const beamLength = 26;
  const beamRadius = 4.6;
  const coneGeo = new THREE.ConeGeometry(beamRadius, beamLength, 36, 1, true);
  // Shift apex to local origin along +X
  coneGeo.translate(0, -beamLength / 2, 0);
  coneGeo.rotateZ(Math.PI / 2);

  const primaryBeam = new THREE.Mesh(coneGeo, beamShaderMat);
  primaryBeam.rotation.z = -0.08; // slight downward tilt toward the sea
  beamRig.add(primaryBeam);

  const secondaryBeam = new THREE.Mesh(coneGeo, beamShaderMat);
  secondaryBeam.rotation.y = Math.PI;
  secondaryBeam.rotation.z = 0.08;
  secondaryBeam.scale.set(0.85, 0.65, 0.65);
  beamRig.add(secondaryBeam);

  // Real 3D SpotLight rotating with the beam so it physically lights the bird & rocks!
  const beamSpot = new THREE.SpotLight(0xf2c230, 55, 36, Math.PI * 0.19, 0.72, 1.2);
  beamSpot.position.set(0, 0, 0);
  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(-14, -1.5, 0);
  beamRig.add(spotTarget);
  beamSpot.target = spotTarget;
  beamRig.add(beamSpot);

  // =========================================================================
  // 5. Drifting Low Sea Mist Sprites
  // =========================================================================
  const mistTex = createMistTexture();
  const mistSprites: { sprite: THREE.Sprite; baseX: number; speed: number; phase: number }[] = [];
  const mistCount = isMobile ? 8 : 16;

  for (let i = 0; i < mistCount; i++) {
    const mat = new THREE.SpriteMaterial({
      map: mistTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.24 + Math.random() * 0.16,
      color: 0x9bb0c9,
    });
    const sprite = new THREE.Sprite(mat);
    const bx = towerX - 9 + Math.random() * 18;
    const by = 0.45 + Math.random() * 1.45;
    const bz = towerZ - 3 + Math.random() * 6;
    const scale = 5.5 + Math.random() * 5.5;
    sprite.position.set(bx, by, bz);
    sprite.scale.set(scale * 2.4, scale * 0.65, 1);
    scene.add(sprite);
    mistSprites.push({
      sprite,
      baseX: bx,
      speed: 0.12 + Math.random() * 0.15,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // =========================================================================
  // 6. The Spiraling Bird (Circling & Climbing Higher with Each Loop)
  // =========================================================================
  const bird = createBirdRig();
  bird.root.scale.setScalar(0.95);
  scene.add(bird.root);

  // Soft warm spotlight dedicated to highlighting the bird when it crosses the beam
  const birdRimLight = new THREE.PointLight(0xf2c230, 0, 5.5, 1.5);
  scene.add(birdRimLight);

  const cycleDuration = 22.0; // seconds per full ascending spiral from sea mist to above the cupola
  const totalLoops = 4.25; // climbs steadily across 4+ complete orbits around the lighthouse

  const getSpiralPosition = (u: number, out: THREE.Vector3): THREE.Vector3 => {
    // u in [0, 1]
    const theta = u * Math.PI * 2 * totalLoops + 0.6;
    // Radius tapers gently as the bird spirals higher around the tapered lighthouse
    const radius = 5.0 - u * 2.15 + Math.sin(u * Math.PI * 3.0) * 0.22;
    // Height climbs smoothly with each circle from near the waves up past the lantern
    const y = 1.65 + u * 11.6;
    out.set(
      towerX + Math.cos(theta) * radius,
      y,
      towerZ + Math.sin(theta) * radius,
    );
    return out;
  };

  // =========================================================================
  // Parallax, Resize, Visibility & Animation Loop
  // =========================================================================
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

  window.addEventListener(
    'scroll',
    () => {
      const rect = heroEl.getBoundingClientRect();
      scrollFactor = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
    },
    { passive: true },
  );

  const onResize = () => {
    const w = heroEl.clientWidth;
    const h = heroEl.clientHeight;
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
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
  const posNow = new THREE.Vector3();
  const posNext = new THREE.Vector3();
  const birdDir = new THREE.Vector3();
  const beamWorldDir = new THREE.Vector3();
  let firstFrameRendered = false;

  const animate = () => {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const elapsed = clock.getElapsedTime();

    // Smooth camera mouse & scroll parallax
    mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.045;
    mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.045;

    camera.position.set(
      baseCamPos.x + mouseCurrent.x * 1.15,
      baseCamPos.y + mouseCurrent.y * 0.65 - scrollFactor * 1.6,
      baseCamPos.z - scrollFactor * 2.2,
    );
    camera.lookAt(
      lookTarget.x + mouseCurrent.x * 0.35,
      lookTarget.y - scrollFactor * 1.2,
      lookTarget.z,
    );

    // 1. Rotate the lighthouse beam smoothly
    const beamAngle = elapsed * 0.42 + 0.65;
    beamRig.rotation.y = beamAngle;
    beamShaderMat.uniforms.uTime.value = elapsed;
    starMat.uniforms.uTime.value = elapsed;
    seaUniforms.uTime.value = elapsed;

    // Sync ocean shader beam reflection vector with the actual 3D rotating beam
    beamWorldDir.set(Math.cos(beamAngle), 0, -Math.sin(beamAngle));
    seaUniforms.uBeamDir.value.set(beamWorldDir.x, beamWorldDir.z);

    // 2. Drift sea mist sprites gently
    for (const m of mistSprites) {
      m.sprite.position.x = m.baseX + Math.sin(elapsed * m.speed + m.phase) * 2.2;
    }

    // 3. Update spiraling bird position, banking, wingbeats, and beam catch-light
    const u = ((elapsed + 4.0) % cycleDuration) / cycleDuration;
    getSpiralPosition(u, posNow);
    getSpiralPosition(Math.min(u + 0.004, 1.004), posNext);

    bird.root.position.copy(posNow);
    bird.root.lookAt(posNext);

    // Smooth inward banking roll into the spiral + gentle climb pitch
    const bankAngle = 0.42 + Math.sin(elapsed * 1.1) * 0.05;
    bird.bodyTiltGroup.rotation.z = -bankAngle;

    // Wingbeat rhythm (flapping interspersed with brief soaring glides)
    const flapPhase = elapsed * 10.5;
    const glideEnvelope = 0.55 + 0.45 * Math.sin(elapsed * 0.95);
    const innerFlap = Math.sin(flapPhase) * 0.52 * glideEnvelope + 0.08;
    const outerFlap = Math.sin(flapPhase - 0.65) * 0.42 * glideEnvelope;

    bird.leftWing.innerPivot.rotation.z = -innerFlap;
    bird.leftWing.outerPivot.rotation.z = -outerFlap;
    bird.rightWing.innerPivot.rotation.z = innerFlap;
    bird.rightWing.outerPivot.rotation.z = outerFlap;

    // Fade scale gracefully at the very start & top of the spiral loop so re-entry is seamless
    const loopFade =
      THREE.MathUtils.smoothstep(u, 0.0, 0.07) *
      (1.0 - THREE.MathUtils.smoothstep(u, 0.91, 1.0));
    bird.root.scale.setScalar(0.95 * Math.max(0.01, loopFade));

    // Check if the bird is passing through the golden lighthouse beam
    birdDir.set(posNow.x - towerX, 0, posNow.z - towerZ).normalize();
    const beamHit = Math.max(
      birdDir.dot(beamWorldDir),
      birdDir.dot(beamWorldDir.clone().negate()) * 0.5,
    );
    const verticalProximity = Math.exp(-Math.pow((posNow.y - lanternY) / 4.2, 2));
    const goldHighlight = Math.pow(Math.max(beamHit, 0), 5.0) * (0.35 + 0.65 * verticalProximity);

    birdRimLight.position.set(posNow.x + 0.4, posNow.y + 0.35, posNow.z + 0.4);
    birdRimLight.intensity = (1.2 + goldHighlight * 8.5) * loopFade;
    bird.featherMat.emissive.setHex(0xf2c230);
    bird.featherMat.emissiveIntensity = 0.05 + goldHighlight * 0.45;
    bird.tailMat.emissive.setHex(0xf2c230);
    bird.tailMat.emissiveIntensity = 0.05 + goldHighlight * 0.45;

    renderer.render(scene, camera);

    // Fade out static fallback photo once the 3D Three.js scene is live
    if (!firstFrameRendered) {
      firstFrameRendered = true;
      heroEl.classList.add('is-3d-ready');
      if (bgLayer) bgLayer.setAttribute('aria-hidden', 'true');
    }
  };

  animate();
}
