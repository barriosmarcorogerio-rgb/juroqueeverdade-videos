export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
const SH_SKIN = [
    0.96,
    0.86,
    0.84
];
const SH_CLOTH = [
    0.64,
    0.66,
    0.74
];
const SH_FELT = [
    0.62,
    0.62,
    0.7
];
const rad = (d)=>d * Math.PI / 180;
const clamp = (x, a, b)=>Math.max(a, Math.min(b, x));
export const mul = (c, m)=>{
    const n = parseInt(c.slice(1), 16);
    const ch = (v, k)=>Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
    return `#${ch(n >> 16 & 255, m[0])}${ch(n >> 8 & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c, k)=>mul(c, [
        k,
        k,
        k
    ]);
export const mix = (a, b, t)=>{
    const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
    const ch = (s)=>Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0");
    return `#${ch(16)}${ch(8)}${ch(0)}`;
};
const rnd = (seed, k)=>{
    const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return x - Math.floor(x);
};
const rotPts = (pts, a, cx, cy)=>pts.map(([x, y])=>[
            cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
            cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
        ]);
const rotAbout = (q, a, c)=>rotPts([
        q
    ], a, c[0], c[1])[0];
const lerp2 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t
    ];
const curve = (a, k, b, n = 10)=>{
    const c = [
        2 * k[0] - (a[0] + b[0]) / 2,
        2 * k[1] - (a[1] + b[1]) / 2
    ], out = [];
    for(let i = 0; i <= n; i++){
        const t = i / n, s = 1 - t;
        out.push([
            s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
            s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]
        ]);
    }
    return out;
};
export const RIFLEMAN = {
    jacket: "#357650",
    pants: "#3d4440",
    boots: INK,
    hat: "shako",
    belt: "#f1efe6",
    buttons: "#d9dde0",
    rifle: true
};
export const OFFICER = {
    ...RIFLEMAN,
    hat: "shako_tall",
    buttons: "#e8c45a",
    sash: "#c0353a",
    sword: true,
    moustache: "#4a3020",
    rifle: false,
    belt: null,
    build: "stout"
};
export const KID = {
    jacket: "#f08a2c",
    pants: "#3b5b9a",
    boots: "#f4f1ea",
    hat: "cap",
    cap: "#e2453c",
    build: "kid"
};
export const PARENT = {
    jacket: "#7b5ac9",
    pants: "#3b3f52",
    boots: "#5a3b2a",
    hat: "hair",
    hair: "#5a3b2a"
};
export const SKINS = [
    SKIN,
    "#f5c9a0",
    "#ecd0b6",
    "#c99067"
];
export const soldier = (v = 0, extra = {})=>{
    const o = {
        ...RIFLEMAN,
        skin: SKINS[v % 4]
    };
    if (v % 4 === 1) o.moustache = "#4a3426";
    if (v % 4 === 3) o.moustache = "#2a201a";
    return {
        ...o,
        ...extra
    };
};
export const townsfolk = (v = 0)=>{
    const coats = [
        "#3f6fb5",
        "#8c3b4a",
        "#5d7a3a",
        "#b5653f",
        "#2f5f6a",
        "#7b5ac9"
    ];
    const o = {
        jacket: coats[v % 6],
        pants: "#3b3f52",
        boots: "#4a3426",
        skin: SKINS[v % 4]
    };
    return v % 2 ? {
        ...o,
        hat: "bonnet",
        dress: [
            "#d9a441",
            "#c25a7a",
            "#5a8fc2"
        ][v % 3]
    } : {
        ...o,
        hat: "tophat"
    };
};
export class Pen {
    g;
    ol = 12;
    rot = null;
    constructor(g){
        this.g = g;
    }
    P(x, y) {
        if (!this.rot) return [
            x,
            y
        ];
        const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
        return [
            cx + (x - cx) * c - (y - cy) * s + dx,
            cy + (x - cx) * s + (y - cy) * c + dy
        ];
    }
    path(pts, close) {
        const g = this.g;
        g.beginPath();
        pts.forEach((p, i)=>{
            const [x, y] = this.P(p[0], p[1]);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
        });
        if (close) g.closePath();
    }
    poly(pts, fill, ol) {
        const g = this.g, w = ol ?? this.ol;
        this.path(pts, true);
        if (fill) {
            g.fillStyle = fill;
            g.fill();
        }
        if (w) {
            g.lineWidth = w;
            g.strokeStyle = INK;
            g.lineJoin = "round";
            g.stroke();
        }
    }
    ell(cx, cy, rx, ry, fill, ol, a0 = 0, a1 = 360, rot = 0) {
        this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
    }
    line(pts, fill, w, ink = true) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        if (ink) {
            this.path(pts, false);
            g.strokeStyle = INK;
            g.lineWidth = w + 2 * this.ol * 0.9;
            g.stroke();
        }
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    stroke(pts, w, fill = INK) {
        const g = this.g;
        g.lineCap = "round";
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
    }
    arc(cx, cy, rx, ry, a0, a1, w, fill = INK) {
        const pts = [];
        for(let i = 0; i <= 24; i++)pts.push([
            cx + rx * Math.cos(rad(a0 + (a1 - a0) * i / 24)),
            cy + ry * Math.sin(rad(a0 + (a1 - a0) * i / 24))
        ]);
        this.stroke(pts, w, fill);
    }
    dot(cx, cy, r, fill = INK) {
        const [x, y] = this.P(cx, cy);
        this.g.beginPath();
        this.g.arc(x, y, r, 0, Math.PI * 2);
        this.g.fillStyle = fill;
        this.g.fill();
    }
    clip(pts, fn) {
        const g = this.g;
        g.save();
        this.path(pts, true);
        g.clip();
        fn();
        g.restore();
    }
    shadedFill(pts, base, shadow, light, R, shift = 0.45, r0 = 1.05, r1 = 1.25) {
        const g = this.g, n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
        const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
        gr.addColorStop(0, base);
        gr.addColorStop(r0 / r1, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    gradFill(pts, base, shadow, light, flat = 0.22) {
        const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
        let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
            const d = x * dx + y * dy;
            lo = Math.min(lo, d);
            hi = Math.max(hi, d);
        }
        const dc = cx * dx + cy * dy;
        const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
        const gr = g.createLinearGradient(ax, ay, bx, by);
        gr.addColorStop(0, base);
        gr.addColorStop(flat, base);
        gr.addColorStop(1, shadow);
        this.path(pts, true);
        g.fillStyle = gr;
        g.fill();
    }
    inkRing(pts, w0, thick, k = 0.45, col = INK) {
        const n = pts.length;
        let cx = 0, cy = 0;
        for (const [x, y] of pts){
            cx += x / n;
            cy += y / n;
        }
        const out = [], inn = [];
        pts.forEach((q, i)=>{
            const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
            let nx = b[1] - a[1], ny = a[0] - b[0];
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
            out.push([
                q[0] + nx * h,
                q[1] + ny * h
            ]);
            inn.push([
                q[0] - nx * h,
                q[1] - ny * h
            ]);
        });
        const g = this.g;
        const trace = (r)=>{
            r.forEach(([x0, y0], i)=>{
                const [x, y] = this.P(x0, y0);
                if (i) g.lineTo(x, y);
                else g.moveTo(x, y);
            });
            g.closePath();
        };
        g.beginPath();
        trace(out);
        trace(inn.reverse());
        g.fillStyle = col;
        g.fill("evenodd");
    }
    band(pts, fill, w, rim, cap = "butt") {
        const g = this.g;
        g.lineCap = cap;
        g.lineJoin = "round";
        this.path(pts, false);
        g.strokeStyle = INK;
        g.lineWidth = w + 2 * rim;
        g.stroke();
        this.path(pts, false);
        g.strokeStyle = fill;
        g.lineWidth = w;
        g.stroke();
        g.lineCap = "round";
    }
}
const ellPts = (cx, cy, rx, ry, a0 = 0, a1 = 360, rot = 0, n = 48)=>{
    const r = rad(rot), pts = [];
    for(let i = 0; i <= n; i++){
        const a = rad(a0 + (a1 - a0) * i / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
        pts.push([
            cx + x * Math.cos(r) - y * Math.sin(r),
            cy + x * Math.sin(r) + y * Math.cos(r)
        ]);
    }
    return pts;
};
const rrect = (x0, y0, x1, y1, r, n = 8)=>{
    const pts = [];
    for (const [cx, cy, a] of [
        [
            x1 - r,
            y0 + r,
            -90
        ],
        [
            x1 - r,
            y1 - r,
            0
        ],
        [
            x0 + r,
            y1 - r,
            90
        ],
        [
            x0 + r,
            y0 + r,
            180
        ]
    ])for(let i = 0; i <= n; i++)pts.push([
        cx + r * Math.cos(rad(a + 90 * i / n)),
        cy + r * Math.sin(rad(a + 90 * i / n))
    ]);
    return pts;
};
const taper = (p, a, b, wa, wb, col = INK)=>{
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    p.poly([
        [
            a[0] + nx * wa / 2,
            a[1] + ny * wa / 2
        ],
        [
            b[0] + nx * wb / 2,
            b[1] + ny * wb / 2
        ],
        [
            b[0] - nx * wb / 2,
            b[1] - ny * wb / 2
        ],
        [
            a[0] - nx * wa / 2,
            a[1] - ny * wa / 2
        ]
    ], col, 0);
    p.dot(a[0], a[1], wa / 2, col);
    p.dot(b[0], b[1], wb / 2, col);
};
export const blobPts = (cx, cy, B, n = 72)=>{
    const ph = [
        rnd(B.seed, 11),
        rnd(B.seed, 12),
        rnd(B.seed, 13)
    ].map((v)=>v * Math.PI * 2);
    const pts = [];
    for(let i = 0; i < n; i++){
        const t = i / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
        let X = Math.sign(c) * Math.abs(c) ** e;
        const Y = Math.sign(s) * Math.abs(s) ** e;
        X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
        const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
        const x = B.a * X * r, y = B.b * Y * r;
        pts.push([
            cx + x * Math.cos(B.rot) - y * Math.sin(B.rot),
            cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)
        ]);
    }
    return pts;
};
export const headBlob = (seed, a = 118, facing = 0)=>({
        a,
        b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
        nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5),
        nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
        egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
        asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
        rot: rad(8 * (rnd(seed, 7) - 0.5)),
        noise: 0.008,
        seed
    });
export const thickAngle = (light)=>Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);
const FACE = {
    neutral: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "dash"
    },
    stern: {
        eye: [
            "lid",
            "lid"
        ],
        brow: [
            3,
            -2
        ],
        mouth: "frown"
    },
    grin: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -3,
            -3
        ],
        mouth: "grin"
    },
    laugh: {
        eye: [
            "squeeze",
            "squeeze"
        ],
        brow: [
            -4,
            -4
        ],
        mouth: "laugh"
    },
    whistle: {
        eye: [
            "dash",
            "dash"
        ],
        brow: [
            -2,
            -4
        ],
        mouth: "o"
    },
    nervous: {
        eye: [
            "small",
            "small"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    shock: {
        eye: [
            "shock",
            "shock"
        ],
        brow: [
            -7,
            -6
        ],
        mouth: "O"
    },
    relief: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "smileWide"
    },
    relief_open: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            -2,
            1
        ],
        mouth: "grin"
    },
    dazed: {
        eye: [
            "spiral",
            "spiral"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "wave"
    },
    pained: {
        eye: [
            "squeeze",
            "lid"
        ],
        brow: [
            -3,
            2
        ],
        mouth: "teeth"
    },
    smile: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smirk"
    },
    smile_closed: {
        eye: [
            "happy",
            "happy"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "smile"
    },
    lick: {
        eye: [
            "dot",
            "dot"
        ],
        brow: [
            0,
            -1
        ],
        mouth: "lick"
    },
    angry: { eye: ["slit", "slit"], brow: [8, -5], mouth: "teeth" },
    sad: { eye: ["lid", "lid"], brow: [-7, 3], mouth: "frown" },
    cry: { eye: ["squeeze", "squeeze"], brow: [-7, 3], mouth: "wave" },
    scared: { eye: ["shock", "shock"], brow: [-7, 2], mouth: "wave" },
    terrified: { eye: ["shock", "shock"], brow: [-8, 4], mouth: "O" },
    surprised: { eye: ["dot", "dot"], brow: [-6, -6], mouth: "o" },
    smug: { eye: ["lid", "lid"], brow: [2, -5], mouth: "smirk" },
    determined: { eye: ["slit", "slit"], brow: [6, -1], mouth: "dash" },
    excited: { eye: ["happy", "happy"], brow: [-6, -6], mouth: "laugh" },
    confused: { eye: ["lid", "dot"], brow: [-5, 3], mouth: "smirk" },
    disgust: { eye: ["slit", "lid"], brow: [5, -2], mouth: "wave" }
};
const halfLid = (k)=>k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k;
const eyeKind = (k, lid)=>lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b)=>b === true ? 1 : Number(b) || 0;
const eye = (p, kind, x, ey, u, side, look, skin)=>{
    const lx = x + look * 3 * u, lw = 3.8 * u;
    switch(kind){
        case "dot":
        case "small":
        case "lid":
        case "slit": {
            // cartoon eye: white almond, brown iris, pupil, highlight, heavy upper lid
            const k = kind === "small" ? 0.82 : 1, rx = 7.6 * u * k, ry = (kind === "slit" ? 4.0 : 9.4) * u * k;
            const ix = x + look * 2.6 * u, iy = ey + 0.8 * u, ir = 5.6 * u * k;
            const sc = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; sc.push([x + Math.cos(a) * rx, ey + Math.sin(a) * ry]); }
            p.poly(sc, WHITE, 0);
            p.clip(sc, () => { p.dot(ix, iy, ir, "#5b3a26"); p.dot(ix, iy, ir * 0.72, "#3a2418"); p.dot(ix, iy, ir * 0.42, INK); p.dot(ix + ir * 0.38, iy - ir * 0.42, ir * 0.3, "#ffffff"); p.dot(ix - ir * 0.35, iy + ir * 0.4, ir * 0.13, "#ffffff");
                if (kind === "lid" || kind === "slit") { const lidY = kind === "lid" ? ey - ry * 0.05 : ey - ry * 0.2; p.poly([[x - rx - 2, ey - ry - 2], [x + rx + 2, ey - ry - 2], [x + rx + 2, lidY], [x - rx - 2, lidY]], skin, 0); }
                else p.arc(x, ey + ry * 0.2, rx * 1.1, ry * 1.1, 200, 340, 1.4 * u, "rgba(80,60,60,0.25)"); });
            p.poly(sc, null, 1.3 * u);
            if (kind === "lid" || kind === "slit") { const lidY = kind === "lid" ? ey - ry * 0.05 : ey - ry * 0.2; p.stroke([[x - rx * 1.05, lidY + 0.3 * u], [x, lidY - 0.6 * u], [x + rx * 1.05, lidY + 0.3 * u]], 2.6 * u); }
            else p.arc(x, ey, rx * 1.02, ry * 1.02, 205, 335, 2.6 * u);
            break;
        }
        case "_lid_old":
            p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey - u
                ],
                [
                    x + 9 * u,
                    ey - u
                ]
            ], lw);
            break;
        case "_slit_old":
            p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180);
            p.stroke([
                [
                    x - 9 * u,
                    ey
                ],
                [
                    x + 9 * u,
                    ey
                ]
            ], lw);
            break;
        case "happy":
            p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw);
            break;
        case "dash":
            p.stroke([
                [
                    x - 8.5 * u,
                    ey
                ],
                [
                    x + 8.5 * u,
                    ey
                ]
            ], lw);
            break;
        case "squeeze":
            p.stroke([
                [
                    x + 6 * u * side,
                    ey - 5 * u
                ],
                [
                    x - 6 * u * side,
                    ey
                ],
                [
                    x + 6 * u * side,
                    ey + 5 * u
                ]
            ], lw);
            break;
        case "shock":
        case "shockHalf":
            p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u);
            p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3.4 * u);
            p.dot(lx - side * 1.5 * u + 1.2 * u, ey - 0.4 * u, 1.1 * u, "#ffffff");
            if (kind === "shockHalf") {
                p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360);
                p.stroke([
                    [
                        x - 11 * u,
                        ey
                    ],
                    [
                        x + 11 * u,
                        ey
                    ]
                ], 2.6 * u);
            }
            break;
        default:
            {
                const s = [];
                for(let t = 1; t < 15; t++)s.push([
                    x + Math.cos(t * 0.9) * t * 0.55 * u,
                    ey + Math.sin(t * 0.9) * t * 0.55 * u
                ]);
                p.stroke(s, 2.4 * u);
            }
    }
};
let LIPCOL = null;
const LC = () => LIPCOL || INK;
/** open mouth: upturned corners, curved top teeth, tongue, thin outline */
const dmouth = (p, mx, y, rx, ry, u, tongue = false)=>{
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, x = mx - rx + t * 2 * rx, k = (t - 0.5) * 2; top.push([x, y - 1.6 * u * k * k + 0.8 * u]); bot.push([x, y + ry * Math.sqrt(Math.max(0, 1 - k * k)) * (0.9 + 0.1 * (1 - k * k)) - 1.6 * u * k * k]); }
    const mp = [...top, ...bot.reverse()];
    p.poly(mp, MOUTH, 0);
    p.clip(mp, () => {
        p.poly([...top.map(([x, yy]) => [x, yy - 2 * u]), ...top.slice().reverse().map(([x, yy]) => [x, yy + 0.32 * ry])], WHITE, 0);
        p.stroke(top.map(([x, yy]) => [x, yy + 0.32 * ry]), 0.8 * u, "#d8d0c8");
        if (tongue || ry > 7 * u) p.ell(mx + 0.15 * rx, y + ry * 0.95, rx * 0.55, ry * 0.45, TONGUE, 0);
    });
    p.poly(mp, null, 2.4 * u);
    if (LIPCOL) { const g = p.g; g.save(); g.strokeStyle = LIPCOL; g.globalAlpha = 0.85; p.stroke(bot, 1.6 * u, LIPCOL); g.restore(); }
    for (const sd of [-1, 1]) p.stroke([[mx + sd * (rx + 0.4 * u), y - 1.2 * u], [mx + sd * (rx + 2.4 * u), y - 3 * u]], 1.8 * u);
};
/** closed smile: crescent thicker in the middle, tapered ends, corner dimples */
const smileC = (p, mx, my, rx, ry, u, tilt = 0) => {
    const a = [], b = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, k = (t - 0.5) * 2, x = mx + k * rx, yc = my + ry * (1 - k * k) - ry * 0.55 + tilt * k * u * 3; const th = (1 - k * k) * 1.6 * u + 0.9 * u; a.push([x, yc - th]); b.push([x, yc + th]); }
    p.poly([...a, ...b.reverse()], LC(), 0);
    for (const sd of [-1, 1]) p.stroke([[mx + sd * rx * 0.98, my - ry * 0.55 + sd * tilt * u * 3 - 0.4 * u], [mx + sd * (rx + 1.8 * u), my - ry * 0.55 - 2.2 * u + sd * tilt * u * 3]], 1.5 * u, LC());
};
const mouth = (p, kind, mx, my, u, k = 1)=>{
    const mw = 4 * u;
    switch(kind){
        case "dash":
            p.stroke([
                [
                    mx - 5.5 * u * k,
                    my
                ],
                [
                    mx + 5.5 * u * k,
                    my - 0.8 * u
                ]
            ], mw);
            break;
        case "frown":
            { const a = [], b = []; for (let i = 0; i <= 16; i++) { const t = i / 16, kk = (t - 0.5) * 2, x = mx + kk * 6.5 * u * k, yc = my + 2.5 * u - 3.2 * u * (1 - kk * kk); const th = (1 - kk * kk) * 1.4 * u + 0.8 * u; a.push([x, yc - th]); b.push([x, yc + th]); } p.poly([...a, ...b.reverse()], LC(), 0); }
            break;
        case "smirk":
            smileC(p, mx + 1.5 * u, my - 1 * u, 7 * u * k, 3.2 * u, u, 0.8);
            break;
        case "smile":
            smileC(p, mx, my - 1 * u, 8.5 * u * k, 4.5 * u, u);
            break;
        case "smileWide":
            dmouth(p, mx, my - 2 * u, 10.5 * u * k, 6.5 * u, u);
            break;
        case "grin":
            dmouth(p, mx, my - u, 12 * u * k, 8 * u, u);
            break;
        case "laugh":
            dmouth(p, mx, my, 16 * u * k, 11 * u, u, true);
            break;
        case "o":
            p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u);
            break;
        case "O":
            p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u);
            break;
        case "wave":
            {
                const s = [];
                for(let i = 0; i <= 12; i++)s.push([
                    mx - 9 * u * k + i * 1.5 * u * k,
                    my + 1.5 * u * Math.sin(i * 1.3)
                ]);
                p.stroke(s, 3 * u);
                break;
            }
        case "teeth": {
            const rx = 11 * u * k, ry = 5 * u, top = [], bot = [];
            for (let i2 = 0; i2 <= 20; i2++) { const t = i2 / 20, kk = (t - 0.5) * 2, x = mx + kk * rx, cv = 1.4 * u * kk * kk; top.push([x, my - ry * Math.sqrt(1 - Math.pow(Math.abs(kk), 6)) - cv]); bot.push([x, my + ry * Math.sqrt(1 - Math.pow(Math.abs(kk), 6)) - cv]); }
            const tp = [...top, ...bot.reverse()];
            p.poly(tp, WHITE, 0);
            p.clip(tp, () => { p.stroke(Array.from({ length: 21 }, (_, i2) => { const kk = (i2 / 20 - 0.5) * 2; return [mx + kk * rx, my - 1.4 * u * kk * kk]; }), 1.2 * u, "#b8aea6"); for (const jj of [-2, -1, 0, 1, 2]) p.stroke([[mx + jj * 4.2 * u * k, my - ry], [mx + jj * 4.2 * u * k, my + ry]], 0.9 * u, "#c9c0b8"); });
            p.poly(tp, null, 2.4 * u);
            break;
        }
        case "lick":
            p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw);
            p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u);
            break;
    }
};
// BOCA FALANDO (sincronizada com a narração): TALK 0..3 vem de web/mouth.json via opts.talk
let TALK = 0;
const talkMouth = (p, k, mx, my, u) => { const w = (6.5 + k * 1.6) * u, h = (1.6 + k * 2.6) * u;
  p.ell(mx, my + h * 0.2, w, h, '#5a1420', 3.2 * u); if (k >= 2) p.ell(mx, my + h * 0.75, w * 0.55, h * 0.35, '#e86a7a', 0);
  if (k >= 1) p.poly([[mx - w * 0.6, my - h * 0.55], [mx + w * 0.6, my - h * 0.55], [mx + w * 0.5, my - h * 0.2], [mx - w * 0.5, my - h * 0.2]], '#fffbe8', 0); };
