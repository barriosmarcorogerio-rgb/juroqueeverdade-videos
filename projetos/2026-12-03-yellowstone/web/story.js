// "E se o Yellowstone explodisse?" — HISTÓRIA: Tonico espera o gêiser → guarda-parque: "você tá em cima de um supervulcão" → magma esquenta a água →
// explosão de 640 mil anos (cratera de 70 km) → simulação da cinza (1 m perto, cm no meio) → cinza é pedra+vidro, molhada derruba telhado → Tonico corre →
// "quase todo o magma tá duro", o chão respira → o gêiser explode, a câmera voa → loop. 1757 quadros.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1757, DECK = 0;
const SH = [
  ['abre', 0], ['abre2', 16], ['abre3', 32], ['vulcao', 111], ['tonico', 173], ['espera', 248], ['guarda', 304], ['super', 380], ['chao', 421], ['passo', 470],
  ['magma', 524], ['boom', 641], ['ese', 795], ['mapa', 865], ['cinza', 1094], ['telhado', 1209], ['corre', 1270], ['calma', 1325], ['duro', 1373], ['respira', 1439],
  ['explode', 1553], ['grita', 1598], ['voa', 1633], ['loop', 1654],
];
const PANELS = new Set(['vulcao', 'magma', 'boom', 'mapa', 'cinza', 'telhado', 'duro', 'respira']);
const CLOSE = new Set(['abre2', 'espera', 'super', 'chao', 'ese', 'calma', 'grita']);
export const SHOTS = SH.map(([id, a], i) => ({ id, a, b: (SH[i + 1] ? SH[i + 1][1] : TOTAL) - 1, light: 'day', close: CLOSE.has(id), noAuto: PANELS.has(id) || ['abre', 'abre3', 'loop', 'voa'].includes(id) }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  day: { az: 40, el: 50, sky: '#dcecff', ground: '#8a8060', hemi: 1.35, sun: '#fff4d8', sunI: 2.7, fog: '#cfe0f0', fogNear: 60, fogFar: 600, skyTop: '#3a86e0', skyHor: '#d6eaf4', sunDisc: '#fff6d8', sunSize: 0.006, sat: 1.14, vig: 0.2, shadowExt: 16 },
};
export const lightFor = (S, f) => ({ ...LIGHTS.day });
const TP = [-1.0, 0.31, 1.3], GZ = -6, PAN = [200, 0, 0], CAR = [6.6, 0, 4.0];
const pc = (f0, f1) => [{ f: f0, pos: [PAN[0], 0.75, PAN[2] + 5.9], look: [PAN[0], 0.75, PAN[2]], fov: 50 }, { f: f1, pos: [PAN[0], 0.75, PAN[2] + 5.7], look: [PAN[0], 0.75, PAN[2]], fov: 50 }];
const CAMS = {
  abre: [{ f: 0, pos: [3.2, 1.3, 5.5], look: [0, 6.5, GZ], fov: 60 }, { f: 15, pos: [3.0, 1.3, 5.0], look: [0, 7, GZ], fov: 60 }],
  abre2: [{ f: 16, pos: [-0.8, 1.95, 3.4], look: [-1.0, 1.85, TP[2]], fov: 40 }, { f: 31, pos: [-0.8, 1.95, 3.2], look: [-1.0, 1.85, TP[2]], fov: 38 }],
  abre3: [{ f: 32, pos: [3.5, 1.9, 8.5], look: [-1.0, 4.2, -3], fov: 56 }, { f: 110, pos: [3.0, 1.9, 7.8], look: [-1.0, 4.8, -3], fov: 56 }],
  vulcao: pc(111, 172),
  tonico: [{ f: 173, pos: [-4.5, 1.9, 7.0], look: [-0.8, 1.6, -1], fov: 48 }, { f: 247, pos: [-3.8, 1.9, 6.2], look: [-0.8, 1.6, -1], fov: 46 }],
  espera: [{ f: 248, pos: [-0.6, 1.95, 3.6], look: [-1.0, 1.75, TP[2]], fov: 42 }, { f: 303, pos: [-0.6, 1.95, 3.3], look: [-1.0, 1.75, TP[2]], fov: 40 }],
  guarda: [{ f: 304, pos: [-1.8, 1.8, 6.8], look: [-1.7, 1.4, 1.2], fov: 48 }, { f: 379, pos: [-1.7, 1.8, 6.3], look: [-1.7, 1.4, 1.2], fov: 46 }],
  super: [{ f: 380, pos: [-0.7, 1.95, 3.3], look: [-1.0, 1.8, TP[2]], fov: 40 }, { f: 420, pos: [-0.7, 1.95, 3.0], look: [-1.0, 1.8, TP[2]], fov: 38 }],
  chao: [{ f: 421, pos: [-0.5, 2.8, 3.0], look: [-1.0, 1.4, TP[2]], fov: 42 }, { f: 469, pos: [-0.5, 2.9, 2.8], look: [-1.0, 1.3, TP[2]], fov: 40 }],
  passo: [{ f: 470, pos: [-1.6, 1.7, 6.0], look: [-1.6, 1.3, 1.2], fov: 46 }, { f: 523, pos: [-1.5, 1.7, 5.6], look: [-1.6, 1.3, 1.2], fov: 44 }],
  magma: pc(524, 640), boom: pc(641, 794),
  ese: [{ f: 795, pos: [-0.9, 1.9, 3.4], look: [-1.0, 1.8, TP[2] + 0.4], fov: 40 }, { f: 864, pos: [-0.9, 1.9, 3.1], look: [-1.0, 1.8, TP[2] + 0.4], fov: 38 }],
  mapa: pc(865, 1093), cinza: pc(1094, 1208), telhado: pc(1209, 1269),
  corre: [{ f: 1270, pos: [2.5, 1.8, 9.5], look: [1.0, 1.0, 1.5], fov: 50 }, { f: 1324, pos: [4.0, 1.8, 9.5], look: [5.5, 1.0, 3.0], fov: 50 }],
  calma: [{ f: 1325, pos: [-2.0, 1.9, 4.2], look: [-2.2, 1.7, 1.4], fov: 42 }, { f: 1372, pos: [-2.0, 1.9, 3.9], look: [-2.2, 1.7, 1.4], fov: 40 }],
  duro: pc(1373, 1438), respira: pc(1439, 1552),
  explode: [{ f: 1553, pos: [9.5, 1.6, 9.0], look: [2.0, 4.0, -3.0], fov: 54 }, { f: 1597, pos: [9.0, 1.6, 8.5], look: [1.5, 6.0, -3.0], fov: 54 }],
  grita: [{ f: 1598, pos: [7.2, 1.9, 6.4], look: [6.6, 1.7, 4.0], fov: 42 }, { f: 1632, pos: [7.1, 1.9, 6.2], look: [6.6, 1.7, 4.0], fov: 40 }],
  voa: [{ f: 1633, pos: [8.2, 1.6, 8.0], look: [6.3, 2.6, 3.6], fov: 54 }, { f: 1653, pos: [8.2, 1.6, 8.0], look: [5.6, 5.0, 3.0], fov: 54 }],
  loop: [{ f: 1654, pos: [7, 2.2, 10], look: [-0.5, 6, -4], fov: 54 }, { f: 1720, pos: [4.2, 1.4, 7.0], look: [0, 6, GZ], fov: 58 }, { f: 1756, pos: [3.3, 1.3, 5.6], look: [0, 6.5, GZ], fov: 60 }],
};
const KICKS = [{ f: 380, a: 0.05 }, { f: 1574, a: 0.06 }, { f: 1611, a: 0.04 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }); c.shadowAt = c.look; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, C.look), cinf: PANELS.has(S.id) ? 0 : ['abre', 'abre3', 'loop', 'explode', 'voa'].includes(S.id) ? 1 : 4 }; };
export const worldAt = (f) => { const S = shotAt(f), id = S.id; let erupt = 0;
  if (['abre', 'abre2', 'abre3'].includes(id)) erupt = 1;
  if (id === 'explode') erupt = E.easeOut(ramp(f, 1572, 1592));
  if (['grita', 'voa', 'loop'].includes(id)) erupt = 1;
  return { erupt }; };
