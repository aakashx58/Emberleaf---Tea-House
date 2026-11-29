export function proxyUrl(rawUrl: string, width: number): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(rawUrl)}&w=${width}&q=85`;
}

export const RAW_ASSETS = {
  dunes:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_025933_fa37857a-0e54-406c-ae1a-9983cf44beaa.png',
  flowers:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_025937_de627bd0-51ca-4cd2-bb18-42078b8b6ae8.png',
  ingr: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_030133_951f1e52-743a-4384-8e3b-b48d09875864.png',
  tins: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_030106_c6bd583e-b8e6-415e-97de-f03e46986ba5.png',
  funnel:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261124_025837_8a2d9b71-23b2-4369-b282-6a9fc7da56df.png',
} as const;

export const ASSET_URLS = {
  dunes: proxyUrl(RAW_ASSETS.dunes, 2048),
  flowers: proxyUrl(RAW_ASSETS.flowers, 2048),
  ingr: proxyUrl(RAW_ASSETS.ingr, 2048),
  tins: proxyUrl(RAW_ASSETS.tins, 2048),
  funnel: proxyUrl(RAW_ASSETS.funnel, 1440),
} as const;

export type SheetKey = 'ingr' | 'tins';

export interface SpriteBox {
  id: string;
  sheet: SheetKey;
  x: number;
  y: number;
  w: number;
  h: number;
  mirror?: boolean;
}

export const SHEET_DIMS: Record<SheetKey, { W: number; H: number }> = {
  ingr: { W: 2048, H: 1152 },
  tins: { W: 2048, H: 2048 },
};

export const SPRITES = {
  i_tea: { id: 'i_tea', sheet: 'ingr', x: 57, y: 144, w: 437, h: 343 },
  i_card: { id: 'i_card', sheet: 'ingr', x: 563, y: 158, w: 420, h: 290 },
  i_cassia: { id: 'i_cassia', sheet: 'ingr', x: 1054, y: 173, w: 435, h: 275 },
  i_peel: { id: 'i_peel', sheet: 'ingr', x: 1561, y: 187, w: 410, h: 295 },
  i_rose: { id: 'i_rose', sheet: 'ingr', x: 61, y: 655, w: 409, h: 346 },
  i_amber: { id: 'i_amber', sheet: 'ingr', x: 616, y: 650, w: 338, h: 323 },
  drop: { id: 'drop', sheet: 'ingr', x: 1151, y: 633, w: 219, h: 355 },
  tin_l: { id: 'tin_l', sheet: 'tins', x: 64, y: 252, w: 582, h: 463 },
  tin_m: { id: 'tin_m', sheet: 'tins', x: 734, y: 252, w: 582, h: 463 },
  tin_r: { id: 'tin_r', sheet: 'tins', x: 1403, y: 251, w: 580, h: 463 },
  lid_l: { id: 'lid_l', sheet: 'tins', x: 188, y: 902, w: 334, h: 329 },
  lid_m: { id: 'lid_m', sheet: 'tins', x: 855, y: 903, w: 333, h: 328 },
  lid_r: { id: 'lid_r', sheet: 'tins', x: 1528, y: 903, w: 333, h: 328 },
  p_m: { id: 'p_m', sheet: 'tins', x: 87, y: 1556, w: 537, h: 280 },
  p_l: { id: 'p_l', sheet: 'tins', x: 1449, y: 1355, w: 502, h: 480 },
  p_r: { id: 'p_r', sheet: 'tins', x: 1449, y: 1355, w: 502, h: 480, mirror: true },
} as const satisfies Record<string, SpriteBox>;

export type SpriteId = keyof typeof SPRITES;

export const INGREDIENT_IDS = [
  'i_rose',
  'i_tea',
  'i_peel',
  'i_cassia',
  'i_amber',
  'i_card',
] as const;

export type IngredientId = (typeof INGREDIENT_IDS)[number];

export const LABEL_TEXT: Record<IngredientId, string> = {
  i_rose: 'ROSE',
  i_tea: 'BLACK TEA',
  i_peel: 'PEEL',
  i_cassia: 'CASSIA',
  i_amber: 'RESINS',
  i_card: 'CARDAMOM',
};

export function spriteStyle(box: SpriteBox, u: number): React.CSSProperties {
  const { W, H } = SHEET_DIMS[box.sheet];
  const aspect = box.h / box.w;
  const baseW = 400 * u;
  const baseH = baseW * aspect;

  return {
    width: `${baseW}px`,
    height: `${baseH}px`,
    backgroundImage: `url("${ASSET_URLS[box.sheet]}")`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${(W / box.w) * 100}% ${(H / box.h) * 100}%`,
    backgroundPosition: `${(box.x / (W - box.w)) * 100}% ${(box.y / (H - box.h)) * 100}%`,
  };
}

