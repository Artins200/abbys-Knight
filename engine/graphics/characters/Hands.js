/* ============================================================
   ARTSBACK ENGINE II — HANDS
   ------------------------------------------------------------------
   Руки рыцаря от первого лица: ладони в кожаных перчатках, латные
   манжеты, кровь. Пальцы гнутся в глубину: сустав уходит к зрителю и
   ложится обратно на ладонь — так ладонь честно сжимается в кулак.

   Один лист на обе руки. Координаты — пиксели игры, (0,0) — низ экрана
   по центру; левая ладонь слева, большие пальцы наружу.

       hands.draw(ctx, x, y, {l, r, blood, look})
       l, r: {x, y, a — наклон, c — кулак 0..1, s — размер, glow, hex}
   ============================================================ */
;(function hands027(root){

"use strict";

const R = root.ArtsBackPixelRig;
const {material, noise, hash, mix, clamp} = R;
const PI = Math.PI;

const HIDE = ["#20131c", "#40262a", "#6b4238", "#94614a", "#bb8560", "#dcae82"];
const GORE = ["#25030c", "#4d0716", "#7e0f22", "#b01c30", "#dc3c48", "#ff8d8a"].map(h => R.pack(h));
const STEEL = material(["#0f1220", "#2a3148", "#525f7c", "#8b9cb6", "#c9d8e6", "#ffffff"], {metal:true});
const GOLD = material(["#3a1f10", "#7a4a1c", "#c18a34", "#f6cb62", "#fff4b8"], {metal:true});
const DARK = material(["#12090f", "#1d0f18"], {glow:false});
const SEAM = material(["#2a1720", "#57343a"]);

/* сколько крови: 0 — чисто, 1 — по запястья. Узор живёт в координатах самой кости */
let level = 0, seed = 0;

function gore(x, y, v, rig){
    if(level <= 0)return 0;

    const m = rig.m, det = m[0] * m[3] - m[1] * m[2] || .001;
    const px = x * rig.den + rig.ox - m[4], py = y * rig.den + rig.oy - m[5];
    const u = (m[3] * px - m[2] * py) / det, w = (m[0] * py - m[1] * px) / det;
    const n = noise(u * .11 + seed * 7.3, w * .085 + seed * 3.1) * .62 + noise(u * .27 + seed, w * .2 + 40) * .38;
    const line = 1.02 - level * .78;

    if(n < line)return 0;

    /* кромка темнее, середина мокрая, редкий блик */
    const deep = clamp((n - line) * 7, 0, 1);
    const wet = hash(Math.floor(u / 2) + seed * 13, Math.floor(w / 2)) > .985 && deep > .9 ? .34 : 0;

    return GORE[clamp((v * .8 * 6 - (1 - deep) * 1.4 + wet * 6) | 0, 0, 5)];
}

const LEATHER = Object.assign(material(HIDE), {fn:gore});
const PLATE = Object.assign(material(["#141828", "#333b54", "#5c6986", "#93a4bc", "#d0dee9"], {metal:true}), {fn:gore});

/* пальцы: основание, веер, длина, толщина, задержка сгиба */
const FINGER = [
    [-20, -51, -.17, 41, 7.1, 0],
    [-6.4, -55, -.04, 45, 7.4, .05],
    [7.4, -53.5, .08, 41.5, 7, .1],
    [20, -47.5, .22, 33, 6.1, .16]
];

function finger(rig, f, i, c){
    const [x, y, a, len, w, late] = f;
    const k = clamp((c - late * .5) / (1 - late * .5), 0, 1.02);
    /* расслабленная ладонь чуть собрана */
    const t1 = .16 + k * 1.34, t2 = t1 + .22 + k * 1.5, t3 = t2 + .16 + k * .95;
    const L = [len * .44, len * .33, len * .25], T = [t1, t2, t3], W = [w, w * .93, w * .85, w * .74];
    let px = 0, py = 0, z = 0;

    seed = i + 1;
    rig.push(x, y, a * (1 - k * .75));

    for(let j = 0; j < 3; j++){
        const s = Math.sin(T[j]), q = Math.cos(T[j]);
        const nx = px, ny = py - L[j] * q, nz = z + L[j] * s;
        const near = 1 + z * .0052, far = 1 + nz * .0052;

        rig.next();
        rig.shift = -.02 + s * .09 - (q < 0 ? .03 : 0);

        /* латная чешуя с тыла видна по бокам, пока палец разогнут */
        if(q > .1 && j < 2){
            rig.limb(px, py - 1, W[j] * near + 1.6, nx, ny + L[j] * q * .22, W[j + 1] * far + 1.5, PLATE);
            rig.next();
        }

        rig.push(0, 0);
        rig.limb(px, py, W[j] * near, nx, ny, W[j + 1] * far, LEATHER);
        rig.pop();

        /* складка сустава и подушечка */
        if(q > .25){
            const r = W[j] * near;

            if(j){
                rig.line(px - r * .72, py + .6, px + r * .72, py + .2, SEAM, .12);
                rig.line(px - r * .6, py + 2, px + r * .62, py + 1.7, SEAM, .7);
            }

            if(j === 2)rig.ball(nx - .6, mix(py, ny, .62), W[3] * .62, W[3] * .8, LEATHER);
        }

        px = nx;
        py = ny;
        z = nz;
    }

    rig.shift = 0;
    rig.pop();
}

function thumb(rig, c){
    /* в покое отставлен наружу, в кулаке ложится поперёк пальцев */
    const k = R.clamp(c * 1.25 - .2, 0, 1), e = k * k * (3 - 2 * k);
    const ax = -21, ay = -16;
    const bx = mix(-38, -24, e), by = mix(-34, -37, e);
    const cx = mix(-44, -8, e), cy = mix(-50, -44, e);
    const dx = mix(-47, 6, e), dy = mix(-61, -41, e);

    seed = 6;
    rig.next();
    rig.limb(ax, ay, 12.5, bx, by, 9.4, LEATHER);
    rig.next();
    rig.shift = .03;
    if(e < .5)rig.limb(bx - 1, by - 2, 9.6, mix(bx, cx, .7) - 1, mix(by, cy, .7), 8.6, PLATE);
    rig.next();
    rig.limb(bx, by, 8.6, cx, cy, 7.8, LEATHER);
    rig.next();
    rig.limb(cx, cy, 7.7, dx, dy, 6.2, LEATHER);
    rig.line(cx - 5, cy + 1, cx + 5, cy - 1, SEAM, .15);
    rig.shift = 0;
}

function palm(rig, c){
    seed = 9;

    /* тыльная пластина выглядывает по краю */
    rig.next();
    rig.poly([-27, -50, -8, -58, 12, -57, 28, -47, 30, -18, 23, 4, -20, 4, -29, -20], PLATE, {v:.42, bevel:3, power:.4});
    rig.next();
    rig.poly([-26, -49, -8, -56, 12, -55, 26, -46, 27.5, -18, 20, 5, -18, 5, -27, -20], LEATHER, {v:.52, bevel:7, power:.3, grad:[0, -56, 0, 6, .1, -.12]});

    /* чаша ладони: тень в середине, бугры вокруг */
    rig.push(1, -28);
    rig.shift = -.13 - c * .12;
    rig.ball(0, 0, 14, 15, LEATHER);
    rig.shift = 0;
    rig.pop();
    rig.ball(16.5, -17, 9.4, 17, LEATHER, .1);
    for(const [x, y] of [[-17, -46], [-5, -50], [8, -49], [19, -43]])rig.ball(x, y, 7, 6, LEATHER);

    /* линии ладони */
    const arc = (pts, v) => { for(let i = 0; i < pts.length - 2; i += 2)rig.line(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], SEAM, v); };

    arc([-24, -36, -10, -38, 2, -30, 5, -14, 3, 0], .1);
    arc([-23, -37, -6, -34, 10, -34, 24, -28], .1);
    arc([-8, -43, 6, -40, 24, -39], .12);
}

function cuff(rig){
    seed = 12;

    /* рука уходит за нижний край экрана */
    rig.next();
    rig.poly([-19, 12, 19, 12, 30, 120, -30, 120], STEEL, {v:.4, cyl:[0, 27]});

    for(let i = 0; i < 3; i++){
        const y = 44 + i * 24, w = 24 + i * 3.6;

        rig.next();
        rig.poly([-w, y, w, y, w + 3, y + 22, -w - 3, y + 22], PLATE, {v:.44, cyl:[0, w + 3]});
        rig.line(-w, y + 1, w, y + 1, STEEL, .85);
        for(const s of [-1, 1])rig.ball(s * w * .72, y + 6, 1.8, 1.8, GOLD);
    }

    /* раструб */
    rig.next();
    rig.poly([-21, -1, 21, -1, 31, 40, -31, 40], PLATE, {v:.5, cyl:[0, 31], bevel:3});
    rig.next();
    rig.limb(-31, 40, 3, 31, 40, 3, GOLD);
    rig.next();
    rig.poly([-6, 6, 0, 0, 6, 6, 8, 32, 0, 37, -8, 32], PLATE, {v:.62, bevel:2.4, power:.5});
    rig.line(0, 2, 0, 35, STEEL, .95);
    rig.next();
    rig.limb(-20, 1, 3.6, 20, 1, 3.6, GOLD);
    for(let i = -2; i <= 2; i++)rig.line(i * 8 - 1, -1, i * 8 + 1, 3, SEAM, .1);
}

function hand(rig, side, h){
    /* side −1 — левая (большой палец слева) */
    const s = h.s || 1;

    rig.push(h.x, h.y, h.a || 0, side < 0 ? s : -s, s);
    cuff(rig);
    palm(rig, h.c);

    const fist = h.c > .55;

    if(!fist)thumb(rig, h.c);
    FINGER.forEach((f, i) => finger(rig, f, i, h.c));
    if(fist)thumb(rig, h.c);

    if(h.glow)rig.glow(0, -34, 60, h.hex || "#ffd070", h.glow);
    rig.pop();
}

class Hands{

    constructor(){
        this.w = 460;
        this.h = 250;
        this.rig = new R.PixelRig(this.w, this.h, this.w / 2, this.h - 6);
        this.canvas = null;
    }

    paint(o){
        level = o.blood || 0;
        this.rig.begin(1, 1);
        hand(this.rig, -1, o.l);
        hand(this.rig, 1, o.r);
        this.rig.finish(Object.assign({outline:"#0a0610", rim:"#ffe0b0", rimK:.2, back:"#ff9a5a", backK:.2}, o.look));

        return this.rig;
    }

    draw(q, x, y, o){
        this.paint(o);

        if(!this.canvas){
            this.canvas = document.createElement("canvas");
            this.canvas.width = this.w;
            this.canvas.height = this.h;
            this.art = this.canvas.getContext("2d");
            this.image = new ImageData(new Uint8ClampedArray(this.rig.out.buffer), this.w, this.h);
        }

        this.art.putImageData(this.image, 0, 0);
        q.drawImage(this.canvas, Math.round(x - this.w / 2), Math.round(y - this.h + 6));
    }
}

root.ArtsBackHands = {Hands};

if(typeof module === "object" && module && module.exports)module.exports = root.ArtsBackHands;

})(typeof window !== "undefined" ? window : globalThis);
