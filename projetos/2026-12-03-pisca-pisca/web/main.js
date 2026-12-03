import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.15, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
// Noite de Natal numa rua: casa do Tonico (sótão com janelinha, porta dos fundos e pisca-pisca no telhado),
// casa do seu Zé do outro lado (janela acesa, rádio, antena); SALA da família em x = 100; PAINÉIS em x = 200.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...o });
const dbl = (o) => std({ side: THREE.DoubleSide, ...o });
const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const txt = (w, h, fn) => { const t = P.tex(cv(w, h, fn)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const rr = P.rng(11);
const glowTex = txt(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
// chão: grama escura, rua, calçadas
const lawn = add(new THREE.PlaneGeometry(500, 500), std({ color: '#3a5a36' }), 0, 0, 0, world, { cast: false }); lawn.rotation.x = -Math.PI / 2;
const asph = add(new THREE.PlaneGeometry(300, 7), std({ color: '#3a3b42' }), 0, 0.01, 4, world, { cast: false }); asph.rotation.x = -Math.PI / 2;
for (let x = -140; x < 140; x += 5) { const d = add(new THREE.PlaneGeometry(2.2, 0.16), std({ color: '#d8c860' }), x, 0.02, 4, world, { cast: false }); d.rotation.x = -Math.PI / 2; }
for (const z of [-0.5, 8.5]) add(new THREE.BoxGeometry(300, 0.14, 1.6), std({ color: '#9a968e' }), 0, 0.07, z, world, { cast: false });
// estrelas + lua
{ const n = 500, pos = new Float32Array(n * 3); const r = P.rng(3); for (let i = 0; i < n; i++) { const a = r() * 6.283, e = 0.12 + r() * 1.3, d = 900; pos[i * 3] = Math.cos(a) * Math.cos(e) * d; pos[i * 3 + 1] = Math.sin(e) * d; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * d; }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const st = new THREE.Points(gg, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })); st.userData.ndSkip = true; st.userData.sky = true; scene.add(st); window.__starsN = st; }
const moon = add(new THREE.CircleGeometry(30, 32), new THREE.MeshBasicMaterial({ color: '#f6f0d6', fog: false }), -260, 420, -900, scene, { cast: false }); moon.lookAt(0, 0, 0); moon.userData.ndSkip = true;
// ===== CASA DO TONICO (frente em z = -2; sótão: piso y = 5, empena até y = 8.4) =====
const HZ = -6, HF = -2, HB = -10, AY = 5, AP = 8.4, HW = 4.3;
const wallM = std({ color: '#e9d9b6' }), trimM = std({ color: '#f6f2e8' }), roofM = dbl({ color: '#8a3e32' }), atticM = dbl({ color: '#b8875a' });
add(new THREE.BoxGeometry(8, 5, 8), wallM, 0, 2.5, HZ, world);
// janelas acesas do térreo e do 1º andar + porta da frente
const winLit = std({ color: '#ffd88a', emissive: '#ffb84a', emissiveIntensity: 0.9 });
for (const [x, y] of [[-2.4, 1.5], [2.4, 1.5], [-2.4, 3.8], [2.4, 3.8]]) { add(new THREE.BoxGeometry(1.4, 1.1, 0.06), winLit, x, y, HF + 0.01, world, { cast: false }); for (const dx of [-0.74, 0.74]) add(new THREE.BoxGeometry(0.1, 1.3, 0.12), trimM, x + dx, y, HF + 0.03, world); add(new THREE.BoxGeometry(1.6, 0.1, 0.16), trimM, x, y - 0.6, HF + 0.05, world); add(new THREE.BoxGeometry(0.06, 1.1, 0.08), trimM, x, y, HF + 0.04, world, { cast: false }); }
add(new THREE.BoxGeometry(1.1, 2.2, 0.08), std({ color: '#7a3a2a' }), 0, 1.1, HF + 0.02, world); add(new THREE.SphereGeometry(0.05, 8, 6), std({ color: '#e8c24a', metalness: 0.6 }), 0.38, 1.1, HF + 0.08, world);
// guirlanda na porta
{ const gl = add(new THREE.TorusGeometry(0.28, 0.08, 8, 20), std({ color: '#2f7a3a' }), 0, 1.75, HF + 0.12, world); add(new THREE.SphereGeometry(0.07, 8, 6), std({ color: '#d8302f' }), 0, 1.47, HF + 0.16, world); }
// empenas (com vão da janelinha na frente e da porta atrás)
const gable = (holes) => { const s = new THREE.Shape(); s.moveTo(-HW, 0); s.lineTo(HW, 0); s.lineTo(0, AP - AY); s.lineTo(-HW, 0);
  for (const [x0, y0, x1, y1] of holes) { const h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x1, y0); h.lineTo(x1, y1); h.lineTo(x0, y1); h.lineTo(x0, y0); s.holes.push(h); } return new THREE.ShapeGeometry(s); };
