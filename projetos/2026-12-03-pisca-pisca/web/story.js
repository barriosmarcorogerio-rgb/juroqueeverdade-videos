// "Dá pra pedir socorro com o pisca-pisca?" — HISTÓRIA: Tonico trancado no sótão na noite de Natal → celular morto, família cantando →
// vizinho radioamador do outro lado da rua → pisca SOS com a tomada → código Morse (E = 1 piscada, contagem na gráfica) → SOS (1906, não é "salve nossas almas") →
// seu Zé entende, sobe e abre a porta → loop. 1892 quadros.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1892, DECK = 0;
const SH = [
  ['abre', 0], ['abre2', 16], ['abre3', 32], ['natal', 139], ['trancado', 219], ['emperrou', 253], ['celular', 280], ['familia', 316], ['grita', 381],
  ['janela', 416], ['ze', 462], ['radio', 500], ['pega', 537], ['tomada', 572], ['sos1', 631], ['sos2', 664], ['sos3', 697], ['morse', 746], ['letraE', 884],
  ['grafica', 995], ['sos', 1167], ['almas', 1286], ['ano', 1353], ['zepov', 1477], ['arregala', 1526], ['isso', 1559], ['sobe', 1606], ['porta', 1639],
  ['msg', 1676], ['olha', 1765], ['loop', 1841],
];
const PANELS = new Set(['celular', 'tomada', 'morse', 'letraE', 'grafica', 'sos', 'almas', 'ano']);
const CLOSE = new Set(['abre', 'abre2', 'janela', 'loop', 'arregala', 'isso', 'pega', 'emperrou', 'grita', 'radio']);
const INSIDE = new Set(['abre2', 'trancado', 'emperrou', 'grita', 'pega', 'porta', 'msg']);
export const SHOTS = SH.map(([id, a], i) => ({ id, a, b: (SH[i + 1] ? SH[i + 1][1] : TOTAL) - 1, light: PANELS.has(id) ? 'panel' : INSIDE.has(id) ? 'attic' : id === 'familia' ? 'sala' : 'night',
  close: CLOSE.has(id), noAuto: PANELS.has(id) || ['abre', 'abre3', 'natal', 'ze', 'sos1', 'sos2', 'sos3', 'zepov', 'olha', 'loop', 'janela'].includes(id) }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const NIGHT = { az: -60, el: 40, sky: '#6a7ac0', ground: '#2a2a3a', hemi: 1.1, sun: '#b8c4ff', sunI: 0.7, fog: '#141a3a', fogNear: 40, fogFar: 260, skyTop: '#060a24', skyHor: '#26346a', sunDisc: '#000000', sunSize: 0, sat: 1.12, vig: 0.3, shadowExt: 20 };
export const LIGHTS = {
  night: NIGHT,
  attic: { ...NIGHT, sky: '#ffd8a8', ground: '#6a4a30', hemi: 0.75, sunI: 0.15, fog: '#2a1a10', fogNear: 30, fogFar: 200, vig: 0.32 },
  sala: { ...NIGHT, sky: '#ffe2b8', ground: '#8a5a3a', hemi: 1.1, sunI: 0.1, fog: '#3a2a20', fogNear: 30, fogFar: 200, vig: 0.26 },
  panel: { ...NIGHT, hemi: 1.0, vig: 0.22 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
// ---------- lugares ----------
const AY = 5, WINC = [0, AY + 1.1, -2];                 // janelinha do sótão
const TWIN = [0.05, AY + 0.05, -2.3];   // em cima de um caixote                          // Tonico atrás da janelinha (olhando pra fora)
const ZX = 3, ZWIN = [ZX, 1.65, 10], ZPOS = [ZX + 0.35, 0, 11.1];
const SX = 100, PAN = [200, 0, 0];
const pc = (f0, f1) => [{ f: f0, pos: [PAN[0], 0.75, PAN[2] + 5.9], look: [PAN[0], 0.75, PAN[2]], fov: 50 }, { f: f1, pos: [PAN[0], 0.75, PAN[2] + 5.7], look: [PAN[0], 0.75, PAN[2]], fov: 50 }];
const winCam = (f0, f1, d0 = 2.6, d1 = 2.2) => [{ f: f0, pos: [0.25, AY + 1.05, -2 + d0], look: [0, AY + 1.12, -2.3], fov: 38 }, { f: f1, pos: [0.15, AY + 1.08, -2 + d1], look: [0, AY + 1.12, -2.3], fov: 36 }];
const CAMS = {
  abre: winCam(0, 15, 3.3, 3.0),
  abre2: [{ f: 16, pos: [-0.2, AY + 1.5, -4.9], look: [-0.1, AY + 1.45, -2.6], fov: 40 }, { f: 31, pos: [-0.2, AY + 1.5, -4.7], look: [-0.1, AY + 1.45, -2.6], fov: 38 }],
  abre3: [{ f: 32, pos: [7.5, 1.5, 7.5], look: [0.5, 4.2, -2.5], fov: 50 }, { f: 138, pos: [6.0, 1.6, 6.8], look: [0.2, 4.6, -2.5], fov: 48 }],
  natal: [{ f: 139, pos: [-14, 9, 12], look: [0, 3, 2], fov: 50 }, { f: 218, pos: [-5, 7.5, 6], look: [0, 6, -2], fov: 42 }],
  trancado: [{ f: 219, pos: [2.2, AY + 1.5, -6.2], look: [0, AY + 1.1, -9.6], fov: 46 }, { f: 252, pos: [2.0, AY + 1.5, -6.6], look: [0, AY + 1.1, -9.6], fov: 44 }],
  emperrou: [{ f: 253, pos: [1.5, AY + 1.45, -6.7], look: [0.2, AY + 1.2, -9.6], fov: 40 }, { f: 279, pos: [1.4, AY + 1.45, -6.9], look: [0.2, AY + 1.2, -9.6], fov: 38 }],
  celular: pc(280, 315),
  familia: [{ f: 316, pos: [SX + 0.4, 1.5, 7.6], look: [SX - 0.1, 1.2, -1.5], fov: 50 }, { f: 380, pos: [SX + 0.2, 1.5, 6.8], look: [SX - 0.1, 1.2, -1.5], fov: 50 }],
  grita: [{ f: 381, pos: [-1.0, AY + 1.3, -6.2], look: [-0.2, AY + 1.2, -3.9], fov: 42 }, { f: 415, pos: [-0.9, AY + 1.3, -5.9], look: [-0.2, AY + 1.2, -3.9], fov: 40 }],
  janela: winCam(416, 461, 4.4, 3.9),
  ze: [{ f: 462, pos: [0.1, AY + 0.9, -1.4], look: [ZX, 1.6, 10.5], fov: 34 }, { f: 499, pos: [0.15, AY + 0.85, -1.2], look: [ZX, 1.6, 10.5], fov: 22 }],
  radio: [{ f: 500, pos: [ZX - 0.5, 1.7, 7.0], look: [ZX, 1.55, 10.8], fov: 40 }, { f: 536, pos: [ZX - 0.4, 1.7, 7.4], look: [ZX, 1.55, 10.8], fov: 38 }],
  pega: [{ f: 537, pos: [-0.6, AY + 1.35, -5.4], look: [-0.5, AY + 1.25, -2.6], fov: 42 }, { f: 571, pos: [-0.6, AY + 1.35, -5.1], look: [-0.6, AY + 1.2, -2.6], fov: 40 }],
  tomada: pc(572, 630),
  sos1: [{ f: 631, pos: [4.0, 2.0, 8.5], look: [0, 5.6, -2], fov: 50 }, { f: 663, pos: [3.6, 2.1, 8.0], look: [0, 5.7, -2], fov: 48 }],
  sos2: [{ f: 664, pos: [-1.6, 4.4, 4.0], look: [0, 6.2, -2], fov: 44 }, { f: 696, pos: [-1.4, 4.5, 3.6], look: [0, 6.2, -2], fov: 42 }],
  sos3: [{ f: 697, pos: [-6.5, 1.6, 8.0], look: [0, 5.0, -2], fov: 48 }, { f: 745, pos: [-6.0, 1.7, 7.4], look: [0, 5.2, -2], fov: 46 }],
  morse: pc(746, 883), letraE: pc(884, 994), grafica: pc(995, 1166), sos: pc(1167, 1285), almas: pc(1286, 1352), ano: pc(1353, 1476),
  zepov: [{ f: 1477, pos: [ZX - 0.1, 1.75, 10.6], look: [0, 5.7, -2], fov: 40 }, { f: 1525, pos: [ZX - 0.15, 1.75, 10.6], look: [0, 6.0, -2], fov: 30 }],
  arregala: [{ f: 1526, pos: [ZX - 0.3, 1.75, 8.3], look: [ZX + 0.1, 1.7, 11], fov: 36 }, { f: 1558, pos: [ZX - 0.3, 1.75, 8.6], look: [ZX + 0.1, 1.7, 11], fov: 34 }],
  isso: [{ f: 1559, pos: [ZX + 0.4, 1.7, 8.6], look: [ZX + 0.1, 1.7, 11], fov: 40 }, { f: 1605, pos: [ZX + 0.3, 1.7, 8.9], look: [ZX + 0.1, 1.7, 11], fov: 38 }],
  sobe: [{ f: 1606, pos: [-2.5, 2.3, 5.5], look: [5.0, 1.2, 8.8], fov: 50 }, { f: 1638, pos: [-2.2, 2.3, 3.5], look: [1.2, 1.2, -0.6], fov: 50 }],
  porta: [{ f: 1639, pos: [1.2, AY + 1.55, -4.6], look: [0.2, AY + 1.15, -10], fov: 44 }, { f: 1675, pos: [1.1, AY + 1.55, -5.0], look: [0.2, AY + 1.15, -10], fov: 42 }],
  msg: [{ f: 1676, pos: [1.4, AY + 1.35, -4.4], look: [0.1, AY + 1.1, -8.1], fov: 48 }, { f: 1764, pos: [1.3, AY + 1.35, -4.7], look: [0.1, AY + 1.1, -8.1], fov: 46 }],
  olha: [{ f: 1765, pos: [-9, 2.0, 9.5], look: [0, 5.0, -2], fov: 46 }, { f: 1840, pos: [-3.5, 3.6, 6.0], look: [0, 6.0, -2], fov: 42 }],
  loop: winCam(1841, 1891, 3.9, 3.3),
};
const KICKS = [{ f: 253, a: 0.04 }, { f: 1526, a: 0.05 }, { f: 1639, a: 0.03 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }); c.shadowAt = c.look; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, C.look), cinf: PANELS.has(S.id) ? 0 : ['abre', 'janela', 'loop'].includes(S.id) ? 1.5 : 5 }; };
// ---------- pisca-pisca ----------
// SOS em loop: unidade de 5 quadros (ponto = 1, traço = 3, entre símbolos 1, entre letras 3, fim 7)
const SOSSEQ = (() => { const u = 5, s = []; const sym = (n, on) => { for (let i = 0; i < n * u; i++) s.push(on); };
  ['...', '---', '...'].forEach((L, li) => { [...L].forEach((c, ci) => { sym(c === '.' ? 1 : 3, true); if (ci < 2) sym(1, false); }); sym(li < 2 ? 3 : 7, false); }); return s; })();
const sosAt = (f, f0) => SOSSEQ[(f - f0) % SOSSEQ.length];
// o SOS da narração: cada palavra "curto-curto-curto"/"longo-longo-longo" com 3 piscadas
const BEATS = [[631, 'S'], [664, 'L'], [697, 'S']];
const narrSOS = (f) => { for (const [f0, k] of BEATS) { const t = f - f0; if (t < 0 || t > 30) continue; const per = k === 'S' ? 10 : 11, on = k === 'S' ? 5 : 9; return (t % per) < on && t < per * 3; } return false; };
const symbolsDone = (f) => { let n = 0; for (const [f0, k] of BEATS) { const per = k === 'S' ? 10 : 11; for (let i = 0; i < 3; i++) if (f >= f0 + i * per) n++; } return n; };
export const worldAt = (f) => { const S = shotAt(f), id = S.id; let lights = 'fest';
  if (['abre', 'abre2', 'abre3', 'zepov', 'loop'].includes(id)) lights = sosAt(f, id === 'abre3' ? 2 : id === 'abre2' ? 0 : 0);
  if (id === 'olha') lights = f < 1800 ? 'fest' : sosAt(f, 1800);
  if (['trancado', 'emperrou', 'grita', 'janela', 'pega'].includes(id)) lights = 'fest';
  if (id === 'ze' || id === 'radio') lights = 'fest';
  if (['sos1', 'sos2', 'sos3'].includes(id)) lights = narrSOS(f);
  if (['arregala', 'isso', 'sobe'].includes(id)) lights = sosAt(f, 1477);
  return { lights, door: id === 'porta' ? E.smooth(ramp(f, 1639, 1652)) : id === 'msg' ? 1 : (id === 'emperrou' || id === 'trancado') ? (Math.sin(f * 2.1) * 0.012 + 0.012) : 0 }; };
// ---------- actors ----------
const base = (f, seed) => { const i = idle(f, seed); return { seed, bob: q(i.bob, 4), tilt: q(i.tilt, 2), headTilt: q(i.headTilt, 2), blink: blinkAt(f, seed) }; };
const CH = (T, f, outfit, seed, expr, arms, pos, extra = {}, more = {}) => { const k = Math.floor(f / 22) % arms.length, ex = Array.isArray(expr) ? expr[Math.floor(f / 30) % expr.length] : expr;
  const o = { ...base(f, seed), expr: ex, L: arms[k][0], R: arms[k][1], facing: arms[k][2] ?? 0, look: arms[k][3] ?? 0, ...more };
  return [{ key: outfit + JSON.stringify(o), draw: (p) => T.romanFront(p, outfit, o), x: pos[0], y: pos[1], z: pos[2], ...extra }]; };
const TON = (T, f, expr, arms, pos, extra = {}, more = {}) => CH(T, f, 'natal', 4, expr, arms, pos, { main: true, blob: pos[1] < 0.5, ...extra }, more);
const ZE = (T, f, expr, arms, pos, extra = {}, more = {}) => CH(T, f, 'vizB', 9, expr, arms, pos, { blob: pos[1] < 0.5, ...extra }, more);
const FXC = (key, fn, pos, s, extra = {}) => ({ key, draw: fn, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 4, ...extra });
const PANEL = (key, fn) => FXC(key, fn, PAN, 1.6, { noFrame: true, fixed: true });
const pop = (f, f0) => { const t = (f - f0) / 8; return t >= 1 ? 1 : 0.6 + 0.4 * (1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2)); };
const ATT = [0.3, AY, -8.9];   // Tonico na porta do sótão
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = S.id, out = []; const push = (...a) => out.push(...a.flat());
  switch (id) {
    case 'abre': push(TON(T, f, 'terrified', [['cheek', 'cheek']], TWIN, { blob: false })); break;
    case 'abre2': push(TON(T, f, ['scared', 'terrified'], [['lift', 'cheek', 0, -0.2]], [-0.1, AY, -2.7], { blob: false })); break;
    case 'abre3': { const k = ramp(f, 70, 138); push(CH(T, f, 'civA', 12, 'smile', [['hang', 'cheek'], ['hang', 'hang']], [lerp(-6, 4, k), 0.14, -0.5], { blob: true }, { step: (f * 0.06) % 1 })); break; }
    case 'natal': break;
    case 'trancado': push(TON(T, f, ['determined', 'angry'], [['hip', 'reach', 0.5, 0.4], ['grip', 'reach', 0.5, 0.4]], [ATT[0] + Math.sin(f * 1.7) * 0.03, AY, ATT[2]], { blob: false })); break;
    case 'emperrou': push(TON(T, f, ['angry', 'nervous'], [['grip', 'reach', 0.5, 0.4], ['hip', 'reach', 0.5, 0.4]], [ATT[0] + Math.sin(f * 2.3) * 0.04, AY, ATT[2]], { blob: false })); break;
    case 'celular': push(PANEL('ph' + (Math.floor(f / 8) % 2), (p) => T.fxPhone(p, { k: Math.floor(f / 8) % 2 }))); break;
    case 'familia': {
      push(CH(T, f, 'civB', 21, ['laugh', 'excited'], [['up', 'wave'], ['wave', 'up']], [SX - 1.8, 0, -1.2]));
      push(CH(T, f, 'vizA', 22, ['laugh', 'grin'], [['cheek', 'up'], ['up', 'cheek']], [SX - 0.2, 0, -1.5], { main: true }));
      push(CH(T, f, 'velha', 23, ['smile', 'laugh'], [['hold', 'wave'], ['wave', 'hold']], [SX + 1.4, 0, -1.1]));
      push(FXC('nt' + (Math.floor(f / 2) % 60), (p) => T.fxNotes(p, { t: (f % 60) / 60 }), [SX - 0.2, 0.6, -0.6], 1.4, { noFrame: true, face: 'cam' })); break; }
    case 'grita': push(TON(T, f, ['angry', 'cry'], [['cheek', 'cheek']], [-0.2, AY, -3.6], { blob: false })); break;
    case 'janela': push(TON(T, f, ['sad', 'surprised'], [['hang', 'hang'], ['hang', 'point', 0.3, 0.3]], TWIN, { blob: false })); break;
    case 'ze': case 'radio': push(ZE(T, f, ['smile', 'grin'], [['cheek', 'hold'], ['hold', 'cheek']], ZPOS, { main: true })); break;
    case 'pega': push(TON(T, f, ['determined', 'excited'], [['point', 'hip', 0, -0.3], ['lift', 'hip']], [-0.5, AY, -2.95], { blob: false })); break;
    case 'tomada': { const t = f - 572; const inn = t < 22 ? 1 : (f < 605 ? q(1 - E.smooth(ramp(f, 594, 604)), 1) : ((Math.floor((f - 605) / 6) % 2) ? 0.4 : 1)); push(PANEL('pl' + inn, (p) => T.fxPlug(p, { in: inn }))); break; }
    case 'sos1': case 'sos2': case 'sos3': { const n = symbolsDone(f); const C = camAt(f), d = [C.look[0] - C.pos[0], C.look[1] - C.pos[1], C.look[2] - C.pos[2]], L = Math.hypot(...d), sp = [C.pos[0] + d[0] / L * 3, C.pos[1] + d[1] / L * 3 - 0.2, C.pos[2] + d[2] / L * 3];
      push(FXC('st' + n, (p) => T.fxStrip(p, { n }), sp, 0.62, { noFrame: true, face: 'cam', order: 5 })); break; }
    case 'morse': { const k = q(clamp((f - 770) / 100, 0, 1), 2); const ti = f >= 768 ? 1 : 0; push(PANEL('mo' + Math.floor(k * 5 + 0.001) + ti, (p) => T.fxMorse(p, { k, title: ti }))); break; }
    case 'letraE': { const b = f >= 955 && f < 972 ? 1 : 0; push(PANEL('le' + b, (p) => T.fxLetterE(p, { blink: b }))); break; }
    case 'grafica': { const k = q(E.smooth(ramp(f, 1041, 1085)), 2), ar = f >= 1105 ? 1 : 0; push(PANEL('gr' + k + ar, (p) => T.fxTypeCase(p, { k, arrow: ar }))); break; }
    case 'sos': { const n = f < 1180 ? 0 : f < 1198 ? Math.min(3, 1 + Math.floor((f - 1180) / 5)) : f < 1221 ? Math.min(6, 4 + Math.floor((f - 1198) / 6)) : Math.min(9, 7 + Math.floor((f - 1221) / 6)), L = f >= 1254 ? 1 : 0;
      push(PANEL('so' + n + L, (p) => T.fxSOS(p, { n, letters: L }))); break; }
    case 'almas': { const sh = f >= 1309, x = f >= 1335 ? q(E.easeOut(ramp(f, 1335, 1343)), 1) : 0; push(PANEL('al' + sh + x, (p) => (sh ? T.fxSouls(p, { x }) : T.fxSOS(p, { n: 9, letters: 1 })))); break; }
    case 'ano': { const k = f >= 1409 ? q(ramp(f, 1409, 1425), 1) : 0; const sh = f >= 1373 ? 1 : 0; push(PANEL('an' + k + sh, (p) => T.fx1906(p, { k, show: sh }))); break; }
    case 'zepov': break;
    case 'arregala': push(ZE(T, f, 'shock', [['cheek', 'cheek']], ZPOS, { main: true })); break;
    case 'isso': push(ZE(T, f, ['excited', 'shock'], [['point', 'hip', 0, 0]], ZPOS, { main: true }));  break;
    case 'sobe': { const k = ramp(f, 1606, 1638); push(ZE(T, f, 'determined', [['reach', 'hip']], [lerp(5.6, 1.2, k), 0.14 * (k < 0.15 || k > 0.85 ? 1 : 0), lerp(9.3, -0.8, k)], { main: true }, { step: (f * 0.1) % 1 })); break; }
    case 'porta': { if (f >= 1644) push(ZE(T, f, ['surprised', 'smile'], [['reach', 'hip']], [0.05, AY, -10.35], { main: true, blob: false }));  break; }
    case 'msg': {
      push(ZE(T, f, ['confused', 'smile'], [['hip', 'hip'], ['temple', 'hip']], [-0.5, AY, -8.6], { blob: false, main: true }));
      push(TON(T, f, f < 1724 ? ['nervous', 'smile'] : ['nervous', 'grin'], f < 1724 ? [['hang', 'cheek']] : [['hang', 'lift']], [0.7, AY, -7.6], { blob: false }, f >= 1724 ? { holdR: 'phone' } : {})); break; }
    case 'olha': break;
    case 'loop': push(TON(T, f, 'terrified', [['cheek', 'cheek']], TWIN, { blob: false })); break;
  }
  return out;
};
export const fxAt = (f, T) => [];
