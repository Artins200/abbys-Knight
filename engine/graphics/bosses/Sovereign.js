/* ============================================================
   ARTSBACK ENGINE II — ОМЕГА-СКЕЛЕТ (ПОЖИРАТЕЛЬ ДУШ)
   ------------------------------------------------------------------
   Последняя форма Пожирателя Звёзд. Он собирает души всех павших
   боссов в пустую грудную клетку: кости становятся белыми, как у
   первой картинки, в рёбрах загорается радужная душа, один глаз
   горит оранжевым, второй остаётся чёрным. Рук становится шесть.

   Сверху на нём ещё держится «ультра броня» — тяжёлый панцирь из
   тёмной стали с золотом, который сцена финала снимает с него
   пластина за пластиной.

   Класс повторяет Colossus: те же поля (x, y, hands, core, cage,
   jaw, eyes, beat) и тот же способ рисования костей, поэтому
   SkyBattle и сцена финала работают с ним без правок.
   ============================================================ */
;(function sovereign029(root){

"use strict";

const R = root.ArtsBackPixelRig;
const Col = root.ArtsBackColossus;

if(!R || !Col){
    console.warn("[SOVEREIGN 0.29] нет PixelRig или Колосса");
    return;
}

const {clamp, mix, hash, TAU, ik} = R;

/* белая кость: тень холодная, блик почти бумажный */
const WHITE = [[20, 20, 32], [78, 80, 104], [156, 158, 180], [216, 218, 232], [246, 247, 255], [255, 255, 255]];

const IRON = {
    line:"#08060f",
    dark:"#141828",
    base:"#232a41",
    mid:"#3c4668",
    high:"#7888b4",
    glowEdge:"#c8d8ff",
    gold:"#7a4a14",
    goldHi:"#f0b94c",
    goldLit:"#fff6d0",
    seam:"#ff8a2c",
    seamLit:"#ffe9a0",
    rune:"#7ce0ff"
};

/* ---------- перекраска костей в белые ---------- */

function whitened(src){
    const w = src.img.width, h = src.img.height;
    const cv = document.createElement("canvas");

    cv.width = w;
    cv.height = h;

    const q = cv.getContext("2d");

    q.imageSmoothingEnabled = false;
    q.drawImage(src.img, 0, 0);

    let frame;

    try{
        frame = q.getImageData(0, 0, w, h);
    }catch(error){
        return {img:cv, lit:src.lit, ox:src.ox, oy:src.oy};
    }

    const d = frame.data, n = WHITE.length - 1;

    for(let i = 0; i < d.length; i += 4){
        if(!d[i + 3])continue;

        const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
        const k = clamp(l * 1.08 + .06, 0, 1) * n;
        const a = Math.floor(k), b = Math.min(n, a + 1), u = k - a;

        d[i] = WHITE[a][0] + (WHITE[b][0] - WHITE[a][0]) * u;
        d[i + 1] = WHITE[a][1] + (WHITE[b][1] - WHITE[a][1]) * u;
        d[i + 2] = WHITE[a][2] + (WHITE[b][2] - WHITE[a][2]) * u;
    }

    q.putImageData(frame, 0, 0);

    return {img:cv, lit:src.lit, ox:src.ox, oy:src.oy};
}

/* ---------- радужная душа ---------- */

const soulCache = new Map();

/* радужная душа: ступенчатые кольца, тёмный контур, белое ядро */
const RAINBOW = [
    [255, 74, 90], [255, 140, 52], [255, 224, 74],
    [120, 236, 108], [74, 196, 255], [132, 110, 255],
    [238, 94, 220]
];

function soulFrame(size, t){
    const key = Math.round(t * 16) + ":" + size;

    if(soulCache.has(key))return soulCache.get(key);

    const cv = document.createElement("canvas");

    cv.width = cv.height = size;

    const q = cv.getContext("2d");
    const r0 = size * .5 - 1, cx = size * .5, cy = size * .5;
    const bands = 7;

    for(let y = 0; y < size; y++)for(let x = 0; x < size; x++){
        const dx = x - cx + .5, dy = y - cy + .5;
        const r = Math.hypot(dx, dy);

        if(r > r0 - 1)continue;

        const a = (Math.atan2(dy, dx) / TAU + .5) % 1;
        const ring = Math.min(3, Math.floor(r / (r0 - 2) * 4));

        /* цвет — ступенька палитры, без плавных переходов */
        const hue = (a + ring * .09 + t * .12) % 1;
        const col = RAINBOW[Math.floor(hue * bands) % RAINBOW.length];
        const dim = [1, .94, .84, .7][ring];

        let rr = col[0] * dim, gg = col[1] * dim, bb = col[2] * dim;

        /* ядро выбеливается ступенями */
        const core = r / (r0 * .42);

        if(core < 1){
            const k = core < .45 ? .85 : core < .72 ? .5 : .25;

            rr = mix(rr, 255, k);
            gg = mix(gg, 255, k);
            bb = mix(bb, 255, k);
        }

        /* контур */
        if(r > r0 - 2.6){
            rr = 14;
            gg = 10;
            bb = 26;
        }

        q.fillStyle = "rgb(" + (rr | 0) + "," + (gg | 0) + "," + (bb | 0) + ")";
        q.fillRect(x, y, 1, 1);
    }

    /* блик */
    q.fillStyle = "#ffffff";
    q.fillRect(cx - 5, cy - 6, 4, 3);
    q.fillRect(cx - 6, cy - 5, 2, 3);
    q.fillRect(cx + 3, cy + 4, 2, 2);

    if(soulCache.size > 90)soulCache.clear();

    soulCache.set(key, cv);

    return cv;
}

/* ---------- ультра броня ---------- */

function plateCanvas(w, h, ox, oy, fn){
    const cv = document.createElement("canvas");

    cv.width = w;
    cv.height = h;

    const q = cv.getContext("2d");

    q.imageSmoothingEnabled = false;
    fn(q);

    return {img:cv, lit:cv, ox, oy, w, h};
}

function poly(q, pts, fill){
    q.beginPath();
    q.moveTo(pts[0], pts[1]);

    for(let i = 2; i < pts.length; i += 2)q.lineTo(pts[i], pts[i + 1]);

    q.closePath();
    q.fillStyle = fill;
    q.fill();
}

function edge(q, pts, col, w){
    q.beginPath();
    q.moveTo(pts[0], pts[1]);

    for(let i = 2; i < pts.length; i += 2)q.lineTo(pts[i], pts[i + 1]);

    q.closePath();
    q.strokeStyle = col;
    q.lineWidth = w || 2;
    q.stroke();
}

/* общий вид пластины: тёмный контур, сталь, золото, заклёпки */
function steel(q, pts, o){
    o = o || {};

    const cx = o.cx || 0, cy = o.cy || 0;

    poly(q, pts, IRON.dark);
    edge(q, pts, IRON.line, 2);

    /* срез: та же форма, стянутая внутрь */
    const inner = pts.map((v, i) => i % 2 ? v * .9 + cy * .1 : v * .9 + cx * .1);

    poly(q, inner, o.base || IRON.base);

    /* свет сверху, тень снизу: объём без градиентов */
    q.save();
    q.beginPath();
    q.moveTo(inner[0], inner[1]);
    for(let i = 2; i < inner.length; i += 2)q.lineTo(inner[i], inner[i + 1]);
    q.closePath();
    q.clip();

    q.globalAlpha = .55;
    q.fillStyle = o.high || IRON.high;
    q.fillRect(-400, cy - 190, 800, 74);
    q.globalAlpha = .5;
    q.fillStyle = IRON.mid;
    q.fillRect(-400, cy - 116, 800, 60);
    q.globalAlpha = .42;
    q.fillStyle = IRON.line;
    q.fillRect(-400, cy + 42, 800, 220);
    q.restore();

    q.globalAlpha = 1;

    if(o.trim !== false){
        const trim = pts.map((v, i) => i % 2 ? v * .965 + cy * .035 : v * .965 + cx * .035);

        edge(q, trim, IRON.line, 4);
        edge(q, trim, IRON.gold, 3);
        edge(q, trim, IRON.goldHi, 1);
    }
}

function rivet(q, x, y, s){
    s = s || 2;
    q.fillStyle = IRON.line;
    q.fillRect(x - s, y - s, s * 2 + 1, s * 2 + 1);
    q.fillStyle = IRON.goldHi;
    q.fillRect(x - s + 1, y - s + 1, s * 2 - 1, s * 2 - 1);
    q.fillStyle = IRON.goldLit;
    q.fillRect(x - s + 1, y - s + 1, 1, 1);
}

function crack(q, pts, col, w){
    q.strokeStyle = col || IRON.seam;
    q.lineWidth = w || 2;
    q.beginPath();
    q.moveTo(pts[0], pts[1]);

    for(let i = 2; i < pts.length; i += 2)q.lineTo(pts[i], pts[i + 1]);

    q.stroke();
}

function buildPlates(){
    const out = {};

    /* половина шлема: шов у левого края холста, вторая половина — зеркалом */
    out.helm = plateCanvas(134, 168, 4, 84, q => {
        const shape = [4, -76, 62, -66, 108, -30, 120, 16, 110, 54, 78, 78, 34, 82, 4, 74];

        steel(q, shape, {cx:66, cy:6, base:IRON.base});

        /* нащёчник */
        poly(q, [8, 16, 82, 20, 88, 54, 46, 70, 8, 66], IRON.dark);
        edge(q, [8, 16, 82, 20, 88, 54, 46, 70, 8, 66], IRON.gold, 1);
        poly(q, [12, 24, 74, 28, 78, 46, 44, 58, 12, 54], IRON.base);
        edge(q, [12, 24, 74, 28, 78, 46, 44, 58, 12, 54], IRON.goldHi, 1);

        /* глазная щель */
        poly(q, [8, -8, 114, 0, 114, 13, 8, 5], IRON.line);
        poly(q, [12, -4, 110, 3, 110, 6, 12, -1], "#ff9a3c");
        poly(q, [12, 1, 110, 8, 110, 10, 12, 3], "#7a2a10");

        /* вертикальный шов визора */
        poly(q, [24, -62, 32, -60, 30, 6, 22, 5], IRON.line);
        poly(q, [25, -58, 29, -58, 28, 2, 24, 2], IRON.gold);

        /* центральный гребень */
        poly(q, [4, -70, 16, -70, 20, 66, 4, 72], IRON.dark);
        edge(q, [4, -70, 16, -70, 20, 66, 4, 72], IRON.gold, 1);

        rivet(q, 42, -44, 2);
        rivet(q, 92, -18, 2);
        rivet(q, 96, 34, 2);
        rivet(q, 52, 46, 2);

        crack(q, [20, -52, 40, -34, 34, -12], IRON.goldHi, 1);

        q.fillStyle = IRON.rune;
        q.fillRect(66, -56, 12, 2);
        q.fillRect(72, -62, 2, 14);
        q.fillRect(56, 64, 10, 2);
    });

    /* корона: один зуб */
    out.crown = plateCanvas(56, 96, 28, 90, q => {
        const shape = [6, 0, 14, -30, 24, -62, 28, -86, 36, -62, 44, -28, 50, 0];

        steel(q, shape, {cx:28, cy:-40, base:IRON.dark});

        q.fillStyle = IRON.goldHi;
        q.fillRect(24, -72, 3, 14);
        q.fillRect(29, -62, 2, 8);
        rivet(q, 28, -8, 2);
    });

    /* наплечник: три слоя */
    out.pauldron = plateCanvas(198, 156, 22, 78, q => {
        const shape = [10, 8, 38, -30, 92, -46, 150, -34, 184, -4, 186, 34, 160, 66, 110, 78, 48, 68, 18, 40];

        steel(q, shape, {cx:100, cy:20, base:IRON.base});

        poly(q, [34, 18, 66, -12, 116, -24, 162, -12, 174, 14, 156, 40, 116, 48, 66, 42, 42, 32], IRON.mid);
        edge(q, [34, 18, 66, -12, 116, -24, 162, -12, 174, 14, 156, 40, 116, 48, 66, 42, 42, 32], IRON.gold, 2);
        poly(q, [50, 34, 80, 12, 126, 4, 160, 16, 162, 34, 128, 42, 92, 42, 62, 40], IRON.base);
        edge(q, [50, 34, 80, 12, 126, 4, 160, 16, 162, 34, 128, 42, 92, 42, 62, 40], IRON.gold, 1);

        for(const [x, y] of [[46, -8], [90, -28], [136, -24], [172, -2], [172, 32], [132, 58], [76, 54], [32, 32]])rivet(q, x, y, 2);

        q.fillStyle = IRON.rune;
        q.fillRect(96, 18, 12, 2);
        q.fillRect(101, 12, 2, 14);
        crack(q, [62, 6, 84, 18, 80, 34], IRON.goldHi, 1);
    });

    /* нагрудник поверх рёбер */
    out.chest = plateCanvas(214, 196, 107, 96, q => {
        const shape = [12, 6, 52, -32, 107, -46, 162, -32, 202, 6, 194, 72, 162, 134, 107, 164, 52, 134, 20, 72];

        steel(q, shape, {cx:107, cy:60, base:IRON.base});

        poly(q, [58, -24, 107, -38, 156, -24, 150, 4, 107, 14, 64, 4], IRON.mid);
        edge(q, [58, -24, 107, -38, 156, -24, 150, 4, 107, 14, 64, 4], IRON.gold, 2);

        poly(q, [98, 8, 116, 8, 124, 122, 107, 148, 90, 122], IRON.dark);
        edge(q, [98, 8, 116, 8, 124, 122, 107, 148, 90, 122], IRON.goldHi, 2);

        q.fillStyle = IRON.line;
        q.fillRect(92, 44, 30, 30);
        q.fillStyle = IRON.seam;
        q.fillRect(95, 47, 24, 24);
        q.fillStyle = IRON.seamLit;
        q.fillRect(100, 52, 14, 12);

        for(const [x, y] of [[44, 22], [172, 22], [38, 78], [178, 78], [74, 120], [142, 120], [107, 136]])rivet(q, x, y, 2);

        q.fillStyle = IRON.rune;

        for(let i = 0; i < 5; i++){
            q.fillRect(48 + i * 30, 98 + (i % 2 ? 2 : 0), 16, 2);
            q.fillRect(54 + i * 30, 94 + (i % 2 ? 2 : 0), 2, 10);
        }

        crack(q, [44, 28, 62, 46, 56, 72, 70, 90], IRON.goldHi, 2);
        crack(q, [170, 36, 152, 56, 160, 82], IRON.goldHi, 1);
    });

    /* наручь: пластина вдоль предплечья */
    out.vambrace = plateCanvas(156, 66, 16, 33, q => {
        const shape = [8, 8, 26, -16, 70, -22, 118, -14, 146, 4, 148, 24, 116, 40, 66, 40, 24, 32];

        steel(q, shape, {cx:76, cy:8, base:IRON.base});

        for(let i = 0; i < 3; i++){
            const x = 24 + i * 38;

            poly(q, [x, -8, x + 30, -12, x + 32, 10, x + 2, 14], IRON.mid);
            edge(q, [x, -8, x + 30, -12, x + 32, 10, x + 2, 14], IRON.gold, 1);
            rivet(q, x + 16, 0, 2);
        }

        q.fillStyle = IRON.rune;
        q.fillRect(120, 2, 16, 2);
        q.fillRect(126, -4, 2, 12);
        crack(q, [40, -14, 54, -2, 50, 12], IRON.goldHi, 1);
    });

    /* латный кулак: ставится поверх костяной кисти */
    out.gauntlet = plateCanvas(160, 172, 78, 46, q => {
        const shape = [16, 24, 44, -8, 98, -12, 140, 14, 152, 58, 132, 110, 98, 134, 54, 126, 22, 92, 10, 56];

        steel(q, shape, {cx:80, cy:54, base:IRON.dark});

        for(let i = 0; i < 4; i++){
            const x = 42 + i * 20;

            poly(q, [x, 36, x + 16, 32, x + 18, 54, x + 2, 58], IRON.mid);
            edge(q, [x, 36, x + 16, 32, x + 18, 54, x + 2, 58], IRON.gold, 1);
            rivet(q, x + 9, 46, 2);
        }

        poly(q, [38, 68, 116, 64, 122, 94, 48, 98], IRON.base);
        edge(q, [38, 68, 116, 64, 122, 94, 48, 98], IRON.gold, 2);

        poly(q, [24, 66, 46, 60, 52, 94, 28, 98], IRON.dark);
        edge(q, [24, 66, 46, 60, 52, 94, 28, 98], IRON.goldHi, 1);

        q.fillStyle = IRON.rune;
        q.fillRect(76, 72, 14, 2);
        q.fillRect(82, 66, 2, 14);
        crack(q, [62, 12, 76, 28, 72, 46], IRON.goldHi, 1);
    });

    return out;
}

/* ---------- сборка белых костей ---------- */

let art = null;

function build(){
    if(art)return art;

    const a = Col.build();

    art = {
        skull:a.skull.map(whitened),
        jaw:a.jaw.map(whitened),
        spike:a.spike.map(whitened),
        upper:whitened(a.upper),
        fore:whitened(a.fore),
        rib:a.rib.map(whitened),
        hand:{},
        plate:buildPlates()
    };

    for(const name in a.hand)art.hand[name] = whitened(a.hand[name]);

    return art;
}

/* ---------- омега ---------- */

class Sovereign{

    constructor(width, height){
        build();

        this.w = width;
        this.h = height;
        this.t = 0;
        this.x = width / 2;
        this.y = 70;
        this.tilt = 0;
        this.jaw = 0;
        this.cage = 0;
        this.damage = 0;
        this.flash = 0;
        this.eyes = 1;
        this.fire = 0;
        this.look = [0, 0];
        this.beat = 0;
        this.heart = 0;          /* душа загорается, когда входят души */
        this.soul = 0;           /* 0..1 — яркость радужной души */
        this.soulHue = 0;
        this.spread = 1;
        this.dead = 0;
        this.scale = 1;
        this.armor = 1;
        this.crack = 0;
        this.hurry = 1;
        this.rise = 0;           /* 0..1 — распрямился */
        this.wake = 0;           /* 0..1 — лишние руки раскрылись */
        this.hold = 0;           /* сколько держит душу в рёбрах */

        this.hands = [-1, 1].map(s => ({
            side:s, x:this.x + s * width * .37, y:this.h * .62, rot:0, pose:"open", want:0, flash:0, free:true, weak:0
        }));

        /* четыре малые руки: выходят из-под рёбер, раскрываются */
        this.arms = [
            {side:-1, x:this.x - 168, y:this.y + 66, rot:-.5, pose:"claw", out:0},
            {side:-1, x:this.x - 118, y:this.y + 16, rot:-.9, pose:"claw", out:0},
            {side:1, x:this.x + 168, y:this.y + 66, rot:.5, pose:"claw", out:0},
            {side:1, x:this.x + 118, y:this.y + 16, rot:.9, pose:"claw", out:0}
        ];

        this.plates = [
            {id:"helm-1", art:"helm", x:0, y:-2, rot:-.03, sx:-1, k:.74, side:-1, t:-1, gone:false},
            {id:"helm1", art:"helm", x:0, y:-2, rot:.03, sx:1, k:.74, side:1, t:-1, gone:false},
            {id:"crown0", art:"crown", x:-58, y:-52, rot:-.44, sx:-1, k:.8, side:-1, t:-1, gone:false},
            {id:"crown1", art:"crown", x:0, y:-72, rot:0, sx:1, k:.8, side:1, t:-1, gone:false},
            {id:"crown2", art:"crown", x:58, y:-52, rot:.44, sx:1, k:.8, side:1, t:-1, gone:false},
            {id:"pauldron-1", art:"pauldron", x:-66, y:22, rot:-.24, sx:-1, k:.74, side:-1, t:-1, gone:false},
            {id:"pauldron1", art:"pauldron", x:66, y:22, rot:.24, sx:1, k:.74, side:1, t:-1, gone:false},
            {id:"vambrace-1", art:"vambrace", arm:0, x:0, y:0, rot:0, sx:-1, k:.72, side:-1, t:-1, gone:false},
            {id:"vambrace1", art:"vambrace", arm:1, x:0, y:0, rot:0, sx:1, k:.72, side:1, t:-1, gone:false},
            {id:"gauntlet-1", art:"gauntlet", hand:0, x:0, y:0, rot:0, sx:-1, k:.7, side:-1, t:-1, gone:false},
            {id:"gauntlet1", art:"gauntlet", hand:1, x:0, y:0, rot:0, sx:1, k:.7, side:1, t:-1, gone:false},
            {id:"chest", art:"chest", x:0, y:96, rot:0, sx:1, k:.8, side:1, t:-1, gone:false}
        ];

        this.debris = {};
        this.core = [this.x, this.y + 88];
        this.soulK = 0;
    }

    home(side){
        const up = this.rise * 10;

        return [this.x + side * this.w * .375, this.h * .62 + Math.sin(this.t * 1.15 + side) * 5 - up];
    }

    shatter(){
        this.dead = .0001;
    }

    /* пластина отрывается: своя скорость и вращение */
    launch(id, k){
        const p = this.plates.find(v => v.id === id);

        if(!p || p.t >= 0)return null;

        p.t = 0;
        p.x0 = p.wx === undefined ? this.x + p.x : p.wx;
        p.y0 = p.wy === undefined ? this.y + p.y : p.wy;
        p.vx = (p.side || 1) * (26 + hash(id.length, 3) * 34) * (k || 1);
        p.vy = -10 - hash(id.length, 7) * 22;
        p.vr = (p.x < 0 ? -.6 : .6) * (1 + hash(id.length, 11)) * (k || 1);
        p.wr = p.rot;
        p.wx = p.x0;
        p.wy = p.y0;

        return p;
    }

    /* последняя пластина: панцирь сдувает целиком */
    blow(){
        for(const p of this.plates)if(p.t < 0)this.launch(p.id, 1.7);
    }

    update(dt){
        this.t += dt;
        this.flash = Math.max(0, this.flash - dt * 5);
        this.soulHue += dt * .35;
        this.core = [this.x, this.y + 88 - this.rise * 6];

        for(const h of this.hands)h.flash = Math.max(0, h.flash - dt * 5);

        /* пробуждение: руки и рёбра */
        this.wake += clamp((this.wakeTo || 0) - this.wake, -dt * .9, dt * 1.6);
        this.rise += clamp((this.riseTo || 0) - this.rise, -dt * .7, dt * 1.1);

        const spread = this.wake;

        for(let i = 0; i < this.arms.length; i++){
            const a = this.arms[i], s = a.side;
            if(a.target){
                a.x += (a.target[0] - a.x) * Math.min(1, dt * 7);
                a.y += (a.target[1] - a.y) * Math.min(1, dt * 7);
            }else{
                const open = spread;
                const up = i % 2 ? 0 : 1;
                const wx = this.x + s * mix(44, up ? 122 : 172, open) + Math.sin(this.t * .9 + i * 1.7) * 8 * open;
                const wy = this.y + mix(104, up ? 14 : 68, open) + Math.cos(this.t * 1.1 + i) * 7 * open;

                a.x += (wx - a.x) * Math.min(1, dt * 4.5);
                a.y += (wy - a.y) * Math.min(1, dt * 4.5);
            }

            a.rot = Math.atan2(a.y - (this.y + 24), a.x - this.x) + Math.PI / 2;
        }

        /* пластины падают */
        for(const p of this.plates){
            if(p.t < 0 || p.gone)continue;

            p.t += dt;
            p.wy += p.vy * dt;
            p.wx += p.vx * dt;
            p.vy += 150 * dt;
            p.wr += p.vr * dt;

            if(p.t > 2.4 || p.wy > this.h + 120)p.gone = true;
        }

        if(this.dead > 0){
            this.dead += dt;

            for(const k in this.debris){
                const d = this.debris[k];

                d.wait -= dt;
                if(d.wait > 0)continue;

                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.vy += 150 * dt;
                d.r += d.vr * dt;
            }
        }
    }

    /* кость/пластина: смещение, если скелет рассыпается */
    part(q, key, s, x, y, rot, sx, sy, flash){
        let dx = 0, dy = 0, dr = 0;

        if(!s)return;

        if(this.dead > 0){
            let d = this.debris[key];

            if(!d){
                const a = hash(key.length * 7 + key.charCodeAt(key.length - 1), key.charCodeAt(0));

                d = this.debris[key] = {
                    x:0, y:0, r:0, wait:a * (this.hurry || 1.5),
                    vx:(x - this.x) * .5 + (a - .5) * 40, vy:-30 - a * 50, vr:(a - .5) * 2.4
                };
            }

            dx = d.x;
            dy = d.y;
            dr = d.r;
            if(y + dy > this.h + 140)return;
        }

        q.save();
        q.translate(Math.round(x + dx), Math.round(y + dy));
        if(rot || dr)q.rotate((rot || 0) + dr);
        if(sx !== undefined && (sx !== 1 || sy !== 1))q.scale(sx, sy === undefined ? 1 : sy);
        q.drawImage(s.img, -s.ox, -s.oy);

        if(flash > 0){
            q.globalAlpha *= Math.min(.85, flash);
            q.drawImage(s.lit, -s.ox, -s.oy);
        }

        q.restore();
    }

    /* одна пластина ультра брони */
    plate(q, p){
        const a = art.plate[p.art];

        if(!a)return;

        let x, y, rot, alpha = 1, sx = p.sx, k = p.k || 1;

        if(p.t < 0){
            if(p.arm !== undefined && this.fore){
                const f = this.fore[p.arm], h = this.hands[p.arm];

                x = (f.ex + h.x) * .5;
                y = (f.ey + h.y) * .5;
                rot = Math.atan2(h.y - f.ey, h.x - f.ex) + p.rot;
            }else if(p.hand !== undefined){
                const h = this.hands[p.hand];

                x = h.x + Math.sin(h.rot) * 32;
                y = h.y - Math.cos(h.rot) * 24;
                rot = h.rot + p.rot;
            }else{
                x = this.x + p.x;
                y = this.y + p.y;
                rot = p.rot + Math.sin(this.t * 1.2 + p.x * .02) * .008;
            }

            p.wx = x;
            p.wy = y;
        }else{
            x = p.wx;
            y = p.wy;
            rot = p.wr;
            alpha = clamp((2.4 - p.t) * 1.4, 0, 1);
            k *= 1 + p.t * .04;
            sx *= 1 + p.t * .02;
        }

        q.save();
        q.globalAlpha *= alpha;
        q.translate(Math.round(x), Math.round(y));
        q.rotate(rot);
        q.scale(sx * k, k);
        q.drawImage(a.img, -a.ox, -a.oy);
        q.restore();

        /* трещины перед отрывом светятся поверх стали */
        if(p.t < 0 && this.crack > 0){
            q.save();
            q.globalAlpha = this.crack * (.55 + Math.sin(this.t * 9) * .2);
            q.translate(Math.round(x), Math.round(y));
            q.rotate(rot);
            q.scale(sx * k, k);

            q.fillStyle = IRON.seamLit;

            for(let i = 0; i < 9; i++){
                const u = hash(i + p.art.length * 3, 5), v = hash(i + 31, p.art.length);
                const px = (u - .5) * a.w * .7, py = (v - .5) * a.h * .7;

                q.fillRect(px, py, 2 + (i % 3) * 2, 1);
                q.fillRect(px + (i % 2 ? 2 : -2), py + 1, 1, 2 + (i % 4));
            }

            q.restore();
        }
    }

    /* глаз: правый горит оранжевым, левый — чёрная дыра */
    gaze(q, glow, d){
        if(this.eyes <= 0)return;

        const t = this.t;
        const cols = d > 1 ? ["#ff5a24", "#ffc04a", "#fffbe0"] : d > 0 ? ["#e0487a", "#ff9a5c", "#fff0c8"] : ["#ff7a1c", "#ffc04a", "#fff6d0"];

        for(const s of [-1, 1]){
            const cx = this.x + s * 21 + this.look[0] * 5 + Math.sin(this.tilt) * -8, cy = this.y + 8 + this.look[1] * 4 + s * this.tilt * 20;

            if(s < 0){
                /* пустая глазница: глубокая тень и холодный блик по краю */
                for(let yy = -9; yy <= 9; yy++){
                    const w = Math.sqrt(Math.max(0, 1 - (yy / 9.6) ** 2)) * 11;

                    q.fillStyle = "#04030a";
                    q.fillRect(Math.round(cx - w), Math.round(cy + yy), Math.max(1, Math.round(w * 2)), 1);
                }

                q.globalAlpha = .55;
                q.fillStyle = "#3c2c5a";

                for(let xx = -8; xx <= 8; xx++)if(Math.abs(xx) > 5 || xx % 2)q.fillRect(Math.round(cx + xx), Math.round(cy - 9), 1, 1);

                q.globalAlpha = 1;
                continue;
            }

            const r = (4.6 + Math.sin(t * 7 + s) * .5 + d * .8) * this.eyes;

            if(glow)glow(q, cx, cy, r * 7, cols[0], .8 * this.eyes);

            for(let i = -4; i <= 4; i++){
                const h = (Math.sin(i * .8 + t * 6) * .5 + .5) * (9 + d * 6) + 2;

                q.fillStyle = cols[0];
                q.fillRect(Math.round(cx + i), Math.round(cy - h), 1, Math.round(h + r * .7));
            }

            for(const [k, col] of [[1, cols[0]], [.72, cols[1]], [.4, cols[2]]]){
                q.fillStyle = col;

                for(let y = -Math.ceil(r); y <= r; y++){
                    const w = Math.sqrt(Math.max(0, r * r * k * k - y * y));

                    if(w > .3)q.fillRect(Math.round(cx - w), Math.round(cy + y), Math.max(1, Math.round(w * 2)), 1);
                }
            }
        }
    }

    draw(q, glow){
        const a = art, t = this.t, X = this.x, Y = this.y;
        const d = Math.max(0, Math.min(2, Math.floor(this.damage)));
        const breath = Math.sin(t * 1.3);
        const W = this.w;

        q.save();
        q.imageSmoothingEnabled = false;

        /* ---------- малые руки — за телом ---------- */

        if(this.wake > .01)for(const arm of this.arms){
            const s = arm.side;
            const sx = X + s * mix(40, 54, this.wake), sy = Y + mix(96, 104, this.wake);
            const dist = Math.hypot(arm.x - sx, arm.y - sy);
            const k = Math.max(.7, dist / 150) * mix(.6, .95, this.wake);
            const e = ik(sx, sy, arm.x, arm.y, 44 * k, 70 * k, s > 0 ? -1 : 1);

            q.globalAlpha = mix(.2, 1, this.wake);

            const cut = arm.cut ? .55 : 1;

            this.part(q, "armU" + s + arm.out, a.upper, sx, sy, Math.atan2(e[1] - sy, e[0] - sx), Math.hypot(e[0] - sx, e[1] - sy) / 52 * .72, s * .72, 0);
            this.part(q, "armF" + s + arm.out, a.fore, e[0], e[1], Math.atan2(arm.y - e[1], arm.x - e[0]), Math.hypot(arm.x - e[0], arm.y - e[1]) / 94 * .62 * cut, s * .62, 0);

            if(arm.cut){
                const x = mix(e[0], arm.x, cut), y = mix(e[1], arm.y, cut);

                q.fillStyle = "#fff0b0";
                q.fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 3);
                q.fillStyle = "#ff7a3c";
                q.fillRect(Math.round(x) - 2, Math.round(y) + 1, 4, 2);
            }else this.part(q, "hand" + s + arm.out, a.hand[arm.pose] || a.hand.claw, arm.x, arm.y, arm.rot, s * .6, .6, 0);

            q.globalAlpha = 1;
        }

        /* ---------- плечи ---------- */

        const span = W * .365 * this.spread;
        const arch = u => [span * u, -4 + Math.sin(u * 2.1) * -20 + u * u * u * 46 + breath * 2.4 * u];

        for(const s of [-1, 1])for(let i = 6; i >= 0; i--){
            const u = .2 + i * .125;
            const [px, py] = arch(u);
            const sway = Math.sin(t * 1.6 - i * .55) * .055;
            const k = 1 - Math.abs(i - 2.4) * .045;

            this.part(q, "spike" + i + (s > 0 ? "R" : "L"), a.spike[i > 4 ? 2 : i > 1 ? 0 : 1], X + s * px, Y + py, s * (-.42 + i * .13 + sway), s * k, k, this.flash * .7);
        }

        /* ---------- главные руки ---------- */

        for(const h of this.hands){
            const s = h.side;
            const [px, py] = arch(1.02);
            const sx = X + s * px, sy = Y + py + 4;
            const dist = Math.hypot(h.x - sx, h.y - sy);
            const k = Math.max(1, dist / 136);
            const e = ik(sx, sy, h.x, h.y, 50 * k, 90 * k, s > 0 ? -1 : 1);

            this.part(q, "upper" + s, a.upper, sx, sy, Math.atan2(e[1] - sy, e[0] - sx), Math.hypot(e[0] - sx, e[1] - sy) / 52, s, this.flash * .5);
            this.part(q, "fore" + s, a.fore, e[0], e[1], Math.atan2(h.y - e[1], h.x - e[0]), Math.hypot(h.x - e[0], h.y - e[1]) / 94, s, h.flash);

            (this.fore || (this.fore = []))[(s + 1) / 2] = {sx, sy, ex:e[0], ey:e[1]};
        }

        /* ---------- рёбра и радужная душа ---------- */

        const hx = X, hy = Y + 88 - this.rise * 6;

        this.core = [hx, hy];

        for(const s of [-1, 1])for(let i = 2; i >= 0; i--){
            const o = this.cage;

            this.part(q, "rib" + i + s, a.rib[i], hx + s * (3 + o * (18 - i * 3)), hy - 30 + i * 14 - o * i * 3, s * (-o * (.62 - i * .12) + Math.sin(t * 1.4 + i) * .03), s * 1.22, 1.22, this.flash * .4);
        }

        for(let i = 0; i < 4; i++)this.part(q, "spine" + i, a.rib[2], hx, hy - 34 - i * 7, Math.PI / 2, .22, .5, 0);

        if(this.soul > .01){
            const beat = 1 + this.beat * .2 + Math.sin(t * 3) * .04;
            const k = this.soul;

            if(glow){
                glow(q, hx, hy, (34 + this.beat * 30 + this.cage * 20) * k, "#ffd0ff", .34 * k);
                glow(q, hx, hy, (52 + this.beat * 44) * k, "#7ce0ff", .22 * k);
                glow(q, hx, hy, 20 * k, "#ffffff", .5 * k);
            }

            q.save();
            q.translate(Math.round(hx), Math.round(hy));
            q.scale(beat * k * 1.05, beat * k * 1.05);
            q.drawImage(soulFrame(40, this.soulHue + Math.sin(t * .6) * .05), -20, -20);
            q.restore();

            /* свет души лежит на белых костях */
            q.globalAlpha = .16 * k;

            for(let i = 0; i < 3; i++){
                const rr = 26 + i * 9 + Math.sin(t * 2 + i) * 2;

                q.strokeStyle = ["#ff7a90", "#7ce0ff", "#ffe08a"][i];
                q.lineWidth = 1;
                q.beginPath();
                q.arc(hx, hy, rr, 0, TAU);
                q.stroke();
            }

            q.globalAlpha = 1;
        }

        /* ---------- череп ---------- */

        const J = this.jaw * 27;

        this.part(q, "jaw", a.jaw[d], X - this.tilt * 20, Y + 39 + J, this.tilt * .8, 1, 1, this.flash);

        if(this.dead <= 0 && J > 2){
            const w = 30;

            for(let i = -w; i <= w; i++){
                const top = 5 - i * i * .0118, bottom = 35 - i * i * .009 + J;

                if(bottom <= top)continue;

                q.fillStyle = "#0c0716";
                q.fillRect(Math.round(X + i - this.tilt * 14), Math.round(Y + top), 1, Math.round(bottom - top));

                const f = (Math.sin(i * .5 + t * 5) * .5 + .5) * (bottom - top) * (.2 + this.fire * .8);

                q.fillStyle = this.soul > .3 ? "#ff7a9a" : "#6a2aa8";
                q.fillRect(Math.round(X + i - this.tilt * 14), Math.round(Y + bottom - f), 1, Math.round(f));
                q.fillStyle = this.soul > .3 ? "#ffe0a0" : "#b45aff";
                q.fillRect(Math.round(X + i - this.tilt * 14), Math.round(Y + bottom - f * .45), 1, Math.round(f * .45));
            }

            if(glow)glow(q, X, Y + 40 + J * .5, 26 + J + this.fire * 26, this.soul > .3 ? "#ff9a9c" : "#a04aff", .32 + this.fire * .5);
        }

        this.part(q, "skull", a.skull[d], X, Y, this.tilt, 1, 1, this.flash);

        if(this.dead <= 0)this.gaze(q, glow, d);

        /* ---------- кисти ---------- */

        for(const h of this.hands)this.part(q, "hand" + h.side, a.hand[h.pose] || a.hand.claw, h.x, h.y, h.rot, h.side > 0 ? 1 : -1, 1, h.flash);

        /* ---------- ультра броня ---------- */

        for(const p of this.plates){
            if(p.gone)continue;
            if(p.t < 0 && this.armor <= 0)continue;

            this.plate(q, p);
        }

        q.restore();
    }
}

root.ArtsBackSovereign = {Sovereign, build, whitened, soulFrame, IRON};
console.info("[SOVEREIGN 0.29] омега-скелет собран");
})(typeof window !== "undefined" ? window : globalThis);
