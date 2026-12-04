/**
 * Continuous 9-Stage Evolutionary Anatomical Morph (inspired by Karl's coe_evo1_morph_test_1.html)
 * All 9 stages share identical topology (7 paths: 17 pts for head/core, 5 pts each for 6 body curves)
 * so every scroll pixel smoothly interpolates via Catmull-Rom cubic Bezier curves:
 *   0: Today — Homo sapiens
 *   1: 1.8M yrs ago — Homo erectus
 *   2: 3.5M yrs ago — Australopithecus
 *   3: 6M yrs ago — Chimpanzee-like ancestor
 *   4: 66M yrs ago — Early nocturnal mammal
 *   5: 370M yrs ago — Early tetrapod (Tiktaalik)
 *   6: 530M yrs ago — Cambrian chordate (Pikaia)
 *   7: 4B yrs ago — LUCA (First Cell)
 *   8: One Family — Tree of Life
 */

type Pt = [number, number];
type PartKey = 'leg_far' | 'arm_far' | 'back' | 'front' | 'leg_near' | 'arm_near' | 'head';
type FormShape = Record<PartKey, Pt[]>;

const PART_ORDER: PartKey[] = [
  'leg_far',
  'arm_far',
  'back',
  'front',
  'leg_near',
  'arm_near',
  'head',
];

function makeEllipse(cx: number, cy: number, rx: number, ry: number): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    pts.push([
      Math.round((cx + Math.cos(a) * rx) * 10) / 10,
      Math.round((cy + Math.sin(a) * ry) * 10) / 10,
    ]);
  }
  return pts;
}

const HUMAN: FormShape = {
  head: [
    [477.0, 158.0], [474.6, 175.6], [466.0, 190.5], [452.4, 200.5],
    [436.0, 204.0], [421.5, 200.5], [409.1, 190.5], [400.9, 175.6],
    [398.0, 158.0], [400.9, 140.4], [409.1, 125.5], [421.5, 115.5],
    [436.0, 112.0], [452.5, 115.5], [464.9, 125.5], [473.1, 140.4],
    [477.0, 158.0],
  ],
  back: [[414, 205], [402, 250], [404, 320], [396, 395], [404, 448]],
  front: [[446, 205], [464, 252], [464, 312], [452, 372], [440, 448]],
  arm_far: [[420, 232], [414, 300], [410, 360], [414, 420], [420, 440]],
  arm_near: [[434, 232], [442, 300], [448, 360], [456, 420], [462, 444]],
  leg_far: [[410, 448], [404, 530], [396, 610], [394, 688], [420, 700]],
  leg_near: [[436, 448], [446, 530], [442, 610], [438, 688], [472, 700]],
};

const APE: FormShape = {
  head: [
    [647.0, 374.0], [644.5, 387.6], [632.8, 397.6], [612.9, 402.5],
    [588.6, 401.6], [574.7, 396.7], [563.6, 387.2], [557.2, 374.4],
    [556.4, 360.3], [561.3, 347.1], [571.2, 336.8], [584.6, 330.9],
    [599.4, 330.4], [621.3, 336.5], [632.3, 346.0], [638.7, 358.8],
    [647.0, 374.0],
  ],
  back: [[560, 350], [505, 330], [440, 340], [380, 366], [336, 410]],
  front: [[576, 400], [540, 440], [480, 458], [410, 455], [360, 450]],
  arm_far: [[530, 385], [528, 470], [534, 560], [538, 650], [550, 700]],
  arm_near: [[555, 395], [566, 480], [576, 570], [584, 650], [602, 700]],
  leg_far: [[340, 415], [318, 480], [330, 560], [318, 640], [332, 700]],
  leg_near: [[362, 450], [388, 510], [404, 575], [388, 648], [416, 700]],
};

function lerpForm(a: FormShape, b: FormShape, t: number): FormShape {
  const out = {} as FormShape;
  for (const k of PART_ORDER) {
    out[k] = a[k].map((p, i) => [
      p[0] + (b[k][i][0] - p[0]) * t,
      p[1] + (b[k][i][1] - p[1]) * t,
    ]);
  }
  return out;
}