// ---------- actors ----------
const base = (f, seed) => { const i = idle(f, seed); return { seed, bob: q(i.bob, 4), tilt: q(i.tilt, 2), headTilt: q(i.headTilt, 2), blink: blinkAt(f, seed) }; };
const CH = (T, f, outfit, seed, expr, arms, pos, extra = {}, more = {}) => { const k = Math.floor(f / 22) % arms.length, ex = Array.isArray(expr) ? expr[Math.floor(f / 30) % expr.length] : expr;
  const o = { ...base(f, seed), expr: ex, L: arms[k][0], R: arms[k][1], facing: arms[k][2] ?? 0, look: arms[k][3] ?? 0, ...more };
  return [{ key: outfit + JSON.stringify(o), draw: (p) => T.romanFront(p, outfit, o), x: pos[0], y: pos[1], z: pos[2], ...extra }]; };
const TON = (T, f, expr, arms, pos, extra = {}, more = {}) => CH(T, f, 'turista', 4, expr, arms, pos, { main: true, ground: pos[1], blob: pos[1] < 0.5, ...extra }, { holdR: 'camera', ...more });
const GU = (T, f, expr, arms, pos, extra = {}, more = {}) => CH(T, f, 'guarda', 9, expr, arms, pos, { ground: pos[1], blob: pos[1] < 0.5, ...extra }, more);
const FXC = (key, fn, pos, s, extra = {}) => ({ key, draw: fn, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 4, ...extra });
const PANEL = (key, fn) => FXC(key, fn, PAN, 1.6, { noFrame: true, fixed: true });
const GP = [-2.4, 0.31, 1.5];   // guarda parado ao lado do Tonico
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = S.id, out = []; const push = (...a) => out.push(...a.flat());
  switch (id) {
    case 'abre': break;
    case 'abre2': push(TON(T, f, 'shock', [['cheek', 'lift']], TP)); break;
    case 'abre3': push(TON(T, f, ['excited', 'shock'], [['hang', 'lift']], TP)); break;
    case 'vulcao': { const m = q(E.smooth(ramp(f, 123, 140)), 2); push(PANEL('vu' + m, (p) => T.fxCutaway(p, { magma: m }))); break; }
    case 'tonico': push(TON(T, f, ['smile', 'excited'], [['hang', 'lift'], ['hip', 'lift']], TP)); break;
    case 'espera': push(TON(T, f, ['neutral', 'smile'], [['hang', 'hold']], TP)); break;
    case 'guarda': { const k = E.smooth(ramp(f, 304, 335)); push(GU(T, f, f < 341 ? 'smile' : ['smug', 'grin'], f < 341 ? [['hang', 'hang']] : [['point', 'hip', 0, 0]], [lerp(-4.6, GP[0], k), 0.31, GP[2]], { main: true }, k < 1 ? { step: (f * 0.08) % 1 } : {}));
      push(TON(T, f, f < 341 ? 'smile' : 'surprised', [['hang', 'hold', -0.4]], TP, { main: true })); break; }
    case 'super': push(TON(T, f, 'terrified', [['cheek', 'lift']], TP)); break;
    case 'chao': push(TON(T, f, ['nervous', 'scared'], [['hang', 'hold', 0, 0]], TP, {}, { look: 0, headTilt: 0.1 })); break;
    case 'passo': { const k = E.smooth(ramp(f, 470, 490)); push(GU(T, f, ['grin', 'smug'], [['hip', 'hip']], GP, { main: true })); push(TON(T, f, 'nervous', [['hang', 'hold']], [TP[0] + 0.15 * k, TP[1], TP[2] + 0.45 * k], { main: true }, k < 1 ? { step: (f * 0.1) % 1 } : {})); break; }
    case 'magma': { const h = q(E.smooth(ramp(f, 593, 610)), 1), t = q((f * 0.02) % 1, 2), j = f >= 615 ? 1 : 0; push(PANEL('mg' + h + t + j, (p) => T.fxCutaway(p, { magma: 1, heat: h, t, jet: j }))); break; }
    case 'boom': { const k = q(E.easeOut(ramp(f, 666, 700)), 2), cr = f >= 739 ? q(E.easeOut(ramp(f, 739, 752)), 2) : 0, ru = f >= 766 ? 1 : 0, y = f >= 687 ? 1 : 0; push(PANEL('bo' + k + cr + ru + y, (p) => T.fxCaldera(p, { k, crater: cr, ruler: ru, year: y }))); break; }
    case 'ese': push(TON(T, f, ['nervous', 'scared'], [['temple', 'hold'], ['cheek', 'hold']], TP)); break;
    case 'mapa': { const k = q(E.smooth(ramp(f, 900, 950)), 2), n = f >= 973 ? q(E.smooth(ramp(f, 973, 1012)), 1) : 0, m = f >= 1057 ? q(E.smooth(ramp(f, 1057, 1075)), 1) : 0; push(PANEL('ma' + k + n + m, (p) => T.fxAshMap(p, { k, near: n, mid: m }))); break; }
    case 'cinza': { const so = f >= 1129 ? 1 : 0, lab = f >= 1175 ? 2 : f >= 1155 ? 1 : 0; push(PANEL('ci' + so + lab, (p) => T.fxAsh(p, { soft: so, lab }))); break; }
    case 'telhado': { const w = q(E.smooth(ramp(f, 1209, 1225)), 1), cr = f >= 1237 ? q(E.easeOut(ramp(f, 1237, 1245)), 1) : 0, t = q((f * 0.02) % 1, 2); push(PANEL('te' + w + cr + t, (p) => T.fxAsh(p, { roof: 1, wet: w, crack: cr, t }))); break; }
    case 'corre': { const k = ramp(f, 1272, 1324); push(TON(T, f, 'terrified', [['up', 'lift']], [lerp(-0.5, 6.4, k), k < 0.75 ? 0.31 : 0, lerp(1.4, 3.8, k)], { blob: k >= 0.75 }, { step: (f * 0.16) % 1 })); push(GU(T, f, 'laugh', [['belly', 'belly']], GP)); break; }
    case 'calma': push(GU(T, f, ['laugh', 'grin'], [['belly', 'wave']], GP, { main: true })); break;
    case 'duro': { const s = q(E.smooth(ramp(f, 1391, 1418)), 2); push(PANEL('du' + s, (p) => T.fxCutaway(p, { magma: 1, solid: s * 0.92, title: s > 0.5 ? 'QUASE TODO DURO' : '' }))); break; }
    case 'respira': { const t = q((f - 1439) / 70 % 1, 2); push(PANEL('re' + t, (p) => T.fxBreath(p, { t }))); break; }
    case 'explode': push(TON(T, f, f < 1574 ? 'smile' : 'shock', [['hang', 'lift']], CAR, { blob: true })); break;
    case 'grita': push(TON(T, f, 'terrified', [['up', 'up']], CAR, { blob: true }, { holdR: undefined })); break;
    case 'voa': { const k = (f - 1633) / 20; push(TON(T, f, 'terrified', [['up', 'up']], CAR, { blob: true, main: false }, { holdR: undefined }));
      push(FXC('cf' + (f % 20), (p) => T.fxCamFly(p, { rot: f * 0.4 }), [CAR[0] - 0.3 - k * 0.8, 1.2 + k * 3.6, CAR[2] - k * 0.6], 0.6, { face: 'cam', noFrame: true, order: 5 })); break; }
    case 'loop': break;
  }
  return out;
};
export const fxAt = (f, T) => [];
