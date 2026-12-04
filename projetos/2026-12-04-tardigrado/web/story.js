// "Batatinha frita 1-2-3 contra um robô com sensor" — HISTÓRIA: Tonico corre, o robô vira no "três", ele não consegue frear (reação 0,25 s → anda +1 m) → tinta azul;
// 2ª rodada ele trava antes, mas o robô acusa: ninguém fica parado (oscilação postural, respiração, coração) → tinta amarela → loop. 1922 quadros.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1922, DECK = 0;
const SH = [
  ['abre', 0], ['abre2', 16], ['abre3', 32], ['regras', 152], ['sensor', 256], ['balde', 293], ['corre1', 374], ['tres', 484], ['reacao', 580], ['splash1', 788],
  ['rodada2', 853], ['mexeu', 999], ['parado', 1075], ['sway', 1145], ['peito', 1462], ['estatua', 1590], ['visao', 1642], ['splash2', 1715], ['loop', 1774],
];
const PANELS = new Set(['reacao', 'sway', 'peito', 'visao']);
const CLOSE = new Set(['abre', 'parado', 'estatua']);
export const SHOTS = SH.map(([id, a], i) => ({ id, a, b: (SH[i + 1] ? SH[i + 1][1] : TOTAL) - 1, light: 'day', close: CLOSE.has(id), noAuto: PANELS.has(id) || ['abre2', 'abre3', 'sensor', 'balde', 'regras', 'mexeu', 'tres', 'loop'].includes(id) }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  day: { az: 140, el: 48, sky: '#dcecff', ground: '#7a9a50', hemi: 1.35, sun: '#fff4d8', sunI: 2.7, fog: '#cfe0f0', fogNear: 60, fogFar: 600, skyTop: '#3a86e0', skyHor: '#d6eaf4', sunDisc: '#fff6d8', sunSize: 0.006, sat: 1.14, vig: 0.2, shadowExt: 18 },
};
export const lightFor = (S, f) => ({ ...LIGHTS.day });
const RZ = -24, RS = 8, HEAD = 745 * 0.00225 * 8, PAN = [200, 0, 0], MID = -6;
const pc = (f0, f1) => [{ f: f0, pos: [PAN[0], 0.75, PAN[2] + 5.9], look: [PAN[0], 0.75, PAN[2]], fov: 50 }, { f: f1, pos: [PAN[0], 0.75, PAN[2] + 5.7], look: [PAN[0], 0.75, PAN[2]], fov: 50 }];
// posição do Tonico (z) ao longo do vídeo
const tz = (f) => { if (f < 152) return MID; if (f < 457) return 6; if (f < 540) return lerp(6, 1.2, ramp(f, 457, 540)); if (f < 580) return lerp(1.2, -0.6, E.easeOut(ramp(f, 540, 578)));
  if (f < 886) return -0.6; if (f < 950) return lerp(-0.6, MID, E.smooth(ramp(f, 886, 948))); return MID; };
const behind = (f0, f1, d0 = 3.2, d1 = 2.8, h = 1.7) => [{ f: f0, pos: [0.9, h, tz(f0) + d0], look: [0, 1.4, tz(f0) - 4], fov: 46 }, { f: f1, pos: [0.8, h, tz(f1) + d1], look: [0, 1.4, tz(f1) - 4], fov: 46 }];
const CAMS = {
  abre: [{ f: 0, pos: [0.3, 1.75, MID + 2.4], look: [0, 1.6, MID], fov: 40 }, { f: 15, pos: [0.3, 1.75, MID + 2.2], look: [0, 1.6, MID], fov: 38 }],
  abre2: [{ f: 16, pos: [0.4, HEAD, RZ + 13], look: [0, HEAD, RZ], fov: 40 }, { f: 31, pos: [0.4, HEAD, RZ + 12], look: [0, HEAD, RZ], fov: 38 }],
  abre3: [{ f: 32, pos: [0.7, 1.5, MID + 5.0], look: [0, 4.2, RZ], fov: 52 }, { f: 151, pos: [0.6, 1.5, MID + 4.2], look: [0, 4.6, RZ], fov: 52 }],
  regras: [{ f: 152, pos: [9, 4.5, 12], look: [0, 3.5, -10], fov: 52 }, { f: 255, pos: [7, 4.0, 10], look: [0, 4.0, -12], fov: 50 }],
  sensor: [{ f: 256, pos: [0.3, HEAD, RZ + 13], look: [0, HEAD, RZ], fov: 40 }, { f: 292, pos: [0.3, HEAD, RZ + 12], look: [0, HEAD, RZ], fov: 38 }],
  balde: [{ f: 293, pos: [-3.5, 1.4, RZ + 20], look: [0, 10, RZ], fov: 58 }, { f: 373, pos: [-3.2, 1.4, RZ + 19], look: [0, 10.5, RZ], fov: 58 }],
  corre1: [{ f: 374, pos: [0.8, 1.8, 9.4], look: [0, 4.5, RZ], fov: 54 }, { f: 456, pos: [0.8, 1.8, 9.2], look: [0, 4.5, RZ], fov: 54 }, { f: 483, pos: [0.7, 1.8, 7.8], look: [0, 4.5, RZ], fov: 54 }],
  tres: [{ f: 484, pos: [0.5, 1.9, 7.6], look: [0, 5.5, RZ], fov: 54 }, { f: 579, pos: [0.4, 1.9, 3.0], look: [0, 5.0, RZ], fov: 54 }],
  reacao: pc(580, 787),
  splash1: [{ f: 788, pos: [2.2, 1.6, 2.4], look: [0, 1.3, -0.6], fov: 44 }, { f: 852, pos: [2.0, 1.6, 2.1], look: [0, 1.3, -0.6], fov: 42 }],
  rodada2: [{ f: 853, pos: [3.0, 1.6, 3.5], look: [0, 1.2, -2.0], fov: 46 }, { f: 998, pos: [2.6, 1.6, -1.5], look: [0, 1.2, -7.0], fov: 46 }],
  mexeu: [{ f: 999, pos: [0.4, 1.3, MID + 3.4], look: [0, 5.5, RZ], fov: 50 }, { f: 1074, pos: [0.35, 1.3, MID + 3.0], look: [0, 5.0, RZ], fov: 50 }],
  parado: [{ f: 1075, pos: [0.2, 1.75, MID + 2.5], look: [0, 1.6, MID], fov: 40 }, { f: 1144, pos: [0.2, 1.75, MID + 2.2], look: [0, 1.6, MID], fov: 38 }],
  sway: pc(1145, 1461), peito: pc(1462, 1589),
  estatua: [{ f: 1590, pos: [-1.2, 1.6, MID + 3.0], look: [0, 1.3, MID], fov: 44 }, { f: 1641, pos: [-1.0, 1.6, MID + 2.7], look: [0, 1.3, MID], fov: 42 }],
  visao: pc(1642, 1714),
  splash2: [{ f: 1715, pos: [2.2, 1.6, MID + 3.0], look: [0, 1.3, MID], fov: 44 }, { f: 1773, pos: [2.0, 1.6, MID + 2.7], look: [0, 1.3, MID], fov: 42 }],
  loop: [{ f: 1774, pos: [0.7, 1.5, MID + 5.0], look: [0, 4.2, RZ], fov: 52 }, { f: 1860, pos: [1.0, 1.7, MID + 3.4], look: [0, 1.7, MID], fov: 44 }, { f: 1921, pos: [0.3, 1.75, MID + 2.4], look: [0, 1.6, MID], fov: 40 }],
};
const KICKS = [{ f: 484, a: 0.05 }, { f: 788, a: 0.05 }, { f: 1049, a: 0.04 }, { f: 1715, a: 0.05 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }); c.shadowAt = c.look; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, C.look), cinf: PANELS.has(S.id) ? 0 : ['abre3', 'tres', 'mexeu', 'balde', 'loop', 'regras'].includes(S.id) ? 1 : 4 }; };
export const worldAt = (f) => ({});
// ---------- estado do robô ----------
const turnAt = (f) => { if (f < 374) return 1; if (f < 484) return 0; if (f < 853) return E.smooth(ramp(f, 484, 498)) * (f < 853 ? 1 : 0); if (f < 980) return 0; return E.smooth(ramp(f, 980, 994)); };
// ---------- actors ----------
const base = (f, seed) => { const i = idle(f, seed); return { seed, bob: q(i.bob, 4), tilt: q(i.tilt, 2), headTilt: q(i.headTilt, 2), blink: blinkAt(f, seed) }; };
const CH = (T, f, outfit, seed, expr, arms, pos, extra = {}, more = {}) => { const k = Math.floor(f / 22) % arms.length, ex = Array.isArray(expr) ? expr[Math.floor(f / 30) % expr.length] : expr;
  const o = { ...base(f, seed), expr: ex, L: arms[k][0], R: arms[k][1], facing: arms[k][2] ?? 0, look: arms[k][3] ?? 0, ...more };
  return [{ key: outfit + JSON.stringify(o), draw: (p) => T.romanFront(p, outfit, o), x: pos[0], y: pos[1], z: pos[2], ...extra }]; };