const faceFront = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
    const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
    for (const side of [
        -1,
        1
    ]){
        const x = fx + side * ex;
        const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
        eye(p, kind, x, ey, u, side, look, skin);
        const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
        if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
        else taper(p, [
            x - side * 8.5 * u,
            by + dI * u
        ], [
            x + side * 8.5 * u,
            by + dO * u
        ], 5 * u, 2.5 * u);
    }
    const mx = cx + 8 * u * facing, my = cy + 20 * u;
    if (TALK > 0) talkMouth(p, TALK, mx, my, u); else mouth(p, F.mouth, mx, my, u);
    if (moustache) for (const s of [
        -1,
        1
    ])taper(p, [
        mx + s * 1.5 * u,
        cy + 12.5 * u
    ], [
        mx + s * (stout ? 19 : 15) * u,
        cy + (stout ? 10.5 : 15) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(cx + 40 * u * (facing || 1), cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
    if (expr === "cry") for (const sd of [-1, 1]) { const tx = fx + sd * 13 * u; p.band([[tx, cy + 4 * u], [tx + sd * 2 * u, cy + 26 * u]], "#8fd0ff", 3.5 * u, 1 * u, "round"); p.ell(tx + sd * 2 * u, cy + 28 * u, 2.6 * u, 3.4 * u, "#8fd0ff", 1 * u); }
    if (expr === "angry") for (const sd of [-1, 1]) p.stroke([[fx + sd * 26 * u, cy - 34 * u], [fx + sd * 30 * u, cy - 40 * u]], 2.5 * u, "#b3162a");
};
const faceSide = (p, hx, hy, W, expr, lid, brim, skin, moustache, stout = false)=>{
    const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
    const kind = eyeKind(F.eye[1], lid);
    eye(p, kind, ex, ey, u, 1, 0.6, skin);
    const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
    if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [
        ex + 8 * u,
        by + dI * u
    ], [
        ex - 7 * u,
        by - u + dO * u
    ], 5 * u, 2.5 * u);
    p.stroke([
        [
            hx + 44 * u,
            hy + 4 * u
        ],
        [
            hx + 47.5 * u,
            hy + 9 * u
        ],
        [
            hx + 43 * u,
            hy + 10 * u
        ]
    ], 3 * u);
    mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
    if (moustache) taper(p, [
        hx + 41 * u,
        hy + 13.5 * u
    ], [
        hx + 25 * u,
        hy + (stout ? 11.5 : 16) * u
    ], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
    if (expr === "nervous") p.ell(hx - 30 * u, hy - 24 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
const hatBehind = (p, o, H, cx, hc, light, thick, ow, side)=>{
    if (o.hat !== "bonnet") return;
    const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, {
        ...H,
        a: H.a * 1.17,
        b: H.b * 1.13,
        asym: 0,
        egg: 0.04,
        seed: H.seed + 3
    });
    p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
    p.inkRing(bb, ow * 0.85, thick);
};
const hatOn = (p, o, hp, H, cx, hc, light, seed, facing, side)=>{
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
    const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5));
    const R = (pts)=>rotPts(pts, a, cx, hc);
    const sag = (yb, wb)=>{
        const base = [];
        for(let i = 0; i <= 12; i++){
            const t = i / 12;
            base.push([
                cx + wb * (2 * t - 1),
                yb + 3 * u * (1 - (2 * t - 1) ** 2)
            ]);
        }
        return base;
    };
    if (o.hat === "shako" || o.hat === "shako_tall") {
        const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
        if (tall) p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 5 * u,
                    yb - ht + 0.07 * HH
                ],
                [
                    cx + wt + 5 * u,
                    yb - ht + 0.07 * HH
                ]
            ]), "#e8c45a", 0.06 * HH, 1.5 * u));
        p.poly(body, null, ow);
        const deg = a * 180 / Math.PI;
        if (side) {
            p.poly(R([
                [
                    cx + 36 * u,
                    yb - 1 * u
                ],
                [
                    cx + 60 * u,
                    yb + 8 * u
                ],
                [
                    cx + 34 * u,
                    yb + 6 * u
                ]
            ]), "#16171b", 2.5 * u);
            const [tx, ty] = R([
                [
                    cx + 24 * u,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        } else {
            const [px, py] = R([
                [
                    cx + 3 * u * facing,
                    yb + 3 * u
                ]
            ])[0];
            p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg);
            const [bx, by] = R([
                [
                    cx,
                    yb - 0.45 * ht
                ]
            ])[0];
            p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg);
            p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
            const [tx, ty] = R([
                [
                    cx,
                    yb - ht - 6 * u
                ]
            ])[0];
            p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
        }
    } else if (o.hat === "cap" || o.hat === "hair") {
        const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
        const keep = (x, y)=>y < cut || side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b;
        const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i)=>keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
        const arc = [
            ...hp.slice(startIdx),
            ...hp.slice(0, startIdx)
        ].filter(([x, y])=>keep(x, y)).map(([x, y])=>[
                cx + (x - cx) * 1.03,
                hc + (y - hc) * 1.03
            ]);
        if (arc.length < 3) return;
        if (o.hat === "hair") {
            const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
            for(let i = 1; i < 6; i++)arc.push([
                x0 + (x1 - x0) * i / 6,
                y0 + (y1 - y0) * i / 6 + (i % 2 ? 4 * u : 0)
            ]);
        }
        const col = o.hat === "cap" ? o.cap : o.hair;
        p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
        p.poly(arc, null, ow);
        if (o.hat === "hair") {
            const s = side ? -1 : facing || 1;
            p.stroke([
                [
                    cx + s * 10 * u,
                    cut - 30 * u
                ],
                [
                    cx + s * 2 * u,
                    cut - 12 * u
                ]
            ], 1.2 * u);
        }
        if (o.hat === "cap") {
            const deg = a * 180 / Math.PI;
            if (side) p.poly(R([
                [
                    cx + 40 * u,
                    cut - 2 * u
                ],
                [
                    cx + 74 * u,
                    cut + 4 * u
                ],
                [
                    cx + 40 * u,
                    cut + 6 * u
                ]
            ]), shade(col, 0.8), ow);
            else {
                const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([
                    [
                        cx + s * 4 * u,
                        cut + 1.5 * u
                    ]
                ])[0];
                p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
            }
        }
    } else if (o.hat === "tophat") {
        const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
        const body = R([
            ...sag(yb, wb).reverse(),
            [
                cx - wt,
                yb - ht
            ],
            [
                cx + wt,
                yb - ht
            ]
        ]);
        p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
        p.clip(body, ()=>p.band(R([
                [
                    cx - wt - 4 * u,
                    yb - 0.13 * HH
                ],
                [
                    cx + wt + 4 * u,
                    yb - 0.13 * HH
                ]
            ]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
        p.poly(body, null, ow);
        const [bx, by] = R([
            [
                cx,
                yb + 1 * u
            ]
        ])[0];
        p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, a * 180 / Math.PI);
    } else if (o.hat === "bonnet") {
        const [bx, by] = R([
            [
                cx + (side ? 6 * u : 0),
                crown + 0.16 * HH
            ]
        ])[0];
        p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
        p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
        const cy = hc + H.b * 0.98;
        p.stroke([
            [
                cx - 14 * u,
                cy - 4 * u
            ],
            [
                cx,
                cy + 2 * u
            ],
            [
                cx + 14 * u,
                cy - 4 * u
            ]
        ], 2 * u, BONNET_BRIM);
    }
};
const BUILD = {
    adult: {
        a: 118,
        torso: 1.1,
        legs: 1.4,
        tw: 0.8
    },
    stout: {
        a: 118,
        torso: 1.15,
        legs: 1.32,
        tw: 0.92
    },
    kid: {
        a: 112,
        torso: 0.85,
        legs: 1.0,
        tw: 0.72
    }
};
const footStroke = (p, a, b, w, col)=>{
    if (col !== INK) p.stroke([
        a,
        b
    ], w + 3, INK);
    p.stroke([
        a,
        b
    ], w, col);
};
export const bodyFront = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave, light = DEF_LIGHT, facing = 0, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
    const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
    const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
    const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
    const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
    const thick = thickAngle(light), ow = 5 * u;
    const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
    const legW = 5.8 * u, footW = 7.5 * u;
    p.rot = null;
    if (mode === "sit") {
        for (const side of [
            -1,
            1
        ]){
            const h = [
                300 + side * 15 * u,
                hipY
            ], k = [
                300 + side * 36 * u,
                hipY + 0.2 * HH
            ], f = [
                300 + side * 44 * u,
                sole - 8 * u
            ];
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, [
                f[0] - side * 2 * u,
                f[1]
            ], [
                f[0] + side * 12 * u,
                f[1] - 5 * u
            ], footW, footCol);
        }
    } else if (mode === "fall") {
        const legs = [
            [
                [
                    300 - 15 * u,
                    hipY
                ],
                [
                    300 - 46 * u,
                    hipY + 0.5 * HH
                ],
                [
                    300 - 70 * u,
                    hipY + 0.72 * HH
                ]
            ],
            [
                [
                    300 + 15 * u,
                    hipY
                ],
                [
                    300 + 50 * u,
                    hipY + 0.45 * HH
                ],
                [
                    300 + 76 * u,
                    hipY + 0.22 * HH
                ]
            ]
        ];
        legs.forEach(([h, k, f], i)=>{
            p.stroke(curve(h, k, f), legW, legCol);
            footStroke(p, f, [
                f[0] + (i ? 14 : -14) * u,
                f[1] + (i ? -6 : 4) * u
            ], footW, footCol);
        });
    } else if (o.dress) {
        for (const side of [
            -1,
            1
        ]){
            const fx = 300 + side * 12 * u, fy = sole - 4 * u;
            p.stroke([
                [
                    fx,
                    sole - 0.4 * HH
                ],
                [
                    fx + side * u,
                    fy
                ]
            ], legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 12 * u,
                fy + u
            ], footW, footCol);
        }
    } else {
        const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
        for (const [side, ph] of [
            [
                -1,
                0
            ],
            [
                1,
                0.5
            ]
        ]){
            const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
            const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
            const k = [
                (hx + fx) / 2 + side * (1.5 * u + up * 0.16),
                (hipY + fy) / 2 - up * 0.08
            ];
            p.stroke(curve([
                hx,
                hipY
            ], k, [
                fx,
                fy
            ]), legW, legCol);
            footStroke(p, [
                fx - side * 3 * u,
                fy
            ], [
                fx + side * 13 * u,
                fy + 0.5 * u
            ], footW, footCol);
        }
    }
    const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
    const A = tilt + sway;
    p.rot = A ? [
        rad(A),
        300,
        hipY
    ] : null;
    const dress = !!o.dress && mode !== "sit" && mode !== "fall";
    const T = {
        a: Bd.tw / 2 * W / 1.06,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.6,
        egg: o.build === "stout" ? 0.17 : 0.12,
        asym: 0.04 * facing,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const sh = (side)=>[
            tcx + side * 0.85 * T.a,
            chin + 0.12 * HH
        ];
    const hang = (side, fwd)=>{
        const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
        const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
        return [
            S,
            [
                ex,
                S[1] + 0.48 * HH
            ],
            [
                hx,
                chin + 1.04 * HH - Math.abs(fwd) * 9 * u
            ]
        ];
    };
    const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
    const R0 = [
        300 + 47 * u,
        torsoBot + 0.12 * HH
    ], R1 = [
        300 + 64 * u,
        crown - 0.32 * HH
    ];
    const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
    const arms = [];
    if (mode === "sit") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.1 * T.a + 6 * u),
                sh(side)[1] + 0.4 * HH
            ],
            [
                tcx + side * (1.2 * T.a + 10 * u),
                torsoBot + 0.04 * HH
            ]
        ],
        front: false
    });
    else if (mode === "fall") for (const side of [
        -1,
        1
    ])arms.push({
        pts: [
            sh(side),
            [
                tcx + side * (1.15 * T.a + 12 * u),
                sh(side)[1] - 0.25 * HH
            ],
            [
                tcx + side * (1.3 * T.a + 24 * u),
                sh(side)[1] - 0.68 * HH
            ]
        ],
        front: false
    });
    else {
        arms.push({
            pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw),
            front: false
        });
        if (rifle) {
            const G = lerp2(R0, R1, 0.1);
            arms.push({
                pts: [
                    sh(1),
                    [
                        tcx + 1.12 * T.a + 5 * u,
                        sh(1)[1] + 0.45 * HH
                    ],
                    G
                ],
                front: false
            });
        } else if (wave !== undefined) {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.1 * T.a + 10 * u + 3 * u * wave,
                        S[1] - 0.22 * HH
                    ],
                    [
                        tcx + 1.18 * T.a + 16 * u + 12 * u * wave,
                        S[1] - 0.6 * HH
                    ]
                ],
                front: false
            });
        } else if (prop === "icecream") {
            const S = sh(1);
            arms.push({
                pts: [
                    S,
                    [
                        tcx + 1.05 * T.a + 4 * u,
                        S[1] + 0.45 * HH
                    ],
                    [
                        tcx + 0.5 * T.a,
                        S[1] + 0.4 * HH
                    ]
                ],
                front: true
            });
        } else if (Array.isArray(prop)) {
            const S = sh(1), k = clamp(prop[1], 0, 1);
            const E = lerp2([
                tcx + 1.1 * T.a + 10 * u,
                S[1] - 0.15 * HH
            ], [
                tcx + 1.2 * T.a + 10 * u,
                S[1] + 0.3 * HH
            ], k);
            const Hd = lerp2([
                tcx + 1.15 * T.a + 14 * u,
                S[1] - 0.55 * HH
            ], [
                tcx + 1.45 * T.a + 22 * u,
                S[1] + 0.35 * HH
            ], k);
            arms.push({
                pts: [
                    S,
                    E,
                    Hd
                ],
                front: true
            });
        } else arms.push({
            pts: hang(1, sw),
            front: false
        });
    }
    const drawArm = (a)=>{
        p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
        p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u);
    };
    if (rifle) {
        p.band([
            R0,
            R1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(R0, R1, 0.6),
            R1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    if (o.sword && mode !== "sit") {
        const s0 = [
            tcx - 0.75 * T.a,
            torsoBot - 0.2 * HH
        ];
        p.band([
            s0,
            [
                s0[0] - Math.sin(rad(25)) * 0.8 * HH,
                s0[1] + Math.cos(rad(25)) * 0.8 * HH
            ]
        ], "#c9ccd2", 3 * u, 1.2 * u, "round");
    }
    for (const a of arms)if (!a.front) drawArm(a);
    if (dress) {
        const D = {
            a: 0.5 * W * 0.98,
            b: 0.5 * (sole - 0.35 * HH - (chin - 0.2 * HH)),
            nTop: 2.0,
            nBot: 3.0,
            egg: 0.35,
            asym: 0.03 * facing,
            rot: 0,
            noise: 0.006,
            seed: seed + 9
        };
        const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
        p.gradFill(dp, o.dress, mul(o.dress, SH_CLOTH), light);
        p.inkRing(dp, ow, thick);
        const Sw = {
            a: 0.37 * W,
            b: 0.3 * HH,
            nTop: 2.2,
            nBot: 2.4,
            egg: 0.1,
            asym: 0,
            rot: 0,
            noise: 0.006,
            seed: seed + 8
        };
        const sp = blobPts(300, chin + 0.12 * HH, Sw);
        p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.inkRing(sp, ow * 0.9, thick);
    } else {
        p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
        p.clip(tp, ()=>{
            if (o.belt) {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        tcx - s * 0.75 * T.a,
                        chin - 0.05 * HH
                    ],
                    [
                        tcx + s * 0.8 * T.a,
                        torsoBot - 0.1 * HH
                    ]
                ], o.belt, 5.5 * u, 1.8 * u);
                const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
                p.poly([
                    [
                        xc - 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc - 3.5 * u
                    ],
                    [
                        xc + 3.5 * u,
                        yc + 3.5 * u
                    ],
                    [
                        xc - 3.5 * u,
                        yc + 3.5 * u
                    ]
                ], "#d9dde0", 1.5 * u);
            }
            if (o.sash) p.band([
                [
                    tcx - 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ],
                [
                    tcx + 1.3 * T.a,
                    torsoBot - 0.32 * HH
                ]
            ], o.sash, 0.13 * HH, 1.8 * u);
            for(let i = 0; i < 4; i++){
                const y = chin + 0.12 * HH + i * 0.2 * HH;
                if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
                p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK);
                p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
            }
        });
        if (o.sash) {
            const s = facing || 1;
            p.poly([
                [
                    tcx + s * 0.55 * T.a,
                    torsoBot - 0.3 * HH
                ],
                [
                    tcx + s * 0.75 * T.a,
                    torsoBot + 0.05 * HH
                ],
                [
                    tcx + s * 0.45 * T.a,
                    torsoBot + 0.02 * HH
                ]
            ], o.sash, 1.6 * u);
        }
        p.inkRing(tp, ow, thick);
    }
    for (const a of arms)if (a.front) {
        drawArm(a);
        const [hx, hy] = a.pts[2];
        if (prop === "icecream") {
            p.poly([
                [
                    hx - 8 * u,
                    hy - 12 * u
                ],
                [
                    hx + 8 * u,
                    hy - 12 * u
                ],
                [
                    hx,
                    hy + 7 * u
                ]
            ], "#e0a35a", 1.8 * u);
            p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        } else if (Array.isArray(prop)) {
            const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
            const Rh = (pts)=>rotPts(pts, ang, hx, hy);
            p.band(Rh([
                [
                    hx,
                    hy + 12 * u
                ],
                [
                    hx,
                    hy - 44 * u
                ]
            ]), "#8a5a34", 5 * u, 1.5 * u, "round");
            p.poly(Rh([
                [
                    hx - 12 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 58 * u
                ],
                [
                    hx + 20 * u,
                    hy - 42 * u
                ],
                [
                    hx - 12 * u,
                    hy - 42 * u
                ]
            ]), "#7d848c", 2.2 * u);
            p.dot(hx, hy, 5.5 * u);
        }
    }
    if (prop === "shako") {
        const [hx, hy] = arms[0].pts[2];
        p.poly([
            [
                hx - 14 * u,
                hy + 3 * u
            ],
            [
                hx + 14 * u,
                hy + 3 * u
            ],
            [
                hx + 16 * u,
                hy + 30 * u
            ],
            [
                hx - 16 * u,
                hy + 30 * u
            ]
        ], "#3a3d47", 2.2 * u);
        p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
        p.dot(hx, hy, 5.5 * u);
    }
    const Ah = A + headTilt, [cpx, cpy] = rotAbout([
        300,
        chin
    ], rad(A), [
        300,
        hipY
    ]);
    p.rot = Ah ? [
        rad(Ah),
        300,
        chin,
        cpx - 300,
        cpy - chin
    ] : null;
    hatBehind(p, o, H, 300, hc, light, thick, ow, false);
    const hp = blobPts(300, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
const ik = (hip, ank, l1, l2)=>{
    const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
    const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
    return [
        hip[0] + l1 * Math.cos(k),
        hip[1] + l1 * Math.sin(k)
    ];
};
const SWING_HIP = 733;
export const bodySide = (p, o, opts)=>{
    const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
    const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
    const H = {
        ...headBlob(seed, Bd.a, 1),
        asym: 0.12,
        rot: rad(3 + 3 * (rnd(seed, 7) - 0.5))
    };
    const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
    const thick = thickAngle(light), ow = 5 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
    const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
    const legs = [];
    let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
    if (mode === "march") {
        const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
        const st = (ph)=>{
            const c = ((phase + ph) % 1 + 1) % 1;
            if (c < 0.5) {
                const s = c / 0.5;
                return {
                    x: S / 2 - S * s,
                    h: 0,
                    stance: true,
                    s
                };
            }
            const s = (c - 0.5) / 0.5;
            return {
                x: -S / 2 + S * s - S / Math.PI * Math.sin(2 * Math.PI * s),
                h: liftH * Math.sin(Math.PI * s),
                stance: false,
                s
            };
        };
        const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
        const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
        hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
        for (const [L, near] of [
            [
                fL,
                false
            ],
            [
                nL,
                true
            ]
        ])legs.push({
            ank: [
                300 + L.x,
                ankY - L.h
            ],
            pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)),
            near
        });
        lean = 4 + 3 * Math.cos(2 * two * phase);
        nearFwd = nL.x / (S / 2);
    } else if (mode === "push") {
        hipY = ankY - 0.87 * legLen;
        legs.push({
            ank: [
                300 - 0.5 * legLen,
                ankY
            ],
            pitch: rad(-8),
            near: false
        }, {
            ank: [
                300 + 0.32 * legLen,
                ankY
            ],
            pitch: 0,
            near: true
        });
        lean = 14 * pose;
    } else if (mode === "swing") {
        hipY = SWING_HIP;
        const a = rad(60 * pose);
        for (const [dx, near] of [
            [
                -6,
                false
            ],
            [
                0,
                true
            ]
        ]){
            const knee = [
                300 + l1 * 0.98 + dx * u,
                hipY + 6 * u
            ];
            legs.push({
                ank: [
                    knee[0] + l2 * Math.sin(a),
                    knee[1] + l2 * Math.cos(a)
                ],
                pitch: -a * 0.5,
                near
            });
        }
    } else {
        legs.push({
            ank: [
                300 - 4 * u,
                ankY
            ],
            pitch: 0,
            near: false
        }, {
            ank: [
                300 + 4 * u,
                ankY
            ],
            pitch: 0,
            near: true
        });
    }
    const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip = [
        300,
        hipY
    ];
    p.rot = null;
    for (const L of legs){
        const knee = mode === "swing" ? [
            300 + l1 * 0.98 + (L.near ? 0 : -6 * u),
            hipY + 6 * u
        ] : ik(hip, L.ank, l1, l2);
        const hp0 = [
            300 + (L.near ? 0 : -5 * u),
            hipY
        ];
        p.stroke([
            hp0,
            knee,
            L.ank
        ], 5.8 * u, L.near ? nearCol : farCol);
        const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
        footStroke(p, [
            L.ank[0] - 3 * u * c,
            L.ank[1] - 3 * u * s
        ], [
            L.ank[0] + 13 * u * c,
            L.ank[1] + 13 * u * s + 0.5 * u
        ], 7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
    }
    p.rot = lean ? [
        rad(lean),
        300,
        hipY
    ] : null;
    const T = {
        a: (o.build === "stout" ? 0.36 : 0.31) * W,
        b: 0.5 * (torsoBot - (chin - 0.25 * HH)),
        nTop: 2.2,
        nBot: 2.5,
        egg: 0.1,
        asym: 0.06,
        rot: 0,
        noise: 0.006,
        seed: seed + 7
    };
    const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
    const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
    const S = [
        tcx + 0.05 * T.a,
        chin + 0.14 * HH
    ], aLen = 0.95 * HH;
    const swingArm = (ang)=>{
        const e = [
            S[0] + Math.sin(ang) * aLen * 0.5,
            S[1] + Math.cos(ang) * aLen * 0.5
        ], a2 = ang + rad(16) * Math.sign(ang || 1);
        return [
            S,
            e,
            [
                e[0] + Math.sin(a2) * aLen * 0.5,
                e[1] + Math.cos(a2) * aLen * 0.5
            ]
        ];
    };
    const rifle = !!o.rifle && (mode === "march" || mode === "stand");
    const B0 = [
        tcx + 0.72 * T.a,
        chin + 0.58 * HH
    ], B1 = [
        tcx - 0.95 * T.a - 22 * u,
        crown - 0.4 * HH
    ];
    let near, far;
    if (mode === "swing") {
        near = [
            S,
            [
                S[0] + 12 * u,
                S[1] - 0.16 * HH
            ],
            [
                300 + 6 * u,
                chin - 0.3 * HH
            ]
        ];
        far = [
            S,
            [
                S[0] + 8 * u,
                S[1] - 0.18 * HH
            ],
            [
                300 + 2 * u,
                chin - 0.36 * HH
            ]
        ];
    } else if (mode === "push") {
        const reach = 0.55 * HH + 0.45 * HH * pose;
        let hN = [
            S[0] + reach,
            S[1] + 0.06 * HH
        ];
        if (opts.hand) {
            const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
            const tg = [
                300 + dx * Math.cos(th) - dy * Math.sin(th),
                hipY + dx * Math.sin(th) + dy * Math.cos(th)
            ];
            hN = [
                hN[0] + (tg[0] - hN[0]) * pose,
                hN[1] + (tg[1] - hN[1]) * pose
            ];
        }
        near = [
            S,
            [
                (S[0] + hN[0]) / 2,
                (S[1] + hN[1]) / 2 + 0.06 * HH
            ],
            hN
        ];
        far = [
            S,
            [
                (S[0] + hN[0]) / 2 - 4 * u,
                (S[1] + hN[1]) / 2 - 0.02 * HH
            ],
            [
                hN[0] - 6 * u,
                hN[1] - 0.08 * HH
            ]
        ];
    } else if (rifle) {
        near = [
            S,
            [
                S[0] - 4 * u,
                S[1] + 0.42 * HH
            ],
            B0
        ];
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0);
    } else {
        near = swingArm(rad(-30) * nearFwd);
        far = mode === "march" ? swingArm(rad(30) * nearFwd) : null;
    }
    if (far) {
        p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm);
        p.dot(far[2][0], far[2][1], 5.5 * u);
    }
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, ()=>{
        if (o.belt) p.band([
            [
                tcx - 0.65 * T.a,
                chin - 0.05 * HH
            ],
            [
                tcx + 0.75 * T.a,
                torsoBot - 0.1 * HH
            ]
        ], o.belt, 5.5 * u, 1.8 * u);
        if (o.sash) p.band([
            [
                tcx - 1.3 * T.a,
                torsoBot - 0.32 * HH
            ],
            [
                tcx + 1.3 * T.a,
                torsoBot - 0.32 * HH
            ]
        ], o.sash, 0.13 * HH, 1.8 * u);
        if (!o.dress) for(let i = 0; i < 3; i++){
            const y = chin + 0.16 * HH + i * 0.24 * HH;
            p.dot(tcx + 0.8 * T.a, y, 3 * u, INK);
            p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
        }
    });
    p.inkRing(tp, ow, thick);
    if (rifle) {
        p.band([
            B0,
            B1
        ], "#7a4b2a", 5 * u, 1.5 * u, "round");
        p.band([
            lerp2(B0, B1, 0.6),
            B1
        ], "#8d949c", 2.4 * u, 1.2 * u, "round");
    }
    p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol);
    p.dot(near[2][0], near[2][1], 5.5 * u);
    const hx = 300 + 4 * u;
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap";
    faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
    p.rot = null;
};
export const swingKid = (p, o, kick, expr, light = DEF_LIGHT, blink = 0)=>{
    const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
    const seat = rope + 18, x0 = 150, x1 = 550;
    p.line([
        [
            350,
            20
        ],
        [
            x0 + 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
    p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
    const g = p.g;
    g.save();
    g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
    g.scale(k, k);
    bodySide(new Pen(g), o, {
        expr,
        mode: "swing",
        pose: kick,
        light,
        seed: 5,
        blink
    });
    g.restore();
    p.line([
        [
            350,
            20
        ],
        [
            x1 - 16,
            seat + 4
        ]
    ], "#a07a4c", 10);
};
export const fxNote = (p, kind, col = "#1f2a44")=>{
    p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
    p.stroke([
        [
            110,
            190
        ],
        [
            110,
            40
        ]
    ], 14);
    if (kind === 0) p.poly([
        [
            110,
            40
        ],
        [
            170,
            70
        ],
        [
            170,
            110
        ],
        [
            110,
            82
        ]
    ], col, 8);
    else {
        p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
        p.stroke([
            [
                186,
                160
            ],
            [
                186,
                20
            ]
        ], 14);
        p.poly([
            [
                110,
                40
            ],
            [
                186,
                20
            ],
            [
                186,
                50
            ],
            [
                110,
                70
            ]
        ], col, 8);
    }
};
export const fxBurst = (p, t, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230)=>{
    const c = 250, e = 1 - (1 - t) ** 3;
    for(let i = 0; i < rays; i++){
        const a = rad(i * 360 / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
        p.poly([
            [
                c + r0 * 0.5 * Math.cos(a + 0.18),
                c + r0 * 0.5 * Math.sin(a + 0.18)
            ],
            [
                c + ra * Math.cos(a),
                c + ra * Math.sin(a)
            ],
            [
                c + r0 * 0.5 * Math.cos(a - 0.18),
                c + r0 * 0.5 * Math.sin(a - 0.18)
            ]
        ], col, Math.max(3, 8 * (1 - t)));
    }
    if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};
export const fxSplash = (p, t)=>{
    const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
    const blue = "#bfe8ff", deep = "#6cc0f0";
    if (rise > 0.02) {
        const pts = [];
        for(let i = 0; i < 19; i++){
            const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
            pts.push([
                c - 330 + 660 * i / 18,
                size - 120 - h
            ]);
        }
        p.poly([
            ...pts,
            [
                c + 330,
                size - 90
            ],
            [
                c - 330,
                size - 90
            ]
        ], blue, 10);
        p.ell(c, size - 100, 360, 46, deep, 10);
    }
    for(let i = 0; i < 8; i++){
        const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
        if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
    }
};
export const fxPuff = (p, t)=>{
    for(let i = 0; i < 5; i++){
        const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
        p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
    }
};
export const fxStars = (p, t)=>{
    for(let i = 0; i < 4; i++){
        const a = t * Math.PI * 2 + i * Math.PI / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts = [];
        for(let k = 0; k < 10; k++){
            const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90);
            pts.push([
                x + r * Math.cos(b),
                y + r * Math.sin(b)
            ]);
        }
        p.poly(pts, "#ffd84a", 6);
    }
};
export const fxCreak = (p, t)=>{
    const j = 6 * Math.sin(t * 40);
    for (const a of [
        -30,
        0,
        30
    ]){
        const b = rad(a - 90);
        p.stroke([
            [
                150 + 70 * Math.cos(b) + j,
                230 + 70 * Math.sin(b)
            ],
            [
                150 + 100 * Math.cos(b) + 10 + j,
                230 + 100 * Math.sin(b)
            ],
            [
                150 + 130 * Math.cos(b) + j,
                230 + 130 * Math.sin(b)
            ]
        ], 10);
    }
};
export const fxRing = (p, t)=>{
    const g = p.g;
    for(let k = 0; k < 3; k++){
        const u = t - k * 0.22;
        if (u <= 0 || u >= 1) continue;
        g.beginPath();
        g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
        g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa";
        g.lineWidth = 9 * (1 - u) + 3;
        g.stroke();
    }
};
export const fxSign = (p)=>{
    const g = p.g, RED = "#d42f2f";
    p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
    p.poly(rrect(14, 14, 686, 506, 40), null, 14);
    p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(350, 300, 588, 470);
    g.strokeStyle = INK;
    g.lineWidth = 16;
    g.lineCap = "round";
    g.stroke();
    for (const x of [
        88,
        612
    ])p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
    for (const x of [
        150,
        278,
        406,
        534
    ]){
        p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);
        p.stroke([
            [
                x - 8,
                210
            ],
            [
                x + 34,
                262
            ],
            [
                x + 46,
                338
            ]
        ], 15, INK);
        p.stroke([
            [
                x + 6,
                210
            ],
            [
                x - 12,
                274
            ],
            [
                x - 36,
                336
            ]
        ], 15, INK);
        p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);
        p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
    }
    for (const [a, b] of [
        [
            [
                96,
                70
            ],
            [
                604,
                452
            ]
        ],
        [
            [
                604,
                70
            ],
            [
                96,
                452
            ]
        ]
    ]){
        p.stroke([
            a,
            b
        ], 58, "#ffffff");
        p.stroke([
            a,
            b
        ], 42, RED);
    }
};
export const fxCloud = (p, seed)=>{
    const blobs = [
        [
            150,
            190,
            80
        ],
        [
            250,
            150,
            105
        ],
        [
            360,
            160,
            95
        ],
        [
            450,
            195,
            70
        ],
        [
            300,
            210,
            90
        ]
    ];
    for (const [x, y, r] of blobs)p.ell(x + seed * 37 % 20 - 10, y, r, r * 0.8, "#ffffff", 0);
    p.ell(300, 235, 230, 40, "#ffffff", 0);
};
export const fxShadow = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 256);
    g.save();
    g.filter = "blur(9px)";
    const lg = g.createLinearGradient(0, 205, 0, 22);
    lg.addColorStop(0, mix(col, WHITE, 0.08));
    lg.addColorStop(0.55, mix(col, WHITE, 0.3));
    lg.addColorStop(1, mix(col, WHITE, 0.85));
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(40, 205);
    g.bezierCurveTo(36, 120, 46, 50, 64, 30);
    g.bezierCurveTo(82, 50, 92, 120, 88, 205);
    g.closePath();
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
};
export const fxContact = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.32,
            0.02
        ],
        [
            0.5,
            0.22
        ],
        [
            0.66,
            0.58
        ],
        [
            0.82,
            0.88
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
export const fxPlank = (p)=>{
    p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
    p.line([
        [
            40,
            46
        ],
        [
            150,
            44
        ],
        [
            270,
            50
        ]
    ], "#7d5234", 4);
    p.line([
        [
            60,
            62
        ],
        [
            200,
            64
        ],
        [
            284,
            60
        ]
    ], "#7d5234", 4);
    p.dot(36, 54, 5, INK);
    p.dot(284, 54, 5, INK);
};
export const fxDrum = (p)=>{
    p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
    p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
    p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
    p.line([
        [
            52,
            88
        ],
        [
            82,
            172
        ],
        [
            112,
            88
        ],
        [
            142,
            172
        ],
        [
            172,
            88
        ],
        [
            202,
            172
        ]
    ], INK, 6);
    p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};
export const fxBlob = (p, col)=>{
    const g = p.g;
    g.fillStyle = WHITE;
    g.fillRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [r, k] of [
        [
            0,
            0
        ],
        [
            0.5,
            0.04
        ],
        [
            0.64,
            0.18
        ],
        [
            0.76,
            0.42
        ],
        [
            0.87,
            0.72
        ],
        [
            0.95,
            0.92
        ],
        [
            1,
            1
        ]
    ])gr.addColorStop(r, mix(col, WHITE, k));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
};
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.angry = { eye: ["dot", "dot"], brow: [7, -5], mouth: "teeth" };
FACE.greedy = { eye: ["slit", "slit"], brow: [-2, 2], mouth: "smirk" };
FACE.bliss = { eye: ["happy", "happy"], brow: [-3, 2], mouth: "o" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  fazendeira: { tunic: "#5f86b8", apron: "#efe7d6", skin: "#f2c9a3", hair: "#7a4a2a", pants: "#4a3a32", hairStyle: "long", female: true },
  narrador: { tunic: "#e8483b", skin: "#f5c9a0", moustache: "#2b1d17", cap: "#2f6f8f" },
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true, hairStyle: "short" },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a", hairStyle: "side" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a", hairStyle: "long", female: true },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  irmao: { tunic: "#2f9a5a", skin: "#f7d2b4", hair: "#c9562a", hairStyle: "curly", pants: "#8a6a3a", shoe: "#c23a2a" },   // irmão mais novo (criança)
  pobre: { tunic: "#8a6a48", skin: "#eab58e", hair: "#4a3424", moustache: "#4a3424", patches: true, hairStyle: "spiky" },
  padeiro: { tunic: "#e2cfae", skin: "#f2bf96", cap: "#fbf8f2", apron: "#ffffff", stout: true, moustache: "#3a2414" },
  juiz: { tunic: "#30304a", toga: "#a5263a", skin: "#f3d6bb", beard: "#eeeae2", cap: "#23233a", stout: true },
  velha: { tunic: "#7d5a8c", skin: "#f1cfb1", hair: "#d9d4cc", dress: "#6f8f5a", hairStyle: "long", female: true },
  civD: { tunic: "#c9663a", skin: "#a8714d", hair: "#1e1714", hairStyle: "curly" },
  explorador: { tunic: "#cfae6e", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#5d6b3c", shoe: "#5a3a22" },
  tonico: { tunic: "#7a5232", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#ece4d0", shoe: "#3a2418", straps: true, gear: true },
  bia: { tunic: "#7a5232", skin: "#d9a57c", hair: "#2b1d17", pants: "#ece4d0", shoe: "#3a2418", straps: true, hairStyle: "ponytail", female: true, gear: true },
  soldado: { tunic: "#7a5232", skin: "#f1cfb1", hair: "#5a3b2a", hairStyle: "short", pants: "#ece4d0", shoe: "#3a2418", straps: true, gear: true },
  ferraz: { tunic: "#3f5a3a", skin: "#efc29c", hair: "#9a9a96", hairStyle: "side", beard: "#a8a8a2", stout: true, pants: "#2a2a2e", shoe: "#111111", straps: true },
  lucio: { tunic: "#6b3c8f", skin: "#f3d6bb", hair: "#efece6", hairStyle: "bald", beard: "#f4f1ea", pants: "#6b3c8f", shoe: "#5a3a22", apron: "#e6d9b0" },
  gigante: { tunic: "#e8b48e", skin: "#e8b48e", hair: "#6a4a32", hairStyle: "short", pants: "#e8b48e", shoe: "#d29a74", naked: true },
  gigante2: { tunic: "#d6a07a", skin: "#d6a07a", hair: "#2b211c", hairStyle: "side", pants: "#d6a07a", shoe: "#c08a64", naked: true, stout: true },
  gigante3: { tunic: "#f0c8a8", skin: "#f0c8a8", hair: "#b07a3a", hairStyle: "curly", pants: "#f0c8a8", shoe: "#d8a888", naked: true },
  joao: { tunic: "#f2c84b", skin: "#f2c09a", hair: "#2b1d17", hairStyle: "spiky", pants: "#3f5f86", shoe: "#c0392f" },
  pedro: { tunic: "#4f7fb8", skin: "#f5d0b0", hair: "#c9742e", hairStyle: "curly", pants: "#6a5a4a", shoe: "#2a2a2e" },
  rocha: { tunic: "#7a8a5a", skin: "#f1cfb1", hair: "#a8a098", apron: "#c9b48a", pants: "#5a4a3a", shoe: "#5a3a22", hairStyle: "long", female: true },
  takeshi: { tunic: "#2f4f7f", skin: "#efc8a0", hair: "#1e1714", hairStyle: "side", pants: "#e8e2d4" },
  mineiro: { tunic: "#e8903a", skin: "#c99067", hair: "#1e1714" },
  marido: { tunic: "#8a5a3a", skin: "#efc29c", hair: "#3a2a1e", apron: "#3f5f86", hairStyle: "short" },
  vizA: { tunic: "#5d8a3a", skin: "#e9b98f", hair: "#3a2a1e", stout: true, hairStyle: "curly" },
  vizB: { tunic: "#c9663a", skin: "#f3d0b0", hair: "#9a8a78", beard: "#b9a48a", hairStyle: "bald" },
  cientista: { tunic: "#f4f2ec", skin: "#f3d6bb", hair: "#cfcac2", beard: "#e8e4dc", hairStyle: "bald" },
  cientista2: { tunic: "#eef0f2", skin: "#d9a57c", hair: "#1e1714", hairStyle: "side" },
  mergulhador: { tunic: "#2f5f9f", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#2f5f9f", shoe: "#f2c84b" },   // Tonico mergulhador
  astronauta: { tunic: "#f2f4f8", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#d8dce4", shoe: "#8a909a" },   // Tonico astronauta
  randy: { tunic: "#c8302f", skin: "#f2c9a3", hair: "#6a4426", hairStyle: "side", pants: "#2f4a6f", shoe: "#f4f4f4" },   // Randy Gardner, 17 anos (1963)
  praia: { tunic: "#2fa0d8", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#e8483b", shoe: "#f2c09a" },   // Tonico de praia
  turista: { tunic: "#2fa0d8", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#c8a86a", shoe: "#5a3a22" },   // Tonico turista
  guarda: { tunic: "#6a7a4a", skin: "#e9b98f", hair: "#6a4a2a", hairStyle: "short", pants: "#4a4a3a", shoe: "#3a2a1e", moustache: "#5a3a22", stout: true },   // guarda-parque
  atleta: { tunic: "#e8483b", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#2a3a5a", shoe: "#f4f4f4" },   // Tonico no jogo
  natal: { tunic: "#2f8a4a", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#3f5f86", shoe: "#3a2418" },   // Tonico de suéter de Natal
  tonicoPij: { tunic: "#7fa8d8", skin: "#f2c09a", hair: "#3a2418", hairStyle: "spiky", pants: "#7fa8d8", shoe: "#c23a2a", patches: false },   // Tonico de pijama
};
/** hand props drawn on the card at the hand point (hx,hy). u = head units. */
const PROP = {
  sorvete: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy);
    p.poly([[-14 * u, -6 * u], [14 * u, -6 * u], [0, 34 * u]], '#d8a050', 1.8 * u); for (let k = 0; k < 4; k++) p.stroke([[(-10 + k * 6) * u, -4 * u], [(-2 + k * 4) * u, 20 * u]], 1 * u, '#a8783a');
    p.ell(0, -14 * u, 16 * u, 13 * u, '#f8c8d8', 1.8 * u); p.ell(-6 * u, -24 * u, 11 * u, 9 * u, '#fff3d6', 1.6 * u); p.dot(4 * u, -30 * u, 4 * u, '#e8483b'); g.restore(); },
  clipboard: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy); g.rotate(o.toolRot ?? -0.15);
    p.poly(rrect(-20 * u, -34 * u, 20 * u, 18 * u, 3 * u), '#b8864a', 1.8 * u); p.poly(rrect(-16 * u, -28 * u, 16 * u, 14 * u, 2 * u), '#fbf8ee', 1.2 * u);
    for (let k = 0; k < 5; k++) p.stroke([[-11 * u, (-20 + k * 7) * u], [11 * u, (-20 + k * 7) * u]], 1.2 * u, '#7a8aa8'); p.poly(rrect(-8 * u, -38 * u, 8 * u, -30 * u, 2 * u), '#9aa0a8', 1.2 * u); g.restore(); },
  ball: (p, hx, hy, u, o) => { p.ell(hx, hy - 10 * u, 17 * u, 17 * u, '#e8742a', 2 * u); p.stroke([[hx - 17 * u, hy - 10 * u], [hx + 17 * u, hy - 10 * u]], 1.4 * u); p.stroke([[hx, hy - 27 * u], [hx, hy + 7 * u]], 1.4 * u); },
  grapple: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy); g.rotate(o.toolRot ?? -0.2);
    p.poly(rrect(-6 * u, -4 * u, 34 * u, 8 * u, 2 * u), '#8d939c', 1.8 * u); p.poly(rrect(-4 * u, 4 * u, 4 * u, 22 * u, 2 * u), '#4a3424', 1.6 * u); p.band([[34 * u, 2 * u], [44 * u, 2 * u]], '#5a6068', 4 * u, 1 * u);
    p.poly([[44 * u, 2 * u], [52 * u, -6 * u], [50 * u, 2 * u], [52 * u, 10 * u]], '#c9ccd2', 1.4 * u); g.restore(); },
  shovel: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy); g.rotate(o.toolRot ?? 0.3);
    p.band([[0, -40 * u], [0, 70 * u]], "#9a6a3a", 5 * u, 1.6 * u, "round"); p.poly([[-14 * u, 66 * u], [14 * u, 66 * u], [12 * u, 96 * u], [0, 104 * u], [-12 * u, 96 * u]], "#9aa0a8", 2.4 * u); g.restore(); },
  drill: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy); g.rotate(o.toolRot ?? 0);
    p.poly([[-26 * u, -10 * u], [26 * u, -10 * u], [22 * u, 40 * u], [-22 * u, 40 * u]], "#e8c23a", 2.4 * u); p.band([[-30 * u, -12 * u], [30 * u, -12 * u]], "#3a3a3a", 6 * u, 1.6 * u, "round");
    p.band([[0, 40 * u], [0, 95 * u]], "#bfc4ca", 6 * u, 1.6 * u); p.poly([[-5 * u, 95 * u], [5 * u, 95 * u], [0, 108 * u]], "#bfc4ca", 1.6 * u);
    if (o.shake) for (const s of [-1, 1]) p.stroke([[s * 34 * u, 70 * u], [s * 46 * u, 80 * u]], 2.4 * u); g.restore(); },
  lupa: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy); g.rotate(o.toolRot ?? -0.5);
    p.band([[0, 0], [0, -46 * u]], '#6a3f22', 9 * u, 2.2 * u, 'round'); p.ell(0, -84 * u, 40 * u, 40 * u, '#5a5f6a', 3 * u); p.ell(0, -84 * u, 32 * u, 32 * u, 'rgba(190,230,255,.55)', 0); p.ell(-10 * u, -96 * u, 9 * u, 6 * u, 'rgba(255,255,255,.85)', 0); g.restore(); },
  sandwich: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy - 4 * u); g.rotate(-0.2);
    const toast = o.toast; p.ell(0, -8 * u, 24 * u, 9 * u, toast ? "#9a5a22" : "#e0b070", 2 * u); p.stroke([[-22 * u, -1 * u], [22 * u, -1 * u]], 4 * u, "#7ab04a"); p.stroke([[-20 * u, 3 * u], [20 * u, 3 * u]], 3 * u, "#d24a3a"); p.ell(0, 9 * u, 24 * u, 8 * u, toast ? "#9a5a22" : "#e0b070", 2 * u);
    if (toast) for (const d of [-8, 4]) p.stroke([[d * u, -30 * u], [d * u + 6 * u, -46 * u], [d * u, -60 * u]], 2 * u, "#9a9a9a"); g.restore(); },
  bucket: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy + 10 * u); p.stroke([[-18 * u, 0], [0, -22 * u], [18 * u, 0]], 2 * u); p.poly([[-20 * u, 0], [20 * u, 0], [15 * u, 34 * u], [-15 * u, 34 * u]], "#9aa0a8", 2.4 * u); p.ell(0, 2 * u, 18 * u, 5 * u, "#6a8fb0", 1.4 * u); g.restore(); },
  camera: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy - 6 * u); g.rotate(o.toolRot ?? 0); p.poly(rrect(-22 * u, -15 * u, 22 * u, 15 * u, 4 * u), '#2a2a2e', 2 * u); p.ell(4 * u, 0, 11 * u, 11 * u, '#6a7a8a', 2 * u); p.ell(4 * u, 0, 6 * u, 6 * u, '#1a2a3a', 0); p.poly(rrect(-18 * u, -20 * u, -8 * u, -15 * u, 1 * u), '#2a2a2e', 1.4 * u); p.dot(-14 * u, -9 * u, 2.5 * u, '#e8483b'); g.restore(); },
  phone: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy - 6 * u); p.poly(rrect(-9 * u, -16 * u, 9 * u, 16 * u, 3 * u), "#2a2a2e", 2 * u); p.poly(rrect(-6 * u, -12 * u, 6 * u, 10 * u, 2 * u), "#9fd4ff", 0); g.restore(); },
  meat: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy - 6 * u); g.rotate(o.meatRot ?? -0.5);
    if (o.bite) { p.ell(10 * u, 0, 26 * u, 20 * u, "#c0392f", 3 * u); p.ell(28 * u, -6 * u, 11 * u, 11 * u, "#f3e3c2", 0); p.ell(32 * u, 6 * u, 9 * u, 9 * u, "#f3e3c2", 0); }
    else p.ell(12 * u, 0, 28 * u, 21 * u, "#c0392f", 3 * u);
    p.stroke([[-2 * u, -8 * u], [20 * u, -14 * u]], 3 * u, "#ef8a7e");
    p.band([[-14 * u, 0], [-34 * u, 0]], "#f6f0e2", 7 * u, 2 * u, "round");
    p.ell(-38 * u, -6 * u, 6 * u, 6 * u, "#f6f0e2", 2 * u); p.ell(-38 * u, 6 * u, 6 * u, 6 * u, "#f6f0e2", 2 * u); g.restore(); },
  jar: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy - 22 * u);
    const jp = rrect(-17 * u, -24 * u, 17 * u, 24 * u, 7 * u); p.poly(jp, "rgba(205,235,245,0.75)", 3 * u);
    p.ell(0, 8 * u, 11 * u, 9 * u, "#c0392f", 2 * u); p.stroke([[-6 * u, 4 * u], [5 * u, 2 * u]], 2 * u, "#ef8a7e");
    p.poly(rrect(-19 * u, -31 * u, 19 * u, -22 * u, 2 * u), "#b08a4a", 2.4 * u);
    p.stroke([[-11 * u, -16 * u], [-11 * u, 14 * u]], 3 * u, "#ffffffcc"); g.restore(); },
  bread: (p, hx, hy, u, o) => { const g = p.g; g.save(); g.translate(hx, hy - 4 * u); g.rotate(-0.35);
    p.ell(0, 0, 30 * u, 13 * u, "#c98a3e", 3.2 * u); if (o.bite) p.ell(-27 * u, -4 * u, 9 * u, 9 * u, "#f3e3c2", 0);
    for (const d of [-14, 0, 14]) p.stroke([[d * u - 5 * u, -8 * u], [d * u + 5 * u, 6 * u]], 2.4 * u, "#8a5222"); g.restore(); },
  purse: (p, hx, hy, u, o) => { const g = p.g, dx = (o.holdDx || 0) * u, dy = (o.holdDy || 0) * u; g.save(); g.translate(hx + dx, hy + 14 * u + dy); g.rotate((o.holdRot || 0));
    const sack = [[-15 * u, -10 * u], [15 * u, -10 * u], [21 * u, 8 * u], [15 * u, 22 * u], [-15 * u, 22 * u], [-21 * u, 8 * u]];
    p.poly(sack, "#8a5a2e", 3 * u); p.stroke([[-9 * u, -10 * u], [-13 * u, -20 * u]], 3 * u); p.stroke([[9 * u, -10 * u], [13 * u, -20 * u]], 3 * u);
    p.band([[-15 * u, -9 * u], [15 * u, -9 * u]], "#d9a845", 4 * u, 1.4 * u, "round");
    p.ell(-4 * u, -14 * u, 6 * u, 3.5 * u, "#f2c84b", 1.6 * u); p.ell(5 * u, -15 * u, 6 * u, 3.5 * u, "#f2c84b", 1.6 * u); g.restore(); },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** cartoon hair (front view): soft cap with tufted fringe, NO dark band across the forehead. styles: short, spiky, bun, curly, long, side, bald */
