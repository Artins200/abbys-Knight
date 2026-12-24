/* ============================================================
   ARTSBACK ENGINE II — CHIBI
   ------------------------------------------------------------------
   Общий скелет для всех «маленьких» персонажей: рыцарь, кузнец и
   обычные враги. Один рост и одни пропорции — большими остаются
   только боссы.

   Рост 22 пикселя от пола до макушки: ноги 6, корпус 6, голова 11.
   Координаты модели: (0,0) — пол между стоп, +x — вперёд, -y — вверх.

   Каждый кадр поза считается заново: стопы идут по дуге шага, колени и
   локти находит обратная кинематика, ткань живёт отдельной физикой.
   Готовых картинок-кадров нет, поэтому движение плавное на любой частоте.
   ============================================================ */
;(function chibi025(root){

"use strict";

const R = root.ArtsBackPixelRig;
const {material, clamp, mix, ik, TAU} = R;

/* ---------- скелет ---------- */

const BONE = {
    hip:-6,          /* таз */
    neck:-11,        /* шея */
    head:-16,        /* центр головы */
    thigh:3.4,
    shin:3.4,
    upper:3.9,
    fore:3.9,
    shoulder:3.4,    /* полуширина плеч */
    top:22
};

/* ---------- кривые ---------- */

const ease = {
    in:k => k * k,
    in3:k => k * k * k,
    out:k => 1 - (1 - k) * (1 - k),
    out3:k => 1 - (1 - k) * (1 - k) * (1 - k),
    io:k => k * k * (3 - 2 * k),
    bump:k => Math.sin(clamp(k, 0, 1) * Math.PI),
    /* вылет за цель и возврат */
    back:k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2)
};

/* доля отрезка a..b, пройденная ко времени t */
const part = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

/* ближайший поворот между углами */
function arc(a, b){
    let d = (b - a) % TAU;

    if(d > Math.PI)d -= TAU;
    if(d < -Math.PI)d += TAU;

    return d;
}

/* пружина: вес оружия, головы, хвоста — с перелётом и затуханием */
function spring(s, target, dt, stiff, damp){
    const n = Math.max(1, Math.ceil(dt / .008));
    const h = dt / n;

    for(let i = 0; i < n; i++){
        s.v += ((target - s.x) * stiff - s.v * damp) * h;
        s.x += s.v * h;
    }

    return s.x;
}

/* ---------- шаг ---------- */

/* положение стопы в цикле 0..TAU: опора едет назад, перенос — по дуге */
function foot(phase, length, lift){
    const p = ((phase % TAU) + TAU) % TAU / TAU;

    if(p < .52){
        const k = p / .52;

        /* пятка → вся стопа → носок */
        return [mix(length, -length, k), 0, k < .16 ? -.35 * (1 - k / .16) : k > .78 ? (k - .78) / .22 * .6 : 0];
    }

    const k = (p - .52) / .48;

    return [
        mix(-length, length, ease.io(k)),
        -Math.sin(k * Math.PI) * lift,
        mix(1.05, -.4, ease.io(k))
    ];
}

/* поза ходьбы и бега: move 0..1, run 0..1, side — доля движения вбок */
function gait(phase, move, run, side){
    const len = mix(2.8, 6.2, run) * move * mix(.45, 1, side);
    const lift = mix(1.7, 4.4, run) * move;
    const a = foot(phase, len, lift), b = foot(phase + Math.PI, len, lift);

    return {
        ax:a[0], ay:a[1], ar:a[2] * move,
        bx:b[0], by:b[1], br:b[2] * move,
        /* таз ниже всего в момент касания, выше — на проходе */
        bob:-Math.abs(Math.sin(phase + .5)) * mix(.7, 1.9, run) * move + .4 * move,
        /* руки — в противоход ногам */
        arm:Math.cos(phase) * move
    };
}

/* ---------- части тела ---------- */

/* прямоугольник в сетке модели; поворачивается вместе с ней */
function box(rig, x, y, w, h, m, v){
    rig.poly([x, y, x + w, y, x + w, y + h, x, y + h], m, {v:v === undefined ? .5 : v});
}

/* нога от таза до стопы; boot(rig) рисует обувь в точке голеностопа */
function leg(rig, hx, hy, fx, fy, fr, m, boot, thick){
    const w = thick || 1.5;
    const j = ik(hx, hy, fx, fy - 1.6, BONE.thigh, BONE.shin, -1);

    rig.next();
    rig.limb(hx, hy, w + .25, j[0], j[1], w, m);
    rig.limb(j[0], j[1], w, j[2], j[3], w - .1, m);
    rig.push(j[2], j[3] + 1.6, fr);
    rig.next();
    boot(rig);
    rig.pop();
}

/* рука: возвращает точку кисти и угол предплечья */
function arm(rig, sx, sy, tx, ty, m, o){
    const q = o || {};
    const w = q.thick || 1.35;
    const j = ik(sx, sy, tx, ty, q.upper || BONE.upper, q.fore || BONE.fore, q.bend === undefined ? 1 : q.bend);

    rig.next();
    rig.limb(sx, sy, w + .2, j[0], j[1], w, m);

    if(q.sleeve)rig.next();
    rig.limb(j[0], j[1], w, j[2], j[3], w - .15, q.lower || m);

    if(q.hand){
        rig.next();
        rig.ball(j[2], j[3], q.palm || 1.75, q.palm || 1.7, q.hand);
    }

    return j;
}

/* ---------- значки над головой ---------- */

const INK = {
    hot:material(["#c22a1e", "#ff5a2c", "#ffc83c", "#fff2a0", "#ffffff"]),
    cold:material(["#5f7fb8", "#a9c8f0", "#dcecff", "#ffffff"])
};

/* «!»: выскакивает из-за головы, раздувается, трясётся и затихает */
function exclaim(rig, x, y, t){
    if(t < 0)return;

    const pop = t < .16 ? ease.back(t / .16) * 1.18 : 1 + Math.exp(-(t - .16) * 7) * .3 * Math.cos((t - .16) * 26);
    const rage = Math.exp(-t * 1.5);
    const jx = Math.sin(t * 71) * 1.7 * rage, jy = Math.cos(t * 57) * .9 * rage;

    rig.push(x + jx, y + jy - (t < .16 ? ease.out(t / .16) * 4 : 4), Math.sin(t * 43) * .2 * rage, pop, pop);
    rig.next();
    rig.poly([-2.3, -11, 2.3, -11, 1.3, -3.4, -1.3, -3.4], INK.hot, {v:.72});
    box(rig, -1.4, -10, 1.3, 5, INK.hot, .95);
    rig.next();
    rig.ball(0, -.6, 1.8, 1.7, INK.hot);
    rig.pop();

    /* лучи вокруг головы в первый миг */
    if(t < .34){
        const k = t / .34;

        rig.next(R.F_FLAT);

        for(let i = 0; i < 7; i++){
            const a = -Math.PI * (.08 + i / 6 * .84), r = 11 + ease.out(k) * 9;

            rig.line(
                x + Math.cos(a) * r, y + 6 + Math.sin(a) * r,
                x + Math.cos(a) * (r + 4 * (1 - k) + 1), y + 6 + Math.sin(a) * (r + 4 * (1 - k) + 1),
                INK.hot, i % 2 ? .95 : .7
            );
        }
    }
}

const SIGN = {
    "?":["xxx", "..x", ".xx", ".x.", "...", ".x."],
    "...":["x.x.x"],
    "z":["xxx", ".x.", "xxx"],
    "#":["x.x", ".x.", "x.x"]
};

function sign(rig, name, x, y, t){
    if(name === "!"){
        exclaim(rig, x, y, t);
        return;
    }

    if(name === "z"){
        for(let i = 0; i < 3; i++){
            const f = (t * .42 + i / 3) % 1;
            const s = .6 + f * .7;

            rig.push(x + 6 + f * 9 + Math.sin(f * 7) * 2, y + 14 - f * 17, 0, s, s);
            rig.alpha = Math.sin(f * Math.PI) * .9;
            rig.next(R.F_FLAT);
            rig.poly([-2, -2, 2, -2, 2, -1, -.4, 1, 2, 1, 2, 2, -2, 2, -2, 1, .4, -1, -2, -1], INK.cold, {v:.8});
            rig.pop();
        }

        rig.alpha = 1;
        return;
    }

    const map = SIGN[name];

    if(!map)return;

    const pop = t < .14 ? ease.back(t / .14) : 1;
    const u = 1.7 * pop, w = map[0].length;

    rig.next();

    for(let j = 0; j < map.length; j++)for(let i = 0; i < w; i++){
        if(map[j][i] === "x")box(rig, x + (i - w / 2) * u, y + (j - map.length) * u + Math.sin(t * 4) * .6, u + .1, u + .1, INK.cold, .8);
    }
}

/* ---------- лист кадра: растеризатор + холст ----------
   Лист вдвое плотнее координат игры, как и сам холст (HD в base.html):
   маленький персонаж получает вчетверо больше пикселей */
const DEN = root.ArtsBackDensity || 2;
const snap = v => Math.round(v * DEN) / DEN;

class Sheet{

    constructor(width, height, ox, oy, density){
        this.w = width;
        this.h = height;
        this.ox = ox;
        this.oy = oy;
        this.den = density || DEN;
        this.rig = new R.PixelRig(width, height, ox, oy, this.den);
        this.canvas = null;
    }

    /* буфер → холст; look — параметры сборки кадра */
    bake(look){
        this.rig.finish(look);

        if(!this.canvas){
            this.canvas = document.createElement("canvas");
            this.canvas.width = this.rig.w;
            this.canvas.height = this.rig.h;
            this.paint = this.canvas.getContext("2d");
            this.image = new ImageData(new Uint8ClampedArray(this.rig.out.buffer), this.rig.w, this.rig.h);
        }

        this.paint.putImageData(this.image, 0, 0);

        return this.canvas;
    }

    stamp(q, x, y){
        q.drawImage(this.canvas, snap(x) - this.ox, snap(y) - this.oy, this.w, this.h);
    }
}

/* ступенчатая тень под ногами */
function shadow(q, x, y, r, alpha){
    const rows = Math.max(1, Math.round(r * .28 * DEN));

    q.save();
    q.globalAlpha *= alpha === undefined ? .42 : alpha;
    q.fillStyle = "#060512";

    for(let i = -rows; i <= rows; i++){
        const w = snap(r * Math.sqrt(1 - Math.pow(i / (rows + .6), 2)));

        q.fillRect(snap(x) - w, Math.round(y) + i / DEN, w * 2, 1 / DEN);
    }

    q.restore();
}

/* ---------- след удара ----------
   Полумесяц, приклеенный к острию: голова следа — сам клинок, хвост
   сужается и гаснет. cols — [ядро, кромка, свечение]. */
class Smear{

    constructor(size){
        this.size = size;
        this.s = size * DEN;
        this.data = new Uint32Array(this.s * this.s);
        this.canvas = null;
        this.list = [];
    }

    clear(){
        this.list.length = 0;
    }

    add(o){
        this.list.push(Object.assign({t:0, life:.2, r:42, w:15, flat:1, tilt:0}, o));
    }

    step(dt){
        for(const q of this.list)q.t += dt;

        this.list = this.list.filter(q => q.t < q.life);
    }

    /* рисует все следы вокруг точки x,y */
    draw(ctx, x, y){
        if(!this.list.length)return;

        const s = this.s, d = this.data, half = this.size / 2;

        d.fill(0);

        for(const q of this.list)this.fill(q);

        if(!this.canvas){
            this.canvas = document.createElement("canvas");
            this.canvas.width = this.canvas.height = s;
            this.paint = this.canvas.getContext("2d");
            this.image = new ImageData(new Uint8ClampedArray(d.buffer), s, s);
        }

        this.paint.putImageData(this.image, 0, 0);
        ctx.drawImage(this.canvas, snap(x) - half, snap(y) - half, this.size, this.size);
    }

    fill(q){
        const s = this.s, h = s / 2, d = this.data;
        const [core, edge, dim] = q.cols;
        const age = q.t / q.life;
        /* голова следа добегает до конца взмаха, хвост догоняет её */
        const head = ease.out(clamp(q.t / (q.life * .42), 0, 1));
        const tail = ease.in(clamp((age - .22) / .78, 0, 1));
        const span = q.to - q.from, dir = span < 0 ? -1 : 1, full = Math.abs(span);
        const lo = full * tail, hi = full * head;

        if(!q.thrust && hi - lo < .04)return;

        if(q.thrust){
            /* укол: копьё света */
            const len = q.r * head * DEN, back = q.r * (.25 + tail * .75) * DEN;
            const ca = Math.cos(q.from), sa = Math.sin(q.from);
            const x0 = h + (q.ox || 0) * DEN, y0 = h + (q.oy || 0) * DEN;

            for(let r = back; r <= len; r += .5){
                const k = (r - back) / Math.max(1, len - back);
                const w = Math.sin(k * Math.PI * .92 + .08) * 3.4 * DEN * (1 - age * .7);

                for(let o = -w; o <= w; o += .5){
                    const px = Math.round(x0 + ca * r - sa * o), py = Math.round(y0 + sa * r + ca * o);

                    if(px < 0 || py < 0 || px >= s || py >= s)continue;

                    const e = Math.abs(o) / Math.max(.5, w);

                    d[py * s + px] = e < .34 ? core : e < .72 ? edge : dim;
                }
            }

            return;
        }

        for(let py = 0; py < s; py++)for(let px = 0; px < s; px++){
            const v = (py + .5 - h) / DEN;
            const x = (px + .5 - h) / DEN, y = v / (v > 0 && q.under ? q.under : q.flat);
            const r = Math.hypot(x, y);

            if(r > q.r + 1 || r < q.r - q.w * 1.6)continue;

            let g = (Math.atan2(y, x) - q.from) * dir % TAU;

            if(g < 0)g += TAU;
            if(g > hi || g < lo)continue;

            /* 0 у хвоста, 1 у клинка */
            const k = (g - lo) / Math.max(.05, hi - lo);
            const thick = q.w * Math.pow(k, .8) * (k > .93 ? (1 - k) / .07 * .5 + .5 : 1) * (1 - age * .55);
            const depth = q.r - r;

            if(depth < 0 || depth > thick)continue;

            const e = depth / Math.max(1, thick);

            /* к хвосту и к центру след редеет */
            if(k < .34 && ((px + py) & 1))continue;
            if(e > .8 && ((px ^ py) & 1))continue;

            d[py * s + px] = e < .2 && k > .3 ? core : e < .52 ? edge : dim;
        }
    }
}

root.ArtsBackChibi = {
    BONE, ease, part, arc, spring, foot, gait, box, leg, arm, sign, exclaim,
    Sheet, Smear, shadow
};

if(typeof module === "object" && module && module.exports)module.exports = root.ArtsBackChibi;

})(typeof window !== "undefined" ? window : globalThis);