export function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Exact cubic-bezier(x1, y1, x2, y2) easing solver.
 */
export function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  function sampleCurveX(t: number) {
    return ((ax * t + bx) * t + cx) * t;
  }
  function sampleCurveY(t: number) {
    return ((ay * t + by) * t + cy) * t;
  }
  function sampleCurveDerivativeX(t: number) {
    return (3 * ax * t + 2 * bx) * t + cx;
  }

  function solveCurveX(x: number): number {
    let t2 = x;
    for (let i = 0; i < 8; i++) {
      const x2Est = sampleCurveX(t2) - x;
      if (Math.abs(x2Est) < 1e-6) return t2;
      const d2 = sampleCurveDerivativeX(t2);
      if (Math.abs(d2) < 1e-6) break;
      t2 -= x2Est / d2;
    }
    let t0 = 0;
    let t1 = 1;
    t2 = x;
    while (t0 < t1) {
      const x2Est = sampleCurveX(t2);
      if (Math.abs(x2Est - x) < 1e-6) return t2;
      if (x > x2Est) t0 = t2;
      else t1 = t2;
      t2 = (t1 + t0) * 0.5;
    }
    return t2;
  }

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return sampleCurveY(solveCurveX(x));
  };
}

export const EASE_OUT_FIGMA = createCubicBezier(0, 0, 0.58, 1);

export interface TransformState {
  x: number; // pixel x (or frame x pre-converted to px in state)
  y: number; // pixel y
  w: number; // displayed width in px (for sprites)
  r: number; // rotation in deg
  o: number; // opacity
}

export interface SceneState {
  bgFieldO: number;
  bgProdO: number;
  headline: { x: number; y: number; o: number };
  dunesY: number;
  flLY: number;
  flRY: number;
  blends: { x: number; y: number; o: number };
  mark: { x: number; y: number; o: number };
  funnel: { x: number; y: number; o: number };
  ingr: Record<IngredientId, TransformState>;
  labels: Record<IngredientId, { x: number; y: number; o: number }>;
  drop: TransformState;
  tins: Record<'tin_l' | 'tin_m' | 'tin_r', TransformState>;
  lids: Record<'lid_l' | 'lid_m' | 'lid_r', TransformState>;
  plinths: Record<'p_l' | 'p_m' | 'p_r', TransformState>;
}

export interface SceneMetrics {
  isDesk: boolean;
  vw: number;
  vh: number;
  W: number;
  H: number;
  u: number;
  ox: number;
  oy: number;
  spread: number;
  dunesW: number;
  dunesH: number;
  flW: number;
  flLH: number;
  flLX: number;
  flRH: number;
  flRX: number;
  funW: number;
  funH: number;
  navStyle: {
    paddingLeft: number;
    paddingRight: number;
    paddingTop: number;
    brandSize: number;
    linkSize: number;
    linkGap: number;
  };
  typeSizes: {
    headline: number;
    blends: number;
    mark: number;
    label: number;
  };
  states: SceneState[];
}