const drawHair = (p, style, col, H, cx, hc, light, facing, u, behind) => {
  const dark = mul(col, [0.72, 0.7, 0.75]), ow = 4.2 * u, A = H.a * 1.1, B = H.b * 1.1;   // mais volume
  if (behind) { if (style === 'long') { const bp = [[cx - A * 0.98, hc - 0.2 * B], [cx - A * 1.08, hc + 0.8 * B], [cx - A * 1.28, hc + 1.75 * B], [cx - A * 0.7, hc + 1.95 * B], [cx + A * 0.7, hc + 1.95 * B], [cx + A * 1.28, hc + 1.75 * B], [cx + A * 1.08, hc + 0.8 * B], [cx + A * 0.98, hc - 0.2 * B]]; p.shadedFill(bp, col, dark, light, A, 0.3); p.poly(bp, null, ow); for (const sd of [-1, 1]) p.stroke([[cx + sd * A * 0.8, hc + 0.4 * B], [cx + sd * A * 0.85, hc + 1.6 * B]], 2 * u, dark); }
    if (style === 'ponytail') { const sd = -(facing || 1), px = cx + sd * A * 0.95; const pt = [[px, hc - 0.6 * B], [px + sd * 0.45 * A, hc - 0.2 * B], [px + sd * 0.5 * A, hc + 0.9 * B], [px + sd * 0.15 * A, hc + 1.5 * B], [px - sd * 0.05 * A, hc + 0.6 * B]]; p.shadedFill(pt, col, dark, light, A, 0.3); p.poly(pt, null, ow); p.ell(px + sd * 0.05 * A, hc - 0.5 * B, 0.13 * A, 0.1 * B, '#d0304a', 2.4 * u); }
    if (style === 'bun') { p.ell(cx, hc - B * 1.02, 0.36 * A, 0.3 * B, col, ow); p.ell(cx - 0.08 * A, hc - B * 1.08, 0.12 * A, 0.07 * B, mul(col, [1.15, 1.15, 1.15]), 0); }
    return; }
  if (style === 'bald') { for (const sd of [-1, 1]) p.ell(cx + sd * 0.92 * H.a, hc - 0.05 * B, 0.2 * A, 0.32 * B, col, 3 * u); return; }
  const sk = facing * 0.12 * A, cut = hc - (style === 'long' ? 0.42 : style === 'side' ? 0.28 : 0.36) * B;
  const pts = [];
  const a0 = Math.PI + 0.32, a1 = 2 * Math.PI - 0.32;
  for (let i = 0; i <= 28; i++) { const a = a0 + i / 28 * (a1 - a0); pts.push([cx + Math.cos(a) * A, hc + Math.sin(a) * B * 1.02]); }
  // side drops (sideburns) for long/side/short
  const drop = style === 'long' ? 0.3 : style === 'curly' ? 0.25 : 0.12;
  if (drop > 0.2) pts.push([cx + A * 0.99, hc + drop * B]); pts.push([cx + A * 0.86, cut + 0.06 * B]);
  // fringe: rounded tufts from right to left
  const n = style === 'spiky' ? 7 : 6;   // franja com mais mechas
  for (let k = n; k >= 0; k--) { const t = k / n, x = cx + sk + (t - 0.5) * 1.64 * A, slant = style === 'side' ? (t - 0.5) * 0.3 * B * (facing || 1) : 0;
    pts.push([x, cut + slant + (k % 2 ? 0.24 : 0.02) * B + (k === Math.floor(n / 2) ? 0.06 * B : 0)]); }
  pts.push([cx - A * 0.86, cut + 0.06 * B]); if (drop > 0.2) pts.push([cx - A * 0.99, hc + drop * B]);
  if (style === 'spiky') { const top = []; for (let k = 0; k < 5; k++) { const a = Math.PI * (1.15 + k * 0.175); top.push([cx + Math.cos(a) * A * 0.9, hc + Math.sin(a) * B * 0.9], [cx + Math.cos(a + 0.09) * A * 1.25, hc + Math.sin(a + 0.09) * B * 1.25]); } p.poly([...top, [cx + A * 0.5, hc - 0.5 * B], [cx - A * 0.5, hc - 0.5 * B]], col, ow); }
  if (style === 'curly') for (let k = 0; k < 9; k++) { const a = Math.PI * (1.0 + k / 8); p.ell(cx + Math.cos(a) * A * 0.98, hc + Math.sin(a) * B * 0.98, 0.2 * A, 0.18 * B, col, ow * 0.8); }
  p.shadedFill(pts, col, mul(col, [0.8, 0.78, 0.84]), light, H.a, 0.35);
  p.stroke(pts.slice(0, 29), ow, INK);
  p.stroke(pts.slice(28), 1.6 * u, dark);   // fringe edge: thin, soft — no band
  if (style === 'long') { p.stroke([[cx + sk * 0.3, hc - 1.02 * B], [cx + sk * 0.3 + 2 * u, cut + 0.05 * B]], 2 * u, dark); for (const sd of [-1, 1]) for (let k = 1; k <= 3; k++) p.stroke([[cx + sd * A * (0.15 + k * 0.2), hc - 0.9 * B + k * 0.1 * B], [cx + sd * A * (0.25 + k * 0.2), cut]], 1.4 * u, dark); }
  // brilho do cabelo: faixa curva clara + reflexo menor, e fios escuros que dão direção
  const shine = mix(col, '#ffffff', 0.38), arcP = (r0, a0_, a1_, k = 10) => { const o = []; for (let i = 0; i <= k; i++) { const a = a0_ + i / k * (a1_ - a0_); o.push([cx + sk * 0.4 + Math.cos(a) * A * r0, hc + Math.sin(a) * B * r0]); } return o; };
  p.stroke(arcP(0.78, Math.PI * 1.22, Math.PI * 1.48), 5 * u, shine); p.stroke(arcP(0.78, Math.PI * 1.55, Math.PI * 1.63), 4 * u, shine);
  if (style !== 'long') for (let k = 0; k < 4; k++) { const x0 = cx + sk + (k - 1.5) * 0.32 * A; p.stroke([[x0 + 0.06 * A, hc - 0.95 * B], [x0 - 0.04 * A, hc - 0.7 * B], [x0 + 0.02 * A, cut + 0.02 * B]], 1.5 * u, dark); }
};
/** mitten hand (skin) with thumb, drawn over held props */
const hand = (p, hx, hy, u, skin, dirx = 1) => { p.ell(hx, hy, 7.2 * u, 7.2 * u, skin, 2.2 * u); p.ell(hx + dirx * 5.5 * u, hy - 4.5 * u, 3.2 * u, 3.6 * u, skin, 1.8 * u); };
/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  if (opts.rope) { p.band([[cx, -60], [cx, 1060]], "#c9a24a", 7 * u, 1.6 * u, "butt"); for (let y = -40; y < 1060; y += 22 * u) p.stroke([[cx - 3 * u, y], [cx + 3 * u, y + 10 * u]], 1.2 * u, "#8a6a2a"); }   // corda presa nas mãos (desenhada no próprio cartão: sempre alinhada)
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.band(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), O.pants || legCol, 9.2 * u, 1.6 * u, "round");   // pernas mais cheias (antes pareciam palitos)
    if (O.straps) { p.band([[fx + side * 1 * u, fy - 0.34 * HH], [fx, fy - 4 * u]], '#3a2416', 8.4 * u, 1.4 * u, 'butt'); p.stroke([[fx - 4 * u, fy - 0.3 * HH], [fx + 4 * u, fy - 0.3 * HH]], 1.4 * u, '#6a4a2e'); }
    { const kx = (hx + fx) / 2 + side * 2 * u, ky = (hipY + fy) / 2; p.arc(kx, ky, 3.2 * u, 2.2 * u, side > 0 ? 200 : 200, 340, 1.2 * u, mul(O.pants || legCol, [0.75, 0.72, 0.72])); }
    const shoe = O.shoe || (O.helmet ? LEATHER : "#3a2a22");
    p.ell(fx + side * 5 * u, fy - 1 * u, 11 * u, 6 * u, shoe, 1.8 * u, 180, 360); p.stroke([[fx + side * 5 * u - 11 * u, fy - 1 * u], [fx + side * 5 * u + 11 * u, fy - 1 * u]], 3.4 * u, INK); p.stroke([[fx + side * 5 * u - 9.5 * u, fy - 1 * u], [fx + side * 5 * u + 9.5 * u, fy - 1 * u]], 1.4 * u, '#d8cbb8');
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  if (O.hair && !helmet && ['long', 'ponytail'].includes(O.hairStyle)) { p.rot = null; drawHair(p, O.hairStyle, O.hair, H, cx, hc, light, facing, u, true); }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b;
  let tp = blobPts(tcx, tcy, T);
  const fem = O.female && !O.straps;
  if (fem) { const top = chin + 0.1 * HH, bot = torsoBot + 0.04 * HH, H2 = bot - top, half = (k) => { // k 0 (top) .. 1 (bottom)
      const sh = 0.78, wa = O.straps ? 0.64 : 0.58, hi = O.straps ? 0.86 : 1.04; return T.a * (k < 0.12 ? sh * (0.55 + 0.45 * Math.sin(k / 0.12 * Math.PI / 2)) : k < 0.5 ? sh + (wa - sh) * Math.sin((k - 0.12) / 0.38 * Math.PI / 2) : k < 0.85 ? wa + (hi - wa) * Math.sin((k - 0.5) / 0.35 * Math.PI / 2) : hi * Math.cos((k - 0.85) / 0.15 * Math.PI / 2 * 0.9)); };
    const L = [], Rr = []; for (let i = 0; i <= 30; i++) { const k = i / 30, y = top + k * H2, w = Math.max(half(k), 0.05 * T.a); Rr.push([tcx + w, y]); L.push([tcx - w, y]); }
    tp = [...Rr, ...L.reverse()]; }
  const S = (side) => fem ? [tcx + side * 0.56 * T.a, chin + 0.24 * HH] : [tcx + side * 0.8 * T.a, chin + 0.14 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "grip": { const hi = opts.gripHi === (side < 0 ? "L" : "R") ? 0.16 * HH : 0; return { pts: [s, [cx + side * (H.a * 1.12), hc - 0.05 * HH - hi * 0.4], [cx + side * 7 * u, hc - H.b - 0.18 * HH - hi]], front: true }; }   // agarrado na corda acima da cabeça (mão alta alterna)
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      case "hold": return { pts: [s, [X(8), s[1] + 0.42 * HH], [tcx + side * 0.28 * T.a, s[1] + 0.5 * HH]], front: true };
      case "give": return { pts: [s, [X(30), s[1] + 0.3 * HH], [X(64), s[1] + 0.22 * HH]], front: false };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    const cp = curve(a.pts[0], a.pts[1], a.pts[2]), sleeve = mix(O.tunic, "#000000", 0.08);
    p.band(cp, sleeve, 7 * u, 1.7 * u, "round");
    { const [sx, sy] = a.pts[0], [nx, ny] = cp[2], dx = nx - sx, dy = ny - sy, l = Math.hypot(dx, dy) || 1; // seamless shoulder: cover the seam with sleeve colour, inside the body
      p.ell(sx - dx / l * 2 * u, sy - dy / l * 2 * u, 6.2 * u, 6.2 * u, sleeve, 0); p.ell(sx + dx / l * 2 * u, sy + dy / l * 2 * u, 4.6 * u, 4.6 * u, sleeve, 0); }
    const [hx, hy] = a.pts[2], dirx = Math.sign(hx - cx) || 1;
    const holds = (opts.holdL && a === arms[0]) || (opts.holdR && a === arms[1]);
    if (holds) hand(p, hx, hy, u, skin, -dirx);   // palm + thumb behind the object
    if (opts.holdL && a === arms[0]) PROP[opts.holdL](p, hx, hy, u, opts);
    if (opts.holdR && a === arms[1]) PROP[opts.holdR](p, hx, hy, u, opts);
    if (holds) { const fp = []; for (let i = 0; i <= 12; i++) { const t = -0.5 + i / 12; fp.push([hx + dirx * 1.5 * u + Math.cos(t * 2.4) * 6.2 * u * -dirx * 0.2 + t * 2 * u, hy - 1 * u + t * 11 * u]); }
      p.band(fp, skin, 5.4 * u, 1.8 * u, 'round'); for (const t of [-0.17, 0.17]) p.stroke([[hx - 2.5 * u, hy - 1 * u + t * 11 * u], [hx + 2.5 * u, hy - 1 * u + t * 11 * u]], 1.1 * u, mul(skin, [0.7, 0.6, 0.55])); }
    if (opts.holdBoth && a === arms[1]) { const [lx, ly] = arms[0].pts[2]; PROP[opts.holdBoth](p, (lx + hx) / 2, (ly + hy) / 2, u, opts); hand(p, lx, ly, u, skin, -1); }
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.band([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], skin, 3.4 * u, 1.6 * u, "round"); }
    if (!holds) hand(p, hx, hy, u, skin, a.thumb ? 0 : dirx);
    if (a.thumb) p.band([[hx, hy - 3 * u], [hx + dirx * 3 * u, hy - 14 * u]], skin, 4 * u, 1.6 * u, "round");
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress && O.armor) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  if (fem) { const nk = [[tcx - 0.17 * T.a, chin - 0.12 * HH], [tcx + 0.17 * T.a, chin - 0.12 * HH], [tcx + 0.2 * T.a, chin + 0.16 * HH], [tcx - 0.2 * T.a, chin + 0.16 * HH]]; p.poly(nk, mul(skin, [0.92, 0.88, 0.86]), 1.8 * u); }
  if (O.gear) for (const sd of [-1, 1]) { const gx = tcx + sd * 0.92 * T.a, gy = torsoBot - 0.06 * HH, MT = '#5c626b';
    const cs = [[gx - sd * 6 * u, gy - 7 * u], [gx + sd * 26 * u, gy - 9 * u], [gx + sd * 30 * u, gy - 3 * u], [gx + sd * 26 * u, gy + 5 * u], [gx - sd * 6 * u, gy + 6 * u]];
    p.gradFill(cs, '#7d838c', MT, light); p.poly(cs, null, 1.8 * u); for (const k of [6, 16]) p.dot(gx + sd * k * u, gy - 1 * u, 1.3 * u, '#c9ccd2');
    p.band([[gx + sd * 29 * u, gy - 3 * u], [gx + sd * 36 * u, gy - 6 * u]], '#3a3e44', 3 * u, 1 * u, 'round');
    if (opts.hookFire && sd === (opts.hookFire > 0 ? 1 : -1)) { const ex = gx + sd * 150 * u, ey = gy - 230 * u; p.stroke([[gx + sd * 36 * u, gy - 6 * u], [ex, ey]], 1.6 * u, '#e8e2d4'); p.poly([[ex, ey], [ex - sd * 4 * u, ey - 14 * u], [ex + sd * 8 * u, ey - 8 * u]], '#9aa0a8', 1.2 * u); } }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      if (fem) p.ell(tcx, chin + 0.11 * HH, 0.24 * T.a, 0.07 * HH, mul(skin, [0.92, 0.88, 0.86]), 1.6 * u, 0, 180);
      else p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
      if (O.patches) { p.poly(rrect(tcx - 0.62 * T.a, chin + 0.3 * HH, tcx - 0.22 * T.a, chin + 0.62 * HH, 2 * u), "#a8865c", 1.6 * u);
        p.poly(rrect(tcx + 0.25 * T.a, chin + 0.62 * HH, tcx + 0.62 * T.a, chin + 0.88 * HH, 2 * u), "#6d5236", 1.6 * u);
        for (let i = 0; i < 4; i++) p.stroke([[tcx - 0.6 * T.a + i * 0.12 * T.a, chin + 0.28 * HH], [tcx - 0.6 * T.a + i * 0.12 * T.a, chin + 0.33 * HH]], 1.2 * u); }
    }
  });
  p.clip(tp, () => { const fc = mul(O.tunic, [0.8, 0.78, 0.82]); if (!O.naked) { p.arc(tcx - 0.5 * T.a, torsoBot - 0.45 * HH, 0.3 * T.a, 0.08 * HH, 200, 300, 1.6 * u, fc); p.arc(tcx + 0.45 * T.a, torsoBot - 0.6 * HH, 0.25 * T.a, 0.07 * HH, 230, 330, 1.6 * u, fc);
    if (!O.female && !O.straps) p.poly([[tcx - 0.12 * T.a, chin + 0.02 * HH], [tcx - 0.42 * T.a, chin + 0.02 * HH], [tcx - 0.16 * T.a, chin + 0.3 * HH]], mul(O.tunic, [1.12, 1.12, 1.12]), 1.4 * u),
    p.poly([[tcx + 0.12 * T.a, chin + 0.02 * HH], [tcx + 0.42 * T.a, chin + 0.02 * HH], [tcx + 0.16 * T.a, chin + 0.3 * HH]], mul(O.tunic, [1.12, 1.12, 1.12]), 1.4 * u); } });
  if (O.straps) p.clip(tp, () => { const jy = chin + 0.5 * HH; p.poly([[tcx - 1.6 * T.a, jy], [tcx + 1.6 * T.a, jy - 0.03 * HH], [tcx + 1.6 * T.a, torsoBot + 0.2 * HH], [tcx - 1.6 * T.a, torsoBot + 0.2 * HH]], '#ece4d0', 0); p.stroke([[tcx - 1.6 * T.a, jy], [tcx + 1.6 * T.a, jy - 0.03 * HH]], 2.2 * u, mul(O.tunic, [0.7, 0.7, 0.7])); });
  if (O.straps) p.clip(tp, () => { const BL = '#3a2416', BK = '#c9a24a';
    const fTop = chin + 0.1 * HH, fBot = torsoBot + 0.04 * HH, beltY = torsoBot - 0.2 * HH, chestY = chin + 0.41 * HH;
    const xs = [0.42, 0.48, 0.5];
    for (const sd of [-1, 1]) p.band([[tcx + sd * xs[0] * T.a, chin + 0.02 * HH], [tcx + sd * xs[1] * T.a, chestY], [tcx + sd * xs[2] * T.a, beltY]], BL, 0.03 * HH, 0.9 * u);
    p.band([[tcx - 0.95 * T.a, chestY + 0.01 * HH], [tcx + 0.95 * T.a, chestY]], BL, 0.026 * HH, 0.8 * u);
    p.band([[tcx - 1.05 * T.a, beltY], [tcx + 1.05 * T.a, beltY]], BL, 0.045 * HH, 1 * u);
    for (const sd of [-1, 1]) p.poly(rrect(tcx + sd * xs[1] * T.a - 3.5 * u, chestY - 0.04 * HH, tcx + sd * xs[1] * T.a + 3.5 * u, chestY + 0.04 * HH, 1.2 * u), BK, 1 * u);
    p.poly(rrect(tcx - 6 * u, beltY - 0.04 * HH, tcx + 6 * u, beltY + 0.04 * HH, 1.5 * u), BK, 1.2 * u); });
  p.inkRing(tp, ow, thick);
  for (const a of arms) if (!a.front) drawArm(a);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet && !['long', 'ponytail'].includes(O.hairStyle)) drawHair(p, O.hairStyle || 'short', O.hair, H, cx, hc, light, facing, u, true);
  if (!helmet) for (const sd of [-1, 1]) { const ex = cx + sd * H.a * 0.97, ey = hc + 4 * u; p.ell(ex, ey, 9 * u, 12 * u, skin, ow * 0.7); p.arc(ex + sd * 1 * u, ey, 4 * u, 6 * u, sd > 0 ? -70 : 110, sd > 0 ? 70 : 250, 1.4 * u, mul(skin, [0.75, 0.62, 0.58])); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.clip(hp, () => { const g = p.g; g.save(); g.globalAlpha = 0.16; p.ell(cx - Math.cos(light) * H.a * 0.55, hc - Math.sin(light) * H.b * 0.55, H.a * 0.95, H.b * 1.05, mul(skin, [0.55, 0.42, 0.42]), 0); g.restore();
    g.save(); g.globalAlpha = 0.12; p.ell(cx + Math.cos(light) * H.a * 0.3, hc + Math.sin(light) * H.b * 0.35, H.a * 0.45, H.b * 0.35, '#ffffff', 0); g.restore(); });
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) drawHair(p, O.hairStyle || 'short', O.hair, H, cx, hc, light, facing, u, false);
  if (opts.hardhat) { const hy = hc - H.b * 0.32, hw = H.a * 1.12; const dome = []; for (let i = 0; i <= 24; i++) { const t = Math.PI + i / 24 * Math.PI; dome.push([cx + Math.cos(t) * hw, hy + Math.sin(t) * H.b * 0.95]); }
    p.shadedFill(dome, '#ffcc22', '#d99a10', light, hw, 0.35); p.poly(dome, null, ow); p.stroke([[cx, hy - H.b * 0.93], [cx, hy]], 3 * u, '#d99a10');
    p.poly([[cx - hw * 1.18, hy], [cx + hw * 1.18, hy], [cx + hw * 1.1, hy + 7 * u], [cx - hw * 1.1, hy + 7 * u]], '#e8b81a', ow * 0.8);
    p.poly(rrect(cx - 12 * u, hy - 30 * u, cx + 12 * u, hy - 10 * u, 4 * u), '#7a7a80', 2 * u); p.ell(cx, hy - 20 * u, 7 * u, 7 * u, '#fff6c0', 1.6 * u); }
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  for (const sd of [-1, 1]) { const g = p.g; g.save(); g.globalAlpha = 0.28; p.ell(cx + 7 * u * facing + sd * 27 * u, hc + 12 * u, 8 * u, 5 * u, "#ff7a6a", 0); g.restore(); }
  LIPCOL = O.female ? '#b8324e' : null;
  TALK = opts.talk || 0;
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  TALK = 0;
  LIPCOL = null;
  if (!O.beard) { const nx = cx + 9 * u * facing; p.arc(nx, hc + 9 * u, 4 * u, 3 * u, 20, 160, 2 * u, mul(skin, [0.65, 0.5, 0.45])); }
  if (O.female) { const fx = cx + 7 * u * facing; for (const sd of [-1, 1]) { const ex = fx + sd * 13 * u, ey = hc - 6 * u; for (let k = 0; k < 3; k++) p.stroke([[ex + sd * (4 + k * 3) * u, ey - (3 - k) * u], [ex + sd * (8 + k * 4) * u, ey - (8 - k * 1.5) * u]], 2 * u); }
  }
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