// Stage 1: Homo erectus — upright, slight forward lean, longer stride
const HOMO_ERECTUS: FormShape = (() => {
  const base = lerpForm(HUMAN, APE, 0.24);
  base.arm_near = [[458, 258], [472, 332], [486, 402], [496, 466], [506, 496]];
  base.arm_far = [[440, 256], [434, 330], [428, 398], [422, 458], [426, 486]];
  return base;
})();

// Stage 2: Australopithecus — shorter bipedal hiker with long tree-climbing arms
const AUSTRALOPITHECUS: FormShape = (() => {
  const base = lerpForm(HUMAN, APE, 0.56);
  base.arm_near = [[502, 326], [516, 412], [526, 496], [536, 576], [546, 616]];
  base.arm_far = [[482, 322], [474, 408], [470, 490], [470, 566], [478, 604]];
  return base;
})();

// Stage 4: Early nocturnal mammal (66M yrs ago — tiny agile quadruped)
const EARLY_MAMMAL: FormShape = {
  head: makeEllipse(610, 566, 44, 24),
  back: [[568, 558], [505, 512], [422, 506], [344, 536], [235, 594]],
  front: [[578, 586], [522, 608], [456, 614], [392, 608], [346, 594]],
  arm_far: [[528, 598], [522, 636], [526, 668], [536, 692], [554, 700]],
  arm_near: [[546, 602], [556, 638], [562, 670], [572, 694], [592, 700]],
  leg_far: [[352, 586], [336, 628], [344, 662], [338, 690], [358, 700]],
  leg_near: [[374, 598], [392, 634], [396, 666], [388, 692], [412, 700]],
};

// Stage 5: Early tetrapod / Tiktaalik (370M yrs ago — flat head, lobed fins crawling onto shore)
const TIKTAALIK: FormShape = {
  head: makeEllipse(640, 594, 58, 20),
  back: [[584, 578], [492, 564], [386, 572], [282, 592], [170, 616]],
  front: [[588, 612], [502, 626], [402, 628], [302, 622], [170, 616]],
  arm_far: [[522, 614], [510, 646], [516, 672], [528, 692], [548, 700]],
  arm_near: [[548, 618], [562, 650], [572, 676], [586, 694], [610, 700]],
  leg_far: [[364, 620], [350, 648], [346, 672], [350, 692], [368, 700]],
  leg_near: [[390, 624], [404, 652], [406, 676], [404, 694], [424, 700]],
};

// Stage 6: Cambrian chordate / Pikaia (530M yrs ago — sinuous swimming ribbon with notochord)
const CHORDATE: FormShape = {
  head: makeEllipse(620, 446, 36, 16),
  back: [[584, 434], [490, 398], [388, 424], [284, 456], [176, 436]],
  front: [[586, 458], [492, 466], [390, 474], [286, 484], [176, 436]],
  arm_far: [[534, 424], [472, 418], [408, 434], [344, 452], [278, 454]],
  arm_near: [[560, 446], [476, 434], [392, 450], [304, 468], [204, 444]],
  leg_far: [[364, 428], [312, 442], [262, 456], [218, 452], [176, 436]],
  leg_near: [[396, 470], [336, 482], [282, 488], [228, 468], [176, 436]],
};

// Stage 7: LUCA — First Single Cell (4B yrs ago — glowing membrane + central nucleus)
const FIRST_CELL: FormShape = {
  head: makeEllipse(420, 420, 44, 44), // glowing nucleus
  back: [[275, 420], [295, 315], [420, 275], [545, 315], [565, 420]], // upper membrane
  front: [[565, 420], [545, 525], [420, 565], [295, 525], [275, 420]], // lower membrane
  arm_far: [[322, 390], [350, 340], [420, 322], [490, 340], [518, 390]], // inner halo top
  arm_near: [[518, 450], [490, 500], [420, 518], [350, 500], [322, 450]], // inner halo bottom
  leg_far: [[346, 420], [362, 386], [392, 370], [374, 404], [356, 442]], // organelle
  leg_near: [[494, 420], [478, 456], [448, 472], [468, 436], [486, 398]], // organelle
};