const WIN = [-0.6, 0.55, 0.6, 1.65];   // janelinha (relativo ao piso do sótão)
const gF = add(gable([WIN]), dbl({ color: '#e9d9b6' }), 0, AY, HF, world); const gB = add(gable([[-0.5, 0, 0.5, 2.05]]), dbl({ color: '#e9d9b6' }), 0, AY, HB, world);
// moldura da janelinha
for (const [w, h, x, y] of [[1.4, 0.12, 0, WIN[1] - 0.06], [1.4, 0.12, 0, WIN[3] + 0.06], [0.12, 1.22, WIN[0] - 0.06, (WIN[1] + WIN[3]) / 2], [0.12, 1.22, WIN[2] + 0.06, (WIN[1] + WIN[3]) / 2]]) add(new THREE.BoxGeometry(w, h, 0.2), trimM, x, AY + y, HF, world);
// telhado (duas águas, beiral)
const slope = Math.atan2(AP - AY, HW), sl = Math.hypot(AP - AY, HW) + 0.5;
for (const sd of [-1, 1]) { const r_ = add(new THREE.BoxGeometry(sl, 0.12, 8.8), roofM, sd * (HW / 2 + 0.2), (AY + AP) / 2 - 0.15, HZ, world); r_.rotation.z = -sd * slope; }
add(new THREE.BoxGeometry(0.3, 2.0, 0.6), std({ color: '#9a5a44' }), 2.2, 7.6, HZ - 1.5, world);   // chaminé
// SÓTÃO por dentro: tábuas, caixas, cadeira velha, lâmpada pendurada, tomada
const floorC = cv(256, 256, (g, w, h) => { g.fillStyle = '#9a6a42'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4428'; g.lineWidth = 4; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
const aFloor = add(new THREE.PlaneGeometry(8.2, 7.8), std({ map: P.tex(floorC, 2, 2) }), 0, AY + 0.01, HZ, world, { cast: false }); aFloor.rotation.x = -Math.PI / 2;
const boxM = std({ color: '#c89a62' }), boxM2 = std({ color: '#b08050' });
for (const [x, z, w, h] of [[-2.6, -8.8, 1.0, 0.8], [-2.4, -8.6, 0.7, 0.5], [2.5, -8.9, 1.2, 0.9], [-2.9, -4.0, 0.8, 0.6], [2.8, -3.6, 0.9, 0.7]]) { const b = add(new THREE.BoxGeometry(w, h, w * 0.9), x > 0 ? boxM2 : boxM, x, AY + h / 2, z, world); b.rotation.y = rr() - 0.5; }

// pinheirinho velho de natal num canto (decoração esquecida)
add(new THREE.ConeGeometry(0.4, 1.1, 8), std({ color: '#3f6b3a' }), 2.6, AY + 0.55 + 0.9, -8.9, world);
const bulb = add(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), 0, 7.35, -6.0, world, { cast: false }); bulb.userData.ndSkip = true;
add(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 4), std({ color: '#222' }), 0, 7.85, -6.0, world, { cast: false });
const atticLight = new THREE.PointLight('#ffd9a0', 9, 9, 1.6); atticLight.position.set(0, 7.2, -6.0); scene.add(atticLight);
// tomada na empena da frente (lado de dentro) + fio que sobe até a janela
const sockC = cv(128, 160, (g, w, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a8a8a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(44, 80, 9, 0, 7); g.arc(84, 80, 9, 0, 7); g.fill(); });
const sock = add(new THREE.PlaneGeometry(0.16, 0.2), std({ map: P.tex(sockC) }), -1.2, AY + 0.55, HF - 0.02, world, { cast: false }); sock.rotation.y = Math.PI;
const cord = add(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 5), std({ color: '#1f5a2a' }), -0.9, AY + 0.95, HF - 0.05, world, { cast: false }); cord.rotation.z = -0.75;
// porta do sótão (empena de trás): batente, folha com dobradiça, vão escuro com a escada atrás
const doorPiv = new THREE.Group(); doorPiv.position.set(-0.5, AY, HB + 0.03); world.add(doorPiv);
const doorLeaf = add(new THREE.BoxGeometry(1.0, 2.05, 0.06), std({ color: '#7a5434' }), 0.5, 1.025, 0, doorPiv); add(new THREE.SphereGeometry(0.05, 8, 6), std({ color: '#c8a24a', metalness: 0.5 }), 0.88, 1.0, 0.06, doorPiv);
for (const [w, h, x, y] of [[1.2, 0.1, 0, 2.1], [0.1, 2.1, -0.55, 1.05], [0.1, 2.1, 0.55, 1.05]]) add(new THREE.BoxGeometry(w, h, 0.16), trimM, x, AY + y, HB, world);
const stairM = std({ color: '#3a2a22', side: THREE.BackSide }); add(new THREE.BoxGeometry(1.6, 2.6, 2.2), stairM, 0, AY + 1.2, HB - 1.15, world, { cast: false });
const stairLight = new THREE.PointLight('#ffc880', 4, 4, 1.6); stairLight.position.set(0, AY + 2.0, HB - 1.4); scene.add(stairLight);
// PISCA-PISCA: bolinhas coloridas no beiral, nas águas do telhado e em volta da janelinha (estado em worldState)
const BULB_COL = ['#ff3b3b', '#3bff6a', '#ffd23b', '#3bb8ff'];
const bOn = BULB_COL.map((c) => new THREE.MeshBasicMaterial({ color: c })), bOff = BULB_COL.map((c) => std({ color: new THREE.Color(c).multiplyScalar(0.22) }));
const glowM = BULB_COL.map((c) => new THREE.MeshBasicMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
const bulbGeo = new THREE.SphereGeometry(0.075, 10, 8); bulbGeo.scale(1, 1.35, 1); const glowGeo = new THREE.PlaneGeometry(0.7, 0.7);
const BULBS = []; const addBulb = (x, y, z, i) => { const k = i % 4, m = add(bulbGeo, bOn[k], x, y, z, world, { cast: false }); const gw = new THREE.Mesh(glowGeo, glowM[k]); gw.position.set(x, y, z + 0.06); gw.userData.ndSkip = true; gw.renderOrder = 3; world.add(gw); BULBS.push({ m, gw, k }); };
{ let i = 0; const zf = HF + 0.45; const line = (a, b, n) => { for (let s = 0; s <= n; s++) { const t = s / n; addBulb(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.08, a[2] + (b[2] - a[2]) * t, i++); } };
  line([-HW - 0.3, AY - 0.15, zf], [0, AP + 0.12, zf], 14); line([0.3, AP - 0.12, zf], [HW + 0.3, AY - 0.15, zf], 13);
  line([-4, AY - 0.1, HF + 0.12], [4, AY - 0.1, HF + 0.12], 16);
  const wz = HF + 0.14; line([WIN[0] - 0.2, AY + WIN[1] - 0.1, wz], [WIN[2] + 0.2, AY + WIN[1] - 0.1, wz], 5); line([WIN[2] + 0.2, AY + WIN[1], wz], [WIN[2] + 0.2, AY + WIN[3] + 0.1, wz], 4);
  line([WIN[2] + 0.1, AY + WIN[3] + 0.2, wz], [WIN[0] - 0.1, AY + WIN[3] + 0.2, wz], 5); line([WIN[0] - 0.2, AY + WIN[3] + 0.1, wz], [WIN[0] - 0.2, AY + WIN[1], wz], 4); }
// ===== CASA DO SEU ZÉ (do outro lado da rua, frente em z = 10; janela com vão de verdade) =====
const ZX = 3, ZF = 10, ZB = 18;
const zWall = dbl({ color: '#cfe0e8' });
add(new THREE.BoxGeometry(0.2, 3.4, 8), zWall, ZX - 4, 1.7, 14, world); add(new THREE.BoxGeometry(0.2, 3.4, 8), zWall, ZX + 4, 1.7, 14, world); add(new THREE.BoxGeometry(8, 3.4, 0.2), zWall, ZX, 1.7, ZB, world);
const ZW = [ZX - 0.9, 1.0, ZX + 0.9, 2.3];   // janela (x0,y0,x1,y1)
add(new THREE.BoxGeometry(ZW[0] - (ZX - 4), 3.4, 0.2), zWall, (ZX - 4 + ZW[0]) / 2, 1.7, ZF, world); add(new THREE.BoxGeometry(ZX + 4 - ZW[2], 3.4, 0.2), zWall, (ZX + 4 + ZW[2]) / 2, 1.7, ZF, world);
add(new THREE.BoxGeometry(ZW[2] - ZW[0], ZW[1], 0.2), zWall, ZX, ZW[1] / 2, ZF, world); add(new THREE.BoxGeometry(ZW[2] - ZW[0], 3.4 - ZW[3], 0.2), zWall, ZX, (3.4 + ZW[3]) / 2, ZF, world);
for (const [w, h, x, y] of [[2.0, 0.12, ZX, ZW[1] - 0.06], [2.0, 0.12, ZX, ZW[3] + 0.06], [0.12, 1.42, ZW[0] - 0.06, 1.65], [0.12, 1.42, ZW[2] + 0.06, 1.65]]) add(new THREE.BoxGeometry(w, h, 0.3), trimM, x, y, ZF, world);
add(new THREE.BoxGeometry(8.2, 0.2, 8.2), dbl({ color: '#e8e2d4' }), ZX, 3.45, 14, world);
const zr = add(new THREE.CylinderGeometry(0.01, 6.0, 2.0, 4, 1), std({ color: '#5a4a6a' }), ZX, 4.5, 14, world); zr.rotation.y = Math.PI / 4;
const zFloor = add(new THREE.PlaneGeometry(7.8, 7.8), std({ color: '#8a6a52' }), ZX, 0.02, 14, world, { cast: false }); zFloor.rotation.x = -Math.PI / 2;
add(new THREE.BoxGeometry(1.0, 2.2, 0.08), std({ color: '#3f5a7a' }), ZX + 2.6, 1.1, ZF - 0.12, world);   // porta da frente do Zé
// rádio do Zé: mesa, aparelho com mostradores acesos, microfone; antena no telhado
add(new THREE.BoxGeometry(1.8, 0.08, 0.8), std({ color: '#6a4a32' }), ZX, 0.85, ZF + 0.55, world); for (const dx of [-0.8, 0.8]) add(new THREE.BoxGeometry(0.08, 0.85, 0.7), std({ color: '#6a4a32' }), ZX + dx, 0.42, ZF + 0.55, world);
const radioC = cv(256, 128, (g, w, h) => { g.fillStyle = '#3a3e46'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcf6a'; g.fillRect(16, 16, 120, 44); g.fillStyle = '#2a2a2a'; for (let x = 24; x < 130; x += 10) g.fillRect(x, 22, 2, 14); g.fillStyle = '#e8483b'; g.fillRect(70, 18, 4, 40);
  for (const x of [170, 216]) { g.fillStyle = '#c8ccd4'; g.beginPath(); g.arc(x, 44, 20, 0, 7); g.fill(); } g.fillStyle = '#3bff6a'; g.beginPath(); g.arc(30, 96, 7, 0, 7); g.fill(); });
const radio = add(new THREE.BoxGeometry(0.9, 0.42, 0.45), [std({ color: '#3a3e46' }), std({ color: '#3a3e46' }), std({ color: '#3a3e46' }), std({ color: '#3a3e46' }), std({ color: '#3a3e46' }), std({ map: P.tex(radioC), emissive: '#ffffff', emissiveMap: P.tex(radioC), emissiveIntensity: 0.5 })], ZX - 0.55, 1.08, ZF + 0.55, world); radio.rotation.y = 0.35;
add(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), std({ color: '#222' }), ZX + 0.5, 1.03, ZF + 0.6, world); add(new THREE.SphereGeometry(0.06, 10, 8), std({ color: '#333' }), ZX + 0.5, 1.2, ZF + 0.6, world);
const zLight = new THREE.PointLight('#ffe2b0', 10, 9, 1.4); zLight.position.set(ZX, 2.9, 13); scene.add(zLight);
add(new THREE.CylinderGeometry(0.04, 0.04, 4.5, 6), std({ color: '#8a8e96' }), ZX - 2, 5.5, 15, world); for (const [y, w] of [[6.6, 2.0], [7.1, 1.5], [7.6, 1.0]]) add(new THREE.BoxGeometry(w, 0.05, 0.05), std({ color: '#8a8e96' }), ZX - 2, y, 15, world);
// algumas luzinhas fixas na casa do Zé
for (let i = 0; i < 17; i++) { const k = i % 4, x = ZX - 4 + i * 0.5; add(bulbGeo, bOn[k], x, 3.3, ZF - 0.25, world, { cast: false }); const gw = new THREE.Mesh(glowGeo, glowM[k]); gw.position.set(x, 3.3, ZF - 0.3); gw.userData.ndSkip = true; gw.rotation.y = Math.PI; world.add(gw); }
// casas vizinhas (janelas acesas) e postes
const HC = ['#f2e6c8', '#cfe2ee', '#f4d2c2', '#e8e8d8', '#d8e8c8'];
const house = (x, z, c, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g);
  add(new THREE.BoxGeometry(8, 3.4, 6), std({ color: c }), 0, 1.7, 0, g); const roof = add(new THREE.CylinderGeometry(0.01, 5.0, 1.8, 4, 1), std({ color: '#7a4a3a' }), 0, 4.3, 0, g); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.8;
  add(new THREE.BoxGeometry(1.0, 2.1, 0.1), std({ color: '#5a3a24' }), 0, 1.05, 3.02, g); for (const wx of [-2.6, 2.6]) add(new THREE.BoxGeometry(1.3, 1.1, 0.08), winLit, wx, 1.7, 3.02, g, { cast: false });
  return g; };