/** single feather drifting */
export const fxFeather = (p) => { p.poly([[300, 380], [330, 470], [305, 640], [275, 470]], "#2f282b", 8); p.stroke([[302, 400], [303, 630]], 4, "#6a6064"); };
/** small cartoon splash of soap water */
export const fxSoap = (p, t) => { const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t);
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 8), r = 80 + 260 * t; p.ell(300 + Math.cos(a) * r, 700 + Math.sin(a) * r * 1.2 + 300 * t * t, 26 - 10 * t, 34 - 10 * t, "#efe4c0", 8); }
  g.restore(); };

/** yellow hard hat with lamp (drawn on its own card, placed on the head) */
export const fxHelmet = (p) => { p.ell(300, 560, 150, 30, "#e8b81a", 10); p.ell(300, 540, 115, 95, "#ffcc22", 10, 180, 360); p.stroke([[300, 448], [300, 540]], 10, "#e8b81a"); p.ell(300, 500, 28, 24, "#fff6c0", 8); };
/** title-ish sparkle / impact star */
export const fxStar = (p, t) => { const g = p.g; g.save(); g.globalAlpha = 1 - t; const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = (i % 2 ? 90 : 220) * (0.6 + t * 0.6); pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); } p.poly(pts, "#fff3b0", 10); g.restore(); };
export const fxBread = (p) => { const rows = 6, W = 104, Hh = 40, base = 920;   // pães (não moedas): casca escura, miolo dourado, 3 cortes
  for (let r = 0; r < rows; r++) { const n = rows - r; for (let i = 0; i < n; i++) { const x = 300 + (i - (n - 1) / 2) * W * 0.98 + ((r * 37 + i * 13) % 9 - 4), y = base - Hh - r * Hh * 1.45, rot = ((i * 7 + r * 3) % 5 - 2) * 3;
    const g = p.g; p.ell(x, y, W * 0.52, Hh, "#a8622a", 4, 0, 360);
    p.clip(Array.from({ length: 40 }, (_, k) => [x + Math.cos(k / 40 * 6.2832) * W * 0.52, y + Math.sin(k / 40 * 6.2832) * Hh]), () => { p.ell(x - 6, y - Hh * 0.3, W * 0.44, Hh * 0.6, "#d08a3e", 0); g.save(); g.globalAlpha = 0.5; p.ell(x - 14, y - Hh * 0.55, W * 0.2, Hh * 0.18, "#fff2c8", 0); g.restore(); });
    p.ell(x, y, W * 0.52, Hh, null, 4);
    for (let c = -1; c <= 1; c++) p.band([[x + c * W * 0.24 - 8, y + Hh * 0.25], [x + c * W * 0.24 + 10, y - Hh * 0.45]], "#f2d39a", 7, 3, 'round'); } } };
export const fxCubes = (p) => { const g = p.g; const cube = (x, y, s, c, grid) => { const sh = (k) => mul(c, [k, k, k]); p.poly([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], c, 6); p.poly([[x, y], [x + s * 0.35, y - s * 0.3], [x + s * 1.35, y - s * 0.3], [x + s, y]], sh(1.15), 6); p.poly([[x + s, y], [x + s * 1.35, y - s * 0.3], [x + s * 1.35, y + s * 0.7], [x + s, y + s]], sh(0.78), 6);
    if (grid) { p.stroke([[x + s / 2, y], [x + s / 2, y + s]], 4); p.stroke([[x, y + s / 2], [x + s, y + s / 2]], 4); p.stroke([[x + s * 0.175, y - s * 0.15], [x + s * 1.175, y - s * 0.15]], 4); p.stroke([[x + s / 2, y], [x + s * 0.85, y - s * 0.3]], 4); p.stroke([[x + s * 1.175, y - s * 0.15], [x + s * 1.175, y + s * 0.85]], 4); p.stroke([[x + s, y + s / 2], [x + s * 1.35, y + s * 0.2]], 4); } };
  cube(30, 690, 100, "#f2c84b", false); cube(250, 590, 200, "#e8483b", true);   // cubinho (lado 1) e cubo com o lado dobrado (lado 2 = 8 cubinhos)
  g.save(); g.textAlign = "center"; g.font = "900 46px sans-serif"; g.lineWidth = 10; g.strokeStyle = "#1c1418"; g.fillStyle = "#ffffff";
  for (const [t, x, y] of [["1 CUBO", 95, 860], ["LADO 2x", 380, 860], ["= 8 CUBOS!", 380, 915]]) { g.strokeText(t, x, y); g.fillText(t, x, y); } g.restore(); };
export const fxSweat = (p, t = 0) => { for (let i = 0; i < 5; i++) { const y = 300 + ((t * 300 + i * 140) % 600); p.ell(260 + i * 22, y, 12, 18, "#9fd4ff", 4); } };
/** Gigante (design próprio, contorno único). o: {kind: grin|tiny|long, skin, hair, walk, arms|armsL|armsR, look, mouth, dazed} */
const P_rng = (seed) => { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
export const fxGiant = (() => {
const L = -2.094, TH = Math.atan2(-Math.sin(L) + 0.8, -Math.cos(L));
const E = (cx, cy, a, b, rot = 0, n = 44) => { const c = Math.cos(rot), s = Math.sin(rot), o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, x = Math.cos(t) * a, y = Math.sin(t) * b; o.push([cx + x * c - y * s, cy + x * s + y * c]); } return o; };
const X = (pts) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return Math.max(x1 - x0, y1 - y0) / 2; };
const TP = (pts, w0, w1, n = 18) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)), u = k - j; P.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u]); }
  const A = [], B = []; P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = (w0 + (w1 - w0) * i / n) / 2; A.push([q[0] + nx * w, q[1] + ny * w]); B.push([q[0] - nx * w, q[1] - ny * w]); }); return [...A, ...B.reverse()]; };
const G = (p, shapes, w = 9) => { for (const s of shapes) p.inkRing(s.pts, w, TH); for (const s of shapes) p.shadedFill(s.pts, s.col, s.sh || mul(s.col, [0.8, 0.7, 0.7]), L, s.R || X(s.pts), 0.35); };
const ARCH = {
  grin: { hip: 612, sh: 345, chestW: 158, waistW: 108, head: 128, hy: 216, legW: 74, armW: 58, armL: 1.08, belly: 0.25 },
  tiny: { hip: 592, sh: 332, chestW: 196, waistW: 166, head: 64, hy: 268, legW: 92, armW: 74, armL: 0.95, belly: 1.0 },
  long: { hip: 640, sh: 362, chestW: 134, waistW: 92, head: 108, hy: 224, legW: 62, armW: 50, armL: 1.3, belly: 0.1 },
};
/** o: {kind, skin, hair, walk 0..1, arms|armsL|armsR: hang|reach|up, look, mouth 0..1, dazed} */
return (p, t = 0, o = {}) => {
  const A = ARCH[o.kind || 'grin'], kind = o.kind || 'grin', SK = o.skin || '#e6b08a', SD = mul(SK, [0.8, 0.68, 0.66]), DK = mul(SK, [0.58, 0.46, 0.44]), w = o.walk || 0, cx = 300, sole = 975;
  const shapes = [], after = []; if (o.headOnly) { p.g.save(); p.g.translate(100000, 0); }   // só a cabeça (caída no chão)
  // width-profiled limb: pts = control points, ws = width at each control point (smooth, muscular)
  const TW = (pts, ws, n = 28) => { const seg = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); tot += l; }
    const at = (d) => { let i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; } const u = Math.min(1, d / (seg[i] || 1)), e = (1 - Math.cos(u * Math.PI)) / 2; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u, ws[i] + (ws[i + 1] - ws[i]) * e]; };
    const Q = []; for (let k = 0; k <= n; k++) Q.push(at(tot * k / n)); const A_ = [], B_ = [];
    Q.forEach((q, k) => { const a = Q[Math.max(0, k - 1)], b = Q[Math.min(n, k + 1)]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; A_.push([q[0] + nx * q[2] / 2, q[1] + ny * q[2] / 2]); B_.push([q[0] - nx * q[2] / 2, q[1] - ny * q[2] / 2]); });
    const cap = (c, r, a0) => { const o = []; for (let k = 1; k < 8; k++) { const a = a0 + k / 8 * Math.PI; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } return o; };
    const e0 = Q[0], e1 = Q[n], d0 = Math.atan2(Q[1][1] - e0[1], Q[1][0] - e0[0]), d1 = Math.atan2(e1[1] - Q[n - 1][1], e1[0] - Q[n - 1][0]);
    return [...A_, ...cap(e1, e1[2] / 2, d1 - Math.PI / 2), ...B_.reverse(), ...cap(e0, e0[2] / 2, d0 + Math.PI / 2)]; };
  // --- legs: thick thigh -> knee -> calf bulge -> slim ankle; big flat feet ---
  for (const sd of [-1, 1]) { const ph = Math.sin((w + (sd > 0 ? 0.5 : 0)) * Math.PI * 2), hx = cx + sd * A.waistW * 0.52, kx = hx + sd * (o.down ? 46 : 10) + ph * 20, ky = (A.hip + sole) / 2 + 6 - Math.max(0, ph) * 24 - (o.down ? 26 : 0), ax = hx + sd * (o.down ? 92 : 22) + ph * 36, ay = sole - 34 - Math.max(0, ph) * 36;
    const L_ = A.legW; shapes.push({ pts: TW([[hx, A.hip - 40], [(hx + kx) / 2 + sd * 4, (A.hip + ky) / 2], [kx, ky], [kx + (ax - kx) * 0.3 - sd * 3, ky + (ay - ky) * 0.3], [ax, ay]], [L_ * 1.75, L_ * 1.5, L_ * 0.92, L_ * 1.05, L_ * 0.6]), col: SK },
      ...(() => { const fw = L_ * 0.8, fy = ay + 12, fx0 = ax + sd * 16; return [{ pts: E(fx0, fy, fw, L_ * 0.3), col: SK }, { pts: E(ax - sd * 4, ay, L_ * 0.4, L_ * 0.38), col: SK }]; })());   // pé: base + calcanhar (dedos separados, desenhados depois)
    after.push(() => { p.arc(kx, ky + 2, L_ * 0.26, 6, 200, 340, 3, SD); p.arc(kx + (ax - kx) * 0.32 + sd * L_ * 0.2, ky + (ay - ky) * 0.32, L_ * 0.18, L_ * 0.35, sd > 0 ? 280 : 100, sd > 0 ? 350 : 170, 3, SD); { const fw = L_ * 0.8, fy = ay + 12, fx0 = ax + sd * 16, ty = fy + L_ * 0.2;   // 5 dedos separados, cada um com contorno e unha; dedão do lado de dentro, maior e mais alto
        for (let k = 4; k >= 0; k--) { const t = k / 4, x = fx0 - sd * fw * 0.62 + sd * t * fw * 1.28, r = k === 0 ? L_ * 0.17 : L_ * (0.125 - t * 0.025), y = ty + (k === 0 ? -3 : t * 6);
          p.ell(x, y, r, r * 1.08, SK, 3.5); p.ell(x, y + r * 0.35, r * 0.55, r * 0.45, mix(SK, '#ffffff', 0.5), 2); }
        p.arc(ax - sd * L_ * 0.3, ay - 6, L_ * 0.11, L_ * 0.11, 0, 360, 2.5, SD); } }); }
  // pelvis (smooth, no detail) joining the thighs
  shapes.push({ pts: E(cx, A.hip - 18, A.waistW * 1.12, 74), col: SK });
  // --- torso: traps -> broad shoulders -> chest -> waist ---
  const top = A.sh - 6, bot = A.hip + 4, nk = kind === 'tiny' ? 40 : 30, tor = [];
  tor.push([cx + nk, top - 34]); tor.push([cx + nk + (A.chestW - nk) * 0.55, top - 8]);
  for (let i = 0; i <= 20; i++) { const k = i / 20, y = top + (bot - top) * k, sh_ = A.chestW * 1.04, hw = k < 0.12 ? sh_ : k < 0.42 ? sh_ + (A.chestW * 0.96 - sh_) * ((k - 0.12) / 0.3) : A.chestW * 0.96 + (A.waistW - A.chestW * 0.96) * ((k - 0.42) / 0.58) + A.belly * 46 * Math.sin((k - 0.42) / 0.58 * Math.PI); tor.push([cx + hw, y]); }
  const half = tor.length; for (let i = half - 1; i >= 0; i--) { const [x, y] = tor[i]; tor.push([2 * cx - x, y]); }
  shapes.push({ pts: tor, col: SK });
  // --- arms: deltoid -> biceps -> elbow -> forearm bulge -> wrist; big hands ---
  for (const sd of [-1, 1]) {
    const sx = cx + sd * A.chestW * 0.92, sy = A.sh + 26, pose = o.down ? 'splay' : (sd < 0 ? o.armsL : o.armsR) || o.arms || 'hang', Lr = (sole - A.sh) * 0.6 * A.armL, sw = Math.sin((w + (sd > 0 ? 0 : 0.5)) * Math.PI * 2) * 22;
    let ex, ey, hx, hy; if (pose === 'splay') { ex = sx + sd * Lr * 0.44; ey = sy + Lr * 0.2; hx = sx + sd * Lr * 0.86; hy = sy + Lr * 0.42; } else if (pose === 'reach') { ex = sx + sd * Lr * 0.48; ey = sy - 6; hx = sx + sd * Lr * 0.95; hy = sy - 50; } else if (pose === 'up') { ex = sx + sd * 46; ey = sy - Lr * 0.46; hx = sx + sd * 80; hy = sy - Lr * 0.92; } else { ex = sx + sd * 30 + sw * 0.3; ey = sy + Lr * 0.48; hx = sx + sd * 22 + sw; hy = sy + Lr * 0.93; }
    const aw = A.armW; shapes.push({ pts: E(sx - sd * 4, sy - 4, aw * 0.98, aw * 0.82), col: SK },
      { pts: TW([[sx, sy], [(sx + ex) / 2, (sy + ey) / 2], [ex, ey], [ex + (hx - ex) * 0.3, ey + (hy - ey) * 0.3], [hx, hy]], [aw * 1.25, aw * 1.08, aw * 0.74, aw * 0.86, aw * 0.56]), col: SK });
    const ang = Math.atan2(hy - ey, hx - ex), hr = aw * 0.72;
    shapes.push({ pts: E(hx + Math.cos(ang) * hr * 0.55, hy + Math.sin(ang) * hr * 0.55, hr, hr * 0.82, ang), col: SK });
    for (let k = 0; k < 4; k++) { const a = ang + (k - 1.5) * 0.3, bx = hx + Math.cos(ang) * hr * 1.0, by = hy + Math.sin(ang) * hr * 1.0; shapes.push({ pts: TW([[bx, by], [bx + Math.cos(a) * hr * 1.15, by + Math.sin(a) * hr * 1.15]], [hr * 0.4, hr * 0.32]), col: SK }); }
    shapes.push({ pts: TW([[hx, hy], [hx + Math.cos(ang - sd * 1.3) * hr * 1.05, hy + Math.sin(ang - sd * 1.3) * hr * 1.05]], [hr * 0.46, hr * 0.34]), col: SK });
    after.push(() => { p.arc(ex, ey, aw * 0.22, 6, 20, 160, 3, SD); p.arc(sx + sd * 2, sy + aw * 0.5, aw * 0.6, aw * 0.3, sd > 0 ? 200 : 200, 330, 3, SD); });
  }
  // neck (thick, merges with the traps)
  shapes.push({ pts: TW([[cx + 2, A.sh + 10], [cx + 6, A.hy + A.head * 0.62]], [nk * 2.2, nk * 1.7]), col: SK });
  G(p, shapes, 10); after.forEach((fn) => fn());
  // anatomy: collarbones, pecs, abs hint, belly, navel (no ribs)
  if (!o.back) {  for (const sd of [-1, 1]) { p.stroke([[cx + sd * 16, A.sh + 14], [cx + sd * A.chestW * 0.6, A.sh + 6]], 3, SD); p.arc(cx + sd * A.chestW * 0.44, A.sh + 64, A.chestW * 0.42, 34, 15, 165, 4, SD); }
  if (kind !== 'tiny') for (let k = 0; k < 2; k++) for (const sd of [-1, 1]) p.stroke([[cx + sd * 8, A.sh + 150 + k * 44], [cx + sd * A.waistW * 0.42, A.sh + 146 + k * 44]], 3, mix(SK, SD, 0.6));
  p.stroke([[cx, A.sh + 108], [cx + 1, A.hip - 92]], 3, mix(SK, SD, 0.6)); p.ell(cx + 2, A.hip - 66, 6, 8, DK, 0); if (A.belly > 0.5) p.arc(cx, A.hip - 34, A.waistW * 0.9, 48, 20, 160, 3.5, SD); } else {   // costas: omoplatas, coluna, covinhas da lombar
    for (const sd of [-1, 1]) { p.arc(cx + sd * A.chestW * 0.42, A.sh + 70, A.chestW * 0.36, 44, sd > 0 ? 200 : 200, 340, 4, SD); p.stroke([[cx + sd * A.chestW * 0.2, A.sh + 40], [cx + sd * A.chestW * 0.6, A.sh + 110]], 3, mix(SK, SD, 0.6)); p.ell(cx + sd * 26, A.hip - 46, 6, 5, SD, 0); }
    p.stroke([[cx, A.sh - 10], [cx + 2, A.sh + 120], [cx, A.hip - 40]], 4, mix(SK, SD, 0.7)); }
  if (o.headOnly) p.g.restore();
  // --- head ---
  const hcx = cx + 8 + (o.look || 0) * 10 + (o.down ? 26 : 0), hcy = A.hy + (o.dazed || o.down ? 14 : 0), HR = A.head, ry = kind === 'long' ? 1.35 : 1.0;
  const head = E(hcx, hcy, HR, HR * ry); head.forEach((q) => { if (q[1] > hcy) q[0] = hcx + (q[0] - hcx) * (1 - 0.12 * (q[1] - hcy) / (HR * ry)); });
  if (!o.side) G(p, [{ pts: E(hcx - HR * 0.98, hcy + 6, HR * 0.2, HR * 0.28), col: SK }, { pts: E(hcx + HR * 0.98, hcy + 6, HR * 0.2, HR * 0.28), col: SK }, { pts: head, col: SK }], 9);
  if (!o.side) for (const sd of [-1, 1]) p.ell(hcx + sd * HR * 0.98, hcy + 6, HR * 0.09, HR * 0.15, SD, 0);
  if (kind !== 'tiny' && !o.side) { const HC = o.hair || '#4a3424', HD = mul(HC, [0.62, 0.6, 0.62]), HL = mix(HC, '#ffffff', 0.32), cap = [];   // cabelo: mechas desiguais, costeletas cobrindo as têmporas
    for (let i = 0; i <= 32; i++) { const a = Math.PI * (1.0 + i / 32); cap.push([hcx + Math.cos(a) * HR * 1.05, hcy + Math.sin(a) * HR * ry * 1.05]); }
    const NL = 11, base = hcy - HR * ry * 0.5, LEN = [0.5, 0.3, 0.18, 0.26, 0.14, 0.22, 0.12, 0.24, 0.16, 0.3, 0.52];
    cap.push([hcx + HR * 1.02, hcy - HR * ry * 0.02]);
    for (let k = NL - 1; k >= 0; k--) { const t0 = (k + 1) / NL, t1 = (k + 0.5) / NL, t2 = k / NL, xx = (t) => hcx - HR * 0.98 + t * HR * 1.96, edge = (t) => base + (Math.abs(t - 0.5) > 0.4 ? HR * 0.28 : 0);
      cap.push([xx(t0), edge(t0)]); cap.push([xx(t1) + (t1 - 0.5) * 14, edge(t1) + LEN[k] * HR]); }
    cap.push([hcx - HR * 1.02, hcy - HR * ry * 0.02]);
    p.shadedFill(cap, HC, mul(HC, [0.72, 0.7, 0.72]), L, HR, 0.35); p.poly(cap, null, 6);
    for (let k = 0; k < NL; k++) { const t1 = (k + 0.5) / NL, x = hcx - HR * 0.98 + t1 * HR * 1.96; p.stroke([[hcx + (t1 - 0.5) * HR * 0.5, hcy - HR * ry * 0.95], [x - (t1 - 0.5) * 30, base - HR * 0.05], [x + (t1 - 0.5) * 10, base + LEN[k] * HR * 0.7]], 2.5, HD); }
    const sh = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.22 + i / 12 * 0.34); sh.push([hcx + Math.cos(a) * HR * 0.8, hcy + Math.sin(a) * HR * ry * 0.82]); } p.stroke(sh, 7, HL); }
  if (o.side) {   // titã de PERFIL (rosto para o lado sd), nuca do lado oposto; o.cut 0..1 = golpe na nuca
    const sd = o.side > 0 ? 1 : -1, cut = o.cut || 0, HC = o.hair || '#4a3424', INKc = '#1c1418';
    const dec = o.decap || 0, g0 = p.g; g0.save();   // decapitação: a cabeça (com a nuca cortada) voa para a frente, gira e cai no chão
    if (o.headGone) g0.translate(100000, 0); else if (dec > 0) { const e = dec * dec, hx2 = hcx + sd * 260 * dec, hy2 = hcy - 120 * Math.sin(dec * Math.PI) + (975 - HR * 0.95 - hcy) * e; g0.translate(hx2, hy2); g0.rotate(sd * 2.6 * dec); g0.translate(-hcx, -hcy); }
    // cabeça de perfil: crânio + mandíbula + nariz, num contorno só
    const prof = [{ pts: E(hcx, hcy, HR, HR * ry), col: SK }, { pts: E(hcx + sd * HR * 0.45, hcy + HR * ry * 0.5, HR * 0.62, HR * 0.5), col: SK }, { pts: E(hcx + sd * HR * 0.98, hcy + HR * 0.05, HR * 0.17, HR * 0.13, sd * 0.4), col: SK }];
    G(p, prof, 9);
    if (kind !== 'tiny') { const hp = []; for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + sd * (Math.PI * 0.12) - sd * (i / 30) * Math.PI * 0.82; hp.push([hcx + Math.cos(a) * HR * 1.04, hcy + Math.sin(a) * HR * ry * 1.04]); }
      hp.push([hcx - sd * HR * 0.55, hcy + HR * ry * 0.45]); hp.push([hcx - sd * HR * 0.38, hcy + HR * ry * 0.05]); hp.push([hcx - sd * HR * 0.02, hcy - HR * ry * 0.48]); hp.push([hcx + sd * HR * 0.3, hcy - HR * ry * 0.7]);
      p.shadedFill(hp, HC, mul(HC, [0.7, 0.7, 0.7]), L, HR, 0.35); p.poly(hp, null, 7); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 - sd * (0.1 + k * 0.32); p.stroke([[hcx + Math.cos(a) * HR * 0.95, hcy + Math.sin(a) * HR * 0.95], [hcx + Math.cos(a) * HR * 0.55, hcy + Math.sin(a) * HR * 0.6]], 2.5, mul(HC, [0.6, 0.6, 0.6])); } }
    p.ell(hcx - sd * HR * 0.12, hcy + HR * 0.06, HR * 0.17, HR * 0.24, SK, 6); p.arc(hcx - sd * HR * 0.12, hcy + HR * 0.06, HR * 0.09, HR * 0.14, sd > 0 ? 100 : 280, sd > 0 ? 260 : 440, 3, SD);   // orelha
    // olho de perfil (órbita funda), sobrancelha; na dor o olho arregala
    const ex = hcx + sd * HR * 0.58, ey = hcy - HR * ry * 0.14, er = HR * 0.16;
    p.ell(ex, ey + 4, er * 1.3, er * 1.2, mix(DK, '#1a0e12', 0.55), 0); p.ell(ex + sd * er * 0.2, ey + 3, er * 0.55, er * (cut > 0 ? 0.62 : 0.45), '#efe4cc', 4); p.dot(ex + sd * er * 0.4, ey + 3, Math.max(3.5, er * 0.13), '#140606');
    p.stroke([[ex - sd * er * 1.0, ey - er * (cut > 0 ? 1.6 : 1.2)], [ex + sd * er * 1.2, ey - er * (cut > 0 ? 1.0 : 0.75)]], 9, mix(DK, '#1a0e12', 0.6));
    // boca de perfil: sorriso esticado com dentes; com o golpe vira um grito aberto
    const m0 = [hcx + sd * HR * 1.0, hcy + HR * ry * 0.42], m1 = [hcx + sd * HR * 0.15, hcy + HR * ry * 0.3], op = cut > 0 ? 70 * Math.min(1, cut * 2) : 10;
    const mp = [m1, [m0[0], m0[1] - 6], [m0[0] - sd * 6, m0[1] + op * 0.6], [m1[0] + sd * HR * 0.1, m1[1] + op * 0.8 + 14]]; p.poly(mp, '#3a0a14', 5);
    p.clip(mp, () => { for (let k = 0; k < 9; k++) { const t = k / 9, x = m1[0] + (m0[0] - m1[0]) * t, y = m1[1] + (m0[1] - m1[1]) * t; p.poly([[x, y - 2], [x + sd * 13, y - 2], [x + sd * 11, y + 16], [x + sd * 2, y + 16]], '#f1e6c8', 1.5); p.poly([[x, y + op * 0.7 + 14], [x + sd * 13, y + op * 0.7 + 14], [x + sd * 11, y + op * 0.7 - 2], [x + sd * 2, y + op * 0.7 - 2]], '#f1e6c8', 1.5); } });
    p.stroke([[m1[0], m1[1]], [m1[0] - sd * 18, m1[1] - 26]], 4, DK);
    g0.restore();
    if ((dec > 0 || o.headGone) && !o.headOnly) { const SX = cx + 6, SY = A.hy + HR * 0.62 - 6, RW = 30 * 1.7 * 0.62, k2 = o.headGone ? 1 : Math.min(1, dec * 3), r = P_rng(5);   // toco do pescoço jorrando
      for (let j = 0; j < 5; j++) { const h = (140 + j * 60) * k2 * (o.headGone ? 0.55 : 1), sp = (j - 2) * 0.22, pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([SX + Math.sin(sp) * h * t * 1.4 + (j - 2) * 6, SY - h * t + h * t * t * 0.95]); } for (let i = 0; i < 12; i++) p.band([pts[i], pts[i + 1]], '#b3162a', Math.max(3, 18 * (1 - i / 14)), 0, 'round'); for (let i = 0; i < 3; i++) p.ell(pts[12][0] + (r() - 0.5) * 30, pts[12][1] + r() * 20, 5 + r() * 5, 6 + r() * 6, '#b3162a', 0); }
      p.ell(SX, SY, RW * 1.25, RW * 0.5, '#e88a8a', 5); p.ell(SX, SY, RW, RW * 0.38, '#a8121f', 0); p.ell(SX + 6, SY - 2, RW * 0.28, RW * 0.14, '#f3ead8', 2); p.ell(SX - 14, SY + 2, RW * 0.16, RW * 0.1, '#3a0408', 0);
      for (let j = 0; j < 4; j++) { const x0 = SX - RW + j * RW * 0.6, len = 40 + j * 25; p.band([[x0, SY + 6], [x0 + 3, SY + 6 + len]], '#a8121f', 9, 0, 'round'); }
      const g = p.g; g.save(); for (let q2 = 0; q2 < 10; q2++) { const u = ((o.steam || 0.5) + q2 / 10) % 1, x = SX + Math.sin(q2 * 2.3) * 60, y = SY - u * 320, rr = 40 + u * 110; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${0.8 * (1 - u)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.2832); g.fill(); } g.restore(); }
    if (dec <= 0.02 && !o.headGone) {
    // NUCA: atrás da cabeça, onde o crânio encontra o pescoço
    const NX = hcx - sd * HR * 0.5, NY = hcy + HR * ry * 0.82;
    p.stroke([[NX - sd * 6, NY - 30], [NX + sd * 4, NY + 40]], 3.5, SD);
    if (cut > 0) { const k = Math.min(1, cut * 1.5), dep = HR * 0.55 * k, wd = 34 * k, r = P_rng(11);
      // talho em cunha: pele aberta (borda rosada), carne vermelha, fundo escuro, um traço branco de osso
      const wedge = [[NX - sd * 10, NY - wd], [NX + sd * dep, NY - 4], [NX + sd * dep, NY + 4], [NX - sd * 10, NY + wd]];
      p.poly(wedge, '#e88a8a', 0); p.poly([[NX - sd * 4, NY - wd * 0.75], [NX + sd * dep * 0.95, NY - 2], [NX + sd * dep * 0.95, NY + 2], [NX - sd * 4, NY + wd * 0.75]], '#a8121f', 0);
      p.poly([[NX + sd * dep * 0.35, NY - wd * 0.35], [NX + sd * dep * 0.9, NY - 1], [NX + sd * dep * 0.9, NY + 1], [NX + sd * dep * 0.35, NY + wd * 0.35]], '#3a0408', 0);
      if (k > 0.6) p.stroke([[NX + sd * dep * 0.55, NY - wd * 0.2], [NX + sd * dep * 0.55, NY + wd * 0.2]], 4, '#f3ead8');
      p.poly(wedge, null, 4);
      // jatos de sangue em arco, para trás, + gotas ao longo do arco
      if (cut > 0.15) for (let j = 0; j < 4; j++) { const ang = 0.5 + j * 0.25, len = (120 + j * 50) * Math.min(1, (cut - 0.15) * 2), arcp = [], ws = [];
        for (let i = 0; i <= 14; i++) { const t = i / 14, x = NX - sd * t * len * Math.cos(ang * 0.5), y = NY - t * len * Math.sin(ang) * 0.9 + t * t * len * 0.9; arcp.push([x, y]); }
        for (let i = 0; i < arcp.length - 1; i++) p.band([arcp[i], arcp[i + 1]], '#b3162a', Math.max(2, 16 * (1 - i / 14)), 0, 'round');
        for (let i = 0; i < 4; i++) { const t = 0.7 + r() * 0.5, x = NX - sd * t * len * Math.cos(ang * 0.5) - sd * r() * 30, y = NY - t * len * Math.sin(ang) * 0.9 + t * t * len * 0.9 + r() * 20; p.ell(x, y, 4 + r() * 5, 5 + r() * 6, '#b3162a', 0); } }
      // escorrimento pelo pescoço (irregular, afinando)
      for (let j = 0; j < 5; j++) { const x0 = NX + sd * (j * 7 - 6), len = (40 + r() * 110) * Math.min(1, cut * 1.3), w0 = 13 - j * 1.5; const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([x0 + Math.sin(t * 5 + j) * 4, NY + wd * 0.6 + t * len]); } for (let i = 0; i < 8; i++) p.band([pts[i], pts[i + 1]], '#a8121f', Math.max(3, w0 * (1 - i / 10)), 0, 'round'); p.ell(pts[8][0], pts[8][1] + 4, w0 * 0.4, w0 * 0.55, '#a8121f', 0); }
      const g = p.g; g.save(); for (let k2 = 0; k2 < 8; k2++) { const u = (cut + k2 / 8) % 1, x = NX + sd * 20 - sd * Math.sin(k2 * 2.1) * 30, y = NY - u * 240, rr = 30 + u * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${0.75 * k * (1 - u)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.2832); g.fill(); } g.restore(); }
    // rastro da lâmina: arco afiado e brilhante cruzando a nuca, com faíscas
    if (cut > 0 && cut < 0.8) { const g = p.g, al = Math.min(1, 1.6 * (1 - cut / 0.8)); g.save(); g.shadowColor = `rgba(170,225,255,${al})`; g.shadowBlur = 45;
      const tr = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = Math.PI * (0.65 + t * 0.9); tr.push([NX + Math.cos(a) * HR * 1.4, NY + Math.sin(a) * HR * 0.55]); }
      for (let i = 30; i >= 0; i--) { const t = i / 30, a = Math.PI * (0.65 + t * 0.9), th = 1 - 0.75 * Math.abs(t - 0.5) * 2; tr.push([NX + Math.cos(a) * HR * (1.4 - 0.18 * th), NY + Math.sin(a) * HR * (0.55 - 0.1 * th)]); }
      p.poly(tr, `rgba(245,252,255,${al})`, 0); g.shadowBlur = 0; for (let k2 = 0; k2 < 10; k2++) { const a = k2 * 0.63; p.stroke([[NX, NY], [NX + Math.cos(a) * (30 + k2 * 6), NY + Math.sin(a) * (30 + k2 * 6) * 0.7]], 3, `rgba(255,230,150,${al})`); } g.restore(); }
    }
  } else if (o.back) {   // titã de COSTAS: cabelo cobre a cabeça, nuca à mostra; o.cut 0..1 = golpe na nuca (rastro -> talho com sangue e vapor)
    if (kind !== 'tiny') { const HC = o.hair || '#4a3424', hb = []; for (let i = 0; i <= 36; i++) { const a = Math.PI * (0.94 + i / 36 * 1.12); hb.push([hcx + Math.cos(a) * HR * 1.04, hcy + Math.sin(a) * HR * ry * 1.04]); }
      for (let i = 14; i >= 0; i--) { const t = i / 14, x = hcx - HR * 0.98 + t * HR * 1.96; hb.push([x, hcy + HR * ry * (0.42 + (i % 2 ? 0.1 : 0)) - Math.sin(t * Math.PI) * HR * 0.08]); }
      p.shadedFill(hb, HC, mul(HC, [0.7, 0.7, 0.7]), L, HR, 0.35); p.poly(hb, null, 7); for (let k = 0; k < 7; k++) { const x = hcx - HR * 0.7 + k * HR * 0.23; p.stroke([[x, hcy - HR * ry * 0.8], [x + 4, hcy + HR * ry * 0.3]], 2.5, mul(HC, [0.6, 0.6, 0.6])); } }
    const NX = hcx, NY = hcy + HR * ry * 0.93, cut = o.cut || 0;
    for (const sd of [-1, 1]) p.stroke([[NX + sd * HR * 0.22, NY - 10], [NX + sd * HR * 0.26, NY + 60]], 3.5, SD);
    if (cut > 0) { const w = HR * 0.95 * Math.min(1, cut * 1.6), gh = 30 * Math.min(1, cut * 2);
      const gash = []; for (let i = 0; i <= 20; i++) { const t = i / 20, x = NX - w + t * 2 * w; gash.push([x, NY - Math.sin(t * Math.PI) * gh * 0.25]); } for (let i = 20; i >= 0; i--) { const t = i / 20, x = NX - w + t * 2 * w; gash.push([x, NY + Math.sin(t * Math.PI) * gh]); }
      p.poly(gash, '#4a0810', 5); p.clip(gash, () => { p.ell(NX, NY + gh * 0.7, w * 0.8, gh * 0.6, '#b3162a', 0); p.ell(NX - w * 0.2, NY + gh * 0.5, w * 0.25, gh * 0.25, '#e04a5a', 0); });
      if (cut > 0.3) { const r = P_rng(7); for (let k = 0; k < 9; k++) { const dx = (r() - 0.5) * w * 1.6, dl = 30 + r() * 120 * cut; p.band([[NX + dx, NY + gh * 0.6], [NX + dx * 1.05, NY + gh * 0.6 + dl]], '#a8121f', 7 + r() * 6, 0, 'round'); p.ell(NX + dx * 1.05, NY + gh * 0.6 + dl + 6, 7, 9, '#a8121f', 0); }
        for (let k = 0; k < 8; k++) { const sd = k % 2 ? 1 : -1, d = HR * (1.15 + r() * 0.9 * cut); p.ell(NX + sd * d, NY - 10 - r() * 60, 3 + r() * 5, 3 + r() * 5, '#b8162a', 0); } }
      const g = p.g; g.save(); for (let k = 0; k < 8; k++) { const u = (cut + k / 8) % 1, x = NX + Math.sin(k * 2.1) * w * 0.7, y = NY - u * 260, rr = 40 + u * 90; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${0.8 * Math.min(1, cut * 2) * (1 - u)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 6.2832); g.fill(); } g.restore(); }
    if (cut > 0 && cut < 0.8) { const g = p.g, al = Math.min(1, 1.6 * (1 - cut / 0.8)); g.save(); g.shadowColor = `rgba(160,220,255,${al})`; g.shadowBlur = 50; const tr = []; for (let i = 0; i <= 30; i++) { const t = i / 30, x = NX - HR * 1.9 + t * HR * 3.8; tr.push([x, NY - 6 + Math.sin(t * Math.PI) * 26]); }
      for (let i = 30; i >= 0; i--) { const t = i / 30, x = NX - HR * 1.9 + t * HR * 3.8; tr.push([x, NY - 6 + Math.sin(t * Math.PI) * 26 - 54 * Math.sin(t * Math.PI) * (0.3 + 0.7 * t)]); }
      p.poly(tr, `rgba(240,250,255,${al})`, 0); g.shadowBlur = 0; for (let k = 0; k < 9; k++) { const a = k * 0.7, x = NX + HR * 1.6 - k * 22; p.stroke([[x, NY - 20], [x + 40 * Math.cos(a), NY - 20 - 40 * Math.abs(Math.sin(a))]], 4, `rgba(255,235,160,${al})`); } g.restore(); }
  } else {
  // eyes: sunken, blank, tiny pupils
  const ey = hcy - HR * ry * 0.16, er = kind === 'tiny' ? HR * 0.3 : HR * 0.17;
  const SCARY = !o.cute && !o.down && !o.sleep && !o.dazed;   // titã assustador: órbitas fundas, olho pequeno e parado, pupila de alfinete
  for (const sd of [-1, 1]) { const ex = hcx + sd * HR * 0.36;
    if (SCARY) { p.ell(ex, ey + 4, er * 1.75, er * 1.5, mix(DK, '#1a0e12', 0.5), 0); p.ell(ex, ey + 2, er * 1.25, er * 1.05, mix(DK, '#1a0e12', 0.75), 0);
      p.ell(ex, ey + 3, er * 0.86, er * 0.66, '#efe4cc', 4); p.dot(ex + (o.look || 0) * er * 0.3, ey + 3, Math.max(3.5, er * 0.13), '#140606');
      p.arc(ex, ey + 3, er * 0.86, er * 0.66, 200, 340, 6);   // pálpebra pesada por cima
      p.stroke([[ex + sd * er * 1.35, ey - er * 1.45], [ex - sd * er * 0.1, ey - er * 1.1], [ex - sd * er * 1.3, ey - er * 0.62]], 10, mix(DK, '#1a0e12', 0.6));   // sobrancelha em V (ponta de dentro para baixo = raiva)
      continue; }
    p.ell(ex, ey + 3, er * 1.35, er * 1.25, mix(SK, DK, 0.55), 0); p.ell(ex, ey, er, er * 0.95, '#fbf7ee', 5);
    if (o.down) { const r = er * 0.62; p.stroke([[ex - r, ey - r], [ex + r, ey + r]], 6); p.stroke([[ex - r, ey + r], [ex + r, ey - r]], 6); } else if (o.sleep) { p.ell(ex, ey, er * 1.02, er * 0.97, SK, 0); p.arc(ex, ey - 2, er * 0.8, er * 0.5, 20, 160, 5); } else if (o.dazed) { const sp = []; for (let k = 0; k < 26; k++) { const a = k / 26 * 12, r = k / 26 * er * 0.8; sp.push([ex + Math.cos(a) * r, ey + Math.sin(a) * r]); } p.stroke(sp, 3); } else p.dot(ex + (o.look || 0) * er * 0.3, ey + 2, Math.max(4, er * 0.16)); }
  p.stroke([[hcx - 6, ey + er + 8], [hcx + 8, ey + er + 34], [hcx - 6, ey + er + 38]], 4, DK);
  // mouth: wide grin with gums + teeth
  const my = hcy + HR * ry * 0.42, mw = kind === 'tiny' ? HR * (SCARY ? 0.78 : 0.5) : HR * (SCARY ? 0.98 : 0.82), open = o.down ? 36 : o.sleep ? 8 : (o.mouth || 0) * 40;
  if (kind === 'tiny' && SCARY) { const tp = [], bp = []; for (let i = 0; i <= 18; i++) { const x = hcx - mw + i / 18 * mw * 2, k = (i / 18 - 0.5) * 2; tp.push([x, my - 14 - k * k * 22]); bp.push([x, my + 6 - k * k * 24]); }
    const mp = [...tp, ...bp.reverse()]; p.poly(mp, '#2a0a12', 0); p.clip(mp, () => { for (let i = 0; i < 12; i++) { const x0 = hcx - mw + i / 12 * mw * 2; p.poly([[x0 + 1, my - 40], [x0 + mw / 6 - 1, my - 40], [x0 + mw / 6 - 2, my - 4], [x0 + 2, my - 4]], '#f1e6c8', 2); } }); p.poly(mp, null, 5); }
  else if (kind === 'tiny') { p.arc(hcx, my - 10, mw, 18, 15, 165, 5); p.arc(hcx, my - 4, mw * 0.6, 8, 30, 150, 3, DK); }
  else { const top = [], bt = []; for (let i = 0; i <= 22; i++) { const x = hcx - mw + i / 22 * mw * 2, k = (i / 22 - 0.5) * 2; top.push([x, my - 20 - k * k * 16]); bt.push([x, my + 24 + open - k * k * 28]); }
    const mp = [...top, ...bt.reverse()]; p.poly(mp, '#4a1420', 0);
    p.clip(mp, () => { p.poly(top.map(([x, y]) => [x, y - 2]).concat(top.slice().reverse().map(([x, y]) => [x, y + 9])), '#d06a78', 0); const nT = SCARY ? 20 : 14; for (let i = 0; i < nT; i++) { const x0 = hcx - mw + i / nT * mw * 2, k = ((i + 0.5) / nT - 0.5) * 2, yt = my - 12 - k * k * 16; p.poly([[x0 + 2, yt], [x0 + mw * 2 / nT - 2, yt], [x0 + mw * 2 / nT - 3, yt + 16 - k * k * 4], [x0 + 3, yt + 16 - k * k * 4]], '#fbf3dc', 1.6); } });
    p.poly(mp, null, 6); for (const sd of [-1, 1]) p.stroke([[hcx + sd * mw, my - 20 - 16], [hcx + sd * (mw + 16), my - 34 - 16]], 4, DK);
    if (SCARY) for (const sd of [-1, 1]) { p.stroke([[hcx + sd * (mw - 4), my - 40], [hcx + sd * mw * 1.02, my - 70], [hcx + sd * mw * 0.94, my - 100]], 4, DK); p.stroke([[hcx + sd * mw * 0.7, my + 30 + open], [hcx + sd * mw * 0.95, my + 52 + open]], 3.5, DK); } }
  if (SCARY) { const VN = mix(SK, '#6a3a5a', 0.45); for (const sd of [-1, 1]) { const tx = hcx + sd * HR * 0.78, ty = hcy - HR * ry * 0.35; p.stroke([[tx, ty], [tx - sd * 10, ty + 22], [tx + sd * 4, ty + 44], [tx - sd * 6, ty + 62]], 3, VN); } }
  if (o.down && kind !== 'tiny') { p.ell(hcx + mw * 0.45, my + 30 + open, mw * 0.2, 30, '#d9667a', 5); p.stroke([[hcx + mw * 0.45, my + 18 + open], [hcx + mw * 0.45, my + 46 + open]], 3, '#a8405a'); }
  if (o.down && kind === 'tiny') { p.ell(hcx, my + 4, mw * 0.4, 18, '#4a1420', 5); }
  if (o.blood && kind !== 'tiny') { const r = P_rng(3); for (let k = 0; k < 7; k++) { const x = hcx + (r() - 0.5) * mw * 1.6, y0 = my - 14 + r() * 10; p.ell(x, y0, 6 + r() * 6, 4 + r() * 4, '#b3162a', 0); }   // sangue nos dentes e escorrendo
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const x = hcx + sd * (mw * (0.7 - k * 0.22)), len = 18 + ((k * 37 + (sd > 0 ? 11 : 0)) % 40), w = 12 - k * 3; p.poly([[x - w / 2, my + 16], [x + w / 2, my + 16], [x + w * 0.3, my + 16 + len], [x - w * 0.3, my + 16 + len]], '#a8121f', 0); p.ell(x, my + 18 + len, w * 0.45, w * 0.6, '#a8121f', 0); } }
  }
  if (o.sleep) { const g = p.g; g.save(); g.font = '900 64px sans-serif'; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 8; for (let k = 0; k < 3; k++) { const x = hcx + HR * 0.9 + k * 46, y = hcy - HR * 0.7 - k * 56, sz = 1 - k * 0.2; g.save(); g.translate(x, y); g.scale(sz, sz); g.strokeText('Z', 0, 0); g.fillText('Z', 0, 0); g.restore(); } g.restore(); }
  if (o.steam && !o.headOnly) { const g = p.g; g.save(); for (let k = 0; k < 14; k++) { const u = ((o.steam + k / 14) % 1), x = cx + Math.sin(k * 2.7) * A.chestW * 1.1 + Math.sin(u * 6 + k) * 30, y = (k % 2 ? A.hip : A.sh + 90) - u * 250, r = 50 + u * 75;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${0.85 * Math.min(1, u * 5) * (1 - u)})`); gr.addColorStop(0.5, `rgba(250,250,250,${0.45 * Math.min(1, u * 5) * (1 - u)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); } g.restore(); }
};
})();