const FXC = (key, fn, pos, s, extra = {}) => ({ key, draw: fn, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 4, ...extra });
const PANEL = (key, fn) => FXC(key, fn, PAN, 1.6, { noFrame: true, fixed: true });
const paints = (f) => [...(f >= 800 ? ['#2f7ae8'] : []), ...(f >= 1728 ? ['#f2c84b'] : [])];
const TON = (T, f, expr, arms, extra = {}, more = {}) => { const z = tz(f), out = CH(T, f, 'atleta', 4, expr, arms, [0, 0, z], { main: true, ...extra }, more); const ps = paints(f);
  if (ps.length) out.push({ ...out[0], key: 'pt' + ps.join(''), draw: (p) => T.fxPaint(p, { cols: ps }), main: false, noFrame: true, order: 3, blob: false, z: z + 0.01, shadow: false, still: false }); return out; };
const ROBOT = (f, T, o = {}) => { const tr = turnAt(f), sx = Math.max(0.04, Math.abs(Math.cos(Math.PI * (1 - tr)))), eye = tr > 0.5 && (o.eye ?? true), pt = !!o.point, bu = !!o.bucketUp, col = o.paint || (f < 1100 ? '#2f7ae8' : '#f2c84b');
  return FXC('rb' + (tr > 0.5 ? 1 : 0) + eye + pt + bu + col, (p) => T.fxRobot(p, { turn: tr, eye, point: pt, bucket: 1, bucketUp: bu, paint: col }), [0, 0, RZ], RS, { fixed: true, noFrame: true, order: 2, sx, shadow: true, still: true }); };