// Stage 8: Tree of Life — emerging from the single origin point and branching outward
const TREE_OF_LIFE: FormShape = {
  head: makeEllipse(420, 622, 22, 22), // single origin seed at the root
  back: [[420, 622], [418, 520], [406, 412], [352, 290], [250, 178]], // left main bough
  front: [[420, 622], [422, 520], [434, 412], [488, 290], [590, 178]], // right main bough
  arm_far: [[412, 466], [352, 404], [286, 348], [220, 292], [164, 248]], // far left branch
  arm_near: [[428, 466], [488, 404], [554, 348], [620, 292], [676, 248]], // far right branch
  leg_far: [[420, 500], [414, 410], [402, 316], [378, 222], [358, 134]], // upper-left crown
  leg_near: [[420, 500], [426, 410], [438, 316], [462, 222], [482, 134]], // upper-right crown
};

export const EVO_FORMS: FormShape[] = [
  HUMAN,
  HOMO_ERECTUS,
  AUSTRALOPITHECUS,
  APE,
  EARLY_MAMMAL,
  TIKTAALIK,
  CHORDATE,
  FIRST_CELL,
  TREE_OF_LIFE,
];

function smoothPath(pts: Pt[], closed: boolean): string {
  const p = closed ? pts.slice(0, -1) : pts;
  const n = p.length;
  const P = (i: number): Pt =>
    closed ? p[((i % n) + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = P(i - 1);
    const b = P(i);
    const c = P(i + 1);
    const e = P(i + 2);
    const c1x = b[0] + (c[0] - a[0]) / 6;
    const c1y = b[1] + (c[1] - a[1]) / 6;
    const c2x = c[0] - (e[0] - b[0]) / 6;
    const c2y = c[1] - (e[1] - b[1]) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`;
  }
  return d + (closed ? ' Z' : '');
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function createEvoMorphController(svgGroup: SVGGElement | null) {
  if (!svgGroup) {
    return { update: (_progress: number) => {} };
  }

  const ns = 'http://www.w3.org/2000/svg';
  const paths: Record<PartKey, SVGPathElement> = {} as Record<PartKey, SVGPathElement>;

  svgGroup.innerHTML = '';
  PART_ORDER.forEach((key) => {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('data-part', key);
    if (key === 'head') {
      p.setAttribute('stroke', '#f2c230');
      p.setAttribute('stroke-width', '3.5');
    }
    svgGroup.appendChild(p);
    paths[key] = p;
  });

  const groundLine = document.getElementById('evo-ground-line');
  const beamCircle = document.getElementById('evo-morph-beam');

  const update = (progress: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    const totalSegs = EVO_FORMS.length - 1;
    const exact = clamped * totalSegs;
    const fromIdx = Math.min(Math.floor(exact), totalSegs - 1);
    const toIdx = Math.min(fromIdx + 1, totalSegs);
    const localT = easeInOut(exact - fromIdx);

    const formA = EVO_FORMS[fromIdx];
    const formB = EVO_FORMS[toIdx];

    PART_ORDER.forEach((key) => {
      const pts: Pt[] = formA[key].map((p, i) => [
        p[0] + (formB[key][i][0] - p[0]) * localT,
        p[1] + (formB[key][i][1] - p[1]) * localT,
      ]);
      paths[key].setAttribute('d', smoothPath(pts, key === 'head'));
    });

    // Fade out ground horizon once we dive back into water (stage 6+), return gently for Tree of Life
    if (groundLine) {
      const waterFade =
        exact < 5.2 ? 0.52 : exact < 6.2 ? 0.52 * (1 - (exact - 5.2)) : exact > 7.4 ? (exact - 7.4) * 0.6 : 0;
      groundLine.setAttribute('opacity', Math.max(0, Math.min(0.6, waterFade)).toFixed(2));
    }

    // Gently track the golden spotlight center with the morphing creature
    if (beamCircle) {
      const cx = 435 + Math.sin(clamped * Math.PI * 1.5) * 70;
      const cy = exact > 3.5 && exact < 6.0 ? 540 : 420;
      beamCircle.setAttribute('cx', cx.toFixed(0));
      beamCircle.setAttribute('cy', cy.toFixed(0));
    }
  };

  update(0);
  return { update };
}
