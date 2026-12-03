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
// Bacia de gêiseres (Yellowstone): chão de sílica claro, cone do gêiser, piscina colorida com vapor, passarela de madeira,
// pinheiros e montanhas; estacionamento com o carro do Tonico em x ≈ 7; PAINÉIS em x = 200.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...o });
const dbl = (o) => std({ side: THREE.DoubleSide, ...o });
const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const txt = (w, h, fn) => { const t = P.tex(cv(w, h, fn)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const rr = P.rng(11);
const decal = (mat, k = 1) => { mat.polygonOffset = true; mat.polygonOffsetFactor = -k; mat.polygonOffsetUnits = -4 * k; return mat; };
// chão: grama/terra ao longe, sílica clara na bacia
const groundC = cv(512, 512, (g, w, h) => { g.fillStyle = '#7a8a52'; g.fillRect(0, 0, w, h); const r = P.rng(5); for (let i = 0; i < 6000; i++) { g.fillStyle = `hsl(${70 + r() * 30},${25 + r() * 20}%,${35 + r() * 15}%)`; g.fillRect(r() * w, r() * h, 3, 3); } });
const ground = add(new THREE.PlaneGeometry(800, 800), std({ map: P.tex(groundC, 60, 60) }), 0, 0, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;
const sinterC = cv(1024, 1024, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2); gr.addColorStop(0, '#f2ecdc'); gr.addColorStop(0.75, '#e2d6b8'); gr.addColorStop(1, 'rgba(200,190,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = P.rng(8); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${150 + r() * 60},${130 + r() * 50},${90 + r() * 40},.12)`; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 8, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(200,120,50,.35)'; g.lineWidth = 10; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(w / 2, h / 2); for (let s = 0; s < 12; s++) g.lineTo(w / 2 + Math.cos(k + s * 0.1) * s * 36 + r() * 10, h / 2 + Math.sin(k * 1.7 + s * 0.08) * s * 36); g.stroke(); } });
const sinter = add(new THREE.PlaneGeometry(60, 60), decal(std({ map: txt(1024, 1024, (g) => g.drawImage(sinterC, 0, 0)), transparent: true })), 0, 0.01, -6, world, { cast: false }); sinter.rotation.x = -Math.PI / 2;
// cone do gêiser (x = 0, z = -6)
const GZ = -6;
const coneM = std({ color: '#e8dcc0' });
const cone = add(new THREE.CylinderGeometry(0.9, 4.2, 1.4, 28, 1), coneM, 0, 0.7, GZ, world);
add(new THREE.CylinderGeometry(0.55, 0.75, 0.2, 20), std({ color: '#5a4a3a' }), 0, 1.36, GZ, world);
for (let i = 0; i < 18; i++) { const a = rr() * 6.28, d = 1.5 + rr() * 2.4; const b = add(new THREE.SphereGeometry(0.35 + rr() * 0.4, 10, 8), std({ color: i % 2 ? '#d8c8a0' : '#c8a878' }), Math.cos(a) * d, 0.2, GZ + Math.sin(a) * d, world); b.scale.y = 0.35; }
// piscina colorida (x = -9, z = -4) com vapor
const poolC = cv(512, 512, (g, w, h) => { const st = [[0, '#1a5aa8'], [0.35, '#2a8ad0'], [0.55, '#5ac0c8'], [0.68, '#c8d860'], [0.8, '#f2b830'], [0.9, '#e86a20'], [1, 'rgba(200,90,40,0)']]; const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); st.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const pool = add(new THREE.CircleGeometry(4.2, 48), decal(std({ map: txt(512, 512, (g) => g.drawImage(poolC, 0, 0)), roughness: 0.25, transparent: true }), 2), -9, 0.02, -3.5, world, { cast: false }); pool.rotation.x = -Math.PI / 2;
// passarela de madeira com corrimão (z = 1.2, ao longo de x)
const woodM = std({ color: '#9a6a42' }), woodD = std({ color: '#7a5232' });
add(new THREE.BoxGeometry(30, 0.12, 1.8), woodM, -2, 0.25, 1.2, world);
for (let x = -16; x <= 12; x += 2) { add(new THREE.BoxGeometry(0.1, 1.0, 0.1), woodD, x, 0.75, 0.35, world); add(new THREE.BoxGeometry(0.12, 0.3, 0.12), woodD, x, 0.1, 2.05, world); }
add(new THREE.BoxGeometry(30, 0.08, 0.12), woodD, -2, 1.22, 0.35, world);
// placa do parque
const signC = cv(512, 256, (g, w, h) => { g.fillStyle = '#6a4a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2e6c8'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#f2e6c8'; g.textAlign = 'center'; g.font = '900 54px Inter, sans-serif'; g.fillText('GÊISER', w / 2, 100); g.font = '900 40px Inter, sans-serif'; g.fillText('PRÓXIMA: ~90 MIN', w / 2, 175); });
const sign = new THREE.Group(); sign.position.set(-4.2, 0, 2.6); sign.rotation.y = 0.35; world.add(sign);
for (const dx of [-0.8, 0.8]) add(new THREE.BoxGeometry(0.1, 1.6, 0.1), woodD, dx, 0.8, 0, sign); add(new THREE.PlaneGeometry(1.9, 0.95), std({ map: txt(512, 256, (g) => g.drawImage(signC, 0, 0)) }), 0, 1.55, 0.06, sign, { cast: false });
// pinheiros (cones) em volta e morros
const pineM = [std({ color: '#2f5a3a' }), std({ color: '#3a6a3e' }), std({ color: '#28503a' })];
for (let i = 0; i < 160; i++) { const a = rr() * 6.28, d = 22 + rr() * 60, x = Math.cos(a) * d, z = Math.sin(a) * d - 10; if (z > 12 && Math.abs(x) < 30) continue; const h = 5 + rr() * 6;
  add(new THREE.CylinderGeometry(0.15, 0.25, 1.4, 6), std({ color: '#5a3e2a' }), x, 0.7, z, world); add(new THREE.ConeGeometry(h * 0.28, h, 8), pineM[i % 3], x, 1.2 + h / 2, z, world); }
for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (rr() - 0.5) * 2.6, d = 300 + rr() * 200; const m = add(new THREE.SphereGeometry(90 + rr() * 60, 18, 10), std({ color: i % 2 ? '#6a8aa8' : '#7a9ab4' }), Math.cos(a) * d, -30, Math.sin(a) * d, world, { cast: false }); m.scale.y = 0.55; }
// estacionamento + carro do Tonico (x ≈ 8, z ≈ 4)
const lot = add(new THREE.PlaneGeometry(14, 9), decal(std({ color: '#4a4a50' })), 12, 0.02, 6, world, { cast: false }); lot.rotation.x = -Math.PI / 2;
const car = new THREE.Group(); car.position.set(9.5, 0, 5.2); car.rotation.y = -0.3; world.add(car); const carM = std({ color: '#d8342f', roughness: 0.5 });
add(new THREE.BoxGeometry(3.8, 0.8, 1.7), carM, 0, 0.7, 0, car); add(new THREE.BoxGeometry(2.1, 0.7, 1.55), carM, -0.2, 1.4, 0, car); add(new THREE.BoxGeometry(2.0, 0.55, 1.6), std({ color: '#9ac8e8', roughness: 0.2 }), -0.2, 1.42, 0, car);
for (const [x, z] of [[-1.2, 0.85], [1.2, 0.85], [-1.2, -0.85], [1.2, -0.85]]) { const w_ = add(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 16), std({ color: '#1a1a1e' }), x, 0.38, z, car); w_.rotation.x = Math.PI / 2; }
// JORRO do gêiser + vapor: sprites macios (worldState)
const puffTex = txt(256, 256, (g, w, h) => { const r = P.rng(4); for (let k = 0; k < 14; k++) { const x = 70 + r() * 116, y = 70 + r() * 116, rad = 40 + r() * 50; const gr = g.createRadialGradient(x, y, 4, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.6, 'rgba(240,244,248,.55)'); gr.addColorStop(1, 'rgba(230,236,244,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); } });
const puffM = new THREE.MeshBasicMaterial({ map: puffTex, transparent: true, depthWrite: false, fog: true });
const waterTex = txt(128, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(220,240,255,0)'); gr.addColorStop(0.3, 'rgba(230,245,255,.85)'); gr.addColorStop(0.5, 'rgba(255,255,255,.95)'); gr.addColorStop(0.7, 'rgba(230,245,255,.85)'); gr.addColorStop(1, 'rgba(220,240,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const PUFFS = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), puffM); m.userData.ndSkip = true; m.renderOrder = 3; scene.add(m); PUFFS.push({ m, s: rr(), a: rr() * 6.28, r: rr() }); }
const jet = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1), new THREE.MeshBasicMaterial({ map: waterTex, transparent: true, depthWrite: false })); jet.userData.ndSkip = true; jet.renderOrder = 3; scene.add(jet);
const POOLSTEAM = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), puffM); m.userData.ndSkip = true; m.renderOrder = 3; scene.add(m); POOLSTEAM.push({ m, s: rr(), x: -9 + (rr() - 0.5) * 6, z: -3.5 + (rr() - 0.5) * 6 }); }
// ===== PAINÉIS (x = 200): fundo azul-escuro =====
add(new THREE.PlaneGeometry(40, 30), std({ color: '#1a2a48' }), 200, 8, -4, world, { cast: false });
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 18; i++) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d'); g.filter = 'blur(5px)';
    for (let k = 0; k < 28; k++) { const x = 90 + r() * 330, y = 120 + r() * 110 - Math.sin((x - 90) / 330 * Math.PI) * 70, rad = 30 + r() * 55;
      const gr = g.createRadialGradient(x, y - rad * 0.3, rad * 0.1, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(240,244,250,.95)'); gr.addColorStop(1, 'rgba(205,215,230,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
    const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.586), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 380 + r() * 260; m.position.set(Math.cos(a) * d, 90 + r() * 140, Math.sin(a) * d); m.scale.setScalar(150 + r() * 160);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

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
  for (const c of clouds) c.visible = true;
  const er = S.erupt || 0, Hc = 2.5 + 22 * er, base = 1.4;
  PUFFS.forEach((p, i) => { const m = p.m; const show = er > 0.02 || i < 22; m.visible = show; if (!show) return;
    const t = (p.s + f * (er > 0.02 ? 0.02 : 0.006)) % 1, hh = er > 0.02 ? Hc : 3.2, spread = er > 0.02 ? 0.4 + t * 3.5 * Math.min(1, er * 2) : 0.2 + t * 1.2;
    m.position.set(Math.cos(p.a + t * 2) * spread * p.r, base + t * hh + (er > 0.02 ? 0 : 0), GZ + Math.sin(p.a + t * 2) * spread * p.r);
    const sz = er > 0.02 ? (1.2 + t * 6 * Math.min(1, er * 1.5)) : (0.5 + t * 1.6); m.scale.set(sz, sz, 1); m.quaternion.copy(camera.quaternion); });
  jet.visible = er > 0.02; if (jet.visible) { jet.position.set(0, base + Hc * 0.42, GZ); jet.scale.set(0.9 + er * 0.7, Hc * 0.86, 1); jet.rotation.set(0, Math.atan2(camera.position.x, camera.position.z - GZ), 0); }
  POOLSTEAM.forEach((p) => { const t = (p.s + f * 0.004) % 1; p.m.position.set(p.x, 0.3 + t * 3.0, p.z); const sz = 0.8 + t * 2.4; p.m.scale.set(sz, sz, 1); p.m.quaternion.copy(camera.quaternion); });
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