const SPLASH = (f, f0, col, z) => { const k = q(clamp((f - f0) / 26, 0, 1), 2); return FXC('sp' + k + col, (p) => T_.fxPaintHit(p, { k, col }), [0, 0.1, z + 0.4], 1.0, { face: 'cam', noFrame: true, order: 5 }); };
let T_ = null;
export const actorsAt = (f, T) => {
  T_ = T; const S = shotAt(f), id = S.id, out = []; const push = (...a) => out.push(...a.flat());
  const scan = (t) => FXC('sc' + q(t, 2), (p) => T.fxScan(p, { t }), [0, 0, tz(f) + 0.3], 1.1, { face: 'cam', noFrame: true, order: 5 });
  switch (id) {
    case 'abre': push(TON(T, f, 'nervous', [['hang', 'hang']])); push(scan((f % 16) / 16)); break;
    case 'abre2': push(ROBOT(f, T)); break;
    case 'abre3': push(ROBOT(f, T, { point: f >= 115 })); push(TON(T, f, 'nervous', [['hang', 'hang']], { main: false })); push(scan(((f - 32) % 40) / 40)); break;
    case 'regras': push(ROBOT(f, T, { eye: false })); push(TON(T, f, ['smile', 'excited'], [['hip', 'hip'], ['hip', 'wave']], { main: false })); break;
    case 'sensor': push(ROBOT(f, T, { eye: f >= 257 })); break;
    case 'balde': push(ROBOT(f, T, { eye: true, bucketUp: f >= 323 })); break;
    case 'corre1': push(ROBOT(f, T)); push(TON(T, f, f < 457 ? 'determined' : 'excited', f < 457 ? [['hip', 'hip']] : [['up', 'reach']], {}, f >= 457 ? { step: (f * 0.15) % 1 } : {})); break;
    case 'tres': push(ROBOT(f, T)); push(TON(T, f, f < 540 ? 'excited' : 'terrified', f < 540 ? [['up', 'reach']] : [['reach', 'reach']], { main: false }, f < 545 ? { step: (f * 0.15) % 1 } : {})); break;
    case 'reacao': { const t = q(clamp((f - 591) / 80, 0, 1), 2), sh = f >= 613 ? 1 : 0, k = f >= 704 ? q(clamp((f - 704) / 63, 0, 1), 2) : 0; push(PANEL('re' + t + sh + k, (p) => T.fxReact(p, { t, show: sh, k }))); break; }
    case 'splash1': push(TON(T, f, f < 805 ? 'terrified' : ['shock', 'sad'], [['cheek', 'cheek']])); if (f < 830) push(SPLASH(f, 788, '#2f7ae8', tz(f))); break;
    case 'rodada2': push(ROBOT(f, T)); push(TON(T, f, f < 950 ? 'determined' : 'nervous', f < 950 ? [['hip', 'hip']] : [['hang', 'hang']], {}, f >= 886 && f < 950 ? { step: (f * 0.05) % 1 } : {})); break;
    case 'mexeu': push(ROBOT(f, T, { point: f >= 1018 })); push(TON(T, f, 'nervous', [['hang', 'hang']], { main: false })); break;
    case 'parado': push(TON(T, f, ['angry', 'cry'], [['hang', 'hang'], ['cheek', 'hang']])); break;
    case 'sway': { const t = q((f % 40) / 40, 2), ti = f >= 1250 ? 1 : 0, mm = f >= 1374 ? 1 : 0; push(PANEL('sw' + t + ti + mm, (p) => T.fxSway(p, { t, title: ti, mm }))); break; }
    case 'peito': { const t = q((f % 40) / 40, 2), br = f >= 1487 ? 1 : 0, hb = f >= 1538 ? 1 : 0; push(PANEL('pe' + t + br + hb, (p) => T.fxSway(p, { t, title: 1, amp: 0.6, br, hb }))); break; }
    case 'estatua': push(TON(T, f, 'neutral', [['hang', 'hang']], { tint: '#c8c8c8' }, { blink: 0, bob: 0, tilt: 0, headTilt: 0 })); break;
    case 'visao': { const t = q((f % 20) / 20, 2), al = f >= 1693 ? 1 : 0; push(PANEL('vi' + t + al, (p) => T.fxSensor(p, { t, alert: al }))); break; }
    case 'splash2': push(TON(T, f, f < 1735 ? 'nervous' : ['angry', 'cry'], [['hang', 'hang'], ['cheek', 'cheek']])); if (f < 1758) push(SPLASH(f, 1715, '#f2c84b', tz(f))); break;
    case 'loop': push(ROBOT(f, T)); push(TON(T, f, 'nervous', [['hang', 'hang']], { main: false })); if (f > 1850) push(scan((f % 16) / 16)); break;
  }
  return out;
};
export const fxAt = (f, T) => [];
