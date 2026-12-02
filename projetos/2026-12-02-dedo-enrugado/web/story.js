// "Por que o dedo enruga na água?" — HISTÓRIA: Tonico passa a tarde no mar → mão de uva-passa → mito da água → 1935 (nervo machucado não enruga) → nervos apertam os vasinhos → pele dobra → pneu de chuva pra mão. 1795 quadros.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1795, DECK = 0;
const SH = [
  ['abre', 0], ['abre2', 16], ['abre3', 32], ['tarde', 114], ['saiu', 179], ['olha', 207], ['passa', 239], ['acha', 284], ['errado', 382], ['em1935', 460],
  ['nervo', 587], ['sistema', 717], ['minutos', 830], ['murcha', 991], ['proposito', 1106], ['pneu', 1182], ['experimento', 1324], ['chuva', 1457],
  ['seca', 1555], ['normal', 1591], ['volta', 1640], ['loop', 1721],
];
const PANELS = new Set(['abre', 'passa', 'acha', 'errado', 'em1935', 'nervo', 'sistema', 'minutos', 'murcha', 'pneu', 'experimento', 'chuva', 'normal', 'loop']);
const CLOSE = new Set(['abre2', 'olha', 'proposito']);
export const SHOTS = SH.map(([id, a], i) => ({ id, a, b: (SH[i + 1] ? SH[i + 1][1] : TOTAL) - 1, light: 'beach', close: CLOSE.has(id), noAuto: PANELS.has(id) || id === 'tarde' }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  beach: { az: 35, el: 55, sky: '#dcecff', ground: '#a89060', hemi: 1.4, sun: '#fff4d8', sunI: 2.8, fog: '#cfe6f4', fogNear: 60, fogFar: 600, skyTop: '#3a86e0', skyHor: '#d6eaf4', sunDisc: '#fff6d8', sunSize: 0.006, sat: 1.16, vig: 0.2, shadowExt: 12 },
};
export const lightFor = (S, f) => { const L = { ...LIGHTS.beach }; if (S.id === 'tarde') { const k = ramp(f, 114, 178); L.el = lerp(55, 25, k); L.sun = k > 0.5 ? '#ffd8a0' : L.sun; } if (['saiu', 'olha', 'abre2', 'abre3'].includes(S.id)) { L.el = 25; L.sun = '#ffd8a0'; L.skyHor = '#f4dcc0'; } return L; };
const PX = 200, TP = [PX, 0, 0], SEA = [PX + 1, -0.95, -33], PAN = [PX + 14, -0.2, 6];
const pc = (f0, f1) => [{ f: f0, pos: [PAN[0], 1.3, PAN[2] + 4.9], look: [PAN[0], 1.3, PAN[2]], fov: 50 }, { f: f1, pos: [PAN[0], 1.3, PAN[2] + 4.6], look: [PAN[0], 1.3, PAN[2]], fov: 50 }];
const tipCam = (f0, f1) => [{ f: f0, pos: [PAN[0] - 0.05, 2.05, PAN[2] + 1.6], look: [PAN[0] - 0.05, 2.05, PAN[2]], fov: 44 }, { f: f1, pos: [PAN[0] - 0.05, 2.05, PAN[2] + 1.4], look: [PAN[0] - 0.05, 2.05, PAN[2]], fov: 42 }];
const CAMS = {
  abre: tipCam(0, 15),
  abre2: [{ f: 16, pos: [PX + 0.2, 1.7, 1.5], look: [PX, 1.65, 0], fov: 40 }, { f: 31, pos: [PX + 0.2, 1.7, 1.4], look: [PX, 1.65, 0], fov: 38 }],
  abre3: [{ f: 32, pos: [PX + 0.8, 1.4, 4.0], look: [PX, 1.2, 0], fov: 46 }, { f: 113, pos: [PX + 0.6, 1.4, 3.4], look: [PX, 1.2, 0], fov: 44 }],
  tarde: [{ f: 114, pos: [PX + 1.7, 0.9, -29.4], look: [SEA[0], 0.45, SEA[2]], fov: 46 }, { f: 178, pos: [PX + 1.5, 0.9, -29.9], look: [SEA[0], 0.45, SEA[2]], fov: 44 }],
  saiu: [{ f: 179, pos: [PX + 2.0, 1.2, -26.4], look: [PX + 1, 0.8, -30.5], fov: 48 }, { f: 206, pos: [PX + 1.9, 1.2, -26.6], look: [PX + 1, 0.9, -29.5], fov: 48 }],
  olha: [{ f: 207, pos: [PX + 1.3, 1.6, -26.6], look: [PX + 1, 1.4, -29], fov: 42 }, { f: 238, pos: [PX + 1.3, 1.6, -26.9], look: [PX + 1, 1.4, -29], fov: 40 }],
  passa: pc(239, 283), acha: pc(284, 381), errado: pc(382, 459), em1935: pc(460, 586), nervo: pc(587, 716), sistema: pc(717, 829), minutos: pc(830, 990), murcha: pc(991, 1105),
  proposito: [{ f: 1106, pos: [PX + 0.3, 1.5, 2.6], look: [PX, 1.3, 0], fov: 44 }, { f: 1181, pos: [PX + 0.3, 1.5, 2.3], look: [PX, 1.3, 0], fov: 42 }],
  pneu: pc(1182, 1323), experimento: pc(1324, 1456), chuva: pc(1457, 1554),
  seca: [{ f: 1555, pos: [PX - 0.8, 1.4, 3.6], look: [PX, 1.1, 0], fov: 46 }, { f: 1590, pos: [PX - 0.6, 1.4, 3.3], look: [PX, 1.1, 0], fov: 44 }],
  normal: pc(1591, 1639),
  volta: [{ f: 1640, pos: [PX + 2.6, 1.5, -24.5], look: [PX + 1, 0.7, -30.5], fov: 48 }, { f: 1720, pos: [PX + 2.2, 1.4, -25.5], look: [PX + 1, 0.6, -32], fov: 46 }],
  loop: tipCam(1721, 1794),
};
const KICKS = [{ f: 424, a: 0.05 }, { f: 1415, a: 0.04 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }); c.shadowAt = c.look; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, C.look), cinf: 6 }; };
export const worldAt = (f) => ({ clouds: true });
// ---------- actors ----------
const base = (f, seed) => { const i = idle(f, seed); return { seed, bob: q(i.bob, 4), tilt: q(i.tilt, 2), headTilt: q(i.headTilt, 2), blink: blinkAt(f, seed) }; };
const TON = (T, f, expr, arms, pos, extra = {}, more = {}) => { const k = Math.floor(f / 22) % arms.length, ex = Array.isArray(expr) ? expr[Math.floor(f / 30) % expr.length] : expr;
  const o = { ...base(f, 4), expr: ex, L: arms[k][0], R: arms[k][1], facing: arms[k][2] ?? 0, look: arms[k][3] ?? 0, ...more };
  return [{ key: 'ton' + JSON.stringify(o), draw: (p) => T.romanFront(p, 'praia', o), x: pos[0], y: pos[1], z: pos[2], main: true, ...extra }]; };