// ===== bichos redesenhados (ver _charlab/web/animals.js) =====
// Bichos redesenhados (mesmo acabamento dos personagens): formas fundidas num contorno único, sombreado, olhos com brilho.
// Espaço do cartão: x -200..800 (centro 300), y 0..1000, pés em ~975. Todos olham para a DIREITA (use flip no cartão para virar).
const A_LIGHT = -2.094, A_TH = Math.atan2(-Math.sin(A_LIGHT) + 0.8, -Math.cos(A_LIGHT));
const aEll = (cx, cy, a, b, rot = 0, n = 44) => { const c = Math.cos(rot), s = Math.sin(rot), o = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, x = Math.cos(t) * a, y = Math.sin(t) * b; o.push([cx + x * c - y * s, cy + x * s + y * c]); } return o; };
const aExt = (pts) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return Math.max(x1 - x0, y1 - y0) / 2; };
/** tapered limb/neck polygon along a polyline, width w0 -> w1 */
const aTaper = (pts, w0, w1, n = 16) => {
  const P = []; for (let i = 0; i <= n; i++) { const t = i / n, k = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(k)), u = k - j; P.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u]); }
  const L = [], R = []; P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = (w0 + (w1 - w0) * i / n) / 2; L.push([q[0] + nx * w, q[1] + ny * w]); R.push([q[0] - nx * w, q[1] - ny * w]); });
  return [...L, ...R.reverse()];
};
/** draw a group of overlapping shapes as ONE silhouette: all ink first, then all fills */
const aGroup = (p, shapes, w = 9) => { for (const s of shapes) if (!s.noInk) p.inkRing(s.pts, s.w ?? w, A_TH); for (const s of shapes) { const R = s.R || aExt(s.pts); if (s.flat) p.poly(s.pts, s.col, 0); else p.shadedFill(s.pts, s.col, s.shadow || mul(s.col, [0.76, 0.72, 0.8]), A_LIGHT, R, 0.35); } };
const aEye = (p, x, y, r, o = {}) => { p.ell(x, y, r, r * 1.05, '#ffffff', 4.5); const lx = (o.look || 0) * r * 0.3; p.ell(x + lx + r * 0.15, y + r * 0.12, r * 0.52, r * 0.58, o.iris || '#2a1a14', 0); p.dot(x + lx + r * 0.32, y - r * 0.12, r * 0.18, '#ffffff');
  if (o.lid) { p.clip(aEll(x, y, r * 1.02, r * 1.07), () => p.poly([[x - r * 1.2, y - r * 1.2], [x + r * 1.2, y - r * 1.2], [x + r * 1.2, y - r * 1.2 + o.lid * 2.1 * r], [x - r * 1.2, y - r * 1.2 + o.lid * 2.1 * r]], o.skin, 0)); p.stroke([[x - r * 0.98, y - r * 1.05 + o.lid * 2.1 * r], [x + r * 0.98, y - r * 1.05 + o.lid * 2.1 * r]], 4); p.ell(x, y, r, r * 1.05, null, 4.5); }
  if (o.lashes) for (let k = 0; k < 3; k++) { const a = -Math.PI * (0.25 + k * 0.17); p.stroke([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.4]], 3.5); } };
const aHoof = (p, x, y, w, col = '#3a2a22') => { p.poly([[x - w, y - w * 0.9], [x + w, y - w * 0.9], [x + w * 1.1, y], [x - w * 1.1, y]], col, 5); };

/** CAMELO (dromedário). o: {walk, lie, spit, chew, hat, mule, bandage, look, blink, mouth, wide} */
export const fxCamel = (p, o = {}) => {
  const mule = !!o.mule, C = mule ? '#9a948c' : '#d8ad6c', C2 = mule ? '#7a746e' : '#bb8a4c', BELLY = mule ? '#c2bcb4' : '#efd3a0', lie = o.lie || 0, w = o.walk || 0;
  const by = 590 + lie * 210, bx = 230;
  // far legs (darker), drawn first
  const NEAR = [], FEET = []; const leg = (x, ph, far) => { const col = far ? C2 : C; if (lie > 0.5) { const pts = aTaper([[x, by + 40], [x + 60, by + 95], [x - 20, by + 115]], 34, 26); if (far) { aGroup(p, [{ pts, col }], 7); p.ell(x - 22, by + 115, 18, 12, '#6a5040', 5); } else { NEAR.push({ pts, col }); FEET.push(() => p.ell(x - 22, by + 115, 18, 12, '#6a5040', 5)); } return; }
    const sw = Math.sin((w + ph) * Math.PI * 2) * 28 * (1 - lie), kx = x + sw * 0.5, ky = by + 190, fx = x + sw, fy = 972;
    const pts = aTaper([[x, by + 30], [x + 4, by + 110], [kx, ky], [fx, fy - 20]], 46, 22); if (far) { aGroup(p, [{ pts, col }, { pts: aEll(kx, ky, 17, 16), col }], 7); aHoof(p, fx, fy, 20, '#6a5040'); } else { NEAR.push({ pts, col }, { pts: aEll(kx, ky, 17, 16), col }); FEET.push(() => aHoof(p, fx, fy, 20, '#6a5040')); } };
  leg(bx - 120, 0.5, true); leg(bx + 105, 0, true);
  // tail
  p.band([[bx - 185, by - 30], [bx - 210, by + 40], [bx - 200, by + 110]], C2, 12, 4, 'round'); p.ell(bx - 200, by + 118, 10, 18, mul(C2, [0.7, 0.7, 0.7]), 4);
  // body + hump + neck + head as one silhouette
  const neck = mule ? aTaper([[bx + 150, by - 40], [bx + 210, by - 110], [bx + 245, by - 150]], 110, 70) : aTaper([[bx + 150, by - 20], [bx + 230, by - 80], [bx + 250, by - 190], [bx + 280, by - 255]], 100, 62);
  const hx = mule ? bx + 285 : bx + 320, hy = mule ? by - 185 : by - 290 + lie * 30;
  const shapes = [{ pts: aEll(bx, by, 195, 100), col: C }, { pts: neck, col: C }, { pts: aEll(hx, hy, 74, 44, -0.12), col: C }, { pts: aEll(hx + 62, hy + 16, 38, 32), col: mix(C, '#ffffff', 0.25) }];
  if (!mule) shapes.push({ pts: aEll(bx - 15, by - 85, 112, 100), col: C, shadow: C2 });
  leg(bx - 95, 0, false); leg(bx + 125, 0.5, false);
  aGroup(p, [...NEAR, ...shapes], 10); FEET.forEach((fn) => fn());
  p.clip(aEll(bx, by, 195, 100), () => p.ell(bx + 10, by + 70, 150, 50, BELLY, 0));
  if (!mule) for (let k = 0; k < 7; k++) p.stroke([[bx - 70 + k * 22, by - 172 + Math.abs(k - 3) * 6], [bx - 64 + k * 22, by - 192 + Math.abs(k - 3) * 6]], 4, C2);
  if (mule) { p.band([[bx + 140, by - 70], [bx + 220, by - 150], [hx - 30, hy - 30]], '#4a4440', 18, 3, 'round'); for (const sd of [-1, 1]) aGroup(p, [{ pts: aTaper([[hx - 30 + sd * 10, hy - 30], [hx - 50 + sd * 18, hy - 120]], 30, 10), col: C }], 6); }
  else for (const sd of [-1, 1]) aGroup(p, [{ pts: aEll(hx - 42 + sd * 10, hy - 40, 12, 20, -0.2), col: C }], 5);
  if (o.bandage && lie < 0.5) { p.poly([[bx - 120, by + 150], [bx - 70, by + 150], [bx - 72, by + 200], [bx - 118, by + 200]], '#f6f3ec', 5); p.stroke([[bx - 112, by + 168], [bx - 80, by + 180]], 5, '#d24a3a'); }
  if (o.bandage && lie >= 0.5) { p.ell(bx - 115, by + 112, 34, 16, '#f6f3ec', 5); p.stroke([[bx - 130, by + 112], [bx - 100, by + 112]], 5, '#d24a3a'); }
  // face
  aEye(p, hx + 2, hy - 8, 17, { look: o.look || 0.5, lid: o.blink ? 1 : (o.wide ? 0 : 0.45), skin: C, lashes: !mule });
  p.stroke([[hx + 88, hy + 4], [hx + 96, hy + 12]], 5);
  const my = hy + 34, mo = o.spit ? 1 : (o.mouth || 0), ch = o.chew ? 5 * Math.sin(o.chew) : 0;
  if (mo > 0) { p.ell(hx + 72, my + 8, 26, 9 + 13 * mo, '#7a2e34', 5); p.ell(hx + 74, my - 2, 30, 8, mix(C, '#ffffff', 0.25), 4, 180, 360); }
  else { p.stroke([[hx + 44, my + 2], [hx + 70, my + 10 + ch], [hx + 98, my + 2]], 5); p.ell(hx + 68, my + 16 + ch, 22, 8, mix(C, '#ffffff', 0.2), 4, 0, 180); }
  if (o.hat) { const g = p.g; g.save(); g.translate(hx + 95, my + 6); g.rotate(-0.3); p.ell(0, 0, 72, 18, '#5a3a22', 7); p.ell(0, -22, 40, 30, '#5a3a22', 7, 180, 360); p.stroke([[-38, -6], [38, -6]], 7, '#c9a24a'); g.restore(); }
};
/** GIRAFA (lado direito) */
export const fxGiraffe = (p, o = {}) => {
  const Y = '#efbe55', S = '#a8682a', w = o.walk || 0, bx = 250, by = 650;
  const NEAR = []; const leg = (x, ph, far) => { const sw = Math.sin((w + ph) * Math.PI * 2) * 20; const pts = aTaper([[x, by + 20], [x + sw * 0.4, by + 170], [x + sw, 955]], 34, 18); const sh = [{ pts, col: far ? mul(Y, [0.85, 0.82, 0.8]) : Y }, { pts: aEll(x + sw * 0.4, by + 170, 13, 12), col: far ? mul(Y, [0.85, 0.82, 0.8]) : Y }]; if (far) aGroup(p, sh, 6); else NEAR.push(...sh); aHoof(p, x + sw, 972, 14); };
  leg(bx - 85, 0.5, true); leg(bx + 80, 0, true);
  const neck = aTaper([[bx + 95, by - 20], [bx + 140, by - 200], [bx + 170, by - 400], [bx + 185, by - 470]], 92, 46);
  const hx = bx + 205, hy = by - 495;
  const body = aEll(bx, by, 145, 82, -0.08);
  leg(bx - 60, 0, false); leg(bx + 105, 0.5, false);
  aGroup(p, [...NEAR, { pts: body, col: Y }, { pts: neck, col: Y }, { pts: aEll(hx, hy, 52, 32, 0.15), col: Y }, { pts: aEll(hx + 42, hy + 14, 26, 22), col: '#f6dc98' }], 9);
  const spots = (clipPts, x0, y0, x1, y1, seed) => p.clip(clipPts, () => { let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let y = y0; y < y1; y += 46) for (let x = x0 + ((y / 46) % 2) * 22; x < x1; x += 50) { const pts = aEll(x + r() * 10, y + r() * 10, 17 + r() * 6, 14 + r() * 5, r() * 3, 7); p.poly(pts, S, 0); } });
  spots(body, bx - 150, by - 90, bx + 150, by + 90, 7); spots(neck, bx + 50, by - 480, bx + 230, by, 11);
  p.band([[bx + 75, by - 60], [bx + 110, by - 240], [bx + 140, by - 420], [hx - 30, hy - 10]], '#8a5422', 12, 3, 'round');
  for (const sd of [0, 1]) { p.band([[hx - 18 + sd * 20, hy - 26], [hx - 22 + sd * 22, hy - 62]], Y, 8, 3, 'round'); p.ell(hx - 22 + sd * 22, hy - 66, 9, 9, S, 4); }
  aGroup(p, [{ pts: aEll(hx - 36, hy - 20, 18, 9, -0.6), col: Y }], 5);
  aEye(p, hx + 2, hy - 6, 11, { look: 0.5, lashes: true, lid: 0.25, skin: Y }); p.stroke([[hx + 56, hy + 6], [hx + 60, hy + 12]], 4); p.arc(hx + 46, hy + 24, 12, 5, 20, 160, 4);
  p.band([[bx - 140, by - 20], [bx - 160, by + 60], [bx - 150, by + 140]], Y, 8, 3, 'round'); p.ell(bx - 150, by + 150, 9, 16, '#5a3418', 4);
};
/** ELEFANTE (lado direito). t anima a orelha */
export const fxElephant = (p, t = 0) => {
  const G = '#9aa3ae', G2 = '#7d8693', bx = 250, by = 640;
  const NEAR = [], FEET = []; const leg = (x, far) => { const pts = aTaper([[x, by + 40], [x, 965]], 78, 70); if (far) aGroup(p, [{ pts, col: G2 }], 8); else NEAR.push({ pts, col: G }); const toes = () => { for (let k = 0; k < 3; k++) p.ell(x - 22 + k * 22, 958, 9, 7, '#e8e2d4', 3); }; if (far) toes(); else FEET.push(toes); };
  leg(bx - 110, true); leg(bx + 90, true);
  const hx = bx + 175, hy = by - 95;
  const trunk = aTaper([[hx + 55, hy + 30], [hx + 95, hy + 120], [hx + 100, hy + 230], [hx + 80, hy + 300]], 64, 30);
  leg(bx - 70, false); leg(bx + 130, false);
  aGroup(p, [...NEAR, { pts: aEll(bx, by, 190, 135, -0.05), col: G }, { pts: aEll(hx, hy, 105, 98), col: G }, { pts: trunk, col: G }], 10); FEET.forEach((fn) => fn());
  for (let k = 0; k < 6; k++) p.arc(hx + 92 - k * 1.5, hy + 110 + k * 28, 22, 6, 10, 170, 3, G2);
  p.poly(aTaper([[hx + 40, hy + 70], [hx + 90, hy + 95], [hx + 125, hy + 75]], 22, 6), '#f6f0e2', 5);
  const flap = Math.sin(t * 6) * 12;
  const ear = aEll(hx - 62, hy + 28, 66 + flap, 92, -0.1); aGroup(p, [{ pts: ear, col: G }], 9); p.clip(ear, () => p.ell(hx - 56, hy + 32, 46 + flap, 70, '#d9a6a8', 0));
  aEye(p, hx + 40, hy - 20, 13, { look: 0.4, lid: 0.3, skin: G, lashes: true });
  p.band([[bx - 185, by - 20], [bx - 215, by + 60]], G, 10, 3, 'round'); p.ell(bx - 216, by + 68, 8, 14, '#4a4a4a', 3);
};
/** RATO (lado direito) */
export const fxRat = (p, t = 0) => {
  const G = '#9a9aa4', bx = 290, by = 905;
  p.band([[bx - 70, by + 10], [bx - 140, by + 30], [bx - 190, by - 10], [bx - 210, by - 60]], '#e6a8b4', 9, 3, 'round');
  aGroup(p, [{ pts: aEll(bx, by, 78, 50, -0.05), col: G }, { pts: aTaper([[bx + 50, by - 10], [bx + 140, by + 12]], 66, 14), col: G }], 7);
  p.clip(aEll(bx, by, 78, 50, -0.05), () => p.ell(bx + 10, by + 34, 60, 20, '#d8d6dc', 0));
  aGroup(p, [{ pts: aEll(bx + 52, by - 46, 22, 26, -0.3), col: G }], 6); p.ell(bx + 52, by - 46, 13, 16, '#e6a8b4', 0, 0, 360, -17);
  p.ell(bx + 144, by + 10, 9, 8, '#d0607a', 3); aEye(p, bx + 86, by - 8, 9, { look: 0.6 });
  for (const d of [-8, 0, 8]) p.stroke([[bx + 128, by + 14], [bx + 175, by + 6 + d * 2]], 2);
  for (const x of [bx - 40, bx + 30]) p.ell(x, by + 48, 16, 8, '#e6a8b4', 3);
};
/** VACA (lado direito) */
export const fxCow = (p) => {
  const W = '#f6f3ec', B = '#2a2622', bx = 260, by = 720;
  const NEAR = [], FEET = []; const leg = (x, far) => { const pts = aTaper([[x, by + 40], [x, 950]], 40, 30); if (far) aGroup(p, [{ pts, col: '#dcd8d0' }], 7); else NEAR.push({ pts, col: W }); if (far) aHoof(p, x, 972, 20); else FEET.push(() => aHoof(p, x, 972, 20)); };
  leg(bx - 105, true); leg(bx + 95, true);
  const hx = bx + 205, hy = by - 70;
  const body = aEll(bx, by, 175, 95, -0.03);
  leg(bx - 75, false); leg(bx + 125, false);
  aGroup(p, [...NEAR, { pts: body, col: W }, { pts: aTaper([[bx + 140, by - 30], [hx - 20, hy + 10]], 110, 80), col: W }, { pts: aEll(hx, hy, 62, 54), col: W }, { pts: aEll(hx + 40, hy + 34, 40, 30), col: '#f0b6b2' }], 9); FEET.forEach((fn) => fn());
  p.clip(body, () => { for (const [x, y, a, b] of [[bx - 80, by - 40, 60, 46], [bx + 50, by + 20, 44, 34], [bx - 10, by - 70, 30, 24], [bx + 120, by - 60, 30, 26]]) p.poly(aEll(x, y, a, b, 0.4, 12), B, 0); });
  p.poly(aEll(hx - 14, hy - 18, 26, 20, 0.3, 10), B, 0);
  for (const sd of [-1, 1]) { aGroup(p, [{ pts: aTaper([[hx - 20 + sd * 22, hy - 44], [hx - 22 + sd * 38, hy - 82]], 14, 6), col: '#e8dcb8' }], 4); aGroup(p, [{ pts: aEll(hx - 30 + sd * 46, hy - 30, 22, 12, sd * 0.4), col: W }], 5); }
  aEye(p, hx + 8, hy - 8, 11, { look: 0.5, lashes: true, lid: 0.2, skin: W }); for (const d of [-10, 10]) p.ell(hx + 52 + d * 0.4, hy + 36 + d, 5, 4, '#9a5a5a', 0);
  p.ell(bx + 20, by + 92, 40, 20, '#f0b6b2', 5);
  p.band([[bx - 172, by - 30], [bx - 196, by + 60], [bx - 188, by + 150]], W, 9, 3, 'round'); p.ell(bx - 188, by + 160, 11, 18, B, 4);
};
/** DINOSSAURO saurópode (lado direito) */
export const fxSauro = (p) => {
  const G = '#6fa35e', G2 = '#4f8040', bx = 250, by = 700;
  const NEAR = [], FEET = []; const leg = (x, far) => { const pts = aTaper([[x, by + 40], [x, 960]], 74, 64); if (far) aGroup(p, [{ pts, col: G2 }], 8); else NEAR.push({ pts, col: G }); const toes = () => { for (let k = 0; k < 3; k++) p.ell(x - 22 + k * 22, 958, 8, 6, '#e8e2d4', 3); }; if (far) toes(); else FEET.push(toes); };
  leg(bx - 120, true); leg(bx + 100, true);
  const neck = aTaper([[bx + 140, by - 40], [bx + 230, by - 230], [bx + 280, by - 470], [bx + 300, by - 560]], 120, 46);
  const tail = aTaper([[bx - 160, by - 10], [bx - 260, by + 40], [bx - 340, by + 130], [bx - 380, by + 220]], 100, 10);
  const hx = bx + 320, hy = by - 580;
  leg(bx - 80, false); leg(bx + 140, false);
  aGroup(p, [...NEAR, { pts: aEll(bx, by, 200, 120), col: G }, { pts: neck, col: G }, { pts: tail, col: G }, { pts: aEll(hx, hy, 50, 30, 0.1), col: G }], 10); FEET.forEach((fn) => fn());
  p.clip(aEll(bx, by, 200, 120), () => p.ell(bx, by + 80, 170, 50, '#a8cf8a', 0));
  for (let k = 0; k < 9; k++) p.ell(bx - 140 + k * 36, by - 110 + Math.abs(k - 4) * 6, 12, 8, G2, 0);
  aEye(p, hx + 6, hy - 6, 10, { look: 0.6 }); p.arc(hx + 32, hy + 12, 14, 5, 20, 160, 4);
};
/** URSO-POLAR (lado direito) */
export const fxBear = (p) => {
  const W = '#f4f6fa', S = '#c9d4e2', bx = 280, by = 700;
  const NEAR = [], FEET = []; const leg = (x, far) => { const pts = aTaper([[x, by + 40], [x, 950]], 72, 64); if (far) aGroup(p, [{ pts, col: '#dde4ee', shadow: S }], 8); else NEAR.push({ pts, col: W, shadow: S }); const toes = () => { for (let k = 0; k < 3; k++) p.ell(x - 18 + k * 18 + 10, 960, 7, 6, '#2a2a30', 0); }; if (far) toes(); else FEET.push(toes); };
  leg(bx - 110, true); leg(bx + 95, true);
  const hx = bx + 220, hy = by - 60;
  leg(bx - 70, false); leg(bx + 135, false);
  aGroup(p, [...NEAR, { pts: aEll(bx, by, 200, 125), col: W, shadow: S }, { pts: aEll(bx - 150, by - 40, 60, 60), col: W, shadow: S }, { pts: aEll(hx, hy, 80, 70), col: W, shadow: S }, { pts: aEll(hx + 70, hy + 22, 42, 30), col: W, shadow: S }], 10); FEET.forEach((fn) => fn());
  for (const sd of [-1, 1]) { aGroup(p, [{ pts: aEll(hx - 30 + sd * 34, hy - 64, 20, 18), col: W, shadow: S }], 6); p.ell(hx - 30 + sd * 34, hy - 64, 9, 8, '#c8b8c0', 0); }
  p.ell(hx + 108, hy + 16, 14, 11, '#1a1a1e', 4); p.stroke([[hx + 100, hy + 34], [hx + 86, hy + 44]], 4); aEye(p, hx + 26, hy - 14, 11, { look: 0.6 });
};
/** URUBU (de frente, asas abertas). flap -1..1, scare 0/1, open 0..1 */
export const fxVulture = (p, flap = 0, scare = 0, open = 0, look = 0) => {
  const BLK = '#2c2428', BLK2 = '#40363a', cx = 300, cy = 520, a = flap * 0.75;
  for (const s of [-1, 1]) {
    const base = [[cx + s * 40, cy - 30], [cx + s * 160, cy - 80 - 90 * a], [cx + s * 270, cy - 60 - 170 * a]], tipY = cy - 60 - 170 * a;
    const wing = [[cx + s * 40, cy - 30], [cx + s * 160, cy - 85 - 90 * a], [cx + s * 285, tipY - 10]];
    for (let k = 0; k < 6; k++) { const fx = cx + s * (300 - k * 22), fy = tipY + 20 + k * 28 - 60 * a * (k / 6); wing.push([fx + s * 30, fy + 40], [fx, fy + 30]); }
    wing.push([cx + s * 120, cy + 70 - 40 * a], [cx + s * 40, cy + 40]);
    aGroup(p, [{ pts: wing, col: BLK, shadow: '#1a1416' }], 8);
    for (let k = 0; k < 5; k++) p.stroke([[cx + s * (150 + k * 24), cy - 40 - (70 + k * 18) * a], [cx + s * (170 + k * 24), cy + 20 - (40 + k * 18) * a]], 4, '#5a5054');
  }
  aGroup(p, [{ pts: aEll(cx, cy + 30, 78, 112), col: BLK2 }, { pts: [[cx - 40, cy + 120], [cx + 40, cy + 120], [cx + 22, cy + 192], [cx - 22, cy + 192]], col: BLK }], 9);
  for (const s of [-1, 1]) { p.band([[cx + s * 25, cy + 130], [cx + s * 32, cy + 178]], '#d9c9b0', 9, 3, 'round'); p.stroke([[cx + s * 32, cy + 180], [cx + s * 44, cy + 190]], 4); }
  for (let k = 0; k < 9; k++) { const t = k / 8; p.ell(cx - 66 + t * 132, cy - 72 + Math.sin(t * Math.PI) * -10, 20, 16, '#f2ebe2', 4); }
  const hx = cx + look * 14, hy = cy - 145 - (scare ? 25 : 0);
  aGroup(p, [{ pts: aTaper([[cx, cy - 75], [hx, hy + 20]], 30, 22), col: '#c96a5e' }, { pts: aEll(hx, hy, 52, 46), col: '#d8705f' }], 8);
  for (let k = 0; k < 4; k++) p.arc(hx, hy - 30 + k * 8, 26 - k * 3, 6, 200, 340, 2.5, '#b0503f');
  const ey = hy - 10, er = scare ? 18 : 13;
  for (const s of [-1, 1]) { aEye(p, hx + s * 22, ey, er, { look: s * 0.2 + look, iris: '#1a1214', lid: scare ? 0 : 0.35, skin: '#d8705f' }); if (!scare) p.stroke([[hx + s * 8, ey - 20], [hx + s * 34, ey - 14]], 5, '#5a2a26'); }
  p.poly([[hx - 15, hy + 6], [hx + 15, hy + 6], [hx + 12, hy + 30 + open * 8], [hx + 2, hy + 48 + open * 10], [hx - 4, hy + 38], [hx - 12, hy + 30 + open * 8]], '#efe0b0', 5);
  p.stroke([[hx - 6, hy + 18], [hx + 6, hy + 18]], 3, '#b8a070');
  if (open) p.ell(hx, hy + 32, 9, 10 * open, '#7a1e28', 4);
  if (scare) for (let k = 0; k < 5; k++) { const ang = -Math.PI / 2 + (k - 2) * 0.35; p.stroke([[hx + Math.cos(ang) * 75, hy + Math.sin(ang) * 70], [hx + Math.cos(ang) * 105, hy + Math.sin(ang) * 100]], 7); }
};