export function buildScene(vw: number, vh: number, navBottomPx: number): SceneMetrics {
  const isDesk = vw / vh >= 0.9;
  const W = isDesk ? 1440 : 390;
  const H = isDesk ? 900 : 844;
  const u = Math.min(vw / W, vh / H);
  const ox = (vw - W * u) / 2;
  const oy = (vh - H * u) / 2;
  const spread = isDesk ? 1 : clamp(((vw / u) / 390) * 0.92, 1, 1.55);

  const sx = (x: number) => W / 2 + (x - W / 2) * spread;
  const px = (x: number) => ox + sx(x) * u;
  const py = (y: number) => oy + y * u;

  const BELOW = (vh - oy) / u;
  const ABOVE = -oy / u;

  // Nav sizing
  const n = Math.min(vw / 1440, vh / 900);
  const navStyle = {
    paddingLeft: isDesk ? Math.max(16, (78 * vw) / 1440) : Math.max(16, vw * 0.055),
    paddingRight: isDesk ? Math.max(16, (78 * vw) / 1440) : Math.max(16, vw * 0.055),
    paddingTop: isDesk ? Math.max(12, 30 * n) : Math.max(14, 22 * u),
    brandSize: isDesk ? Math.max(18, 30 * n) : Math.max(18, 22 * u),
    linkSize: isDesk ? Math.max(11, 14 * n) : Math.max(11, 11 * u),
    linkGap: isDesk ? Math.max(14, 40 * n) : 8,
  };

  // Type sizes
  const headlineFs = isDesk ? 148 : 72;
  const blendsFs = isDesk ? 252 : 84;
  const markFs = isDesk ? 80 : 54;
  const labelFs = Math.max(11, (isDesk ? 22 : 14) * u);

  const typeSizes = {
    headline: headlineFs * u,
    blends: blendsFs * u,
    mark: markFs * u,
    label: labelFs,
  };

  // Dunes sizing
  const hill = isDesk ? 380 : 338;
  const hillPx = oy + hill * u;
  const hillCrestRatio = 413 / 1152; // 0.35850694...
  let dunesH = Math.max(
    vw * 0.5625,
    W * u * 0.5625,
    (vh - hillPx) / (1 - hillCrestRatio) + 2
  );
  if (!isDesk) {
    dunesH = Math.max(dunesH, ((vh - hillPx) / (1 - hillCrestRatio)) * 1.04);
  }
  const dunesW = dunesH / 0.5625;
  const dunesTopPx = hillPx - hillCrestRatio * dunesH;
  const dunesTopFrame = (dunesTopPx - oy) / u;
  const down = BELOW - dunesTopFrame + 40;

  // Marigold corners
  const flW = (isDesk ? 300 : 130) * u;
  const flLH = flW * (838 / 579);
  const flRH = flW * (789 / 617);
  const flLX = -0.06 * flW;
  const flRX = vw - 0.94 * flW;
  const flLY0 = vh - 0.86 * flLH;
  const flRY0 = vh - 0.86 * flRH;
  const flDownY = py(BELOW + 40);

  // Headline
  const headX = isDesk ? 92 : 22;
  const headY = isDesk ? 224 : 272;

  // Funnel
  const funW = isDesk ? 483 : 330;
  const funH = funW * (2578 / 1636);
  const funTop3 = isDesk ? 89 : 150;
  const funTop2 = isDesk ? 660 : 640;
  const funX = px(W / 2) - (funW * u) / 2;

  const shift4 = isDesk ? -560 : -330;
  const shift5 = isDesk ? -810 : -610;

  // BLENDS
  const blendsWaitY = Math.max(isDesk ? 1080 : 960, BELOW + blendsFs * 0.7);
  const blendsY3 = isDesk ? 600 : 548;

  // Wordmark
  const markY = Math.max(
    isDesk ? 166 : 215,
    (navBottomPx + 6 - oy) / u + markFs * 0.62
  );

  // Ingredient grid coordinates
  const gridCols = isDesk ? [292, 720, 1150] : [105, 285];
  const gridItemMap: Record<IngredientId, { x: number; y: number; ly: number; w: number }> = isDesk
    ? {
        i_rose: { x: gridCols[0], y: 355, ly: 188, w: 230 },
        i_tea: { x: gridCols[1], y: 355, ly: 188, w: 240 },
        i_peel: { x: gridCols[2], y: 355, ly: 188, w: 228 },
        i_cassia: { x: gridCols[0], y: 712, ly: 548, w: 240 },
        i_amber: { x: gridCols[1], y: 712, ly: 548, w: 180 },
        i_card: { x: gridCols[2], y: 712, ly: 548, w: 236 },
      }
    : {
        i_rose: { x: gridCols[0], y: 232, ly: 140, w: 138 },
        i_tea: { x: gridCols[1], y: 232, ly: 140, w: 146 },
        i_peel: { x: gridCols[0], y: 440, ly: 348, w: 136 },
        i_cassia: { x: gridCols[1], y: 440, ly: 348, w: 146 },
        i_amber: { x: gridCols[0], y: 648, ly: 556, w: 110 },
        i_card: { x: gridCols[1], y: 648, ly: 556, w: 142 },
      };

  const heroIngr: Record<IngredientId, { x: number; y: number; w: number; r: number }> = isDesk
    ? {
        i_tea: { x: 300, y: 560, w: 100, r: -8 },
        i_card: { x: 1035, y: 520, w: 92, r: 6 },
        i_rose: { x: 585, y: 628, w: 96, r: -4 },
        i_peel: { x: 1215, y: 612, w: 104, r: 10 },
        i_cassia: { x: 860, y: 575, w: 104, r: -6 },
        i_amber: { x: 430, y: 720, w: 78, r: 0 },
      }
    : {
        i_tea: { x: 70, y: 450, w: 62, r: -8 },
        i_card: { x: 300, y: 430, w: 58, r: 6 },
        i_rose: { x: 180, y: 520, w: 62, r: -4 },
        i_peel: { x: 330, y: 560, w: 64, r: 10 },
        i_cassia: { x: 120, y: 610, w: 66, r: -6 },
        i_amber: { x: 250, y: 640, w: 50, r: 0 },
      };

  const gatherCenter = isDesk ? { x: 720, y: 175 } : { x: 195, y: 190 };
  const gatherOffsets: Record<IngredientId, { dx: number; dy: number; w: number; r: number }> =
    isDesk
      ? {
          i_rose: { dx: -120, dy: -20, w: 150, r: -10 },
          i_tea: { dx: 10, dy: -55, w: 165, r: 0 },
          i_peel: { dx: 125, dy: -5, w: 140, r: 12 },
          i_cassia: { dx: -55, dy: 55, w: 150, r: -14 },
          i_amber: { dx: 75, dy: 58, w: 108, r: 8 },
          i_card: { dx: 0, dy: 25, w: 140, r: 4 },
        }
      : {
          i_rose: { dx: -70, dy: -12, w: 92, r: -10 },
          i_tea: { dx: 6, dy: -34, w: 100, r: 0 },
          i_peel: { dx: 74, dy: -3, w: 86, r: 12 },
          i_cassia: { dx: -34, dy: 34, w: 92, r: -14 },
          i_amber: { dx: 46, dy: 36, w: 66, r: 8 },
          i_card: { dx: 0, dy: 15, w: 86, r: 4 },
        };

  const funnelIngr: Record<IngredientId, { x: number; y: number; w: number; r: number }> = isDesk
    ? {
        i_rose: { x: 636, y: 178, w: 160, r: -8 },
        i_tea: { x: 806, y: 170, w: 168, r: 4 },
        i_cassia: { x: 660, y: 262, w: 152, r: -16 },
        i_card: { x: 790, y: 270, w: 148, r: 10 },
        i_peel: { x: 716, y: 350, w: 132, r: 6 },
        i_amber: { x: 724, y: 424, w: 96, r: 0 },
      }
    : {
        i_rose: { x: 150, y: 200, w: 88, r: -8 },
        i_tea: { x: 240, y: 196, w: 94, r: 4 },
        i_cassia: { x: 160, y: 258, w: 84, r: -16 },
        i_card: { x: 232, y: 262, w: 80, r: 10 },
        i_peel: { x: 185, y: 316, w: 74, r: 6 },
        i_amber: { x: 204, y: 368, w: 56, r: 0 },
      };

  // Drop geometry
  const dropAspect = SPRITES.drop.h / SPRITES.drop.w;
  const dropW = isDesk ? 34 : 22;
  const dropH = dropW * dropAspect;

  // Big middle tin (state 5 & 6)
  const tinAspect = {
    tin_l: SPRITES.tin_l.h / SPRITES.tin_l.w,
    tin_m: SPRITES.tin_m.h / SPRITES.tin_m.w,
    tin_r: SPRITES.tin_r.h / SPRITES.tin_r.w,
  };
  const lidAspect = {
    lid_l: SPRITES.lid_l.h / SPRITES.lid_l.w,
    lid_m: SPRITES.lid_m.h / SPRITES.lid_m.w,
    lid_r: SPRITES.lid_r.h / SPRITES.lid_r.w,
  };
  const plinthAspect = {
    p_l: SPRITES.p_l.h / SPRITES.p_l.w,
    p_m: SPRITES.p_m.h / SPRITES.p_m.w,
    p_r: SPRITES.p_r.h / SPRITES.p_r.w,
  };

  const bigTinW = isDesk ? 600 : 330;
  const bigTinTop = isDesk ? 480 : 470;
  const bigTinH = bigTinW * tinAspect.tin_m;
  const bigTinCenterY = bigTinTop + bigTinH / 2;

  const bigLidW = bigTinW * 0.45;
  const bigLidH = bigLidW * lidAspect.lid_m;
  const bigLidWaitY = ABOVE - bigLidH * 0.9;
  const bigLidLandY = bigTinTop + 0.05 * bigTinH - bigLidH / 2;

  // State 7 product row
  const plinthX = isDesk ? [375, 720, 1065] : [76, 195, 314];
  const plinthTop = isDesk ? [600, 765, 600] : [620, 712, 620];
  const plinthW = isDesk ? [340, 420, 340] : [148, 184, 148];
  const tinW7 = isDesk ? [290, 320, 290] : [120, 140, 120];

  const minPlinthTop = Math.min(...plinthTop);
  const maxTinW = Math.max(...tinW7);
  const maxTinAspect = Math.max(tinAspect.tin_l, tinAspect.tin_m, tinAspect.tin_r);
  const maxLidAspect = Math.max(lidAspect.lid_l, lidAspect.lid_m, lidAspect.lid_r);

  const goneRise =
    BELOW - minPlinthTop + maxTinW * (maxTinAspect + 0.45 * maxLidAspect) + 60;
  const lowRise = (isDesk ? 420 : 300) + Math.max(0, BELOW - H);

  const p7 = {
    p_l: {
      x: px(plinthX[0]),
      y: py(plinthTop[0] + (plinthW[0] * plinthAspect.p_l) / 2),
      w: plinthW[0] * u,
      r: 0,
      o: 1,
    },
    p_m: {
      x: px(plinthX[1]),
      y: py(plinthTop[1] + (plinthW[1] * plinthAspect.p_m) / 2),
      w: plinthW[1] * u,
      r: 0,
      o: 1,
    },
    p_r: {
      x: px(plinthX[2]),
      y: py(plinthTop[2] + (plinthW[2] * plinthAspect.p_r) / 2),
      w: plinthW[2] * u,
      r: 0,
      o: 1,
    },
  };

  const t7 = {
    tin_l: {
      x: px(plinthX[0]),
      y: py(plinthTop[0] + 6 - (tinW7[0] * tinAspect.tin_l) / 2),
      w: tinW7[0] * u,
      r: 0,
      o: 1,
    },
    tin_m: {
      x: px(plinthX[1]),
      y: py(plinthTop[1] + 6 - (tinW7[1] * tinAspect.tin_m) / 2),
      w: tinW7[1] * u,
      r: 0,
      o: 1,
    },
    tin_r: {
      x: px(plinthX[2]),
      y: py(plinthTop[2] + 6 - (tinW7[2] * tinAspect.tin_r) / 2),
      w: tinW7[2] * u,
      r: 0,
      o: 1,
    },
  };

  const l7 = {
    lid_l: {
      x: px(plinthX[0]),
      y: py(
        plinthTop[0] +
          6 -
          tinW7[0] * tinAspect.tin_l * 0.95 -
          (tinW7[0] * 0.45 * lidAspect.lid_l) / 2
      ),
      w: tinW7[0] * 0.45 * u,
      r: 0,
      o: 1,
    },
    lid_m: {
      x: px(plinthX[1]),
      y: py(
        plinthTop[1] +
          6 -
          tinW7[1] * tinAspect.tin_m * 0.95 -
          (tinW7[1] * 0.45 * lidAspect.lid_m) / 2
      ),
      w: tinW7[1] * 0.45 * u,
      r: 0,
      o: 1,
    },
    lid_r: {
      x: px(plinthX[2]),
      y: py(
        plinthTop[2] +
          6 -
          tinW7[2] * tinAspect.tin_r * 0.95 -
          (tinW7[2] * 0.45 * lidAspect.lid_r) / 2
      ),
      w: tinW7[2] * 0.45 * u,
      r: 0,
      o: 1,
    },
  };

  const states: SceneState[] = [];

  for (let s = 0; s <= 7; s++) {
    const bgFieldO = s >= 2 && s <= 4 ? 1 : 0;
    const bgProdO = s >= 5 ? 1 : 0;

    // Headline, dunes, marigolds
    const isHero = s === 0;
    const headline = {
      x: px(headX),
      y: py(isHero ? headY : headY + down),
      o: 0.92,
    };
    const dunesY = isHero ? dunesTopPx : dunesTopPx + down * u;
    const flLY = isHero ? flLY0 : flDownY;
    const flRY = isHero ? flRY0 : flDownY;

    // Funnel
    let funTop = BELOW + 60;
    if (s === 2) funTop = funTop2;
    else if (s === 3) funTop = funTop3;
    else if (s === 4) funTop = funTop3 + shift4;
    else if (s >= 5) funTop = funTop3 + shift5 - 0.4 * funH;

    // BLENDS
    let blendsY = blendsWaitY;
    let blendsO = s >= 2 && s <= 4 ? 1 : 0;
    if (s === 3) {
      blendsY = blendsY3;
      blendsO = 1;
    } else if (s === 4) {
      blendsY = blendsY3 + shift4;
      blendsO = 1;
    } else if (s >= 5) {
      blendsY = blendsY3 + shift5 - 300;
      blendsO = 0;
    }

    // Wordmark
    const mark = {
      x: px(W / 2),
      y: py(s === 7 ? markY : markY - 18),
      o: s === 7 ? 1 : 0,
    };

    // Ingredients & Labels
    const ingr = {} as Record<IngredientId, TransformState>;
    const labels = {} as Record<IngredientId, { x: number; y: number; o: number }>;

    for (const id of INGREDIENT_IDS) {
      const grid = gridItemMap[id];
      const hero = heroIngr[id];
      const gath = gatherOffsets[id];
      const fun = funnelIngr[id];

      if (s === 0) {
        ingr[id] = { x: px(hero.x), y: py(hero.y), w: hero.w * u, r: hero.r, o: 1 };
        labels[id] = { x: px(grid.x), y: py(grid.ly + 24), o: 0 };
      } else if (s === 1) {
        ingr[id] = { x: px(grid.x), y: py(grid.y), w: grid.w * u, r: 0, o: 1 };
        labels[id] = { x: px(grid.x), y: py(grid.ly), o: 1 };
      } else if (s === 2) {
        ingr[id] = {
          x: px(gatherCenter.x + gath.dx),
          y: py(gatherCenter.y + gath.dy),
          w: gath.w * u,
          r: gath.r,
          o: 1,
        };
        labels[id] = { x: px(grid.x), y: py(grid.ly - 14), o: 0 };
      } else if (s === 3) {
        ingr[id] = { x: px(fun.x), y: py(fun.y), w: fun.w * u, r: fun.r, o: 1 };
        labels[id] = { x: px(grid.x), y: py(grid.ly - 14), o: 0 };
      } else if (s === 4) {
        ingr[id] = {
          x: px(fun.x),
          y: py(fun.y + shift4),
          w: fun.w * u,
          r: fun.r,
          o: 1,
        };
        labels[id] = { x: px(grid.x), y: py(grid.ly - 14), o: 0 };
      } else {
        ingr[id] = {
          x: px(fun.x),
          y: py(fun.y + shift5 - 200),
          w: fun.w * u,
          r: fun.r,
          o: 0,
        };
        labels[id] = { x: px(grid.x), y: py(grid.ly - 14), o: 0 };
      }
    }

    // Drop
    let drop: TransformState;
    if (s <= 3) {
      drop = {
        x: px(W / 2),
        y: py(funTop3 + funH - 0.2 * dropH),
        w: dropW * 0.35 * u,
        r: 0,
        o: 0,
      };
    } else if (s === 4) {
      drop = {
        x: px(W / 2),
        y: py(funTop3 + funH + shift4 + dropH * 0.5),
        w: dropW * u,
        r: 0,
        o: 1,
      };
    } else {
      drop = {
        x: px(W / 2),
        y: py(bigTinTop + 0.2 * dropH),
        w: dropW * 0.8 * u,
        r: 0,
        o: 0,
      };
    }

    // Products: tins, lids, plinths
    const sideOffsetPx = (s <= 5 ? goneRise : s === 6 ? lowRise : 0) * u;
    const midPlinthOffsetPx = (s <= 5 ? goneRise : s === 6 ? lowRise : 0) * u;

    const plinths = {
      p_l: { ...p7.p_l, y: p7.p_l.y + sideOffsetPx },
      p_m: { ...p7.p_m, y: p7.p_m.y + midPlinthOffsetPx },
      p_r: { ...p7.p_r, y: p7.p_r.y + sideOffsetPx },
    };

    const tin_m: TransformState =
      s <= 4
        ? { x: px(W / 2), y: py(BELOW + 40 + bigTinH / 2), w: bigTinW * u, r: 0, o: 1 }
        : s <= 6
          ? { x: px(W / 2), y: py(bigTinCenterY), w: bigTinW * u, r: 0, o: 1 }
          : t7.tin_m;

    const tins = {
      tin_l: { ...t7.tin_l, y: t7.tin_l.y + sideOffsetPx },
      tin_m,
      tin_r: { ...t7.tin_r, y: t7.tin_r.y + sideOffsetPx },
    };

    const lid_m: TransformState =
      s <= 5
        ? { x: px(W / 2), y: py(bigLidWaitY), w: bigLidW * u, r: 0, o: 1 }
        : s === 6
          ? { x: px(W / 2), y: py(bigLidLandY), w: bigLidW * u, r: 0, o: 1 }
          : l7.lid_m;

    const lids = {
      lid_l: { ...l7.lid_l, y: l7.lid_l.y + sideOffsetPx },
      lid_m,
      lid_r: { ...l7.lid_r, y: l7.lid_r.y + sideOffsetPx },
    };

    states.push({
      bgFieldO,
      bgProdO,
      headline,
      dunesY,
      flLY,
      flRY,
      blends: { x: px(W / 2), y: py(blendsY), o: blendsO },
      mark,
      funnel: { x: funX, y: py(funTop), o: 1 },
      ingr,
      labels,
      drop,
      tins,
      lids,
      plinths,
    });
  }

  return {
    isDesk,
    vw,
    vh,
    W,
    H,
    u,
    ox,
    oy,
    spread,
    dunesW,
    dunesH,
    flW,
    flLH,
    flLX,
    flRH,
    flRX,
    funW,
    funH,
    navStyle,
    typeSizes,
    states,
  };
}