const FXC = (key, fn, pos, s, extra = {}) => ({ key, draw: fn, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 4, ...extra });
const PANEL = (key, fn) => FXC(key, fn, PAN, 1.6, { noFrame: true, fixed: true });
const pop = (f, f0) => { const t = (f - f0) / 8; return t >= 1 ? 1 : 0.6 + 0.4 * (1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2)); };
const splash = (f, pos) => FXC('sp' + (f % 16), (p) => { const g = p.g, t = (f % 16) / 16; g.fillStyle = 'rgba(255,255,255,.9)'; g.strokeStyle = '#2a6aa8'; g.lineWidth = 4;
  for (let i = 0; i < 10; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 9), r = 120 + t * 220; g.beginPath(); g.arc(300 + Math.cos(a) * r, 800 + Math.sin(a) * r * 1.3 + t * t * 200, 16 * (1 - t) + 4, 0, 7); g.fill(); g.stroke(); } }, pos, 1.0, { noFrame: true });
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = S.id, out = []; const push = (...a) => out.push(...a.flat());
  switch (id) {
    case 'abre': push(PANEL('h1', (p) => T.fxHand(p, { w: 1 }))); break;
    case 'abre2': push(TON(T, f, 'shock', [['cheek', 'cheek']], TP)); break;
    case 'abre3': push(TON(T, f, ['shock', 'surprised'], [['lift', 'cheek', 0, 0.3]], TP)); break;
    case 'tarde': push(TON(T, f, ['laugh', 'excited'], [['up', 'up'], ['wave', 'up']], SEA, { blob: false, shadow: false })); push(splash(f, [SEA[0], -0.3, SEA[2] + 0.3])); break;
    case 'saiu': { const k = E.smooth(ramp(f, 179, 206)); push(TON(T, f, 'smile', [['hip', 'wave']], [PX + 1, lerp(-0.6, 0, k), lerp(-31.5, -29.2, k)], { blob: k > 0.8 })); break; }
    case 'olha': push(TON(T, f, ['surprised', 'shock'], [['hang', 'lift', 0, 0.4]], [PX + 1, 0, -29.2])); break;
    case 'passa': push(PANEL('h2' + (f >= 245 ? q(pop(f, 245), 2) : 0), (p) => T.fxHand(p, { w: 1, raisin: f >= 245 ? q(pop(f, 245), 2) : 0 }))); break;
    case 'acha': case 'errado': { const sw = q(E.smooth(ramp(f, 300, 370)), 1), x = f >= 424 ? q(E.easeOut(ramp(f, 424, 432)), 1) : 0, dr = q((f * 0.04) % 1, 1);
      push(PANEL('h3' + sw + x + dr, (p) => T.fxHand(p, { w: 1, drops: dr, swell: sw, x }))); break; }
    case 'em1935': { const sh = f >= 520 ? q(Math.min(1, (f - 520) / 8), 1) : 0; push(PANEL('th0' + sh, (p) => T.fxTwoHands(p, { show: sh, ask: f >= 545 ? 1 : 0 }))); break; }
    case 'nervo': { const sh = 1, ct = f >= 624 ? 1 : 0, hl = f >= 639 ? 1 : 0; push(PANEL('th' + sh + ct + hl, (p) => T.fxTwoHands(p, { show: sh, xray: 1, cut: ct, hl }))); break; }
    case 'sistema': { const pu = q((f * 0.025) % 1, 2), k = f >= 787 ? 1 : 0; push(PANEL('nv' + pu + k, (p) => T.fxNerve(p, { pulse: pu, k }))); break; }
    case 'minutos': { const ck = f >= 849 ? q(E.smooth(ramp(f, 849, 885)), 1) : 0, pu = f >= 888 ? q((f * 0.035) % 1, 2) : 0, vk = q(1 - 0.7 * E.smooth(ramp(f, 913, 975)), 1), w = q(E.smooth(ramp(f, 970, 990)) * 0.5, 1);
      push(PANEL('h4' + ck + pu + vk + w, (p) => T.fxHand(p, { xray: 1, clock: ck, pulse: pu, vk, w }))); break; }
    case 'murcha': { const k = q(E.smooth(ramp(f, 1001, 1030)), 1), fo = q(E.smooth(ramp(f, 1052, 1080)), 1); push(PANEL('tp' + k + fo, (p) => T.fxTip(p, { k, fold: fo }))); break; }
    case 'proposito': push(TON(T, f, ['confused', 'determined'], [['hip', 'hip', 0, 0], ['temple', 'hip']], TP)); break;
    case 'pneu': { const r = q((f * 0.05) % 6.28, 2), sp = q((f * 0.03) % 1, 1), hl = f >= 1232 ? 1 : 0; push(PANEL('ti' + r + sp + hl, (p) => T.fxTire(p, { rot: r, spray: sp, hl }))); break; }
    case 'experimento': { const a = q(0.55 * ramp(f, 1340, 1440), 2), b = q(ramp(f, 1340, 1410), 2), w = f >= 1415 ? 1 : 0; push(PANEL('mb' + a + b + w, (p) => T.fxMarbles(p, { a, b, win: w }))); break; }
    case 'chuva': { const fl = q((f * 0.03) % 1, 1), ti = f >= 1494 ? q(pop(f, 1494), 2) : 0; push(PANEL('gv' + fl + ti, (p) => T.fxTip(p, { grooves: 1, flow: fl, tire: ti }))); break; }
    case 'seca': push(TON(T, f, ['smile', 'laugh'], [['hip', 'lift', 0, 0.2]], TP)); break;
    case 'normal': { const w = q(1 - E.smooth(ramp(f, 1600, 1630)), 1); push(PANEL('h5' + w, (p) => T.fxHand(p, { w }))); break; }
    case 'volta': { const k = E.smooth(ramp(f, 1650, 1700)); push(TON(T, f, ['excited', 'laugh'], [['up', 'up']], [PX + 1, lerp(0, -0.95, k), lerp(-29.2, -32.5, k)], { blob: k < 0.2 })); if (k > 0.6) push(splash(f, [PX + 1, -0.3, -32.2])); break; }
    case 'loop': { const w = q(E.smooth(ramp(f, 1721, 1780)), 1); push(PANEL('h6' + w, (p) => T.fxHand(p, { w }))); break; }
  }
  return out;
};
export const fxAt = (f, T) => [];