/** FORMIGA-CARPINTEIRA de lado (virada para a direita). o: walk 0..1, zombie 0..1, veins 0..1, stalk 0..1, bite 0/1, shake px, look, spiral */
export const fxAnt = (p, o = {}) => {
  const z = o.zombie || 0, sh = o.shake || 0, g = p.g;
  const C = z > 0.5 ? '#5e4c44' : '#3a2824', C2 = z > 0.5 ? '#7c6a5e' : '#5a3e34', LEG = z > 0.5 ? '#4a3a34' : '#2c1e1a';
  g.save(); g.translate(sh, 0);
  const ph = (o.walk || 0) * Math.PI * 2;
  // legs: far side first (lighter), then near side
  const hips = [285, 320, 355];
  const leg = (hx, k, far) => { const s = Math.sin(ph + k * Math.PI + (far ? Math.PI : 0)), lift = Math.max(0, s) * 26; const fx = hx + (k - 1) * 70 + s * 34, kx = hx + (k - 1) * 40 + s * 14;
    p.band([[hx, 880], [kx, 818 - lift * 0.4], [fx, 968 - lift]], far ? mul(LEG, [1.5, 1.45, 1.4]) : LEG, far ? 9 : 11, 3, 'round'); };
  hips.forEach((hx, k) => leg(hx + 8, k, true));
  // antennae
  const at = Math.sin(ph * 2) * 8;
  p.band([[452, 782], [488, 722 + at], [566, 700 + at * 1.4]], LEG, 7, 2.5, 'round');
  // gaster, petiole, thorax, head
  aGroup(p, [{ pts: aEll(150, 868, 112, 82, 0.08), col: C }, { pts: aEll(246, 884, 24, 22), col: C }, { pts: aEll(320, 868, 78, 44, -0.08), col: C }, { pts: aEll(452, 846, 74, 64, 0.05), col: C }], 8);
  // shine
  p.ell(120, 822, 44, 16, 'rgba(255,255,255,.22)', 0, 0, 360, -12); p.ell(440, 806, 26, 11, 'rgba(255,255,255,.22)', 0, 0, 360, -10);
  // gaster stripes
  for (const k of [0, 1, 2]) p.stroke([[110 + k * 38, 798 + k * 2], [104 + k * 38, 940 - k * 4]], 3, mul(C, [0.7, 0.7, 0.7]));
  // fungal threads under the shell
  if (o.veins) { const v = o.veins; g.save(); g.globalAlpha = Math.min(1, v * 1.4); const r = P_rng(7);
    for (let i = 0; i < Math.round(26 * v); i++) { const cx = 60 + r() * 440, cy = 800 + r() * 120; let x = cx, y = cy; const pts = [[x, y]]; for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 30; pts.push([x, y]); } p.stroke(pts, 3.5, '#f3ecd2'); }
    g.restore(); }
  // mandibles
  const open = o.bite ? 0 : 0.35;
  p.band([[506, 870], [548, 878 - open * 30], [566, 896 - open * 40]], '#24160f', 10, 3, 'round');
  p.band([[506, 880], [548, 900 + open * 20], [566, 900 + open * 30]], '#24160f', 10, 3, 'round');
  // eye
  if (o.spiral || z > 0.5) { p.ell(470, 830, 26, 27, '#f6f1e2', 4.5); const sp = []; for (let k = 0; k < 30; k++) { const a = k / 30 * 13 + (o.spin || 0), r = k / 30 * 21; sp.push([470 + Math.cos(a) * r, 830 + Math.sin(a) * r]); } p.stroke(sp, 3.2, '#3a2a40'); }
  else aEye(p, 470, 830, 26, { look: o.look ?? 0.6 });
  // near legs
  hips.forEach((hx, k) => leg(hx, k, false));
  // stalk from the back of the head
  if (o.stalk) { const t = o.stalk, top = 790 - 520 * t, bx = 420 - 60 * t;
    p.band([[440, 800], [436, (800 + top) / 2], [bx, top]], '#d9c9a0', 16 - 4 * t, 3.5, 'round');
    if (t > 0.55) { const k = (t - 0.55) / 0.45; aGroup(p, [{ pts: aEll(bx, top + 30, 24 * k + 4, 40 * k + 6), col: '#b9905a' }], 6); for (let i = 0; i < 6; i++) p.dot(bx - 14 + (i % 3) * 14, top + 10 + Math.floor(i / 3) * 34, 4 * k, '#f0dfb0'); } }
  g.restore();
};
/** chuva de esporos: pontinhos claros caindo (t = tempo em quadros) */
export const fxSpores = (p, t = 0) => { const r = P_rng(31); for (let i = 0; i < 70; i++) { const x = -150 + r() * 900, sp = 2 + r() * 5, y = (r() * 1000 + t * sp) % 1050 - 40, s = 3 + r() * 6;
  p.dot(x + Math.sin(t * 0.05 + i) * 18, y, s * 1.8, 'rgba(255,245,200,.25)'); p.dot(x + Math.sin(t * 0.05 + i) * 18, y, s, 'rgba(255,248,215,.95)'); } };
/** um esporo brilhando no chão */
export const fxSpore = (p, t = 0) => { p.dot(300, 950, 46 + Math.sin(t * 0.3) * 8, 'rgba(255,240,170,.35)'); p.dot(300, 950, 16, '#fff6d2'); };
/** termômetro "36 °C" */
export const fxThermo = (p, t = 1) => { const g = p.g; p.poly([[260, 300], [340, 300], [340, 820], [260, 820]], '#ffffff', 8); p.ell(300, 860, 70, 70, '#e8483b', 8);
  p.poly([[282, 820 - 480 * t], [318, 820 - 480 * t], [318, 830], [282, 830]], '#e8483b', 0); for (let k = 0; k < 8; k++) p.stroke([[340, 360 + k * 56], [370, 360 + k * 56]], 4);
  g.save(); g.font = '900 120px Inter, sans-serif'; g.textAlign = 'center'; g.lineWidth = 16; g.strokeStyle = '#241726'; g.fillStyle = '#ffd63f'; g.strokeText('36 °C', 300, 220); g.fillText('36 °C', 300, 220); g.restore(); };

// ================= BICHOS do Short do dragão (desenho próprio, traço do canal) =================
const KI = '#1a1424';
const dBlob = (g, pts, fill, lw = 10) => { g.beginPath(); const n = pts.length; g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = KI; g.lineJoin = 'round'; g.stroke(); } };
const dEye = (g, x, y, r, look = 0, lid = 0, angry = 0) => { g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = r * 0.22; g.strokeStyle = KI; g.stroke();
  g.fillStyle = KI; g.beginPath(); g.arc(x + look * r * 0.35, y + r * 0.1, r * 0.48, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look * r * 0.35 - r * 0.15, y - r * 0.1, r * 0.15, 0, 7); g.fill();
  if (lid > 0) { g.fillStyle = '#4f9a4a'; g.beginPath(); g.ellipse(x, y - r * (1 - lid), r * 1.08, r * lid * 1.05, 0, Math.PI, 0); g.fill(); g.stroke(); }
  if (angry) { g.lineWidth = r * 0.3; g.beginPath(); g.moveTo(x - r * 1.1, y - r * 1.3); g.lineTo(x + r * 1.0, y - r * 0.8); g.stroke(); } };
/** DRAGÃO de lado (cabeça à direita). o: flap 0..1 (fase), effort 0..1 (cara de esforço), hop px, fire 0..1, sweat, col */
export const fxDragonD = (p, o = {}) => { const g = p.g, fl = o.flap || 0, ef = o.effort || 0, hop = o.hop || 0, C = o.col || '#4f9a4a', D = '#3a7a3a', B = '#f2d27a';
  g.save(); g.translate(0, -hop);
  const wa = Math.sin(fl * Math.PI * 2);                       // asa: -1 baixo .. 1 cima
  const wing = (dx, back) => { const sx = 300 + dx, sy = 520, tipY = sy - 330 * wa - 40, tipX = sx - 260 + Math.abs(wa) * 40;
    const pts = [[sx, sy], [sx - 40, sy - 160 * wa - 30], [tipX, tipY], [tipX + 10, tipY + 90 + 60 * (1 - wa)], [sx - 170, sy + 40 - 80 * wa], [sx - 120, sy + 70 - 30 * wa], [sx - 60, sy + 50]];
    dBlob(g, pts, back ? '#2f6a32' : '#6abb5a', 10); g.lineWidth = 6; g.strokeStyle = back ? '#1f4a22' : D;
    for (const k of [0.35, 0.65]) { g.beginPath(); g.moveTo(sx - 20, sy - 10); g.lineTo(lerpN(sx, tipX, k + 0.2), lerpN(sy, tipY + 90, k + 0.15)); g.stroke(); } };
  const lerpN = (a, b, t) => a + (b - a) * t;
  wing(30, true);
  // cauda
  dBlob(g, [[190, 760], [60, 800], [-60, 720], [-120, 640], [-90, 700], [10, 840], [160, 860], [230, 820]], C, 10); dBlob(g, [[-120, 640], [-170, 600], [-110, 610], [-130, 560], [-80, 650]], '#e8742a', 8);
  // pernas de trás e da frente
  for (const [x, ph] of [[200, 0], [400, 0.5]]) { const lift = Math.max(0, Math.sin((o.run || 0) * 6.28 + ph * 6.28)) * 40; dBlob(g, [[x - 40, 780], [x + 40, 780], [x + 50, 950 - lift], [x + 80, 975 - lift], [x - 30, 975 - lift], [x - 30, 900]], D, 10); }
  // corpo
  dBlob(g, [[140, 620], [260, 520], [420, 520], [500, 620], [480, 800], [330, 860], [170, 820]], C, 11);
  dBlob(g, [[300, 600], [430, 610], [460, 740], [380, 830], [300, 800], [280, 700]], B, 8);
  for (let i = 0; i < 5; i++) { g.lineWidth = 5; g.strokeStyle = '#c9a24a'; g.beginPath(); g.moveTo(300 + i * 8, 640 + i * 38); g.lineTo(440 - i * 10, 650 + i * 36); g.stroke(); }
  // pescoço + cabeça
  const hx = 540 + ef * 10, hy = 330 + Math.sin(fl * 6.28) * 10;
  dBlob(g, [[400, 560], [430, 430], [hx - 60, hy + 40], [hx - 20, hy + 90], [480, 480], [500, 600]], C, 11);
  for (let k = 0; k < 4; k++) { const t = k / 4; const x = 420 + (hx - 60 - 420) * t, y = 540 + (hy + 30 - 540) * t; dBlob(g, [[x - 14, y - 4], [x, y - 34], [x + 14, y - 4]], '#e8742a', 6); }
  dBlob(g, [[hx - 90, hy - 40], [hx - 10, hy - 70], [hx + 110, hy - 20], [hx + 130, hy + 30], [hx + 60, hy + 70 + ef * 10], [hx - 70, hy + 80]], C, 11);
  dBlob(g, [[hx - 60, hy - 60], [hx - 90, hy - 140], [hx - 30, hy - 66]], '#f2e6c8', 8); dBlob(g, [[hx - 10, hy - 66], [hx + 0, hy - 150], [hx + 30, hy - 60]], '#f2e6c8', 8);
  g.fillStyle = KI; g.beginPath(); g.arc(hx + 100, hy - 6, 7, 0, 7); g.fill();
  dEye(g, hx + 10, hy - 18, 30, 0.6, ef > 0.5 ? 0.45 : 0, ef > 0.3);
  g.lineWidth = 8; g.strokeStyle = KI; g.beginPath();
  if (ef > 0.3) { g.moveTo(hx + 20, hy + 40); for (let k = 0; k < 6; k++) g.lineTo(hx + 30 + k * 16, hy + 40 + (k % 2 ? -10 : 8)); } else { g.moveTo(hx + 30, hy + 42); g.quadraticCurveTo(hx + 70, hy + 56, hx + 110, hy + 30); } g.stroke();
  if (o.sweat) for (const [x, y] of [[hx - 70, hy - 50], [hx - 40, hy - 90]]) { g.fillStyle = '#8fd0ff'; g.beginPath(); g.moveTo(x, y - 18); g.quadraticCurveTo(x + 14, y + 6, x, y + 10); g.quadraticCurveTo(x - 14, y + 6, x, y - 18); g.fill(); g.lineWidth = 4; g.stroke(); }
  if (o.fire) { const L = 260 * o.fire; const gr = g.createLinearGradient(hx + 130, 0, hx + 130 + L, 0); gr.addColorStop(0, '#fff6a0'); gr.addColorStop(0.4, '#ffb030'); gr.addColorStop(1, 'rgba(255,80,30,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(hx + 120, hy + 20); g.quadraticCurveTo(hx + 130 + L * 0.5, hy - 60, hx + 130 + L, hy + 10); g.quadraticCurveTo(hx + 130 + L * 0.5, hy + 90, hx + 120, hy + 40); g.fill(); }
  wing(-10, false);
  g.restore(); };
/** QUETZALCOATLUS (pterossauro gigante) em pé, de 4 apoios, de lado. o: launch 0..1 (agacha e salta), flap */
export const fxPteroD = (p, o = {}) => { const g = p.g, L = o.launch || 0, crouch = Math.sin(Math.min(1, L * 2) * Math.PI) * 60, up = L > 0.5 ? (L - 0.5) * 2 * 400 : 0, C = '#c98a5a', D = '#8a5a3a';
  g.save(); g.translate(0, crouch - up);
  if (L > 0.55) { const wa = Math.sin((o.flap || 0) * 6.28); dBlob(g, [[260, 560], [-200, 480 - 200 * wa], [-120, 600 - 100 * wa], [260, 640]], '#e0b088', 9); dBlob(g, [[320, 560], [800, 480 - 200 * wa], [720, 600 - 100 * wa], [320, 640]], '#e0b088', 9); }
  else { for (const [x0, x1] of [[200, 120], [330, 400]]) dBlob(g, [[x0 - 15, 600], [x0 + 15, 600], [x1 + 20, 975], [x1 - 20, 975]], D, 9); dBlob(g, [[180, 560], [120, 700], [90, 975], [60, 975], [110, 620]], '#e0b088', 8); }
  dBlob(g, [[170, 520], [320, 480], [380, 560], [330, 650], [190, 650]], C, 10);
  dBlob(g, [[330, 520], [360, 300], [380, 140], [400, 140], [390, 320], [370, 540]], C, 10);
  dBlob(g, [[350, 150], [380, 60], [420, 40], [640, 180], [420, 150]], '#e8d6a8', 9); dBlob(g, [[360, 110], [330, -20], [400, 70]], '#c8302f', 8);
  dEye(g, 398, 100, 14, 0.5);
  g.restore(); };
/** GIRAFA de lado (escala de altura) */
export const fxGiraffeD = (p, o = {}) => { const g = p.g, C = '#f2c24a';
  for (const x of [200, 240, 360, 400]) dBlob(g, [[x - 14, 640], [x + 14, 640], [x + 12, 975], [x - 12, 975]], C, 8);
  dBlob(g, [[170, 560], [430, 520], [450, 660], [190, 680]], C, 10); dBlob(g, [[400, 560], [440, 200], [470, 200], [440, 600]], C, 10); dBlob(g, [[420, 200], [470, 150], [540, 190], [520, 230], [440, 240]], C, 10);
  const r = P_rng(3); g.fillStyle = '#b86a2a'; for (let i = 0; i < 22; i++) { const x = 200 + r() * 220, y = 570 + r() * 90; g.beginPath(); g.arc(x, y, 10 + r() * 8, 0, 7); g.fill(); }
  for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(430 + i * 3, 260 + i * 45, 10, 0, 7); g.fill(); }
  dEye(g, 470, 180, 11, 0.4); for (const x of [440, 470]) { g.lineWidth = 7; g.strokeStyle = KI; g.beginPath(); g.moveTo(x, 160); g.lineTo(x - 6, 120); g.stroke(); g.fillStyle = '#b86a2a'; g.beginPath(); g.arc(x - 6, 116, 8, 0, 7); g.fill(); } };
/** ABETARDA (ave voadora pesada) — redondinha. o: flap */
export const fxBirdD = (p, o = {}) => { const g = p.g, wa = Math.sin((o.flap || 0) * 6.28);
  for (const x of [260, 330]) { g.lineWidth = 9; g.strokeStyle = '#c9a24a'; g.beginPath(); g.moveTo(x, 860); g.lineTo(x, 975); g.stroke(); }
  dBlob(g, [[160, 760], [300, 650], [440, 700], [450, 820], [300, 880], [180, 840]], '#a8763e', 10); dBlob(g, [[220, 720], [120, 640 - 120 * wa], [330, 700]], '#c89a5a', 9);
  dBlob(g, [[400, 700], [430, 560], [470, 540], [500, 580], [470, 700]], '#d8d0c0', 9); dBlob(g, [[495, 570], [550, 585], [495, 595]], '#c9a24a', 6); dEye(g, 470, 572, 10, 0.5); };
/** BESOURO-BOMBARDEIRO soltando jato quente para trás (spray 0..1) */
export const fxBeetleD = (p, o = {}) => { const g = p.g, sp = o.spray || 0;
  if (sp > 0) { for (let i = 0; i < 14; i++) { const t = (i / 14 + sp * 2) % 1, x = 170 - t * 220, y = 820 - Math.sin(t * 3) * 40 - i % 3 * 10; g.fillStyle = `rgba(255,${180 - t * 120},60,${0.9 - t * 0.8})`; g.beginPath(); g.arc(x, y, 14 + t * 30, 0, 7); g.fill(); } }
  for (const [x, ph] of [[230, 0], [300, 0.3], [370, 0.6]]) { g.lineWidth = 8; g.strokeStyle = KI; g.beginPath(); g.moveTo(x, 860); g.lineTo(x + 20 * Math.sin((o.run || 0) * 6.28 + ph * 6.28), 975); g.stroke(); }
  dBlob(g, [[170, 830], [240, 740], [380, 740], [420, 820], [380, 880], [220, 890]], '#e8742a', 10); g.fillStyle = '#1e2a3a'; g.beginPath(); g.ellipse(300, 790, 70, 40, 0, 0, 7); g.fill();
  dBlob(g, [[410, 790], [470, 770], [500, 820], [450, 850], [410, 840]], '#c8302f', 9); dEye(g, 470, 800, 10, 0.6);
  g.lineWidth = 6; g.beginPath(); g.moveTo(490, 790); g.quadraticCurveTo(530, 740, 560, 760); g.stroke(); };
/** VENTILADOR gigante de lado (hélice girando) */
export const fxFanD = (p, o = {}) => { const g = p.g, a = o.spin || 0;
  g.fillStyle = '#9aa0a8'; g.fillRect(285, 560, 30, 400); dBlob(g, [[200, 960], [400, 960], [380, 990], [220, 990]], '#5a5a60', 8);
  g.save(); g.translate(300, 420); g.lineWidth = 8; g.strokeStyle = KI; g.fillStyle = 'rgba(220,235,255,.35)'; g.beginPath(); g.arc(0, 0, 190, 0, 7); g.fill(); g.stroke();
  for (let k = 0; k < 3; k++) { g.save(); g.rotate(a + k * 2.094); dBlob(g, [[0, 0], [60, -40], [150, -30], [160, 20], [40, 30]], '#4f8fd8', 7); g.restore(); }
  g.fillStyle = '#e8483b'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.stroke();
  for (let k = 0; k < 12; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * 0.52) * 190, Math.sin(k * 0.52) * 190); g.lineWidth = 2; g.stroke(); } g.restore(); };