for (const x of [-12, -22, 12, 22, -32, 32]) house(x, -6, HC[Math.abs(x) % 5], 0);
for (const x of [-9, -19, 13, 23, -29]) house(x, 14, HC[(Math.abs(x) + 2) % 5], Math.PI);
const lampPost = (x, z) => { add(new THREE.CylinderGeometry(0.08, 0.1, 5, 8), std({ color: '#4a4a52' }), x, 2.5, z, world); const b = add(new THREE.SphereGeometry(0.25, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0c0' }), x, 5.1, z, world, { cast: false }); b.userData.ndSkip = true;
  const pl = new THREE.PointLight('#ffe8b0', 14, 12, 1.5); pl.position.set(x, 4.9, z); scene.add(pl); };
lampPost(-7, 0.6); lampPost(9, 7.6);
// arvorezinhas
for (const [x, z] of [[-5.5, -1.2], [6, -1.4], [-3, 9.4], [8.5, 9.6]]) { add(new THREE.CylinderGeometry(0.1, 0.14, 1.4, 6), std({ color: '#5a3e2a' }), x, 0.7, z, world); add(new THREE.SphereGeometry(0.9, 12, 10), std({ color: '#2f5a32' }), x, 1.9, z, world); }
// ===== SALA DA FAMÍLIA (x = 100): árvore de natal, sofá, janela, mesa da ceia =====
const SX = 100;
const salaM = dbl({ color: '#e8c89a' });
const sFloor = add(new THREE.PlaneGeometry(9, 8), std({ map: P.tex(floorC, 3, 3) }), SX, 0.01, 0, world, { cast: false }); sFloor.rotation.x = -Math.PI / 2;
add(new THREE.BoxGeometry(9, 3.4, 0.2), salaM, SX, 1.7, -3.5, world); add(new THREE.BoxGeometry(0.2, 3.4, 8), salaM, SX - 4.5, 1.7, 0.5, world); add(new THREE.BoxGeometry(0.2, 3.4, 8), salaM, SX + 4.5, 1.7, 0.5, world);
add(new THREE.BoxGeometry(9, 0.2, 8), dbl({ color: '#f4ece0' }), SX, 3.4, 0.5, world, { cast: false });
add(new THREE.BoxGeometry(1.6, 1.1, 0.06), std({ color: '#1a2448', emissive: '#0a1030', emissiveIntensity: 0.5 }), SX - 2.4, 1.8, -3.38, world, { cast: false });
const tree = new THREE.Group(); tree.position.set(SX + 2.7, 0, -2.3); world.add(tree);
add(new THREE.CylinderGeometry(0.1, 0.12, 0.4, 8), std({ color: '#5a3e2a' }), 0, 0.2, 0, tree); for (const [y, r, h] of [[0.75, 0.95, 1.0], [1.4, 0.75, 0.9], [1.95, 0.52, 0.8], [2.4, 0.3, 0.6]]) add(new THREE.ConeGeometry(r, h, 12), std({ color: '#2f7a3a' }), 0, y, 0, tree);
add(new THREE.OctahedronGeometry(0.15), new THREE.MeshBasicMaterial({ color: '#ffd23b' }), 0, 2.78, 0, tree, { cast: false });
const TREEB = []; for (let i = 0; i < 26; i++) { const y = 0.45 + rr() * 2.0, rad = 0.95 * (1 - (y - 0.3) / 2.4) + 0.05, a = rr() * 6.28; const m = add(new THREE.SphereGeometry(0.05, 8, 6), bOn[i % 4], Math.cos(a) * rad, y, Math.sin(a) * rad, tree, { cast: false }); m.userData.ndSkip = true; TREEB.push(m); }
const sofa = new THREE.Group(); sofa.position.set(SX - 1.2, 0, -2.6); world.add(sofa); const sofM = std({ color: '#a83a3a' });
add(new THREE.BoxGeometry(3.2, 0.5, 0.9), sofM, 0, 0.35, 0, sofa); add(new THREE.BoxGeometry(3.2, 0.8, 0.25), sofM, 0, 0.9, -0.35, sofa); for (const dx of [-1.6, 1.6]) add(new THREE.BoxGeometry(0.25, 0.75, 0.9), sofM, dx, 0.5, 0, sofa);
const salaLight = new THREE.PointLight('#ffd8a0', 22, 14, 1.3); salaLight.position.set(SX, 3.0, 1.0); scene.add(salaLight);
// ===== PAINÉIS (x = 200): parede escura de fundo =====
const PNX = 200;
add(new THREE.PlaneGeometry(40, 30), std({ color: '#1a2248' }), PNX, 8, -4, world, { cast: false });
const clouds = [];

// ---------- cards ----------
// cartão: desenho em 600x1000 (chão em y=975) + folga PAD dos lados e VPAD em cima/embaixo (braço levantado, tentáculo, asa não são mais cortados)
const CW = 2000, CH = 2400, CM = 2.25, PAD = 200, VPAD = 200;
const cardGeo = new THREE.PlaneGeometry(CM * (600 + 2 * PAD) / 1000, CM * (1000 + 2 * VPAD) / 1000); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / (600 + 2 * PAD), 0, 0, CH / (1000 + 2 * VPAD), PAD * CW / (600 + 2 * PAD), VPAD * CH / (1000 + 2 * VPAD));
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true; this.bounds = null;
  }
  /** retângulo do desenho (fração do cartão: u0,u1,v0,v1), medido numa cópia 100x100 — usado no enquadramento automático */
  getBounds() { if (this.bounds) return this.bounds; const n = 100; if (!Card.tmp) { Card.tmp = document.createElement('canvas'); Card.tmp.width = Card.tmp.height = n; }
    const t = Card.tmp.getContext('2d', { willReadFrequently: true }); t.clearRect(0, 0, n, n); t.drawImage(this.c, 0, 0, n, n); const d = t.getImageData(0, 0, n, n).data;
    let u0 = n, u1 = -1, v0 = n, v1 = -1; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 40) { if (x < u0) u0 = x; if (x > u1) u1 = x; if (y < v0) v0 = y; if (y > v1) v1 = y; }
    this.bounds = u1 < 0 ? null : [u0 / n, (u1 + 1) / n, v0 / n, (v1 + 1) / n]; this.clipped = u1 >= 0 && (u0 <= 0 || u1 >= n - 1 || v0 <= 0 || v1 >= n - 1); return this.bounds; }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e*0.0);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  // pisca-pisca: S.lights = 'fest' (alternado), true/false (todas acesas/apagadas)
  const md = S.lights ?? 'fest';
  BULBS.forEach((b, i) => { const on = md === 'fest' ? ((i + Math.floor(f / 9)) % 2 === 0) : !!md; b.m.material = on ? bOn[b.k] : bOff[b.k]; b.gw.visible = on; });
  TREEB.forEach((m, i) => { m.visible = ((i * 7 + Math.floor(f / 8)) % 5) !== 0; });
  doorPiv.rotation.y = -(S.door || 0) * 1.7;
  atticLight.intensity = S.atticDark ? 3 : 9;
}

