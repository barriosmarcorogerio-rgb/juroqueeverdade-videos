// "Tubarão-da-groenlândia: quase 400 anos" — HISTÓRIA: tubarão velho e lento com fome → foca rápida lá em cima → espera ela dormir → NHAC → como sabem a idade (olho). 1905 quadros, 30 fps.
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1905, DECK = 0;
const SH = [
  ['abre', 0], ['abre2', 16], ['abre3', 32], ['nome', 152], ['artico', 209], ['frio', 328], ['cresce', 452], ['adulto', 540], ['devagar', 638], ['cego', 718],
  ['foca', 855], ['como', 971], ['naocorre', 1091], ['dorme', 1132], ['mansinho', 1212], ['nhac', 1253], ['idade', 1293], ['olho', 1360], ['miolo', 1392],
  ['medindo', 1522], ['brasil', 1592], ['final', 1719], ['loop', 1814],
];
const CLOSE = new Set(['abre3', 'nome', 'naocorre', 'idade', 'dorme']);
const NOAUTO = new Set(['abre', 'abre2', 'artico', 'frio', 'cresce', 'adulto', 'cego', 'foca', 'como', 'mansinho', 'nhac', 'olho', 'miolo', 'medindo', 'brasil', 'final', 'loop']);
export const SHOTS = SH.map(([id, a], i) => ({ id, a, b: (SH[i + 1] ? SH[i + 1][1] : TOTAL) - 1, light: 'sea', close: CLOSE.has(id), noAuto: NOAUTO.has(id) }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  sea: { az: 30, el: 75, sky: '#a8d8e8', ground: '#1a4a5a', hemi: 1.3, sun: '#d8f4ff', sunI: 1.9, fog: '#18506a', fogNear: 5, fogFar: 40, skyTop: '#0e3a5a', skyHor: '#18506a', sunDisc: '#000000', sunSize: 0, sat: 1.05, vig: 0.36, shadowExt: 12, gain: '#e0f6ff' },
};
export const lightFor = (S, f) => { const L = { ...LIGHTS.sea }; if (['mansinho', 'nhac', 'dorme', 'naocorre'].includes(S.id)) { L.vig = 0.45; L.hemi = 1.15; } if (S.id === 'final') { const k = ramp(f, 1719, 1813); L.hemi = lerp(1.2, 0.8, k); L.fog = '#0e3448'; L.vig = 0.5; } return L; };
const SK = [0, -0.6, -2], SS = 1.8;      // tubarão: corpo no meio da água; olho em (1.17, 1.1, -2)
const SEAL = [-0.3, 4.4, -2.6];
const EYE = [1.17, 1.1, -2];
const PAN = [0, 0, 4];                   // painéis (régua, olho em corte, linha do tempo)
const panCam = (f0, f1) => [{ f: f0, pos: [0, 1.25, 9.3], look: [0, 1.25, 4], fov: 50 }, { f: f1, pos: [0, 1.25, 9.0], look: [0, 1.25, 4], fov: 49 }];
const CAMS = {
  abre: [{ f: 0, pos: [1.45, 1.15, -0.95], look: [1.12, 1.08, -2], fov: 40 }, { f: 15, pos: [1.42, 1.15, -1.0], look: [1.12, 1.08, -2], fov: 38 }],
  abre2: [{ f: 16, pos: [1.7, 0.75, -0.7], look: [1.35, 0.72, -2], fov: 42 }, { f: 31, pos: [1.65, 0.75, -0.75], look: [1.35, 0.72, -2], fov: 40 }],
  abre3: [{ f: 32, pos: [1.5, 1.2, 4.5], look: [0, 0.9, -2], fov: 50 }, { f: 151, pos: [1.0, 1.1, 3.8], look: [0, 0.9, -2], fov: 48 }],
  nome: [{ f: 152, pos: [-2.0, 1.4, 3.6], look: [0.3, 0.9, -2], fov: 50 }, { f: 208, pos: [-1.6, 1.3, 3.2], look: [0.3, 0.9, -2], fov: 48 }],
  artico: [{ f: 209, pos: [0, 1.4, 8.5], look: [0, 2.6, -4], fov: 62 }, { f: 327, pos: [0, 2.2, 7.5], look: [0, 3.6, -5], fov: 62 }],
  frio: [{ f: 328, pos: [-0.4, 1.3, 1.9], look: [-1.3, 0.95, -2], fov: 50 }, { f: 451, pos: [-0.6, 1.25, 1.6], look: [-1.3, 0.95, -2], fov: 48 }],
  cresce: panCam(452, 539), adulto: panCam(540, 637),
  devagar: [{ f: 638, pos: [0.3, 1.1, 4.6], look: [0.3, 0.95, -2], fov: 54 }, { f: 717, pos: [0.6, 1.1, 4.4], look: [0.6, 0.95, -2], fov: 54 }],
  cego: [{ f: 718, pos: [1.5, 0.98, -0.55], look: [1.2, 0.88, -2], fov: 46 }, { f: 854, pos: [1.45, 0.95, -0.7], look: [1.2, 0.85, -2], fov: 42 }],
  foca: [{ f: 855, pos: [0.4, 1.2, 4.6], look: [0.2, 1.0, -2], fov: 56 }, { f: 895, pos: [0.4, 1.6, 4.6], look: [0.0, 4.6, -2.6], fov: 56 }, { f: 970, pos: [0.3, 3.4, 3.2], look: [-0.2, 5.2, -2.6], fov: 52 }],
  como: [{ f: 971, pos: [3.2, 0.3, 3.0], look: [0.2, 3.0, -2.3], fov: 66 }, { f: 1090, pos: [2.9, 0.4, 2.6], look: [0.2, 3.0, -2.3], fov: 64 }],
  naocorre: [{ f: 1091, pos: [1.5, 1.0, 3.4], look: [0.2, 0.9, -2], fov: 50 }, { f: 1131, pos: [1.3, 1.0, 3.1], look: [0.2, 0.9, -2], fov: 48 }],
  dorme: [{ f: 1132, pos: [0.6, 5.4, 0.6], look: [-0.1, 5.3, -2.6], fov: 48 }, { f: 1211, pos: [0.5, 5.4, 0.3], look: [-0.1, 5.3, -2.6], fov: 46 }],
  mansinho: [{ f: 1212, pos: [0.4, 3.4, 5.4], look: [0, 3.9, -2.4], fov: 62 }, { f: 1252, pos: [0.4, 3.5, 5.0], look: [0, 4.0, -2.4], fov: 60 }],
  nhac: [{ f: 1253, pos: [0.9, 4.9, 2.2], look: [0.3, 4.9, -2.4], fov: 56 }, { f: 1292, pos: [0.9, 4.9, 2.0], look: [0.3, 4.9, -2.4], fov: 56 }],
  idade: [{ f: 1293, pos: [1.6, 1.1, 3.8], look: [0, 0.9, -2], fov: 50 }, { f: 1359, pos: [1.3, 1.1, 3.4], look: [0, 0.9, -2], fov: 48 }],
  olho: [{ f: 1360, pos: [1.4, 1.12, -1.1], look: [1.15, 1.08, -2], fov: 36 }, { f: 1391, pos: [1.33, 1.11, -1.3], look: [1.15, 1.08, -2], fov: 32 }],
  miolo: panCam(1392, 1521), medindo: panCam(1522, 1591), brasil: panCam(1592, 1718),
  final: [{ f: 1719, pos: [1.5, 2.6, 4.4], look: [0, 0.6, -2], fov: 54 }, { f: 1813, pos: [1.2, 2.2, 4.0], look: [0, 0.2, -2], fov: 54 }],
  loop: [{ f: 1814, pos: [1.45, 1.15, -0.95], look: [1.12, 1.08, -2], fov: 42 }, { f: 1904, pos: [1.43, 1.15, -0.98], look: [1.12, 1.08, -2], fov: 40 }],
};
const KICKS = [{ f: 1262, a: 0.1 }, { f: 1663, a: 0.04 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS }); c.shadowAt = c.look; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, C.look), cinf: 6 }; };
export const worldAt = (f) => ({ clouds: false });
// ---------- actors ----------
const GS = (T, f, o, pos = SK, s = SS, extra = {}) => { const oo = { swim: q((f * 0.012) % 1, 2), ...o }; return { key: 'gs' + JSON.stringify(oo), draw: (p) => T.fxGShark(p, oo), x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: pos[1] < 0.3, main: true, ...extra }; };
const SL = (T, f, o, pos = SEAL, s = 1.1, extra = {}) => { const oo = { swim: q((f * 0.05) % 1, 2), ...o }; return { key: 'sl' + JSON.stringify(oo), draw: (p) => T.fxSeal(p, oo), x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, ...extra }; };
const FXC = (key, fn, pos, s, extra = {}) => ({ key, draw: fn, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 4, ...extra });
const PANEL = (key, fn) => FXC(key, fn, [PAN[0], -0.2, PAN[2]], 1.6, { noFrame: true, fixed: true });
const pop = (f, f0) => { const t = (f - f0) / 8; return t >= 1 ? 1 : 0.6 + 0.4 * (1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2)); };
const PAR = 782;   // parasita só aparece quando a narração fala dele
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = S.id, out = []; const push = (...a) => out.push(...a.flat());
  const par = f >= PAR ? 1 : 0;
  switch (id) {
    case 'abre': push(GS(T, f, { mood: 'fome', look: q(Math.sin(f * 0.2), 1) })); break;
    case 'abre2': push(GS(T, f, { mood: 'fome', bite: q(0.25 + 0.25 * Math.sin(f * 0.4), 1) })); break;
    case 'abre3': case 'nome': push(GS(T, f, { mood: 'fome' }, [SK[0] + (f - 32) * 0.002, SK[1], SK[2]])); break;
    case 'artico': push(GS(T, f, { mood: 'fome' }, [SK[0] + (f - 209) * 0.002, SK[1], SK[2]], SS, { main: false })); break;
    case 'frio': push(GS(T, f, { mood: 'fome', swim: q((f * 0.004) % 1, 2) })); break;
    case 'cresce': { const k = ramp(f, 455, 535), yr = Math.max(1, Math.round(k * 4)); push(PANEL('gr' + yr, (p) => T.fxGrow(p, { k: 0.02 + 0.03 * k, yr }))); break; }
    case 'adulto': { const k = E.easeIn(ramp(f, 545, 600)), yr = Math.round(lerp(4, 150, k)); push(PANEL('gr' + yr, (p) => T.fxGrow(p, { k: 0.05 + 0.95 * k, yr }))); break; }
    case 'devagar': { push(GS(T, f, { mood: 'fome', swim: q((f * 0.006) % 1, 2) }, [SK[0] + (f - 638) * 0.004, SK[1], SK[2]]));
      if (f >= 660) push(FXC('fish', (p) => T.fxFish(p), [lerp(-4, 7, ramp(f, 660, 700)), 0.2, -1.2], 0.45, { noFrame: true })); break; }
    case 'cego': push(GS(T, f, { mood: 'fome', parasite: par, swim: q((f * 0.02) % 1, 2) })); break;
    case 'foca': push(GS(T, f, { mood: 'fome', parasite: 1 }, SK, SS, { main: false })); if (f >= 900) push(SL(T, f, {}, [lerp(-5, SEAL[0], E.easeOut(ramp(f, 900, 940))), SEAL[1], SEAL[2]])); break;
    case 'como': push(GS(T, f, { mood: 'fome', parasite: 1, look: -1 }, SK, SS, { main: false })); push(SL(T, f, {}, [SEAL[0] + Math.sin(f * 0.08) * 0.5, SEAL[1], SEAL[2]])); break;
    case 'naocorre': push(GS(T, f, { parasite: 1, swim: q((f * 0.004) % 1, 2) })); break;
    case 'dorme': push(SL(T, f, { sleep: f >= 1178 ? 1 : 0, zz: q((f * 0.02) % 1, 1), swim: 0 }, SEAL, 1.1, { main: true })); break;
    case 'mansinho': { const y = lerp(0.2, 2.35, E.smooth(ramp(f, 1212, 1252))); push(SL(T, f, { sleep: 1, zz: q((f * 0.02) % 1, 1), swim: 0 })); push(GS(T, f, { parasite: 1, swim: q((f * 0.006) % 1, 2) }, [SK[0] - 1.0, y, SK[2] + 0.1], SS, { main: false })); break; }
    case 'nhac': { const b = f < 1262 ? E.easeOut(ramp(f, 1253, 1260)) : 1 - E.easeIn(ramp(f, 1262, 1272)); const yy = 2.35 + 0.25 * E.easeOut(ramp(f, 1253, 1262));
      if (f < 1263) push(SL(T, f, { sleep: f < 1258 ? 1 : 0, scared: f >= 1258 ? 1 : 0, zz: q((f * 0.02) % 1, 1), swim: 0 }));
      push(GS(T, f, { parasite: 1, bite: q(b, 1), belly: f >= 1264 ? 1 : 0, mood: f >= 1272 ? 'feliz' : 'fome' }, [SK[0] - 1.0, yy, SK[2] + 0.1], SS, { main: false }));
      if (f >= 1262) push(FXC('bb' + (f % 30), (p) => T.fxBubbles(p, (f % 30) / 30), [SEAL[0], SEAL[1], SEAL[2] + 0.2], 1.8)); break; }
    case 'idade': push(GS(T, f, { parasite: 1, belly: 1, mood: 'feliz' })); break;
    case 'olho': push(GS(T, f, { parasite: 1, belly: 1 })); break;
    case 'miolo': { const gl = f >= 1396 ? 1 : 0, ly = ramp(f, 1405, 1468), pul = f >= 1474 ? q(0.7 + 0.3 * Math.sin(f * 0.3), 1) : gl; push(PANEL('ey' + q(ly, 1) + pul, (p) => T.fxEye(p, { glow: pul, layers: q(ly, 1) }))); break; }
    case 'medindo': { const rk = E.smooth(ramp(f, 1530, 1565)); push(PANEL('em' + q(rk, 1), (p) => T.fxEye(p, { glow: 1, layers: 1, ruler: q(rk, 1) }))); break; }
    case 'brasil': { const k = E.smooth(ramp(f, 1596, 1700)), fl = f >= 1663 ? pop(f, 1663) : 0, nw = f >= 1690 ? pop(f, 1690) : 0; push(PANEL('tl' + q(k, 2) + q(fl, 2) + q(nw, 2), (p) => T.fxTimeline(p, { k: q(k, 2), flag: q(fl, 2), now: q(nw, 2) }))); break; }
    case 'final': push(GS(T, f, { parasite: 1, belly: 1, mood: 'feliz', swim: q((f * 0.006) % 1, 2) }, [SK[0] - (f - 1719) * 0.004, lerp(SK[1], -1.3, ramp(f, 1719, 1813)), SK[2]], SS, { main: false })); break;
    case 'loop': push(GS(T, f, { mood: 'fome', parasite: 1, look: q(Math.sin(f * 0.2), 1) })); break;
  }
  return out;
};
export const fxAt = (f, T) => [];