// ================= POLVO (desenho próprio). o: xray 0..1, beat 0..1 (pulso), stop (3º coração parado), col, wig (fase), squeeze 0..1, taste, look, happy, neur =================
export const fxOctopus = (p, o = {}) => { const g = p.g, X = o.xray || 0, col = o.col || '#d8506a', dark = o.dark || '#a8344e', sq = o.squeeze || 0, w = o.wig || 0;
  const KI = '#1a1424', P2 = (pts, fill, lw = 10) => { g.beginPath(); const n = pts.length; g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = KI; g.stroke(); } };
  g.save(); g.translate(300, 975); g.scale(1 - sq * 0.55, 1 + sq * 0.25); g.translate(-300, -975);
  // braços (8): curvas com ventosas
  for (let k = 0; k < 8; k++) { const side = k < 4 ? -1 : 1, j = k % 4, ph = w * 6.28 + k * 0.9 + (o.indep ? k * 1.7 : 0), bx = 300 + side * (20 + j * 26), by = 720;
    const pts = []; const R = o.reach && k === 0 ? o.reach : 0;
    for (let i = 0; i <= 12; i++) { const t = i / 12; if (R) { const tx = bx + (-120 - bx) * R * t, ty = by + (60 + 40 * Math.sin(t * 3.1)) * t - 140 * R * t * t; pts.push([tx + Math.sin(ph + t * 6) * 10 * (1 - R), ty]); }
      else pts.push([bx + side * (40 + j * 40) * t + Math.sin(ph + t * 4) * 30 * t, by + 240 * t - Math.sin(t * 3.1) * 60 * (j % 2 ? 0.6 : 1) + Math.cos(ph + t * 3) * 20 * t]); }
    g.lineCap = 'round'; for (const [lw, c] of [[46, KI], [36, k < 2 || k > 5 ? dark : col]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    for (let i = 3; i <= 12; i += 2) { const [x, y] = pts[i]; const r = 9 * (1 - i / 16); g.fillStyle = '#f8d8c8'; g.beginPath(); g.arc(x, y + 6, r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = KI; g.stroke();
      if (o.taste && i > 8) { g.fillStyle = 'rgba(255,240,120,.9)'; g.beginPath(); g.arc(x + side * 14, y - 10, 6, 0, 7); g.fill(); } }
    if (o.reach && k === 0 && o.reach > 0.75) { g.lineWidth = 40; g.strokeStyle = 'rgba(10,18,24,' + ((o.reach - 0.75) * 3.6).toFixed(2) + ')'; g.beginPath(); pts.slice(10).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    if (X > 0 && o.neur) for (let i = 2; i <= 12; i++) { const [x, y] = pts[i]; g.fillStyle = `rgba(255,255,140,${0.5 + 0.5 * Math.sin(ph * 3 + i)})`; g.beginPath(); g.arc(x, y - 4, 5, 0, 7); g.fill(); } }
  // manto (cabeça)
  P2([[300, 260], [450, 330], [480, 520], [430, 700], [300, 760], [170, 700], [120, 520], [150, 330]], col, 11);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(240, 400, 50, 90, -0.3, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = dark; g.beginPath(); g.arc(200 + (i * 47) % 220, 360 + (i * 61) % 280, 10 + (i % 3) * 5, 0, 7); g.fill(); }
  // raio-x: vasos azuis + 3 corações
  if (X > 0) { g.save(); g.globalAlpha = X; g.fillStyle = 'rgba(20,30,70,.55)'; g.beginPath(); g.ellipse(300, 520, 165, 220, 0, 0, 7); g.fill();
    g.strokeStyle = '#4fb4ff'; g.lineWidth = 10; for (const [a, b] of [[[210, 480], [300, 400]], [[390, 480], [300, 400]], [[300, 400], [300, 290]], [[300, 400], [220, 720]], [[300, 400], [380, 720]]]) { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
    const heart = (x, y, s, on, c) => { const k = on ? 1 + 0.18 * Math.sin((o.beat || 0) * 6.28) : 1; g.save(); g.translate(x, y); g.scale(s * k, s * k); g.fillStyle = on ? c : '#7a7a88'; g.strokeStyle = '#fff'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -30, -50, 0, -22); g.bezierCurveTo(30, -50, 60, -10, 0, 30); g.fill(); g.stroke(); g.restore(); };
    if (o.flow) { const ft = o.ft || 0;
      // brânquias (penas dos dois lados)
      for (const sd of [-1, 1]) { const gx = 300 + sd * 150, on = o.flow === 'gill' || o.flow === 'all' || o.flow === 'stop';
        g.save(); g.translate(gx, 470); g.fillStyle = on ? '#ff8aa8' : '#c87a8a'; g.strokeStyle = '#fff'; g.lineWidth = 4;
        for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(sd * 6, -60 + k * 24, 34, 11, sd * 0.3, 0, 7); g.fill(); g.stroke(); } g.restore(); }
      const dots = (path, n, col, speed) => { for (let i = 0; i < n; i++) { const t = ((ft * speed + i / n) % 1); const k = t * (path.length - 1), j = Math.floor(k), r = k - j; const a = path[j], b = path[Math.min(path.length - 1, j + 1)];
        g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r, 13, 0, 7); g.fill(); g.stroke(); } };
      if (o.flow === 'gill' || o.flow === 'all' || o.flow === 'stop') for (const sd of [-1, 1]) dots([[300 + sd * 90, 480], [300 + sd * 150, 470], [300 + sd * 150, 400]], 4, '#9fd8ff', 0.9);
      if (o.flow === 'body' || o.flow === 'all') { for (const pth of [[[300, 380], [300, 290], [300, 230]], [[300, 380], [220, 720], [170, 900]], [[300, 380], [380, 720], [430, 900]], [[300, 380], [260, 720], [240, 950]], [[300, 380], [340, 720], [360, 950]]]) dots(pth, 4, '#2f7af8', 0.8); }
      if (o.flow === 'stop') { g.strokeStyle = '#e8483b'; g.lineWidth = 14; g.beginPath(); g.moveTo(250, 330); g.lineTo(350, 430); g.moveTo(350, 330); g.lineTo(250, 430); g.stroke(); } }
    heart(210, 480, 0.85, true, '#3f9aff'); heart(390, 480, 0.85, true, '#3f9aff'); heart(300, 380, 1.15, !o.stop, '#4fb4ff'); g.restore(); }
  // olhos
  for (const x of [235, 365]) { g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(x, 600, 38, 34, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = KI; g.stroke();
    g.fillStyle = KI; g.beginPath(); g.roundRect(x - 20 + (o.look || 0) * 9, 590, 40, 22, 11); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8 + (o.look || 0) * 9, 594, 6, 0, 7); g.fill(); }
  if (o.happy) { g.lineWidth = 9; g.strokeStyle = KI; g.beginPath(); g.arc(300, 660, 34, 0.2, Math.PI - 0.2); g.stroke(); }
  g.restore(); };
export const fxDrop = (p, o = {}) => { const g = p.g, c = o.col || '#c8302f'; g.fillStyle = c; g.strokeStyle = '#1a1424'; g.lineWidth = 14; g.beginPath(); g.moveTo(300, 330); g.bezierCurveTo(420, 560, 430, 760, 300, 790); g.bezierCurveTo(170, 760, 180, 560, 300, 330); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(255, 640, 22, 50, -0.3, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = '#1a1424'; g.lineWidth = 10; g.beginPath(); g.roundRect(170, 830, 260, 110, 30); g.fill(); g.stroke(); g.fillStyle = '#1a1424'; g.font = '900 72px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(o.label || '', 300, 910); };
export const fxBubbles = (p, t = 0) => { const g = p.g; const r = P_rng(4); for (let i = 0; i < 26; i++) { const x = r() * 600, sp = 3 + r() * 5, y = 1000 - ((r() * 1000 + t * sp * 30) % 1100), rad = 6 + r() * 14;
  g.strokeStyle = 'rgba(230,250,255,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(x + Math.sin(t * 2 + i) * 10, y, rad, 0, 7); g.stroke(); } };

/** CARANGUEJO (de frente). o: claw 0..1 (abre/fecha), scared */
export const fxCrab = (p, o = {}) => { const g = p.g, KI = '#1a1424', cl = o.claw || 0;
  for (const sd of [-1, 1]) { for (let k = 0; k < 3; k++) { g.lineWidth = 12; g.strokeStyle = KI; g.beginPath(); g.moveTo(300 + sd * 80, 870 + k * 18); g.lineTo(300 + sd * (150 + k * 12), 900 + k * 14); g.lineTo(300 + sd * (170 + k * 14), 975); g.stroke(); g.lineWidth = 7; g.strokeStyle = '#e8603a'; g.stroke(); }
    g.save(); g.translate(300 + sd * 140, 760); g.rotate(sd * (0.3 + cl * 0.4)); g.fillStyle = '#f0703a'; g.strokeStyle = KI; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 50, 34, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(sd * 20, -20); g.lineTo(sd * 70, -60 - cl * 20); g.lineTo(sd * 40, -10); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#f0703a'; g.strokeStyle = KI; g.lineWidth = 11; g.beginPath(); g.ellipse(300, 860, 110, 66, 0, 0, 7); g.fill(); g.stroke();
  for (const x of [265, 335]) { g.lineWidth = 8; g.beginPath(); g.moveTo(x, 805); g.lineTo(x, 760); g.stroke(); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(x, 750, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = KI; g.beginPath(); g.arc(x + (o.scared ? 0 : 3), 752, 7, 0, 7); g.fill(); }
  g.lineWidth = 6; g.beginPath(); if (o.scared) g.ellipse(300, 880, 14, 10, 0, 0, 7); else g.arc(300, 865, 18, 0.2, Math.PI - 0.2); g.stroke(); };
/** TUBARÃO de lado (cabeça à direita). o: bite 0..1, swim (fase) */
export const fxShark = (p, o = {}) => { const g = p.g, KI = '#1a1424', w = Math.sin((o.swim || 0) * 6.28) * 0.15, b = o.bite || 0;
  g.save(); g.translate(300, 600);
  g.fillStyle = '#7a8a9a'; g.strokeStyle = KI; g.lineWidth = 11;
  g.beginPath(); g.moveTo(-380, -20 + w * 100); g.lineTo(-470, -120 + w * 80); g.lineTo(-450, 20); g.lineTo(-470, 120 + w * 80); g.closePath(); g.fill(); g.stroke();   // cauda
  g.beginPath(); g.moveTo(-60, -110); g.lineTo(20, -230); g.lineTo(70, -110); g.closePath(); g.fill(); g.stroke();   // barbatana
  g.beginPath(); g.moveTo(-400, 0); g.quadraticCurveTo(-200, -150, 150, -120); g.quadraticCurveTo(380, -90, 420, 10); g.quadraticCurveTo(300, 120 + b * 40, 0, 110); g.quadraticCurveTo(-250, 100, -400, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e8eef2'; g.beginPath(); g.moveTo(-300, 40); g.quadraticCurveTo(0, 120, 380, 40); g.quadraticCurveTo(200, 110 + b * 40, 0, 105); g.quadraticCurveTo(-200, 90, -300, 40); g.fill();
  g.fillStyle = '#5a1420'; g.beginPath(); g.moveTo(250, 30); g.quadraticCurveTo(330, 50 + b * 80, 400, 25); g.quadraticCurveTo(330, 40 + b * 20, 250, 30); g.fill(); g.stroke();
  g.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(265 + k * 22, 34 + k * 1); g.lineTo(275 + k * 22, 54 + b * 30); g.lineTo(285 + k * 22, 34 + k * 1); g.fill(); }
  g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(250, -40, 24, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = KI; g.beginPath(); g.arc(258, -38, 11, 0, 7); g.fill();
  g.lineWidth = 9; g.beginPath(); g.moveTo(215, -75); g.lineTo(285, -60); g.stroke();
  for (let k = 0; k < 3; k++) { g.lineWidth = 6; g.beginPath(); g.moveTo(120 + k * 22, -30); g.lineTo(110 + k * 22, 30); g.stroke(); }
  g.restore(); };

/** POLVO ESCOANDO PELO BURACO (vista de frente da pedra). Buraco no ponto (300,500) do cartão, raio hr.
 *  k 0→1: braços entram primeiro, o manto se espreme até o tamanho do buraco e some no escuro. (Para sair do outro lado, use k 1→0.) */
export const fxSqueeze = (p, o = {}) => { const g = p.g, k = Math.max(0, Math.min(1, o.k || 0)), hr = o.hr || 100, HX = 300, HY = 500, KI = '#1a1424', col = o.col || '#d8506a', dark = '#a8344e', w = o.wig || 0;
  g.fillStyle = '#0a0a12'; g.beginPath(); g.arc(HX, HY, hr, 0, 7); g.fill();
  const mk = Math.min(1, k * 1.25), cy = 250 + (HY - 250) * Math.pow(mk, 1.6), mw = 150 + (hr * 0.85 - 150) * mk, mh = 190 + (hr * 1.7 - 190) * mk, sc = k > 0.8 ? Math.max(0, 1 - (k - 0.8) * 5) : 1;
  // braços: da base do manto até dentro do buraco (afinam no caminho)
  for (let a = 0; a < 8; a++) { const ang = (a / 8 - 0.5) * 1.6, bx = HX + Math.sin(ang) * mw * 0.75, byy = cy + mh * 0.75 * sc, tip = [HX + Math.sin(ang) * hr * 0.3, HY + Math.cos(ang) * hr * 0.2];
    const mid = [(bx + tip[0]) / 2 + Math.sin(w * 6.28 + a) * 30 * (1 - k), Math.max(byy, tip[1]) + 60 * (1 - k)];
    g.lineCap = 'round'; for (const [lw, c] of [[38 * (1 - k * 0.5) * sc + 6, KI], [28 * (1 - k * 0.5) * sc, a % 2 ? dark : col]]) { if (lw <= 0) continue; g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(bx, byy); g.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); g.stroke(); } }
  // manto espremido
  if (sc > 0) { g.save(); g.translate(HX, cy); g.scale(sc, sc); g.fillStyle = col; g.strokeStyle = KI; g.lineWidth = 10; g.beginPath(); g.ellipse(0, 0, mw, mh, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-mw * 0.35, -mh * 0.35, mw * 0.25, mh * 0.35, -0.3, 0, 7); g.fill();
    if (mk < 0.85) for (const sd of [-1, 1]) { const ex = sd * mw * 0.42, ey = mh * 0.25; g.fillStyle = '#fffbe8'; g.beginPath(); g.ellipse(ex, ey, Math.min(34, mw * 0.3), 30, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = KI; g.beginPath(); g.roundRect(ex - 16, ey - 8, 32, 18, 9); g.fill(); }
    g.restore(); }
  // o que já entrou no buraco fica no escuro
  g.save(); g.beginPath(); g.arc(HX, HY, hr, 0, 7); g.clip(); g.fillStyle = `rgba(10,10,18,${0.55 + 0.35 * k})`; g.fillRect(HX - hr, HY - hr, hr * 2, hr * 2); g.restore();
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 8; g.beginPath(); g.arc(HX, HY, hr, 0, 7); g.stroke(); };

// ===================== DEDO ENRUGADO (02/12) =====================
const KH = '#1a1424', SKN = '#f2c09a', SKD = '#d89a72';
const FING = [[-84, 175, -0.08], [-28, 215, -0.02], [28, 205, 0.03], [84, 160, 0.1]];   // x, comprimento, inclinação
/** mão aberta (palma) centrada em (cx,cy), escala sc. o: w rugas 0..1, xray, vk vasos 1→0.3, pulse 0..1 (sinal no nervo), cut (nervo cortado), drops 0..1, pale */
const handDraw = (g, cx, cy, sc, o = {}) => { g.save(); g.translate(cx, cy); g.scale(sc, sc); g.lineJoin = 'round'; g.lineCap = 'round';
  const w = o.w || 0, skin = o.xray ? 'rgba(200,225,245,.85)' : (w > 0.5 ? '#ecc0a8' : SKN);
  const fingerPath = (x, L, a) => { g.save(); g.translate(x, -40); g.rotate(a); g.beginPath(); g.roundRect(-27, -L, 54, L + 40, 27); g.restore(); };
  g.fillStyle = skin; g.strokeStyle = KH; g.lineWidth = 10;
  g.save(); g.translate(-112, 70); g.rotate(-0.85); g.beginPath(); g.roundRect(-28, -150, 56, 170, 28); g.fill(); g.stroke(); g.restore();   // polegar
  for (const [x, L, a] of FING) { fingerPath(x, L, a); g.fill(); g.stroke(); }
  g.beginPath(); g.roundRect(-118, -60, 236, 240, 60); g.fill(); g.stroke();
  g.fillRect(-108, -66, 216, 30);   // esconde a linha da base dos dedos
  g.beginPath(); g.roundRect(-70, 170, 140, 90, 20); g.fill(); g.stroke();   // pulso
  if (!o.xray) { g.strokeStyle = 'rgba(150,80,60,.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-80, 40); g.quadraticCurveTo(0, 20, 90, 0); g.stroke(); g.beginPath(); g.moveTo(-90, 90); g.quadraticCurveTo(0, 70, 60, 120); g.stroke(); }
  // rugas nas pontas (linhas onduladas)
  if (w > 0.02) for (const [x, L, a] of FING) { g.save(); g.translate(x, -40); g.rotate(a); g.strokeStyle = `rgba(150,70,60,${0.25 + 0.55 * w})`; g.lineWidth = 5;
    const n = Math.round(2 + 4 * w); for (let k = 0; k < n; k++) { const y = -L + 20 + k * 15; g.beginPath(); for (let xx = -20; xx <= 20; xx += 5) g.lineTo(xx, y + Math.sin(xx * 0.35 + k) * 4 * w); g.stroke(); } g.restore(); }
  if (o.xray) { const vk = o.vk ?? 1;
    for (const [x, L, a] of FING) { g.save(); g.translate(x, -40); g.rotate(a);
      g.strokeStyle = '#d83a3a'; g.lineWidth = 7 + 9 * vk; g.beginPath(); g.moveTo(-8, 40); g.lineTo(-8, -L + 25); g.stroke();   // vasinho
      g.strokeStyle = o.cut ? '#a89a5a' : '#ffd23a'; g.lineWidth = 6; g.beginPath(); g.moveTo(10, 40); g.lineTo(10, -L + 25); g.stroke();   // nervo
      if (o.pulse > 0 && !o.cut) { const y = 40 - (L + 15) * (o.pulse % 1); g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(10, y, 13, 0, 7); g.fill(); }
      g.restore(); }
    g.strokeStyle = '#d83a3a'; g.lineWidth = 7 + 9 * vk; g.beginPath(); g.moveTo(-36, 250); g.lineTo(-36, 0); g.stroke();
    g.strokeStyle = o.cut ? '#a89a5a' : '#ffd23a'; g.lineWidth = 8; g.beginPath(); g.moveTo(30, 250); g.lineTo(30, 0); g.stroke();
    if (o.pulse > 0 && !o.cut) { const y = 250 - 250 * (o.pulse % 1); g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(30, y, 15, 0, 7); g.fill(); }
    if (o.cut) { g.strokeStyle = '#ff3a3a'; g.lineWidth = 12; g.beginPath(); g.moveTo(5, 120); g.lineTo(55, 150); g.moveTo(55, 120); g.lineTo(5, 150); g.stroke(); } }
  if (o.drops) for (const [x, L, a] of FING) { g.save(); g.translate(x, -40); g.rotate(a); const t = o.drops % 1; for (let k = 0; k < 2; k++) { const d = ((t + k * 0.5) % 1); g.fillStyle = '#4ab0f0'; g.strokeStyle = KH; g.lineWidth = 4; const yy = -L - 70 + d * 70;
    g.beginPath(); g.moveTo(0, yy - 22); g.quadraticCurveTo(16, yy, 0, yy + 12); g.quadraticCurveTo(-16, yy, 0, yy - 22); g.fill(); g.stroke(); } g.restore(); }
  g.restore(); };
const panelBG = (g, top = 150, bot = 900) => { g.fillStyle = 'rgba(244,240,226,.97)'; g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.roundRect(-60, top, 720, bot - top, 40); g.fill(); g.stroke(); };
const bigX = (g, k, cx = 300, cy = 520, r = 230) => { g.strokeStyle = '#e8302f'; g.lineWidth = 46; g.lineCap = 'round'; g.globalAlpha = Math.min(1, k * 2); g.beginPath(); g.moveTo(cx - r * k, cy - r * k); g.lineTo(cx + r * k, cy + r * k); g.moveTo(cx + r * k, cy - r * k); g.lineTo(cx - r * k, cy + r * k); g.stroke(); g.globalAlpha = 1; };
const label = (g, t, x, y, sz = 60, col = KH) => { g.fillStyle = col; g.font = `900 ${sz}px Inter, sans-serif`; g.textAlign = 'center'; g.fillText(t, x, y); };
/** painel com UMA mão. o: w, xray, vk, pulse, drops, swell, x (X vermelho 0..1), raisin 0..1, clock 0..1 (5 min) */
export const fxHand = (p, o = {}) => { const g = p.g; panelBG(g); const sw = 1 + (o.swell || 0) * 0.08; handDraw(g, 300, 560, 1.05 * sw, o);
  if (o.raisin) { g.save(); g.translate(500, 300); g.scale(o.raisin, o.raisin); g.fillStyle = '#6a3a5a'; g.strokeStyle = KH; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 70, 56, 0.3, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(30,10,30,.6)'; g.lineWidth = 5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-50 + k * 25, -30); g.quadraticCurveTo(-40 + k * 25, 0, -50 + k * 25, 35); g.stroke(); } g.restore(); }
  if (o.clock) { const k = o.clock; g.save(); g.translate(90, 250); g.fillStyle = '#fff'; g.strokeStyle = KH; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.stroke();
    g.fillStyle = 'rgba(74,176,240,.5)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + 6.28 * k * 0.0833 * 5 / 5 * 1); g.fill();
    g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); const a = -Math.PI / 2 + 6.28 * k * 0.4167; g.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); g.stroke(); g.restore(); label(g, '5 min', 90, 365, 42); }
  if (o.x) bigX(g, o.x); };
/** dois pacientes de 1935: nervo bom (enruga) x nervo machucado (liso). show 0..1 (aparece), hl = 1 destaca o da direita */
export const fxTwoHands = (p, o = {}) => { const g = p.g; panelBG(g); label(g, '1935', 300, 260, 96, '#2a4aa8');
  if (o.show) { g.globalAlpha = Math.min(1, o.show); handDraw(g, 150, 620, 0.62, { w: 1, xray: o.xray, vk: 0.4 }); handDraw(g, 450, 620, 0.62, { w: 0, xray: o.xray, cut: o.cut, vk: 1 }); g.globalAlpha = 1;
    if (o.xray) label(g, 'NERVO OK', 150, 870, 36, '#2a7a3a'); if (o.cut) { label(g, 'NERVO', 450, 836, 32, '#c8302f'); label(g, 'MACHUCADO', 450, 870, 32, '#c8302f'); }
    if (o.ask) { label(g, '?', 450, 420, 120, '#e8302f'); label(g, '!', 150, 420, 120, '#2a7a3a'); } }
  if (o.hl) { g.strokeStyle = '#ffb02a'; g.lineWidth = 12; g.setLineDash([24, 16]); g.beginPath(); g.roundRect(310, 330, 280, 560, 30); g.stroke(); g.setLineDash([]); } };
/** cérebro → medula → braço → dedo, com sinal correndo. k 0..1 (aceso), pulse 0..1 */
export const fxNerve = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); const k = o.k || 0;
  g.fillStyle = '#f4b8c8'; g.strokeStyle = KH; g.lineWidth = 10; g.beginPath(); g.ellipse(170, 280, 120, 90, 0, 0, 7); g.fill(); g.stroke();   // cérebro
  g.strokeStyle = 'rgba(160,60,90,.6)'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(80 + i * 50, 220); g.quadraticCurveTo(100 + i * 50, 280, 80 + i * 50, 340); g.stroke(); }
  const path = [[170, 370], [170, 560], [260, 600], [420, 640], [520, 700]]; const col = k > 0.5 ? '#ffd23a' : '#c8b88a';
  g.strokeStyle = KH; g.lineWidth = 26; g.beginPath(); path.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.strokeStyle = col; g.lineWidth = 16; g.stroke();
  handDraw(g, 560, 780, 0.38, { w: 1 });
  if (o.pulse > 0) { const t = o.pulse % 1, seg = t * (path.length - 1), i = Math.min(path.length - 2, Math.floor(seg)), u = seg - i; const x = path[i][0] + (path[i + 1][0] - path[i][0]) * u, y = path[i][1] + (path[i + 1][1] - path[i][1]) * u;
    g.fillStyle = '#fff6a0'; g.strokeStyle = '#ff9a2a'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.stroke(); }
  if (k > 0.5) { g.fillStyle = 'rgba(255,220,90,.25)'; g.beginPath(); g.ellipse(170, 280, 150, 120, 0, 0, 7); g.fill(); } };
/** ponta do dedo em corte (de lado). k 0..1 (polpa murcha), fold 0..1 (pele dobra), grooves (vista de frente com água escorrendo), tire 0..1 */
export const fxTip = (p, o = {}) => { const g = p.g; panelBG(g); const k = o.k || 0, fo = o.fold || 0;
  if (!o.grooves) { g.save(); g.translate(300, 560);
    g.fillStyle = '#f2c09a'; g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.moveTo(-260, -150); g.lineTo(80, -150); g.arc(80, 0, 150, -Math.PI / 2, Math.PI / 2);   // pele (contorno com rugas embaixo)
    g.lineTo(-260, 150); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f8e8c8'; g.strokeStyle = '#8a6a4a'; g.lineWidth = 6; g.beginPath(); g.roundRect(-240, -140, 280, 60, 20); g.fill(); g.stroke();   // unha/osso
    const s = 1 - 0.28 * k; g.fillStyle = '#ffb0a0'; g.strokeStyle = '#d86a5a'; g.lineWidth = 6; g.beginPath(); g.ellipse(-40, 50, 210 * s, 85 * s, 0, 0, 7); g.fill(); g.stroke();   // polpa
    g.strokeStyle = '#d83a3a'; g.lineWidth = 6 + 14 * (1 - k); g.beginPath(); g.moveTo(-250, 40); g.lineTo(120, 40); g.stroke();
    if (fo > 0) { g.strokeStyle = KH; g.lineWidth = 9; for (let i = 0; i < 6; i++) { const x = -220 + i * 60; g.beginPath(); g.moveTo(x, 150); g.quadraticCurveTo(x + 15, 150 - 45 * fo, x + 30, 150); g.stroke(); } }
    g.restore(); }
  else { g.save(); g.translate(300, 560); g.fillStyle = '#ecc0a8'; g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.roundRect(-150, -300, 300, 560, 150); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(140,60,50,.8)'; g.lineWidth = 9; for (let i = 0; i < 9; i++) { const y = -220 + i * 50; g.beginPath(); for (let x = -120; x <= 120; x += 10) g.lineTo(x, y + Math.sin(x * 0.05 + i) * 10); g.stroke(); }
    const t = o.flow || 0; g.fillStyle = '#4ab0f0'; g.strokeStyle = KH; g.lineWidth = 4; for (let i = 0; i < 8; i++) { const y = -200 + i * 50, d = ((t + i * 0.17) % 1), sd = i % 2 ? 1 : -1, x = sd * (60 + d * 150);
      g.beginPath(); g.arc(x, y + 10, 13, 0, 7); g.fill(); g.stroke(); }
    g.restore(); if (o.tire) { g.save(); g.translate(520, 260); g.scale(o.tire, o.tire); drawTire(g, 0, 0, 0.35, 0); g.restore(); } } };
const drawTire = (g, cx, cy, sc, t) => { g.save(); g.translate(cx, cy); g.scale(sc, sc); g.fillStyle = '#2a2a2e'; g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#5a6068'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill();
  g.strokeStyle = '#55555c'; g.lineWidth = 14; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28 + t; g.beginPath(); g.moveTo(Math.cos(a) * 200, Math.sin(a) * 200); g.lineTo(Math.cos(a + 0.12) * 245, Math.sin(a + 0.12) * 245); g.stroke(); } g.restore(); };
/** pneu na pista molhada: rot (gira), spray 0..1, hl (destaca sulcos) */
export const fxTire = (p, o = {}) => { const g = p.g; panelBG(g); g.fillStyle = '#4a4e58'; g.fillRect(-50, 700, 700, 190); g.fillStyle = 'rgba(74,176,240,.55)'; g.fillRect(-50, 700, 700, 40);
  drawTire(g, 300, 480, 0.95, o.rot || 0);
  if (o.hl) { g.strokeStyle = '#ffd23a'; g.lineWidth = 10; g.setLineDash([18, 12]); g.beginPath(); g.arc(300, 480, 222, 0.3, Math.PI - 0.3); g.stroke(); g.setLineDash([]); }
  const t = o.spray || 0; g.fillStyle = '#4ab0f0'; g.strokeStyle = KH; g.lineWidth = 4; for (let i = 0; i < 14; i++) { const d = (t + i / 14) % 1, sd = i % 2 ? 1 : -1, x = 300 + sd * (120 + d * 260), y = 715 - Math.sin(d * Math.PI) * 140;
    g.beginPath(); g.arc(x, y, 12 + 6 * (1 - d), 0, 7); g.fill(); g.stroke(); } };
/** corrida das bolinhas: a (mão lisa) e b (mão enrugada) 0..1 de progresso; win (destaque na enrugada) */
export const fxMarbles = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940);
  const lane = (y, prog, wr, name, col) => { g.fillStyle = '#d8e8f0'; g.strokeStyle = KH; g.lineWidth = 8; g.beginPath(); g.ellipse(40, y + 120, 70, 36, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(560, y + 120, 70, 36, 0, 0, 7); g.fill(); g.stroke();
    const n = Math.floor(prog * 6); for (let i = 0; i < 6; i++) { const done = i < n, x = (done ? 530 : 10) + (i % 3) * 26, yy = y + 110 - Math.floor(i / 3) * 18; g.fillStyle = ['#e8483b', '#2fa0d8', '#f2c84b'][i % 3]; g.beginPath(); g.arc(x, yy, 13, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); }
    const hx = 60 + 480 * ((prog * 6) % 1); handDraw(g, hx, y + 40, 0.32, { w: wr }); label(g, name, 300, y - 70, 44, col); };
  lane(300, o.a || 0, 0, 'DEDO LISO', '#5a6068'); lane(680, o.b || 0, 1, 'DEDO ENRUGADO', '#2a7a3a');
  if (o.win) { g.strokeStyle = '#ffb02a'; g.lineWidth = 12; g.setLineDash([24, 16]); g.beginPath(); g.roundRect(-40, 560, 680, 360, 30); g.stroke(); g.setLineDash([]); } };

// ===================== PISCA-PISCA / CÓDIGO MORSE (03/12) =====================
const BCOL = ['#ff3b3b', '#3bd86a', '#ffd23b', '#3bb8ff'];
/** lampadinha de pisca-pisca (on: acesa com brilho) */
const lamp = (g, x, y, r, col, on) => { g.save(); if (on) { const gr = g.createRadialGradient(x, y, r * 0.3, x, y, r * 3.2); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = 0.55; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.fillStyle = '#2f6a3a'; g.strokeStyle = KH; g.lineWidth = 4; g.fillRect(x - r * 0.5, y - r * 1.9, r, r * 0.8); g.strokeRect(x - r * 0.5, y - r * 1.9, r, r * 0.8);
  g.fillStyle = on ? col : '#4a4650'; g.beginPath(); g.ellipse(x, y, r * 0.8, r * 1.15, 0, 0, 7); g.fill(); g.stroke(); if (on) { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.35, r * 0.2, r * 0.35, 0, 0, 7); g.fill(); } g.restore(); };
const dot = (g, x, y, r = 22, col = KH) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const dash = (g, x, y, w = 80, h = 30, col = KH) => { g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); };
/** desenha uma sequência ".-" centrada em x; devolve a largura */
const morse = (g, code, x, y, s = 1, col = KH, n = 99) => { const ws = [...code].map((c) => (c === '.' ? 44 : 96) * s), gap = 26 * s; const tw = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let cx = x - tw / 2;
  [...code].forEach((c, i) => { if (i < n) { if (c === '.') dot(g, cx + ws[i] / 2, y, 21 * s, col); else dash(g, cx + ws[i] / 2, y, ws[i], 30 * s, col); } cx += ws[i] + gap; }); return tw; };
/** celular sem bateria */
export const fxPhone = (p, o = {}) => { const g = p.g; panelBG(g); g.save(); g.translate(300, 540); g.rotate(-0.08);
  g.fillStyle = '#23232a'; g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.roundRect(-150, -300, 300, 560, 46); g.fill(); g.stroke();
  g.fillStyle = '#0c0c12'; g.beginPath(); g.roundRect(-126, -262, 252, 470, 22); g.fill();
  g.strokeStyle = '#e8302f'; g.lineWidth = 12; g.beginPath(); g.roundRect(-70, -60, 120, 66, 10); g.stroke(); g.fillStyle = '#e8302f'; g.fillRect(52, -40, 14, 26);
  if ((o.k || 0) > 0.5) g.fillRect(-58, -48, 14, 42); label(g, '0%', 0, 110, 74, '#e8302f'); g.restore(); };
/** tomada + plugue na mão (in 0..1) com a fileira de luzinhas que acende quando o plugue entra */
export const fxPlug = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); const inn = o.in ?? 1, on = inn > 0.95;
  g.fillStyle = '#f4f2ec'; g.strokeStyle = KH; g.lineWidth = 10; g.beginPath(); g.roundRect(170, 520, 260, 300, 30); g.fill(); g.stroke(); g.fillStyle = '#2a2a2a';
  for (const x of [255, 345]) { g.beginPath(); g.arc(x, 670, 20, 0, 7); g.fill(); }
  const py = 520 - (1 - inn) * 150; g.strokeStyle = '#1f6a2a'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(300, py + 40); g.bezierCurveTo(300, py - 120, 560, 420, 560, 300); g.stroke();
  for (const x of [255, 345]) { g.fillStyle = '#c8ccd4'; g.fillRect(x - 9, py + 120, 18, 60 * inn + 20); }
  g.fillStyle = '#2a2a2e'; g.strokeStyle = KH; g.lineWidth = 8; g.beginPath(); g.roundRect(220, py + 40, 160, 100, 18); g.fill(); g.stroke();
  // mão (luva) segurando o plugue
  g.fillStyle = SKN; g.lineWidth = 8; g.beginPath(); g.roundRect(150, py - 10, 300, 110, 50); g.fill(); g.stroke(); for (const x of [230, 290, 350]) { g.beginPath(); g.moveTo(x, py + 2); g.lineTo(x, py + 40); g.stroke(); }
  for (let i = 0; i < 6; i++) lamp(g, 40 + i * 104, 240 + Math.sin(i * 1.3) * 20, 26, BCOL[i % 4], on); };
/** tabela do código Morse (k 0..1 vai revelando linhas) + lâmpada que pisca o código da linha atual */
export const fxMorse = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); if (o.title) label(g, 'CÓDIGO MORSE', 300, 215, 62, '#2a4aa8');
  const rows = [['A', '.-'], ['E', '.'], ['O', '---'], ['S', '...'], ['T', '-']]; const n = Math.floor((o.k || 0) * rows.length + 0.001);
  rows.forEach(([L, c], i) => { if (i >= n) return; const y = 330 + i * 120; g.fillStyle = i === n - 1 ? 'rgba(255,210,60,.35)' : 'rgba(0,0,0,0)'; g.fillRect(-30, y - 60, 660, 110);
    label(g, L, 60, y + 28, 84); morse(g, c, 360, y, 1); });
  g.strokeStyle = KH; g.lineWidth = 6; g.beginPath(); g.moveTo(-30, 880); g.lineTo(630, 880); g.stroke(); label(g, '•  CURTA       —  LONGA', 300, 925, 34, '#5a6068'); };
/** a letra E: uma piscadinha só */
export const fxLetterE = (p, o = {}) => { const g = p.g; panelBG(g); label(g, 'E', 190, 520, 300, '#2a4aa8'); label(g, '=', 340, 470, 120);
  dot(g, 470, 430, 40); lamp(g, 470, 720, 56, '#ffd23b', !!o.blink); label(g, 'A LETRA MAIS USADA', 300, 860, 44, '#5a6068'); };