let FR = 0, SA = 0;
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    let s = a.s || 1, bx = 1, by = 1;
    if ((a.order || 2) <= 3 && !a.still) { const t = (FR - SA) / 9; if (t < 1) s *= 0.9 + 0.1 * (1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2));   // entra com um "pop" (overshoot)
      const br = Math.sin(FR * 0.13 + i * 1.7); by = 1 + 0.014 * br; bx = 1 - 0.009 * br; }                                    // respira
    c.mesh.scale.set(s * (a.flip ? -1 : 1) * (a.sx || 1) * bx, s * (a.sy || 1) * by, s);
    if (a.fixed) c.mesh.rotation.set(0, a.yaw || 0, 0); else if (a.face === 'cam') { c.mesh.quaternion.copy(cam.quaternion); if (a.roll) c.mesh.rotateZ(a.roll); } else c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh && !o.isPoints) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

// ---------- ENQUADRAMENTO AUTOMÁTICO ----------
// O personagem principal do plano (actor.main, ou o 1º personagem) fica dentro da zona central:
// centro horizontal até ±0.16 da tela, cabeça abaixo de 0.80 (espaço do selo/gancho), e se não couber a câmera abre (até 1.5x).
// Plano com S.noAuto ou actor.noFrame fica como está. Devolve aviso se mesmo assim o personagem sair da tela.
const _v = new THREE.Vector3();
function autoFrame(list, S, C) {
  if (S.noAuto) return null;
  // quem entra no enquadramento: os marcados com main; senão TODOS os personagens do plano (ordem <= 2), para ninguém ficar cortado na borda
  let ids = list.map((a, i) => (a.main ? i : -1)).filter((i) => i >= 0);
  if (!ids.length) ids = list.map((a, i) => ((a.order || 2) <= 2 && !a.noFrame ? i : -1)).filter((i) => i >= 0);
  if (!ids.length) return null;
  const W2 = CM * (600 + 2 * PAD) / 1000, H2 = CM * (1000 + 2 * VPAD) / 1000, y0 = H2 / 2 + CM / 2 - CM * 0.025;   // topo do cartão em coords locais
  let x0 = 9, x1 = -9, y0n = 9, y1 = -9, any = false;
  for (const idx of ids) { const c = cards[idx], b = c && c.getBounds(); if (!b) continue; c.mesh.updateMatrixWorld(true); any = true;
    for (const u of [b[0], b[1]]) for (const v of [b[2], b[3]]) { _v.set(-W2 / 2 + u * W2, y0 - v * H2, 0); c.mesh.localToWorld(_v); _v.project(camera);
      x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0n = Math.min(y0n, _v.y); y1 = Math.max(y1, _v.y); } }
  if (!any) return null;
  const cut = ids.some((i) => cards[i] && cards[i].clipped) ? 'desenho encostou na borda do cartão (parte do corpo cortada)' : '';
  if (x1 < -1.6 || x0 > 1.6 || y1 < -1.6 || y0n > 1.6) return 'personagem principal fora da tela';
  let z = S.close ? 1 : Math.max(1, (x1 - x0) / 1.8, (y1 - y0n) / 1.75); z = Math.min(z, 2.0);   // plano de close (S.close): só centraliza, não abre
  const cx = (x0 + x1) / 2 / z, top = y1 / z; let dx = 0, dy = 0;
  if (cx > 0.16) dx = cx - 0.16; else if (cx < -0.16) dx = cx + 0.16;
  if (top > 0.8 && !S.close) dy = top - 0.8;
  if (z === 1 && !dx && !dy) return cut || null;
  if (z > 1) { camera.fov = 2 * Math.atan(Math.tan(rx(camera.fov) / 2) * z) * 180 / Math.PI; camera.updateProjectionMatrix(); }
  const tv = Math.tan(rx(camera.fov) / 2), th = tv * camera.aspect;
  camera.rotateY(-Math.atan(dx * th)); camera.rotateX(Math.atan(dy * tv)); camera.updateMatrixWorld();
  return cut || (!S.close && ((x1 - x0) / 1.8 > 2.0 || (y1 - y0n) / 1.75 > 2.0) ? 'personagem grande demais mesmo abrindo a câmera (marque o plano como close?)' : '');
}

window.qaFrames = () => SHOTS.flatMap((s) => [s.a + 4, Math.round((s.a + s.b) / 2), s.b - 4]).filter((f, i, a) => f >= 0 && a.indexOf(f) === i);
window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  FR = f; SA = S.a; const LIST = [...actorsAt(f, T), ...fxAt(f, T)];
  drawActors(LIST, camera);
  const warn = autoFrame(LIST, S, C);
  if (warn !== null) drawActors(LIST, camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return warn || true;
};
window.TOTAL = TOTAL;
window.ready = true;