/** caixa de tipos da gráfica: compartimentos com letrinhas de metal; o do E transborda; barras de contagem (k) e seta para o código curto (arrow) */
export const fxTypeCase = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); label(g, 'GRÁFICA', 300, 205, 56, '#7a4a2a');
  g.fillStyle = '#8a5a34'; g.strokeStyle = KH; g.lineWidth = 8; g.beginPath(); g.roundRect(-20, 240, 640, 330, 16); g.fill(); g.stroke();
  const cells = [['E', 2.2], ['T', 1.6], ['A', 1.4], ['O', 1.3], ['N', 1.1], ['Q', 0.3], ['Z', 0.2], ['X', 0.25]];
  cells.forEach(([L, w], i) => { const cx = 40 + (i % 4) * 150, cy = 330 + Math.floor(i / 4) * 150; g.fillStyle = '#5a3a22'; g.fillRect(cx - 62, cy - 60, 124, 124); const nn = Math.round(w * 9); const r = P2(i + 1);
    for (let k = 0; k < nn; k++) { g.save(); g.translate(cx - 44 + r() * 88, cy - 40 + r() * 80); g.rotate(r() * 6.28); g.fillStyle = '#b8bcc4'; g.fillRect(-14, -14, 28, 28); g.fillStyle = '#3a3e46'; g.font = '900 24px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(L, 0, 9); g.restore(); }
    if (L === 'E') { g.strokeStyle = '#ffb02a'; g.lineWidth = 8; g.strokeRect(cx - 66, cy - 64, 132, 132); } });
  const k = o.k || 0; [['E', 1], ['T', 0.72], ['A', 0.63], ['Q', 0.04]].forEach(([L, v], i) => { const y = 640 + i * 70; label(g, L, 10, y + 20, 48); g.fillStyle = L === 'E' ? '#e8a02a' : '#8a9098'; g.fillRect(50, y - 18, 300 * v * k, 44); });
  if (o.arrow) { g.strokeStyle = '#e8302f'; g.lineWidth = 12; g.beginPath(); g.moveTo(380, 662); g.lineTo(470, 662); g.stroke(); g.fillStyle = '#e8302f'; g.beginPath(); g.moveTo(490, 662); g.lineTo(462, 640); g.lineTo(462, 684); g.fill(); dot(g, 540, 662, 26); label(g, 'MAIS CURTO!', 470, 760, 40, '#e8302f'); } };
const P2 = (s) => { let x = s * 9301 + 49297; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); };
/** S O S: as três letras vão entrando (n = quantos símbolos já apareceram, 0..9); big = SOS gigante */
export const fxSOS = (p, o = {}) => { const g = p.g; panelBG(g); const n = o.n ?? 9, codes = ['...', '---', '...'];
  codes.forEach((c, i) => { const y = 300 + i * 170, m = Math.max(0, Math.min(3, n - i * 3)); morse(g, c, 330, y, 1.15, KH, m); if (m === 3 && o.letters) label(g, 'SOS'[i], 40, y + 34, 96, '#e8302f'); });
  for (let i = 0; i < 9; i++) lamp(g, 30 + i * 68, 830, 22, BCOL[i % 4], i < n && (o.lit ?? true)); };
/** "SALVE NOSSAS ALMAS" riscado */
export const fxSouls = (p, o = {}) => { const g = p.g; panelBG(g); label(g, 'SOS =', 300, 300, 90, '#2a4aa8'); label(g, '"SALVE', 300, 470, 88); label(g, 'NOSSAS', 300, 570, 88); label(g, 'ALMAS"', 300, 670, 88); if (o.x) bigX(g, o.x, 300, 560, 230); };
/** 1906 + sequência que não se confunde */
export const fx1906 = (p, o = {}) => { const g = p.g; panelBG(g); if (o.show) label(g, '1906', 300, 380, 190, '#2a4aa8');
  if (o.k) { g.save(); g.globalAlpha = Math.min(1, o.k * 2); morse(g, '...---...', 300, 560, 0.62); label(g, 'IMPOSSÍVEL', 300, 700, 70, '#2a7a3a'); label(g, 'DE CONFUNDIR', 300, 780, 60, '#2a7a3a'); g.restore(); } };
/** notinhas musicais flutuando (t 0..1 ciclo) */
export const fxNotes = (p, o = {}) => { const g = p.g, t = o.t || 0; for (let i = 0; i < 7; i++) { const ph = (t + i / 7) % 1, x = 60 + i * 80 + Math.sin(ph * 6 + i) * 30, y = 900 - ph * 760;
  g.save(); g.globalAlpha = Math.sin(ph * Math.PI); g.translate(x, y); g.fillStyle = ['#ffd23b', '#ffffff', '#ff8a6a'][i % 3]; g.strokeStyle = KH; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 26, 19, -0.4, 0, 7); g.fill(); g.stroke(); g.fillRect(20, -110, 10, 110); g.strokeRect(20, -110, 10, 110); if (i % 2) { g.beginPath(); g.moveTo(30, -110); g.quadraticCurveTo(70, -80, 50, -40); g.lineWidth = 9; g.stroke(); } g.restore(); } };
/** tirinha de símbolos sobre a casa (o que o pisca-pisca já disse) */
export const fxStrip = (p, o = {}) => { const g = p.g, n = o.n || 0, code = '...---...'; g.fillStyle = 'rgba(10,14,40,.72)'; g.beginPath(); g.roundRect(-150, 380, 900, 170, 85); g.fill(); morse(g, code, 300, 465, 0.95, '#ffd23b', n); };
/** "!" e "?" sobre a cabeça */
export const fxMark = (p, o = {}) => { const g = p.g; g.save(); g.translate(300, 200); g.rotate(o.rot || 0); label(g, o.t || '!', 0, 0, 220, o.col || '#ffd23b'); g.lineWidth = 8; g.strokeStyle = KH; g.font = '900 220px Inter, sans-serif'; g.strokeText(o.t || '!', 0, 0); g.restore(); };

// ===================== YELLOWSTONE (03/12) =====================
/** corte do chão: superfície com gêiser, câmara de magma. o: magma 0..1 (aparece), heat 0..1 (setas de calor + água subindo), solid 0..1 (quase tudo endurece), jet */
export const fxCutaway = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); g.save(); g.beginPath(); g.roundRect(-54, 126, 708, 808, 36); g.clip();
  g.fillStyle = '#9ad0f0'; g.fillRect(-60, 120, 720, 200); g.fillStyle = '#7a8a52'; g.fillRect(-60, 300, 720, 30);
  const lay = ['#a88a62', '#8a6a4a', '#6e5440', '#5a4436']; lay.forEach((c, i) => { g.fillStyle = c; g.fillRect(-60, 330 + i * 70, 720, 72); });
  g.fillStyle = '#4a3a30'; g.fillRect(-60, 610, 720, 340);
  // gêiser na superfície + cano de água
  g.fillStyle = '#e8dcc0'; g.strokeStyle = KH; g.lineWidth = 6; g.beginPath(); g.moveTo(220, 305); g.lineTo(260, 270); g.lineTo(340, 270); g.lineTo(380, 305); g.fill(); g.stroke();
  g.strokeStyle = '#5ab0e0'; g.lineWidth = 22; g.beginPath(); g.moveTo(300, 280); g.bezierCurveTo(300, 380, 260, 450, 300, 560); g.stroke();
  if (o.jet) { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(285, 270); g.lineTo(255, 130); g.lineTo(345, 130); g.lineTo(315, 270); g.fill(); }
  // bonequinho na superfície
  g.fillStyle = '#2fa0d8'; g.fillRect(452, 262, 16, 30); g.fillStyle = SKN; g.beginPath(); g.arc(460, 252, 11, 0, 7); g.fill();
  const m = o.magma ?? 1; if (m > 0) { g.globalAlpha = Math.min(1, m); const gr = g.createRadialGradient(300, 800, 30, 300, 800, 300); gr.addColorStop(0, '#ffe06a'); gr.addColorStop(0.45, '#ff8a2a'); gr.addColorStop(1, '#c0301f');
    g.fillStyle = gr; g.strokeStyle = KH; g.lineWidth = 8; g.beginPath(); g.ellipse(300, 800, 330 * (0.5 + 0.5 * m), 120, 0, 0, 7); g.fill(); g.stroke();
    if (o.solid) { g.save(); g.clip(); g.globalAlpha = o.solid; const r = P2(7); for (let i = 0; i < 140; i++) { const x = r() * 660 - 30, y = 680 + r() * 240; g.fillStyle = ['#5a4a46', '#6a5a54', '#4a3e3a'][i % 3]; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x + 30, y); g.lineTo(x + 6, y + 28); g.lineTo(x - 26, y + 6); g.fill(); }
      g.globalAlpha = 1; g.restore(); }
    g.globalAlpha = 1; }
  if (o.heat) { g.globalAlpha = Math.min(1, o.heat); for (let i = 0; i < 4; i++) { const x = 160 + i * 95, y0 = 680 - ((o.t || 0) * 120 + i * 30) % 120; g.strokeStyle = '#ff6a2a'; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x - 20, y0 - 30, x + 20, y0 - 60, x, y0 - 90); g.stroke(); g.fillStyle = '#ff6a2a'; g.beginPath(); g.moveTo(x - 16, y0 - 84); g.lineTo(x + 16, y0 - 84); g.lineTo(x, y0 - 112); g.fill(); } g.globalAlpha = 1; }
  g.restore(); g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.roundRect(-60, 120, 720, 820, 40); g.stroke();
  if (o.title) { g.fillStyle = 'rgba(26,20,36,.8)'; g.beginPath(); g.roundRect(20, 860, 560, 70, 20); g.fill(); label(g, o.title, 300, 912, 44, '#ffd23b'); } };
/** explosão antiga e a cratera: k 0..1 (bola de fogo), crater 0..1, ruler (70 km) */
export const fxCaldera = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); g.save(); g.beginPath(); g.roundRect(-54, 126, 708, 808, 36); g.clip();
  g.fillStyle = o.crater ? '#a8d0ec' : '#e8a070'; g.fillRect(-60, 120, 720, 420); g.fillStyle = '#7a8a52'; g.fillRect(-60, 540, 720, 400);
  if (o.crater) { g.fillStyle = '#5a6a3a'; g.strokeStyle = KH; g.lineWidth = 8; g.beginPath(); g.ellipse(300, 650, 280 * o.crater, 90 * o.crater, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#4a7aa8'; g.beginPath(); g.ellipse(240, 660, 70 * o.crater, 22 * o.crater, 0, 0, 7); g.fill(); }
  const k = o.k || 0; if (k > 0 && !o.crater) { const r = P2(3); for (let i = 0; i < 26; i++) { const a = -Math.PI * r(), d = 60 + r() * 260 * k; g.fillStyle = ['#5a5258', '#7a7078', '#ff8a2a', '#3a3438'][i % 4]; g.beginPath(); g.arc(300 + Math.cos(a) * d, 540 + Math.sin(a) * d * 1.3, 40 + r() * 70 * k, 0, 7); g.fill(); }
    g.fillStyle = '#ffd23b'; g.beginPath(); g.arc(300, 540, 90 * k, Math.PI, 0); g.fill(); }
  if (o.ruler) { g.strokeStyle = '#e8302f'; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 790); g.lineTo(570, 790); g.moveTo(30, 765); g.lineTo(30, 815); g.moveTo(570, 765); g.lineTo(570, 815); g.stroke(); label(g, '70 km', 300, 870, 74, '#e8302f'); }
  if (o.year) label(g, '640 MIL ANOS ATRÁS', 300, 210, 46, o.crater ? KH : '#ffffff');
  g.restore(); g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.roundRect(-60, 120, 720, 820, 40); g.stroke(); };
/** mapa estilizado com a cinza se espalhando (k), destaque perto (near) e no meio (mid) */
export const fxAshMap = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); label(g, 'SIMULAÇÃO DA CINZA', 300, 200, 44, '#2a4aa8');
  const mp = [[20, 330], [120, 270], [300, 290], [420, 260], [560, 300], [590, 420], [540, 520], [470, 600], [380, 560], [260, 640], [180, 580], [60, 560], [10, 450]];
  const path = () => { g.beginPath(); mp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  g.fillStyle = '#9ac87a'; g.strokeStyle = KH; g.lineWidth = 8; path(); g.fill(); g.stroke();
  const k = o.k || 0, YX = 150, YY = 360; g.save(); path(); g.clip();
  for (const [r, a] of [[620, 0.25], [420, 0.4], [230, 0.6], [110, 0.85]]) { g.fillStyle = `rgba(90,86,96,${a})`; g.beginPath(); g.ellipse(YX + r * 0.35 * k, YY + r * 0.06 * k, r * k, r * 0.62 * k, 0.1, 0, 7); g.fill(); } g.restore();
  g.fillStyle = '#e8302f'; g.beginPath(); g.moveTo(YX, YY - 26); g.lineTo(YX + 22, YY + 14); g.lineTo(YX - 22, YY + 14); g.fill(); g.lineWidth = 5; g.stroke();
  // réguas: perto (pessoa + cinza até a cintura), meio (dedinho)
  const fig = (x, y, h, ash, txtT, col, on) => { if (!on) return; g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = KH; g.lineWidth = 6; g.beginPath(); g.roundRect(x - 95, y - 210, 190, 250, 20); g.fill(); g.stroke();
    g.fillStyle = '#2fa0d8'; g.fillRect(x - 14, y - 130 + 50, 28, 70); g.fillStyle = SKN; g.beginPath(); g.arc(x, y - 105, 20, 0, 7); g.fill(); g.fillStyle = '#c8a86a'; g.fillRect(x - 14, y - 10, 10, 30); g.fillRect(x + 4, y - 10, 10, 30);
    g.fillStyle = 'rgba(90,86,96,.95)'; g.fillRect(x - 80, y + 20 - ash, 160, ash); label(g, txtT, x, y - 160, 34, col); };
  fig(130, 860, 0, Math.round(75 * (o.near || 0)), 'ATÉ +1 m', '#e8302f', o.near > 0); fig(470, 860, 0, Math.round(10 * (o.mid || 0)), 'UNS cm', '#5a6068', o.mid > 0); };
/** cinza de perto (pedra + vidro) e o telhado: zoom, lab (rótulos), wet 0..1, crack 0..1 */
export const fxAsh = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940);
  if (!o.roof) { g.strokeStyle = KH; g.lineWidth = 14; g.fillStyle = '#e8eef4'; g.beginPath(); g.arc(300, 470, 230, 0, 7); g.fill(); g.stroke(); g.lineWidth = 30; g.beginPath(); g.moveTo(460, 640); g.lineTo(560, 760); g.stroke();
    g.save(); g.beginPath(); g.arc(300, 470, 222, 0, 7); g.clip(); const r = P2(5); for (let i = 0; i < 26; i++) { const x = 100 + r() * 400, y = 270 + r() * 400, s = 22 + r() * 30, glass = i % 3 === 0;
      g.fillStyle = glass ? 'rgba(170,220,240,.85)' : ['#6a6470', '#8a8490', '#5a5460'][i % 3]; g.strokeStyle = KH; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.9, y - s * 0.2); g.lineTo(x + s * 0.3, y + s); g.lineTo(x - s, y + s * 0.3); g.closePath(); g.fill(); g.stroke(); } g.restore();
    if (o.lab > 0) label(g, 'PEDRA', 150, 830, 58, '#5a5460'); if (o.lab > 1) label(g, '+ VIDRO', 420, 830, 58, '#2a8ac0'); if (o.soft) label(g, 'NÃO É FOFA!', 300, 210, 54, '#e8302f'); return; }
  // casinha com cinza no telhado
  const cr = o.crack || 0, sag = 30 * cr; g.fillStyle = '#f2e6c8'; g.strokeStyle = KH; g.lineWidth = 10; g.fillRect(140, 560, 320, 260); g.strokeRect(140, 560, 320, 260); g.fillStyle = '#5a3a24'; g.fillRect(270, 690, 70, 130);
  g.fillStyle = '#b8483a'; g.beginPath(); g.moveTo(110, 570); g.quadraticCurveTo(300, 400 + sag * 3, 490, 570); g.lineTo(300, 380 + sag * 2); g.closePath(); g.fill(); g.stroke();
  const w = o.wet || 0; g.fillStyle = `rgb(${110 - 40 * w},${106 - 40 * w},${116 - 40 * w})`; g.beginPath(); g.moveTo(130, 560); g.lineTo(300, 300 + sag * 2.6); g.lineTo(470, 560); g.quadraticCurveTo(300, 470 + sag * 3, 130, 560); g.fill();
  if (w > 0.3) { g.fillStyle = '#5ab0e0'; for (let i = 0; i < 8; i++) { const x = 160 + i * 40, y = 220 + ((i * 37 + (o.t || 0) * 300) % 120); g.beginPath(); g.ellipse(x, y, 6, 12, 0, 0, 7); g.fill(); } }
  if (cr > 0) { g.strokeStyle = '#1a1424'; g.lineWidth = 8; g.beginPath(); g.moveTo(300, 390 + sag * 2); g.lineTo(285, 460); g.lineTo(320, 510); g.lineTo(295, 570); g.stroke(); label(g, 'CRACK!', 300, 900, 64, '#e8302f'); }
  label(g, w > 0.3 ? 'CINZA MOLHADA' : 'CINZA', 300, 210, 54, KH); };
/** o chão "respirando": linha que sobe e desce (t fase), com setas e "cm/ano" */
export const fxBreath = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); const t = o.t || 0, dy = Math.sin(t * Math.PI * 2) * 40;
  g.fillStyle = '#9ad0f0'; g.fillRect(-54, 126, 708, 300 + dy); g.fillStyle = '#7a8a52'; g.beginPath(); g.moveTo(-54, 426 + dy); for (let x = -54; x <= 654; x += 20) g.lineTo(x, 426 + dy * Math.cos((x - 300) / 500) - 0); g.lineTo(654, 940); g.lineTo(-54, 940); g.fill();
  g.fillStyle = '#4a3a30'; g.fillRect(-54, 600 + dy * 0.6, 708, 334 - dy * 0.6); const gr = g.createRadialGradient(300, 820, 20, 300, 820, 220); gr.addColorStop(0, 'rgba(255,160,60,.55)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(-54, 600, 708, 334);
  g.strokeStyle = '#e8302f'; g.lineWidth = 10; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(560, 420 + dy); g.lineTo(560, 420 + dy + s * 70); g.stroke(); g.fillStyle = '#e8302f'; g.beginPath(); g.moveTo(540, 420 + dy + s * 70); g.lineTo(580, 420 + dy + s * 70); g.lineTo(560, 420 + dy + s * 96); g.fill(); }
  g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.roundRect(-60, 120, 720, 820, 40); g.stroke(); label(g, 'UNS cm POR ANO', 300, 210, 50, '#2a4aa8'); };
/** câmera fotográfica sozinha (voando) */
export const fxCamFly = (p, o = {}) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(o.rot || 0); g.fillStyle = '#2a2a2e'; g.strokeStyle = KH; g.lineWidth = 10; g.beginPath(); g.roundRect(-150, -100, 300, 200, 26); g.fill(); g.stroke();
  g.fillStyle = '#6a7a8a'; g.beginPath(); g.arc(20, 0, 72, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1a2a3a'; g.beginPath(); g.arc(20, 0, 42, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(6, -14, 12, 0, 7); g.fill();
  g.fillStyle = '#2a2a2e'; g.fillRect(-120, -136, 70, 40); g.strokeRect(-120, -136, 70, 40); g.fillStyle = '#e8483b'; g.beginPath(); g.arc(-110, -60, 14, 0, 7); g.fill(); g.restore(); };

// ===================== BATATINHA FRITA 1-2-3 (04/12) =====================
/** robô gigante: turn 0 = de costas, 1 = de frente (o cartão escala em x por fora); eye (luz vermelha), point (braço apontando), bucket (balde no braço), scan */
export const fxRobot = (p, o = {}) => { const g = p.g, front = (o.turn ?? 1) > 0.5, MT = '#c8ccd4', DK = '#7a808a', OR = '#f28a2a';
  g.save(); g.lineJoin = 'round'; g.strokeStyle = KH; g.lineWidth = 10;
  // pernas
  for (const x of [220, 380]) { g.fillStyle = DK; g.beginPath(); g.roundRect(x - 42, 700, 84, 260, 20); g.fill(); g.stroke(); g.fillStyle = MT; g.beginPath(); g.roundRect(x - 60, 930, 120, 50, 18); g.fill(); g.stroke(); }
  // braços
  const arm = (side, up) => { g.save(); g.translate(300 + side * 175, 400); g.rotate(side * (up ? -2.1 : -0.12)); g.fillStyle = MT; g.beginPath(); g.roundRect(-34, 0, 68, 260, 30); g.fill(); g.stroke(); g.fillStyle = OR; g.fillRect(-34, 110, 68, 26); g.strokeRect(-34, 110, 68, 26);
    g.fillStyle = DK; g.beginPath(); g.arc(0, 280, 40, 0, 7); g.fill(); g.stroke(); g.restore(); };
  arm(front ? 1 : -1, !!o.point); arm(front ? -1 : 1, !!o.bucketUp);
  if (o.bucket) { const bx = 300 + (front ? -1 : 1) * (o.bucketUp ? 330 : 190), by = o.bucketUp ? 230 : 700; g.fillStyle = '#9aa0aa'; g.beginPath(); g.moveTo(bx - 60, by - 50); g.lineTo(bx + 60, by - 50); g.lineTo(bx + 45, by + 60); g.lineTo(bx - 45, by + 60); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.paint || '#2f7ae8'; g.beginPath(); g.ellipse(bx, by - 50, 58, 16, 0, 0, 7); g.fill(); g.stroke(); }
  // tronco
  g.fillStyle = MT; g.beginPath(); g.roundRect(130, 380, 340, 340, 50); g.fill(); g.stroke();
  if (front) { g.fillStyle = '#2a3440'; g.beginPath(); g.roundRect(200, 450, 200, 120, 20); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = ['#3bff6a', '#ffd23b', '#ff3b3b', '#3bb8ff'][i]; g.beginPath(); g.arc(240 + i * 40, 510, 12, 0, 7); g.fill(); } g.fillStyle = OR; g.fillRect(130, 620, 340, 34); g.strokeRect(130, 620, 340, 34); }
  else { g.fillStyle = DK; for (let i = 0; i < 5; i++) { g.beginPath(); g.roundRect(190, 450 + i * 40, 220, 18, 9); g.fill(); } g.fillStyle = OR; g.fillRect(130, 620, 340, 34); g.strokeRect(130, 620, 340, 34); }
  // pescoço e cabeça
  g.fillStyle = DK; g.fillRect(270, 330, 60, 60); g.strokeRect(270, 330, 60, 60);
  g.fillStyle = MT; g.beginPath(); g.ellipse(300, 230, 150, 120, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = OR; g.beginPath(); g.moveTo(286, 110); g.lineTo(314, 110); g.lineTo(306, 60); g.lineTo(294, 60); g.fill(); g.stroke(); g.beginPath(); g.arc(300, 52, 16, 0, 7); g.fillStyle = '#ff3b3b'; g.fill(); g.stroke();
  if (front) { g.fillStyle = '#1a1a22'; g.beginPath(); g.arc(300, 235, 82, 0, 7); g.fill(); g.stroke(); const ec = o.eye ? '#ff2a2a' : '#5a2a2a';
    const gr = g.createRadialGradient(300, 235, 6, 300, 235, 60); gr.addColorStop(0, o.eye ? '#ffd0c0' : '#7a4a4a'); gr.addColorStop(0.4, ec); gr.addColorStop(1, '#2a0a0a'); g.fillStyle = gr; g.beginPath(); g.arc(300, 235, 58, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(280, 212, 14, 0, 7); g.fill();
    if (o.eye) { g.globalAlpha = 0.35; g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(300, 235, 120, 0, 7); g.fill(); g.globalAlpha = 1; } }
  else { g.fillStyle = DK; g.beginPath(); g.roundRect(230, 200, 140, 60, 16); g.fill(); g.stroke(); }
  g.restore(); };
/** feixe de varredura vermelho (cartão de efeito) */
export const fxScan = (p, o = {}) => { const g = p.g, y = 150 + (o.t || 0) * 800; const gr = g.createLinearGradient(0, y - 60, 0, y + 60); gr.addColorStop(0, 'rgba(255,40,40,0)'); gr.addColorStop(0.5, 'rgba(255,40,40,.55)'); gr.addColorStop(1, 'rgba(255,40,40,0)'); g.fillStyle = gr; g.fillRect(-150, y - 60, 900, 120); g.strokeStyle = 'rgba(255,80,80,.9)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-150, y); g.lineTo(750, y); g.stroke(); };
/** respingo de tinta (k 0..1 vindo, splat), cores */
export const fxPaintHit = (p, o = {}) => { const g = p.g, k = o.k || 0, col = o.col || '#2f7ae8'; g.save(); g.fillStyle = col; g.strokeStyle = KH; g.lineWidth = 6;
  if (k < 0.5) { const t = k / 0.5, x = 300 + (1 - t) * 500, y = 200 - Math.sin(t * Math.PI) * 120 + t * 300; g.beginPath(); g.arc(x, y, 60, 0, 7); g.fill(); g.stroke(); }
  else { const r = P2(9), s = Math.min(1, (k - 0.5) * 4); for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = r() * 260 * s; g.beginPath(); g.arc(300 + Math.cos(a) * d, 520 + Math.sin(a) * d * 1.2, 30 + r() * 50 * (1 - d / 300), 0, 7); g.fill(); } g.font = '900 110px Inter, sans-serif'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeText('SPLASH!', 300, 230); g.fillStyle = '#ffffff'; g.fillText('SPLASH!', 300, 230); }
  g.restore(); };
/** manchas de tinta por cima do Tonico (cores: lista) */
export const fxPaint = (p, o = {}) => { const g = p.g; (o.cols || []).forEach((c, ci) => { const r = P2(3 + ci * 7); g.fillStyle = c; for (let i = 0; i < 9; i++) { const x = 230 + r() * 140, y = 330 + r() * 420; g.beginPath(); g.ellipse(x, y, 22 + r() * 30, 16 + r() * 24, r(), 0, 7); g.fill(); g.fillRect(x - 6, y, 12, 30 + r() * 60); } }); };
/** tempo de reação: linha do tempo 0 → 0,25 s (olho → cérebro → perna) e régua de 1 m+ (k: régua) */
export const fxReact = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); label(g, 'TEMPO DE REAÇÃO', 300, 205, 52, '#2a4aa8');
  const t = o.t || 0; const st = [['1', 'OLHO VÊ', 60], ['2', 'CÉREBRO', 300], ['3', 'PERNA FREIA', 540]];
  g.strokeStyle = KH; g.lineWidth = 10; g.beginPath(); g.moveTo(60, 400); g.lineTo(540, 400); g.stroke(); g.strokeStyle = '#e8302f'; g.beginPath(); g.moveTo(60, 400); g.lineTo(60 + 480 * t, 400); g.stroke();
  st.forEach(([e, n, x], i) => { const on = t >= i / 2 - 0.01; g.fillStyle = on ? '#ffd23b' : '#e8e4d8'; g.strokeStyle = KH; g.lineWidth = 6; g.beginPath(); g.arc(x, 400, 46, 0, 7); g.fill(); g.stroke(); label(g, e, x, 420, 52); label(g, n, x, 490, 34, '#5a6068'); });
  if (o.show) label(g, '0,25 s', 300, 330, 70, '#e8302f');
  if (o.k) { const k = o.k; g.fillStyle = '#7ab04a'; g.fillRect(-30, 700, 660, 120); g.fillStyle = '#e8483b'; g.beginPath(); g.arc(60 + 420 * k, 690, 26, 0, 7); g.fill(); g.strokeStyle = KH; g.lineWidth = 6; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.moveTo(60, 760); g.lineTo(60 + 420 * k, 760); g.stroke(); for (let i = 0; i <= 4; i++) { if (i / 4 <= k) { g.beginPath(); g.moveTo(60 + i * 105, 740); g.lineTo(60 + i * 105, 780); g.stroke(); } }
    if (k > 0.95) label(g, 'MAIS DE 1 METRO!', 300, 880, 50, '#e8302f'); } };
/** oscilação postural: bonequinho balançando (t fase, amp), setas, respiração (br) e coração (hb) */
export const fxSway = (p, o = {}) => { const g = p.g; panelBG(g, 120, 940); if (o.title) label(g, 'OSCILAÇÃO POSTURAL', 300, 205, 46, '#2a4aa8');
  const a = Math.sin((o.t || 0) * Math.PI * 2) * 0.05 * (o.amp ?? 1); g.save(); g.translate(300, 860); g.rotate(a); const br = o.br ? 1 + Math.sin((o.t || 0) * Math.PI * 4) * 0.06 : 1;
  g.strokeStyle = KH; g.lineWidth = 10; g.fillStyle = '#e8483b'; g.beginPath(); g.ellipse(0, -340, 80 * br, 140, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a3a5a'; g.fillRect(-55, -210, 40, 210); g.fillRect(15, -210, 40, 210); g.strokeRect(-55, -210, 40, 210); g.strokeRect(15, -210, 40, 210);
  g.fillStyle = SKN; g.beginPath(); g.arc(0, -540, 70, 0, 7); g.fill(); g.stroke();
  if (o.hb) { const s = 1 + Math.max(0, Math.sin((o.t || 0) * Math.PI * 8)) * 0.35; g.fillStyle = '#e8302f'; g.save(); g.translate(-22, -380); g.scale(s, s); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-30, -6, -16, -30, 0, -14); g.bezierCurveTo(16, -30, 30, -6, 0, 14); g.fill(); g.restore(); }
  g.restore(); g.strokeStyle = '#e8302f'; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300 + s * 130, 260); g.lineTo(300 + s * 200, 260); g.stroke(); g.fillStyle = '#e8302f'; g.beginPath(); g.moveTo(300 + s * 220, 260); g.lineTo(300 + s * 196, 244); g.lineTo(300 + s * 196, 276); g.fill(); }
  if (o.mm) label(g, 'uns mm', 300, 285, 40, '#e8302f'); if (o.br) label(g, 'RESPIRAÇÃO', 120, 600, 32, '#2a7a3a'); if (o.hb) label(g, 'CORAÇÃO', 480, 600, 32, '#e8302f'); };
/** visão do sensor: grade, silhueta, pixels que mudaram (t) */
export const fxSensor = (p, o = {}) => { const g = p.g; g.fillStyle = '#0a1a10'; g.strokeStyle = KH; g.lineWidth = 12; g.beginPath(); g.roundRect(-60, 120, 720, 820, 40); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(60,255,120,.25)'; g.lineWidth = 2; for (let x = -40; x < 660; x += 40) { g.beginPath(); g.moveTo(x, 130); g.lineTo(x, 930); g.stroke(); } for (let y = 140; y < 940; y += 40) { g.beginPath(); g.moveTo(-50, y); g.lineTo(650, y); g.stroke(); }
  const t = o.t || 0, dx = Math.sin(t * 6.28) * 8; g.fillStyle = 'rgba(60,255,120,.55)'; g.beginPath(); g.arc(300 + dx, 330, 60, 0, 7); g.fill(); g.beginPath(); g.ellipse(300 + dx * 0.7, 520, 80, 130, 0, 0, 7); g.fill(); g.fillRect(250 + dx * 0.3, 640, 40, 220); g.fillRect(310 + dx * 0.3, 640, 40, 220);
  const r = P2(Math.floor(t * 20) + 1); g.fillStyle = '#ff2a2a'; for (let i = 0; i < 26; i++) { const x = 220 + r() * 160, y = 280 + r() * 560; g.fillRect(Math.floor(x / 20) * 20, Math.floor(y / 20) * 20, 20, 20); }
  g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(20, 170, 14, 0, 7); g.fill(); label(g, 'REC', 80, 184, 34, '#ff2a2a'); if (o.alert) { label(g, 'MOVIMENTO!', 300, 920, 60, '#ff2a2a'); } };
