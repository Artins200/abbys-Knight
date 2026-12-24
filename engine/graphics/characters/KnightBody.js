/* ============================================================
   ARTSBACK ENGINE II — KNIGHT BODY
   ------------------------------------------------------------------
   Рыцарь на общем скелете Chibi. Поза собирается каждый кадр:

   · бег с настоящим шагом — касание, проход, толчок носком;
   · у каждого удара есть замах, сам удар и увод клинка по инерции;
   · плащ и плюмаж — физическая ткань, отстают от тела;
   · меч следит за курсором на все 360° и сидит на пружине: у него
     есть вес; ткнуть в землю или убрать — всегда движением руки;
   · эмоции — пот, дрожь и поза; глаза остаются обычными;
   · блок, рывок, сальто с клинком вниз, боль, гибель;
   · вся мимика и жесты из KnightMood.

   Модуль встаёт на место KnightRenderer. При ошибках трижды подряд
   возвращается прежний рыцарь (TinyKnight).
   ============================================================ */
;(function knightBody025(root){

"use strict";

const R = root.ArtsBackPixelRig;
const X = root.ArtsBackChibi;
const {material, clamp, mix, TAU, Cloth} = R;
const {BONE, ease, part, arc, spring, box} = X;
const PI = Math.PI;

/* ---------- материалы ---------- */

const STEEL = material(["#1b2038", "#303d61", "#516a92", "#829fc3", "#b8d3e5", "#eff9ff"], {amb:.46, dif:.5});
const MAIL = material(["#141a2e", "#232c47", "#3a4868", "#5a6c90", "#8298b8"]);
const DIM = material(["#0f1428", "#1a213c", "#2a3556", "#3f5078", "#5a7098"]);
const GOLD = material(["#5e3322", "#a4662c", "#df9e42", "#ffdb78", "#fff3c0"], {metal:true});
const LEATHER = material(["#2a1712", "#4a2a1c", "#704129", "#9c6238", "#c98f52"]);
const RED = material(["#3f0c22", "#6d1530", "#a51f3a", "#d8354a", "#ff6a58"], {amb:.44});
const PLUME = material(["#5a1029", "#a01c38", "#e03448", "#ff7d62"]);
const VOID = material(["#070a18", "#0b1022"]);
const EYE = material(["#e8a342", "#ffdc72", "#fff6c4"], {glow:true});
const HURT = material(["#ed4e40", "#ff8055", "#ffbaa0"], {glow:true});
const WHITE = material(["#cfe0f4", "#f4fbff", "#ffffff"], {glow:true});
const STAR = material(["#ffb53e", "#ffe36e", "#ffffff"], {glow:true});
const MIST = material(["#9fb4d6", "#e6eefb"], {glow:true});
const TEAR = material(["#2a78d8", "#3fa2f4", "#7fd0ff"], {glow:true});

/* ---------- шлем: лист 26×24, вдвое плотнее координат модели ----------
   Купол с гребнем, золотой налобник на заклёпках, забрало с прорезью,
   нащёчники с отверстиями для дыхания. Свет слева-сверху, поворот на 3/4. */
const HELM_W = 26, HELM_H = 24;
const [HELMET, INKS] = (() => {
    const rows = [], inks = {}, seen = new Map();
    let code = 0x4e00;

    const put = (m, v) => {
        const k = clamp(Math.round(v * 24), 0, 23), id = (m === GOLD ? "g" : m === VOID ? "v" : "s") + k;

        if(!seen.has(id)){
            const ch = String.fromCharCode(code++);

            seen.set(id, ch);
            inks[ch] = [m, k / 24 + .02];
        }

        return seen.get(id);
    };

    for(let v = 0; v < HELM_H; v++){
        let row = "";

        for(let u = 0; u < HELM_W; u++){
            const half = v < 11 ? 13 * Math.sqrt(Math.max(0, 1 - Math.pow((10.6 - v) / 11.4, 2))) : v < 18 ? 13 : 13 - (v - 17) * 1.25;
            const x = u + .5 - HELM_W / 2;

            if(Math.abs(x) > half){ row += "."; continue; }

            const nx = x / half, ny = (v - 10) / 12;
            let tone = .47 - nx * .26 - ny * .2 + ((u + v) & 1) * .03;

            /* блик на куполе и холодный отсвет по правому краю */
            tone += .34 * Math.exp(-(Math.pow(nx + .4, 2) + Math.pow(ny + .45, 2)) * 15);
            if(nx > .82)tone += .16;

            /* гребень: светлая грань и тень за ней */
            if(v < 10){
                if(u === 14)tone += .3;
                if(u === 15)tone += .12;
                if(u === 16)tone -= .16;
                /* шов пластины */
                if(u === 7 + Math.round((10 - v) * .28) && v > 3)tone -= .2;
            }

            const gap = v >= 13 && v <= 18 && u >= 5 && u <= 23 || v === 19 && u >= 6 && u <= 22 || v === 20 && u >= 8 && u <= 20;

            if(v >= 10 && v <= 12 && u > 0 && u < 25){
                const nail = (u === 4 || u === 10 || u === 17 || u === 22) && v === 11;

                row += put(GOLD, nail ? .98 : (v === 10 ? .74 : v === 11 ? .52 : .16) - nx * .16);
                continue;
            }

            if(gap){
                row += put(VOID, v === 13 || u === 5 ? .1 : .7);
                continue;
            }

            /* кромка прорези: сверху тень, снизу свет */
            if(u === 4 && v >= 13 && v <= 19)tone -= .26;
            if(v === 21 && u >= 7 && u <= 21 || v === 20 && (u === 7 || u === 21) || v === 19 && (u === 5 || u === 23))tone += .26;

            /* шарнир забрала */
            if(u >= 1 && u <= 3 && v >= 14 && v <= 16){
                row += put(GOLD, u === 2 && v === 15 ? .16 : u === 1 || v === 14 ? .8 : .45);
                continue;
            }

            /* отверстия для дыхания */
            if((v === 22 || v === 23) && (u === 11 || u === 13 || u === 15 || u === 17))tone = .04;

            row += put(STEEL, clamp(tone, .03, .99));
        }

        rows.push(row);
    }

    return [rows, inks];
})();

/* ---------- мечи ---------- */

const metal = ramp => material(ramp, {metal:true});

const RAGE = metal(["#7a0c2a", "#ff3b3b", "#ff8a4a", "#ffd27a", "#fff6d8"]);

const SWORDS = [
    /* 0 — клинок кузнеца */
    {len:21, wide:2, blade:metal(["#2f4468", "#5d7fa8", "#a8cbe8", "#dff1ff", "#ffffff"]), gem:"#67c9f0", cols:["#ffffff", "#a5dcff", "#4d8fdc"]},
    /* 1 — Последний рассвет: узкий солнечный */
    {len:20, wide:1.8, blade:metal(["#89502b", "#c58238", "#efbb57", "#ffe79a", "#fffbe0"]), gem:"#ffe579", cols:["#fffbe0", "#ffda72", "#e08a22"], shape:"sun"},
    /* 2 — корневой: изогнутый */
    {len:20, wide:1.9, blade:metal(["#245d43", "#3f9a5c", "#76df88", "#b9f7a8", "#f0ffd8"]), gem:"#83ff73", cols:["#f0ffd8", "#8fe96a", "#2a9a4e"], shape:"thorn"},
    /* 3 — тесак палача */
    {len:20, wide:3, blade:metal(["#571c2c", "#9c3524", "#ef6530", "#ffab58", "#fff0c0"]), gem:"#ff6524", cols:["#fff0c0", "#ff9b47", "#d8361c"], shape:"cleaver"},
    /* 4 — ледяной осколок */
    {len:21, wide:2.3, blade:metal(["#3266a8", "#4d9fdc", "#82e5ff", "#c8fbff", "#ffffff"]), gem:"#9affff", cols:["#ffffff", "#84eeff", "#3a78e0"], shape:"shard"},
    /* 5 — звёздный */
    {len:22, wide:2.4, blade:metal(["#401d63", "#7a3cb4", "#ba74ef", "#e6b8ff", "#fff0ff"]), gem:"#ec85ff", cols:["#fff0ff", "#d888ff", "#7a2ad8"], shape:"void"}
];

for(const s of SWORDS)s.jewel = material([s.gem, "#ffffff"], {glow:true});

/* меч лежит вдоль +x, рукоять в нуле */
function sword(rig, id, t){
    const w = SWORDS[id] || SWORDS[0];
    const L = w.len, h = w.wide, B = w.blade;

    rig.next();
    rig.limb(-3.2, 0, 1, 2.4, 0, 1, LEATHER);
    /* обмотка рукояти */
    for(let i = 0; i < 5; i++)rig.hair(-2.7 + i * 1.05, -1, -2.1 + i * 1.05, 1, LEATHER, i % 2 ? .02 : .1);
    rig.next();
    rig.ball(-4, 0, 1.5, 1.5, GOLD);
    rig.pip(-4.2, -.2, w.jewel, .1, 2);

    rig.next();

    if(w.shape === "cleaver"){
        rig.poly([3.5, -h + .8, L, -h - 1.4, L + 3.4, -h + .6, L + 1.6, h + .8, 4, h - .4], B, {v:.52, bevel:1.3, power:.55});
        for(let i = 0; i < 3; i++)rig.dot(8 + i * 4, 0, w.jewel, .2);
    }else if(w.shape === "thorn"){
        rig.poly([3.5, -h, 10, -h - .9, 17, -h + .4, L + 4, 2.6, 16, h + .8, 9, h - .4, 3.5, h], B, {v:.52, bevel:1.2, power:.5});
        rig.poly([9, h - .6, 11.4, h + 2.8, 12, h - .2], B, {v:.4});
        rig.poly([14, -h, 15.4, -h - 2.4, 16.4, -h + .5], B, {v:.7});
    }else if(w.shape === "shard"){
        rig.poly([3.5, -h, 9, -h - .8, 11, -h + .4, 17, -h - .4, L + 5, 0, 18, h, 12, h - .3, 9.6, h + .7, 3.5, h - .2], B, {v:.55, bevel:1.3, power:.6});
    }else if(w.shape === "void"){
        rig.poly([3.5, -h, 15, -h - .5, L + 4, -.4, L - 1, 1, L + 1, 2, 14, h + .3, 3.5, h], B, {v:.5, bevel:1.3, power:.6});
        for(let i = 0; i < 4; i++)rig.dot(6 + i * 4 + Math.sin(t * 5 + i) * .8, 0, w.jewel, i % 2 ? .1 : .9);
    }else{
        rig.poly([3.5, -h, L - 2, -h + .3, L + 4, 0, L - 2, h - .3, 3.5, h], B, {v:.55, bevel:1.2, power:.55});
    }

    /* дол, светлая кромка и бегущий по клинку блик */
    rig.hair(5, .1, L - 3, .1, B, w.shape === "cleaver" ? .3 : .16);
    rig.hair(5, .6, L - 4.5, .6, B, .74);
    if(!w.shape || w.shape === "sun"){
        rig.hair(5, -h + .3, L - 1, -h + .55, B, .98);
        rig.hair(5, h - .4, L - 1, h - .6, B, .1);
    }

    const g = (t * .33) % 1;

    if(g < .16){
        const q = 5 + g / .16 * (L - 4);

        rig.line(q, -h + .4, q + 1.6, h - .4, WHITE, .9);
    }

    /* гарда и самоцвет */
    rig.next();
    if(w.shape === "sun")rig.poly([1.8, -4.8, 3.6, -5.8, 4.6, -2, 6, 0, 4.6, 2, 3.6, 5.8, 1.8, 4.8, 2.4, 0], GOLD, {v:.62, bevel:1});
    else{
        rig.poly([1.9, -4.4, 3.1, -5.4, 4.6, -5, 4.2, -2, 4.7, 0, 4.2, 2, 4.6, 5, 3.1, 5.4, 1.9, 4.4, 2.3, 0], GOLD, {v:.6, bevel:1});
        rig.hair(2.6, -4.2, 2.8, -1.6, GOLD, .98);
        rig.hair(3.9, 1.6, 4, 4.2, GOLD, .08);
    }
    rig.ball(3.2, 0, 1.15, 1.35, w.jewel);
    rig.pip(2.9, -.7, WHITE, .95, 1);
}

/* плоскость взмаха лежит под углом к зрителю: всё, что ниже пояса,
   укорачивается — клинок не проваливается сквозь землю */
const SINK = .42;

function tilt(a){
    const n = Math.sin(a), c = Math.cos(a);

    if(n <= 0)return [a, 1];

    return [a + arc(a, Math.atan2(n * SINK, c)), .15 + .85 * Math.hypot(c, n * SINK)];
}

/* угол в пределах -PI..PI */
const norm = a => arc(0, a);

/* меч по дороге из руки в землю (доли пути): замах кистью, полёт над
   головой, дальняя рука ловит и вгоняет клинок в землю */
const TOSS = .16, CATCH = .46, STUCK = .6;

/* жесты, во время которых меч стоит в земле */
const PLANTED = {sit:1, warm:1, point:1};

/* за сколько секунд рыцарь входит в позу */
const ENTER = {sit:.8, warm:.5, kneel:.55, slump:.55, point:.4, reach:.35, flail:.16, triumph:.12, ready:.1, grip:.3, chop:.03, clutch:.1, loss:.3, swoop:.12, lounge:.45, flick:.1, carry:.4, lift:.2, raise:.35, hide:.2};

/* ---------- удары ----------
   o0 → o1 — дуга клинка относительно прицела; время в секундах */
const WIND = .062, STRIKE = .152, REST = .40;

const BLOWS = [
    {o0:-2.25, o1:1.2, l0:-.24, l1:.3, step:3.6},                  /* сверху вниз */
    {o0:1.75, o1:-1.65, l0:.26, l1:-.16, step:3},                  /* снизу вверх */
    {o0:.12, o1:0, l0:-.2, l1:.34, step:5.5, thrust:1},            /* выпад */
    {o0:-2.3, o1:3.95, l0:-.1, l1:.1, step:2, spin:1},             /* с разворотом */
    {o0:-2.95, o1:1.05, l0:-.34, l1:.42, step:3, heavy:1}          /* двумя руками, с подскоком */
];

const BLANK = {
    y:0, rot:0, sx:1, sy:1,
    hx:0, hy:-6, lean:0,
    hr:0, hdx:0, hdy:0,
    ax:-2, ay:0, ar:0, bx:2.2, by:0, br:0,
    nx:6, ny:-6.4, fx:-5.4, fy:-6.2,
    wa:-1.1, two:0,
    la:-1.5, lb:1.5,         /* откуда растут дальняя и ближняя нога */
    ext:1                    /* насколько дальняя рука тянется сверх длины */
};

/* кольцо: [высота, внешний радиус, внутренний, отставание, плотность] */
const RINGS = [[-11, 42, 13, 0, 1], [-22, 25, 17, 2.1, .7], [-4, 23, 13, 4.2, .75], [0, 15, 8, 1, .5]];
const abgr = (r, g, b, a) => (a << 24 | b << 16 | g << 8 | r) >>> 0;
const GALE = [abgr(255, 250, 226, 255), abgr(255, 190, 96, 240), abgr(255, 96, 54, 214), abgr(190, 30, 62, 150)];

/* растр вихря: вдвое плотнее координат игры, чистая функция времени */
function galePaint(d, W, H, cx, cy, head, power, front, t){
    d.fill(0);

    const F = .36;

    for(const [z, out, inn, lag, dense] of RINGS){
        const R = out * power, y0 = cy + z * 2, h0 = head - lag;
        const top = Math.floor(front ? y0 : y0 - R * 2 * F), bottom = Math.ceil(front ? y0 + R * 2 * F : y0);

        for(let py = Math.max(0, top); py < Math.min(H, bottom); py++)for(let px = Math.floor(cx - R * 2); px < cx + R * 2; px++){
            const x = (px + .5 - cx) / 2, y = (py + .5 - y0) / 2 / F, r = Math.sqrt(x * x + y * y);

            if(r > R || r < inn)continue;

            let u = (h0 - Math.atan2(y, x)) % TAU;

            if(u < 0)u += TAU;

            u /= 5.1;

            if(u > 1)continue;

            const k = 1 - u, edge = (R - r) / (R - inn);
            /* струи: у каждого радиуса своя длина следа */
            const band = Math.floor(r * 1.15), n = Math.sin(band * 12.9898 + lag * 7 + Math.floor(t * 14) * .7) * 43758.5453, j = n - Math.floor(n);

            if(edge > .16 && (j > (k > .94 ? .9 : k * k * (.78 - edge * .5)) * dense || k < .6 && (px + py & 1)))continue;
            if(edge <= .16 && k < .3 && (px + py & 1))continue;

            d[py * W + px] = edge < .09 && k > .22 ? GALE[0] : edge < .2 && k > .3 ? GALE[1] : k > .8 ? GALE[1] : k > .42 ? GALE[2] : GALE[3];
        }
    }
}

class KnightBody{

    constructor(){
        this.t = 0;
        this.phase = 0;
        this.move = 0;
        this.run = 0;
        this.vx = 0;
        this.vy = 0;
        this.side = 1;
        this.turn = 0;
        this.p = Object.assign({}, BLANK);
        this.blade = {x:-1.1, v:0};
        this.nod = {x:0, v:0};
        this.atk = null;
        this.blow = -1;
        this.count = null;
        this.warm = 0;            /* сколько ещё держать боевую стойку */
        this.ouch = 9;
        this.land = 9;
        this.fell = 0;
        this.wasAir = false;
        this.parry = 9;
        this.bump = 9;
        this.smears = new X.Smear(132);
        this.cape = new Cloth(4, 7, (q, r) => [
            (q - 1.7) * (1.7 + r * .5) - r * .75, r * 1.95
        ], {stiff:.045, damp:.88, wind:.075, speed:2.3});
        this.crest = new Cloth(1, 5, (q, r) => [-r * 1.75 - (r > 2 ? .4 : 0), r < 2 ? -r * .9 : -1.8 + (r - 2) * 1.25], {stiff:.13, damp:.8, wind:.05, speed:3});
        this.capeP = null;
        this.crestP = null;
        this.sheet = new X.Sheet(132, 112, 66, 86);
        this.echo = [];
        this.last = null;
        this.f = 1;
        this.quiet = 0;           /* сколько курсор стоит на месте */
        this.aimWas = 0;
        this.flat = 0;            /* 1 — клинок в плоскости удара, 0 — ровно на курсор */
        this.fear = 0;
        this.swept = null;
        this.poses = {};          /* жест → {w, t}: вес уходит плавно, а не разом */
        this.prop = {k:0, x:0, y:0, f:1, t:9, fly:false};
        this.puffs = [];
    }

    /* начало удара: замах виден раньше, чем приходит урон */
    windup(){
        this.blow = (this.blow + 1) % BLOWS.length;
        this.atk = {i:this.blow, t:0, a0:this.f < 0 ? PI - this.blade.x : this.blade.x, x0:this.p.nx, y0:this.p.ny, cut:false};
        this.warm = 1.8;
    }

    blocked(perfect){
        this.bump = 0;
        this.warm = 1.6;
        if(perfect)this.parry = 0;
    }

    /* ============================================================
       ПОЗА
       s: {aim, face, dash, dashX, hurt, air, vy, leap, dive, plant, block,
           mood, idle, movement}
       ============================================================ */
    pose(s, dt){
        const t = this.t;
        const q = Object.assign({}, BLANK);
        const aim = Math.atan2(Math.sin(s.aim), Math.abs(Math.cos(s.aim)));
        const breath = Math.sin(t * 2.5);
        const still = 1 - clamp(this.move * 1.6, 0, 1);
        const M = s.mood;
        const act = M && (M.k > 0 || M.act === "startle") ? M.act : "";
        let rate = 17, direct = false, swift = false;

        /* точный угол к курсору: рыцарь может смотреть и в другую сторону */
        const eye = norm(s.face < 0 ? PI - s.aim : s.aim);

        /* ---------- стойка и бег ---------- */

        const g = X.gait(this.phase, this.move, this.run, clamp(Math.abs(this.vx) / (Math.hypot(this.vx, this.vy) + 1), 0, 1));

        q.ax += g.ax; q.ay += g.ay; q.ar += g.ar;
        q.bx += g.bx; q.by += g.by; q.br += g.br;
        q.hy += g.bob + breath * .32 * still;
        q.hdy = breath * .38 * still - g.bob * .25;
        q.lean = clamp(this.vx / 125, -1, 1.2) * .24 * this.move + breath * .012 * still;
        q.hr = -q.lean * .45 + aim * .13;
        q.hx = clamp(this.vx / 125, -1, 1) * .8;
        q.fx = mix(-5.2, -4 + g.arm * 5.2, this.move);
        q.fy = mix(-6 + breath * .35, -7.4 - Math.abs(g.arm) * 1.4, this.move);

        const c0 = Math.cos(eye), n0 = Math.sin(eye);

        /* меч смотрит на курсор: полный круг, на месте и на бегу */
        q.nx = mix(6.6, 8.2, Math.abs(c0)) - (c0 < 0 ? 3 : 0) + g.arm * .7 * this.run;
        q.ny = (n0 < 0 ? mix(-7.6, -13.4, -n0) : mix(-7.6, -11.6, n0)) + breath * .3 * still + g.bob * .35;
        q.wa = eye + breath * .022 * still + g.arm * .05 * this.run;
        q.lean += n0 * .07;
        q.hr += n0 * .06;
        q.follow = true;
        swift = true;

        /* в сценах курсора нет: клинок поднят у плеча, на ходу уходит назад */
        if(s.scene && !s.aloft){
            const run = this.move * clamp(this.vx / 60, 0, 1);

            q.nx = mix(6, -2.6 - g.arm * 1.6, run);
            q.ny = mix(-6.3 + breath * .3 * still, -5.6 + Math.abs(g.arm) * .8, run);
            q.wa = mix(-1.12 + breath * .03, -3.28 + g.arm * .12, run);
            q.follow = false;
            swift = false;
        }

        /* курсор давно стоит — меч ложится на плечо */
        const calm = s.scene ? 0 : Math.min(s.idle, this.quiet);
        const lazy = s.scene ? 0 : still * ease.io(clamp((calm - 4.2) / .9, 0, 1)) * (this.warm > 0 ? 0 : 1);

        if(lazy > 0){
            q.nx = mix(q.nx, 4.4, lazy);
            q.ny = mix(q.ny, -8.2 + breath * .35, lazy);
            q.wa = mix(q.wa, -2.28 + breath * .03, lazy);
        }

        /* мелочи характера: оглядывается, переминается, подкидывает меч */
        if(calm > 1.4 && still > .8 && !act){
            const c = (calm - 1.4) % 9.5;

            if(c < 2.6){
                const look = c < .5 ? ease.io(c / .5) : c < 1.2 ? 1 : c < 1.7 ? 1 - ease.io((c - 1.2) / .5) * 2 : c < 2.2 ? -1 : -1 + ease.io((c - 2.2) / .4);

                q.hdx = look * .9;
                q.hr += look * .07;
            }

            if(c > 3.6 && c < 4.8){
                const k = (c - 3.6) / 1.2;

                q.by = -Math.abs(Math.sin(k * PI * 3)) * 1.5;
                q.br = -Math.abs(Math.sin(k * PI * 3)) * .35;
            }

            if(c > 6.2 && c < 7.2 && lazy > .95){
                /* подкинул меч и поймал */
                const k = c - 6.2;

                q.wa = -2.28 - ease.io(part(k, .16, .86)) * TAU;
                q.nx = 5.6;
                q.ny = -8 + (k < .16 ? k / .16 * 2 : -ease.bump(part(k, .1, .9)) * 2);
                q.two = 0;
                direct = k > .1;
                q.toss = ease.bump(part(k, .16, .86)) * 9;
                q.hr = -.16 * ease.bump(k);
            }
        }

        /* ---------- воздух ---------- */

        if(s.air && !s.dive){
            const v = clamp(s.vy / 320, -1, 1);
            const up = Math.max(0, -v), down = Math.max(0, v), mid = 1 - Math.abs(v);

            rate = 20;
            q.hy = -6.4;
            q.sy = 1 + up * .1 + down * .05;
            q.sx = 1 - up * .06;
            q.ax = -2.6 - up * 1.8; q.ay = -1.2 - mid * 2.4; q.ar = .85 * up + .3;
            q.bx = 2.6 + mid * .8; q.by = -.4 - mid * 3.2 - down * .4; q.br = -.25 + down * .35;
            q.lean = clamp(this.vx / 150, -1, 1) * .16 + up * .08 - down * .06;
            q.hr = -up * .14 + down * .16;
            q.fx = -6.2; q.fy = mix(-8, -14, down) - mid * 2;
            q.nx += up * .6; q.ny -= down * 2.4 - up;
            q.wa -= v * .1;
        }

        /* приседает, гася удар о землю */
        if(this.land < .24 && !act){
            const k = Math.exp(-this.land * 13) * Math.cos(this.land * 17) * this.fell;

            q.hy += k * 2.6;
            q.sy *= 1 - k * .13;
            q.sx *= 1 + k * .12;
            q.ax -= k * 1.6;
            q.bx += k * 1.6;
            rate = 40;
        }

        /* ---------- рывок ---------- */

        if(s.dash > 0){
            const fwd = s.dashX >= -.2;

            rate = 48;
            swift = true;
            q.hy = -4.9;
            q.sx = 1.08; q.sy = .95;

            if(fwd){
                q.lean = .72; q.hx = 2; q.hr = -.4;
                q.ax = -7.4; q.ay = -.8; q.ar = 1; q.bx = 4.6; q.by = 0; q.br = 0;
                q.nx = 9; q.ny = -9.4; q.wa = .02;
                q.fx = -7; q.fy = -9;
            }else{
                q.lean = -.34; q.hx = -2; q.hr = .2;
                q.ax = -4.4; q.bx = 5.6; q.br = -.55; q.by = -1;
                q.nx = 6.6; q.ny = -10; q.wa = -1.2;
                q.fx = -3; q.fy = -8;
            }
        }

        /* ---------- блок ---------- */

        if(s.block > 0){
            const k = this.bump < .3 ? Math.exp(-this.bump * 12) : 0;

            rate = 34;
            swift = true;
            q.hy = -5.1 + k * .8;
            q.hx = -.8 - k * 2.6;
            q.lean = -.06 - k * .22;
            q.ax = -4.4; q.bx = 3.6; q.ay = q.by = 0; q.ar = q.br = 0;
            q.hr = .1; q.hdx = -.4; q.hdy = .9;
            q.nx = 6.4 - k * 2; q.ny = -8 + aim * 2;
            q.wa = -1.36 + aim * .4 - k * .35;
            q.fx = 6; q.fy = -12.6 + aim * 2;
            q.two = 1;

            if(this.move > .2){
                q.ax += g.ax * .5; q.ay = g.ay * .6; q.bx += g.bx * .5; q.by = g.by * .6;
            }
        }

        /* отбил вовремя: клинок отбрасывает удар в сторону */
        if(this.parry < .3){
            const k = part(this.parry, 0, .3);

            rate = 60;
            direct = true;
            q.wa = mix(-1.9, .35, ease.out3(k));
            q.nx = mix(4, 9, ease.out(k)); q.ny = -9.5;
            q.lean = mix(-.1, .22, ease.out(k));
            q.bx = 4.8; q.ax = -4;
        }

        /* ---------- прыжок с клинком вниз ---------- */

        if(s.dive){
            const k = s.dive.k;

            rate = 40;
            swift = true;

            if(k < .56){
                /* толчок и сальто */
                const f = part(k, .08, .56);

                q.rot = ease.io(f) * TAU;
                q.y = -1;
                q.hy = -6;
                q.sy = 1 + (1 - f) * .12;
                q.ax = -2.6; q.ay = -4 * ease.bump(f) - 1; q.ar = .6;
                q.bx = 3; q.by = -4.6 * ease.bump(f) - 1; q.br = .2;
                q.nx = 4; q.ny = -14.6; q.wa = -1.9; q.fx = 1; q.fy = -14; q.two = 1;
                q.lean = .2; q.hr = .1;
                direct = true;
            }else{
                const f = part(k, .56, .72);

                q.rot = TAU;
                q.hy = -7; q.y = -2;
                q.sy = 1.08; q.sx = .95;
                q.lean = .12; q.hr = .22; q.hdy = .6;
                q.ax = -3.6; q.ay = -4.4; q.ar = 1; q.bx = 1.2; q.by = -5.2; q.br = .7;
                q.nx = 3; q.ny = -6.2; q.fx = 2; q.fy = -8.4; q.two = 1;
                q.wa = mix(-1.9, PI / 2, ease.out(f));
                q.stand = true;
                direct = true;
            }
        }

        if(s.plant > 0){
            /* меч в земле, волна уходит в стороны */
            const k = s.plant;

            rate = 44;
            q.hy = -4.4 - (1 - k) * 1.2;
            q.lean = .2 * k; q.hr = .2 * k; q.hdy = k;
            q.sy = 1 - k * .1; q.sx = 1 + k * .1;
            q.ax = -4.6; q.ay = 0; q.ar = .5; q.bx = 2.4; q.by = 0;
            q.nx = 6.6; q.ny = -11.4 - (1 - k) * 2; q.fx = 6; q.fy = -9.6; q.two = 1;
            q.wa = PI / 2 - .06;
            q.stuck = true;
            q.stand = true;
            direct = true;
        }

        /* ---------- удар ---------- */

        const A = this.atk;

        if(A && !(s.dash > 0) && !s.dive){
            const b = BLOWS[A.i];
            const S = [2.6, -10];
            const hand = (o, r) => {
                const a = aim + o * .78;

                q.nx = S[0] + Math.cos(a) * r;
                q.ny = S[1] + Math.sin(a) * r * (Math.sin(a) > 0 ? SINK : 1);
            };

            swift = true;

            if(A.t < WIND){
                /* замах: вес назад, клинок за плечо */
                const k = ease.out(A.t / WIND);
                const goal = aim + b.o0;

                hand(b.o0, b.thrust ? 2.4 : 6.4);
                if(b.thrust){ q.nx = -1.6; q.ny = -8.6; }
                q.nx = mix(A.x0, q.nx, k);
                q.ny = mix(A.y0, q.ny, k);
                q.wa = A.a0 + arc(A.a0, goal) * k;

                /* сверху клинок всегда идёт через голову, а не сквозь ноги */
                if(!b.thrust && b.o0 < 0){
                    let d = goal - A.a0;

                    while(d > .6)d -= TAU;
                    while(d < -TAU + .6)d += TAU;
                    q.wa = A.a0 + d * k;
                }

                q.lean = b.l0; q.hx = -1.6; q.hr = -b.l0 * .7;
                q.ax = -3.4; q.ay = 0; q.ar = 0; q.bx = 2.6; q.by = -1.4; q.br = -.2;
                q.hy = -5.4;
                q.fx = 4.6; q.fy = -9;
                if(b.heavy){ q.y = -4.5 * k; q.two = 1; q.sy = 1.08; }
                direct = true;
                rate = 60;
            }else if(A.t < STRIKE){
                const k = ease.out3((A.t - WIND) / (STRIKE - WIND));
                const o = mix(b.o0, b.o1, k);

                hand(o, b.thrust ? mix(3, 9.5, k) : 7.4);
                q.wa = aim + o;
                q.lean = mix(b.l0, b.l1, k);
                q.hr = -q.lean * .5 + .06;
                q.hx = mix(-1.4, b.step * .8, k);
                q.hy = -5.6;
                q.ax = -4.2 - k * 1.4; q.ar = k * .75; q.ay = 0;
                q.bx = 2.6 + b.step * k; q.by = -1.6 * (1 - k); q.br = 0;
                q.fx = mix(4, -7, k); q.fy = -9 + k * 1.4;
                if(b.heavy){ q.y = -5 * (1 - k); q.two = 1; q.sy = 1 - k * .1; q.sx = 1 + k * .08; }
                if(b.spin)q.spin = k;
                direct = true;
                rate = 90;
            }else{
                /* увод: тело догоняет клинок, пружина гасит инерцию */
                const k = part(A.t, STRIKE, REST);
                const hold = 1 - ease.io(part(k, .3, 1));

                if(!A.freed){
                    A.freed = true;
                    this.blade.v = (b.o1 - b.o0) * (b.thrust ? 0 : 3.4) * s.face;
                }

                const tx = q.nx, ty = q.ny, ta = q.wa;

                hand(b.o1 * 1.04, b.thrust ? 7.5 : 6.8);
                q.nx = mix(tx, q.nx, hold);
                q.ny = mix(ty, q.ny, hold);

                const over = aim + b.o1 * 1.1;

                q.wa = over + arc(over, ta) * (1 - hold);
                q.lean = mix(q.lean, b.l1 * .8, hold);
                q.hx = mix(q.hx, b.step * .7, hold);
                q.hy = mix(q.hy, -5.5, hold);
                q.ax = mix(q.ax, -5, hold); q.ar = mix(q.ar, .5, hold);
                q.bx = mix(q.bx, 2.4 + b.step, hold);
                q.fx = mix(q.fx, -6.6, hold); q.fy = mix(q.fy, -8, hold);
                rate = 24;

                if(b.heavy){ q.two = hold > .5 ? 1 : 0; q.sy = 1 - hold * .07; q.sx = 1 + hold * .06; }
            }
        }

        /* ---------- боль ---------- */

        if(this.ouch < .32 && !s.dive){
            const k = this.ouch / .32, w = Math.sin(Math.min(1, k * 1.25) * PI);

            rate = 46;
            q.lean -= .5 * w; q.hx -= 2.6 * w; q.hr += .36 * w; q.hdx = -1.2 * w;
            q.sy *= 1 - (k < .2 ? .12 : 0); q.sx *= 1 + (k < .2 ? .1 : 0);
            q.ax -= 2.2 * w; q.by -= 1.8 * w; q.br -= .5 * w;
            q.fx = mix(q.fx, 4.6, w); q.fy = mix(q.fy, -12, w);
            q.wa += .5 * w;
        }

        /* ---------- жесты ---------- */

        let posed = 0;

        if(!(s.dash > 0) && !A && !s.dive)for(const name in this.poses){
            const w = ease.io(this.poses[name].w);

            if(w <= 0)continue;

            /* жест строит позу целиком, вес решает, сколько от неё видно */
            const z = Object.assign({}, q), r0 = this.gesture(name, M || {}, z, rate, s, this.poses[name].t);

            for(const n in BLANK)if(n !== "wa")q[n] = mix(q[n], z[n], w);

            const bent = Math.abs(z.wa - q.wa) > .01;

            q.wa += (Math.abs(z.wa - q.wa) < PI ? z.wa - q.wa : arc(q.wa, z.wa)) * w;

            if(w > .4){
                for(const n of ["free", "drop", "spark", "shine", "overhead", "stand", "stuck", "fade", "swift"])if(z[n] !== undefined)q[n] = z[n];
                if(bent)q.follow = false;
                rate = r0 || rate;
            }

            posed = Math.max(posed, w);
        }

        /* меч летит в землю или обратно: корпус разворачивается следом */
        const u = this.prop.k;

        if(u > 0 && u < 1 && !this.prop.fly){
            const w = ease.bump(part(u, .08, .92));

            q.lean -= .17 * w; q.hr -= .1 * w; q.hdx -= 1.1 * w;
            q.hy += 1.5 * ease.bump(part(u, .46, .78));
        }

        /* страх — дрожь, а не круглые глаза */
        if(this.fear > .02){
            const f = this.fear;

            q.hdx += Math.sin(t * 47) * .42 * f;
            q.hx += Math.sin(t * 39 + 1) * .22 * f;
            q.wa += Math.sin(t * 53) * .035 * f;
            q.hy += .5 * f;
        }

        /* последнее сердце: тяжело дышит */
        const g0 = M ? M.pant || 0 : 0;

        if(g0 > .02 && posed < .3 && still > .2){
            const c = Math.sin(t * 6.4);

            q.lean += .2 * g0 * still;
            q.hy += (.9 + c * .55) * g0 * still;
            q.hdy += (1 + c * .7) * g0 * still;
            q.hr += .1 * g0 * still;
            q.sy *= 1 + c * .035 * g0 * still;
        }

        q.direct = direct;
        q.swift = q.swift === undefined ? swift : q.swift;
        q.rate = rate;

        return q;
    }

    gesture(act, M, q, rate, s, T){
        const k = 1, t = this.t;
        const to = (name, v) => { q[name] = v; };

        if(act === "sit"){
            /* на земле: одно колено поднято, на нём рука; вторая нога вытянута */
            const doze = ease.io(part(T, 9, 10.2)), slow = Math.sin(t * mix(1.7, 1.1, doze));
            const w = M.warm || 0, rub = Math.sin(t * 5);
            const kick = part(T, 3, 3.4) * (1 - doze) * Math.max(0, Math.sin(T * 2.4)) * .22;

            q.hy = -2.7 + slow * .1; q.hx = -1.4; q.lean = mix(-.09, .15, Math.max(doze, w * .7)) + slow * .012;
            q.la = 3; q.lb = 2.6;
            q.ax = 8.4; q.ay = -1.4; q.ar = -.75 - kick;
            q.bx = 5.4; q.by = -.4; q.br = 0;
            q.hr = mix(Math.sin(T * .6) * .06, .3 + slow * .04, doze); q.hdy = mix(slow * .2, 1.3 + slow * .5, doze); q.hdx = .3;
            q.nx = mix(6.4, 9.6, w); q.ny = mix(-7.9, -10.8 + rub * .5, w);
            q.fx = mix(-6.4, 8, w); q.fy = mix(-5.4, -9 - rub * .5, w);
            return 14;
        }

        if(act === "warm"){
            /* ладони к огню, чуть присел, потирает руки */
            const rub = Math.sin(t * 5.5), close = Math.max(0, Math.sin(T * 1.1));

            q.lean = .15; q.hy = -5.3; q.hr = .08 + Math.sin(t * 1.3) * .03;
            q.ax = -2.6; q.bx = 2.8;
            q.nx = 9 - close; q.ny = -9.6 + close + rub * .6;
            q.fx = 7.8 - close; q.fy = -7.8 - close - rub * .6;
            return 14;
        }

        if(act === "helmet"){
            const slip = T < .34 ? ease.io(T / .34) : T < .62 ? 1 : T < .78 ? 1 - ease.io((T - .62) / .16) * .45 : T < .9 ? .55 : 1 - ease.io((T - .9) / .12);
            const down = T < 1.02 ? slip : 0;
            const over = T > 1.02 && T < 1.2 ? Math.sin((T - 1.02) / .18 * PI) : 0;
            const reach = ease.io(part(T, .3, .5)) * (1 - ease.io(part(T, 1.25, 1.5)));

            q.hdx = down * 1.2; q.hdy = down * 2.4 - over * 1.5; q.hr = down * .24 - over * .08;
            q.fx = mix(q.fx, 3.6, reach); q.fy = mix(q.fy, -17 + down * 2 - over, reach);
            q.spark = T > 1.02 && T < 1.3 ? T - 1.02 : -1;
            q.overhead = reach > .1;
            return 40;
        }

        if(act === "triumph"){
            const hop = T < .5 ? ease.bump(T / .5) * 7 : T > .62 && T < .96 ? ease.bump((T - .62) / .34) * 3.4 : 0;
            const pump = T > .96 && T < 2.4 ? Math.max(0, Math.sin((T - .96) * 7.4)) : 0;

            q.y = -hop;
            to("sy", hop > .4 ? 1.07 : 1); to("hy", -6 + (T < .08 || (T > .5 && T < .6) ? 1.4 : 0));
            to("ax", -3 - hop * .2); to("bx", 3.2); q.ay = -hop * .25; q.ar = hop * .08;
            to("nx", 6); to("ny", -16.4 - pump * 1.4); to("wa", -PI / 2 + Math.sin(T * 3) * .05);
            to("fx", -5.6); to("fy", -7 - pump); to("lean", -.09); to("hr", -.12);
            q.shine = T;
            return 30;
        }

        if(act === "nod"){
            const n = Math.max(0, Math.sin(T * 7.4)) * k;

            q.hr += n * .26; q.hdy += n * 1.7;
            return 30;
        }

        if(act === "startle"){
            /* присел → отпрыгнул назад → приземлился → пятится, дрожа */
            const a = part(T, 0, .07), j = part(T, .07, .42), l = part(T, .42, .6);
            const shake = Math.sin(t * 52) * Math.exp(-Math.max(0, T - .5) * 1.3);

            if(T < .07){
                q.sy = 1 - a * .2; q.sx = 1 + a * .16; q.hy = -4.6;
            }else{
                q.y = -ease.bump(j) * 10;
                q.hx = -ease.out(j) * 2;
                q.sy = j < 1 ? 1.13 - j * .1 : 1 - ease.bump(l) * .16;
                q.sx = j < 1 ? .93 : 1 + ease.bump(l) * .13;
            }

            q.lean = -.36 * Math.min(1, T * 9) + shake * .015;
            q.hr = -.12; q.hdx = -1.2 + shake * .3; q.hdy = -.6;
            q.ax = -4.6; q.ay = -ease.bump(j) * 3; q.ar = .5 * ease.bump(j);
            q.bx = 4.2; q.by = -ease.bump(j) * 4.2; q.br = -.6 * ease.bump(j) - (T > .5 ? .12 : 0);
            q.fx = -7.4 + shake * .4; q.fy = mix(-15, -11, l) + shake * .5;
            q.nx = 7; q.ny = mix(-14, -9.4, l) - shake * .4;
            q.wa = mix(-2.3, -.42, ease.io(part(T, .1, .5))) + shake * .07;
            q.swift = true;
            return 55;
        }

        if(act === "fall"){
            /* гибель: удар, меч выпал, колени, голова упала */
            const a = ease.out(part(T, 0, .22)), b = ease.io(part(T, .3, .72)), c = ease.io(part(T, 1.05, 1.7));
            const jolt = ease.bump(part(T, .66, .86));

            q.lean = -.42 * a * (1 - b) + .14 * b + .3 * c;
            q.hy = mix(-6, -3, b) + jolt * .5; q.hx = -2 * a * (1 - b);
            q.ax = mix(-3.4, -4.6, b); q.ay = 0; q.ar = mix(0, 1.25, b);
            q.bx = mix(3, 1.8, b); q.by = 0; q.br = mix(-.3, 1.2, b);
            q.hr = mix(.3, .12, b) + .42 * c; q.hdy = c * 1.8 + jolt * .8; q.hdx = c;
            q.nx = mix(7, 5, b); q.ny = mix(-12, -4.4, b);
            q.fx = mix(-7, -4.8, b); q.fy = mix(-12, -4.2, b);
            q.free = true;
            q.drop = T;
            q.fade = part(T, 1.9, 2.9);
            return 40;
        }

        if(act === "kneel"){
            to("hy", -3.6); to("ax", -4.4); to("ar", 1.1); to("bx", 3); to("hr", .22); to("hdy", 1); to("lean", .14);
            to("nx", 6.6); to("ny", -11); to("fx", 6); to("fy", -9.4); q.two = 1;
            q.wa = PI / 2; q.stuck = true;
            q.stand = true;
            return 12;
        }

        if(act === "ready"){
            /* решимость: меч взлетает и ложится на врага */
            const f = ease.io(part(T, 0, .3)), d = ease.out3(part(T, .3, .46));

            q.hy = -5.3; q.ax = -4.6; q.bx = 4.2; q.ay = q.by = 0;
            q.lean = mix(-.14 * f, .18, d); q.hr = -.05;
            q.nx = mix(4, 7.4, d); q.ny = mix(-14, -8.6, d); q.fx = mix(2, -6, d); q.fy = mix(-13, -8, d);
            q.wa = mix(-2.2, -.12, d);
            q.swift = true;
            return 36;
        }

        if(act === "flail"){
            const a = Math.sin(T * 15), b = Math.cos(T * 15);

            q.y = -Math.abs(Math.sin(T * 7.5)) * 1.8; q.lean = Math.sin(T * 7.5) * .07; q.hr = Math.sin(T * 9) * .15;
            q.nx = mix(q.nx, 7.4, k); q.ny = mix(q.ny, -13 - a * 4, k);
            q.fx = mix(q.fx, -7.4, k); q.fy = mix(q.fy, -13 - b * 4, k);
            q.ay = -Math.max(0, a) * 1.4 * k; q.by = -Math.max(0, -a) * 1.4 * k;
            q.wa = -1.35 - a * .45;
            return 40;
        }

        if(act === "point"){
            const tap = Math.sin(T * 10) * .8;

            to("nx", 2.6 + tap); to("ny", -8.4); to("fx", -7.2); to("fy", -9.4); to("hr", -.09); to("hdx", -.5);
            return 26;
        }

        if(act === "slump"){
            const sigh = Math.sin(Math.min(1, T / 1.2) * PI);

            to("lean", .2 - sigh * .22); to("hy", -5 - sigh); to("hr", .3 - sigh * .3); to("hdy", 1.6 - sigh * 1.4); to("hdx", .8);
            /* руки повисли, остриё меча упало на землю */
            to("nx", 6); to("ny", -5.4 - sigh * .8); to("fx", -3.4); to("fy", -3.8); to("wa", .2 + sigh * .05);
            q.swift = false;
            return 12;
        }

        if(act === "grip"){
            /* держит врага за голову, клинок занесён за плечо */
            const lift = ease.io(part(T, .1, .55)), shake = Math.sin(t * 31) * .12;

            q.hy = -5.7; q.lean = mix(.12, -.1, lift); q.hr = .1;
            q.ax = -4; q.bx = 3.8; q.ay = q.by = 0;
            q.fx = 11 + shake; q.fy = -8.6; q.ext = 1.95; q.overhead = true;
            q.nx = mix(6, -3.4, lift); q.ny = mix(-7, -17.4, lift); q.wa = mix(-.4, -2.62, lift) + shake * .1;
            q.swift = true;
            return 20;
        }

        if(act === "chop"){
            /* один удар сверху вниз, вес уходит вперёд */
            const c = ease.out3(part(T, 0, .1));

            q.hy = -5.2; q.lean = mix(-.1, .3, c); q.hr = -.05;
            q.ax = -5.4; q.ar = .5 * c; q.bx = 4.6; q.ay = q.by = 0;
            q.fx = 11; q.fy = -9; q.ext = 1.95; q.overhead = true;
            q.nx = mix(-3.4, 7.6, c); q.ny = mix(-17.4, -6.4, c); q.wa = mix(-2.62, .72, c);
            q.swift = true;
            return 70;
        }

        if(act === "clutch"){
            /* в воздухе: свесился вниз, вытянутой рукой держит того, кто сорвался.
               M.strain 0..1 — сколько осталось сил */
            const w = M.strain || 0, shake = Math.sin(t * 47) * (.12 + w * .5), pull = M.pull || 0;

            q.hx = -1; q.hy = -6.2 + w * .5; q.lean = .62 + w * .1 - pull * .3 + shake * .015; q.hr = .02 + w * .1 - pull * .12; q.hdx = .4; q.hdy = shake * .2;
            q.ax = -7.4 + shake * .3; q.ay = -2.6 - w; q.ar = 1.1; q.bx = -4 - w; q.by = -.8 - Math.abs(shake); q.br = .9;
            q.fx = 12.4 + shake; q.fy = 2.4 - pull * 4 + w * .8; q.ext = 1.95; q.overhead = true;
            q.nx = -3.4; q.ny = -14.6 + shake * .5; q.wa = -2.7 + shake * .04;
            q.swift = true;
            return 26;
        }

        if(act === "loss"){
            /* рука всё ещё тянется вниз, но держать больше некого */
            const w = Math.sin(t * 2.2) * .3;

            q.hx = -.6; q.hy = -6 + w * .3; q.lean = .5; q.hr = .2; q.hdx = .7; q.hdy = .4;
            q.ax = -5.4; q.ay = -1.2; q.ar = .9; q.bx = -2; q.by = -.3 + w; q.br = .6;
            q.fx = 13.4; q.fy = 1.8 + w; q.ext = 1.95; q.overhead = true;
            q.nx = -5; q.ny = -5; q.wa = 2.5;
            q.swift = false;
            return 14;
        }

        if(act === "swoop"){
            /* пикирует головой вперёд: рука вытянута над шлемом, ноги вместе */
            const w = Math.sin(t * 24) * .25;

            q.hy = -6.4; q.lean = 0; q.hr = -.16;
            q.ax = -1.8; q.ay = .6; q.ar = 1.1 + w * .2; q.bx = 1.2; q.by = 1.2; q.br = 1.2;
            q.fx = 4.6 + w; q.fy = -25; q.ext = 1.95; q.overhead = true;
            q.nx = -3.6; q.ny = -5; q.wa = 2.2;
            q.swift = true;
            return 30;
        }

        if(act === "raise"){
            /* клинок поднят над собеседником, трофей прижат к груди */
            const u = ease.io(part(T, 0, .7)), w = Math.sin(t * 1.7) * .02;

            q.hy = -6.2; q.lean = mix(.1, -.05, u); q.hr = -.02; q.hdy = -.3 * u;
            q.ax = -4.6; q.bx = 4.4; q.ay = q.by = 0;
            q.nx = mix(6, 8.4, u); q.ny = mix(-6, -16.8, u); q.wa = mix(.4, -1.02, u) + w;
            q.fx = 4.6; q.fy = -9;
            q.swift = false;
            return 14;
        }

        if(act === "hide"){
            /* отдёрнул трофей к себе */
            q.hy = -5.6; q.lean = -.12; q.hr = .06; q.fx = 3.6; q.fy = -8.6; q.nx = 3.4; q.ny = -5.6; q.wa = .62; q.ax = -4.2; q.bx = 3.2;
            q.swift = false;
            return 18;
        }

        if(act === "lift"){
            /* поднимает трофей перед собой */
            const u = ease.io(part(T, 0, .5));

            q.hy = -5.8; q.lean = mix(.2, -.06, u); q.hr = -.08 * u;
            q.fx = mix(11, 9.4, u); q.fy = mix(-9, -18.6, u); q.ext = 1.95; q.overhead = true;
            q.nx = 6.4; q.ny = -5.4; q.wa = .6; q.ax = -4; q.bx = 3.6;
            q.swift = false;
            return 22;
        }

        if(act === "carry"){
            /* ладонь с ношей перед лицом, меч опущен */
            const w = Math.sin(t * 1.9) * .35;

            q.fx = 10; q.fy = -9.4 + w; q.ext = 1.85; q.overhead = true; q.nx = 4.6; q.ny = -5.6; q.wa = .42; q.lean = .03; q.hr = .09; q.hdx = .3;
            q.swift = false;
            return 12;
        }

        if(act === "throne"){
            /* сидит прямо, как правит: меч остриём в пол, вторая рука на подлокотнике */
            const w = Math.sin(t * 1.5);

            q.hy = -9.4 + w * .12; q.hx = -2; q.lean = -.1 + w * .008; q.hr = .04; q.hdy = w * .2;
            q.ax = 3.6; q.ay = 0; q.ar = 0; q.bx = 6; q.by = 0; q.br = 0;
            q.nx = 9.6; q.ny = -13.4 + w * .1; q.wa = PI / 2;
            q.fx = -6.4; q.fy = -10.6;
            q.swift = false;
            return 14;
        }

        if(act === "lounge"){
            /* развалился на престоле: щека на кулаке, нога на ногу — ему скучно */
            const w = Math.sin(t * 1.3), tap = Math.max(0, Math.sin(t * 6)) * .5;

            q.hy = -9.2 + w * .1; q.hx = -2.4; q.lean = -.24 + w * .008; q.hr = -.16 + w * .012; q.hdy = w * .15; q.hdx = -.4;
            q.ax = 4; q.ay = 0; q.ar = 0; q.bx = 8.6; q.by = -4.4 - tap; q.br = -.35;
            q.nx = 9.6; q.ny = -13.2; q.wa = PI / 2;
            q.fx = -7.6; q.fy = -16.4; q.ext = 1.3; q.overhead = true;
            q.swift = false;
            return 12;
        }

        if(act === "flick"){
            /* одно движение ладони от себя */
            const f = ease.out3(part(T, .02, .2));

            q.hy = -9.4; q.hx = -2; q.lean = mix(-.2, .06, f); q.hr = .05;
            q.ax = 3.6; q.ay = 0; q.ar = 0; q.bx = 6; q.by = 0; q.br = 0;
            q.nx = 9.6; q.ny = -13.4; q.wa = PI / 2;
            q.fx = mix(-4, 10.5, f); q.fy = mix(-16, -19.5, f); q.ext = 1.95; q.overhead = true;
            q.swift = true;
            return 40;
        }

        if(act === "reach"){
            /* с мечом в руке тянется другой */
            if(M.sword === "none"){ q.nx = 10; q.ny = -10; }
            else{ q.fx = 9.6; q.fy = -11; q.nx = 5.6; q.ny = -6.4; q.wa = .5; }
            q.lean = .1;
            return 14;
        }

        return rate;
    }

    /* ============================================================
       ШАГ ВРЕМЕНИ
       ============================================================ */
    update(dt, s){
        this.t += dt;
        /* юла: полный оборот за седьмую долю секунды */
        this.top = ((this.top || 0) + dt * (12 + 32 * (s.whirl || 0))) % (TAU * 64);

        /* скорость — в сторону взгляда */
        const f = this.f = s.face;
        const kv = 1 - Math.exp(-dt * 16);

        this.vx += (s.vx * f - this.vx) * kv;
        this.vy += (s.vy - this.vy) * kv;

        const v = Math.hypot(this.vx, s.air ? 0 : this.vy);

        this.move += (clamp((v - 4) / 46, 0, 1) - this.move) * (1 - Math.exp(-dt * 15));
        this.run += (clamp((v - 40) / 70, 0, 1) - this.run) * (1 - Math.exp(-dt * 10));
        this.phase += dt * mix(9, 19.5, this.run) * this.move * (this.vx < -8 ? -1 : 1);

        /* разворот через сужение */
        if(!this.turn)this.turn = f;
        this.turn += clamp(f - this.turn, -dt * 15, dt * 15);
        this.quiet = Math.abs(arc(this.aimWas, s.aim)) > .012 ? 0 : this.quiet + dt;
        this.aimWas = s.aim;

        /* события */
        if(this.count === null)this.count = s.count;

        if(s.count !== this.count){
            this.count = s.count;

            const live = this.atk && this.atk.t < STRIKE;

            if(!live){
                this.windup();
                if(!s.scene)this.atk.t = WIND;
            }
        }

        this.warm = Math.max(s.threat ? .9 : 0, this.warm - dt);
        this.ouch = s.hurt > this.ow ? 0 : this.ouch + dt;
        this.ow = s.hurt;
        this.parry += dt;
        this.bump += dt;
        this.land += dt;

        if(this.wasAir && !s.air && !s.dive){
            this.land = 0;
            this.fell = clamp(this.drop / 330, .35, 1);
        }

        if(s.air)this.drop = Math.max(0, s.vy);
        this.wasAir = Boolean(s.air);

        if(this.atk){
            const was = this.atk.t;

            this.atk.t += dt;

            if(was < WIND + .001 && this.atk.t >= WIND && !this.atk.cut){
                this.atk.cut = true;
                this.cutAir(s);
            }

            if(this.atk.t >= REST)this.atk = null;
            if(s.dash > 0 || s.dive)this.atk = null;
        }

        this.smears.step(dt);

        this.feelings(dt, s, v);

        /* поза и её сглаживание */
        const q = this.pose(s, dt), p = this.p;
        const k = 1 - Math.exp(-dt * q.rate);

        for(const n in BLANK){
            if(n === "wa" || n === "rot")continue;
            p[n] += (q[n] - p[n]) * k;
        }

        p.rot = q.rot || 0;

        /* угол клинка хранится в координатах экрана: разворот корпуса его не дёргает */
        const b = this.blade;
        const wa = f < 0 ? PI - q.wa : q.wa;

        if(q.direct){
            b.x = wa;
            b.v = 0;
        }else{
            /* ближайший виток, чтобы меч не делал лишних оборотов */
            const goal = b.x + arc(b.x, wa);

            spring(b, goal, dt, q.follow && !this.atk ? 900 : q.swift ? 620 : 250, q.follow && !this.atk ? 47 : q.swift ? 38 : 19);
        }

        this.whoosh(q, s);

        spring(this.nod, q.hr, dt, 340, 24);

        /* в ударе клинок лежит в плоскости взмаха, в покое смотрит точно на курсор */
        this.flat += ((this.atk || !q.follow ? 1 : 0) - this.flat) * (1 - Math.exp(-dt * 22));

        const flat = q.stand ? [b.x, 1] : tilt(b.x);
        const down = q.stand ? 1 : 1 - (s.castle || s.air ? 0 : .26) * Math.max(0, Math.sin(b.x));

        p.ww = b.x + arc(b.x, flat[0]) * this.flat;
        p.wa = f < 0 ? PI - p.ww : p.ww;
        p.len = mix(down, flat[1], this.flat);
        p.hr = this.nod.x;
        p.spin = q.spin || 0;
        p.free = Boolean(q.free);
        p.stuck = Boolean(q.stuck) && !s.castle;
        p.toss = q.toss || 0;
        p.spark = q.spark === undefined ? -1 : q.spark;
        p.shine = q.shine || 0;
        p.overhead = Boolean(q.overhead);
        p.fade = q.fade || 0;
        p.dropT = q.drop === undefined ? -1 : q.drop;

        /* ткань: якоря двигаются вместе с корпусом */
        const push = clamp(-this.vx * .0085, -1.25, 1.25) - (s.dash > 0 ? .9 * Math.sign(s.dashX || 1) : 0) + (this.ouch < .2 ? .5 : 0);
        const lift = s.air || s.dive ? clamp(-s.vy * .0022, -.95, .5) : -this.move * this.run * .3;

        this.capeP = this.cape.step(dt, [
            ...this.spot(-4.4, -7.4), ...this.spot(-4.2, -9.2), ...this.spot(-2.6, -10.9), ...this.spot(.6, -11.2)
        ], push, lift, this.t);

        /* подол ложится на землю, а не уходит под неё */
        if(!s.air && !s.dive && !s.aloft)for(let i = 1; i < this.capeP.length; i += 2){
            if(this.capeP[i] > -.6)this.capeP[i] = -.6;
        }
        this.crestP = this.crest.step(dt, this.crown(-.6, -12.2), push * .55, lift * .5, this.t);
    }

    /* веса жестов, меч в земле, страх, пыль */
    feelings(dt, s, v){
        const M = s.mood;
        const act = M && (M.k > 0 || M.act === "startle") ? M.act : "";
        const armed = !(M && M.sword === "none");
        const rush = Boolean(this.atk || s.dash > 0 || s.dive || s.block > 0 || act === "startle" || act === "fall" || act === "ready");
        const moving = v > 22 || s.air;
        const P = this.prop, wx = s.wx || 0, wy = s.wy || 0;

        if(act && !this.poses[act])this.poses[act] = {w:0, t:0};

        for(const name in this.poses){
            const g = this.poses[name];

            if(name === act){
                g.t = M.t || 0;

                /* жесты со своим вступлением и сцены, начатые с готовой позы */
                if(!ENTER[name] || M.k >= 1 && g.t < .06)g.w = 1;
                else if(name === "sit" && armed && P.k < STUCK)g.w = Math.max(0, g.w - dt * 2);
                else g.w = Math.min(1, g.w + dt / ENTER[name]);
            }else{
                g.t += dt;
                g.w -= dt / (rush ? .1 : moving ? .24 : name === "sit" ? .6 : .36);
                if(g.w <= 0)delete this.poses[name];
            }
        }

        /* ---------- меч: из руки в землю и обратно ---------- */

        P.t += dt;

        if(P.k > 0 && (!armed || Math.abs(P.x - wx) > 90 || Math.abs(P.y - wy) > 90))P.k = 0;

        if(armed && (PLANTED[act] || act === "flail" && P.k > CATCH) && !rush){
            const was = P.k;

            if(P.k <= 0){
                P.x = wx - s.face * (11 + (M.step || 0));
                P.y = wy;
                P.f = s.face;
            }

            P.fly = false;
            P.k = M.k >= 1 && M.t < .06 ? 1 : Math.min(1, P.k + dt / .95);

            if(was < STUCK && P.k >= STUCK){
                P.t = 0;

                for(let i = 0; i < 7; i++)this.puffs.push({x:P.x + (Math.random() - .5) * 4, y:P.y, vx:(i % 2 ? 1 : -1) * (6 + Math.random() * 20), vy:-10 - Math.random() * 16, t:0, max:.3 + Math.random() * .25});
                if(!s.scene && typeof sound === "function")try{ sound(150, .07, "triangle", .018, 62); }catch(error){}
            }
        }else if(P.k > 0){
            if((rush || moving) && P.k > CATCH){
                P.k = CATCH;
                P.fly = true;
            }

            P.k = Math.max(0, P.k - dt / (rush ? .2 : moving ? .56 : .85));
        }

        /* ---------- страх и усталость ---------- */

        const e = M ? M.eyes : "";
        const want = e === "shock" ? 1 : e === "wide" ? .5 : 0;

        this.fear += (want - this.fear) * (1 - Math.exp(-dt * (want > this.fear ? 14 : 4)));

        for(const q of this.puffs){
            q.t += dt;
            q.vy += 70 * dt;
            q.x += q.vx * dt;
            q.y += q.vy * dt;
        }

        if(this.puffs.length)this.puffs = this.puffs.filter(q => q.t < q.max);
    }

    /* раскрутил меч курсором — клинок оставляет в воздухе дугу */
    whoosh(q, s){
        const b = this.blade;

        if(!q.follow || this.atk || this.prop.k > 0 || Math.abs(b.v) < 11){
            this.swept = null;
            return;
        }

        if(this.swept === null)this.swept = b.x;

        const d = b.x - this.swept;

        if(Math.abs(d) < .85)return;

        const cols = (SWORDS[s.sword] || SWORDS[0]).cols.map(h => R.pack(h));

        this.smears.add({from:this.swept - d * .25, to:b.x, r:33, w:7 + Math.min(6, Math.abs(b.v) * .2), life:.17, under:s.castle || s.air ? 1 : .82, cols:[cols[1], cols[1], cols[2]]});
        this.swept = b.x;
    }

    /* точка корпуса в координатах корня */
    spot(x, y){
        const p = this.p;
        const c = Math.cos(p.lean), n = Math.sin(p.lean);
        const ry = y + 6;
        let X0 = p.hx + c * x - n * ry, Y0 = p.hy + n * x + c * ry;

        X0 *= p.sx;
        Y0 *= p.sy;

        return this.whirl(X0, Y0);
    }

    /* точка шлема: ноль — шея */
    crown(x, y){
        const p = this.p, a = p.hr;

        return this.spot(p.hdx + .3 + Math.cos(a) * x - Math.sin(a) * y, -11 + p.hdy + Math.sin(a) * x + Math.cos(a) * y);
    }

    whirl(x, y){
        const p = this.p;
        const c = Math.cos(p.rot), n = Math.sin(p.rot);
        const dy = y + 11;

        return [c * x - n * dy, p.y - 11 + n * x + c * dy];
    }

    /* обратный ход: точка у ног рыцаря → координаты рук */
    reach(x, y){
        const p = this.p;
        const c = Math.cos(p.lean), n = Math.sin(p.lean);
        const X0 = x / p.sx - p.hx, Y0 = (y - p.y) / p.sy - p.hy;

        return [c * X0 + n * Y0, c * Y0 - n * X0 - 6];
    }

    /* где меч на пути между рукой и землёй. H — рука: [x, y] на экране */
    flight(s, H, side){
        const P = this.prop, p = this.p, u = P.k;
        const G = {x:P.x - (s.wx || 0), y:P.y - (s.wy || 0) - 16, a:PI / 2 + .07 - TAU};
        const C = {x:G.x, y:G.y - 4.8, a:G.a};
        const O = {x:7.4 * side, y:p.y - 14.5, a:-1.15};
        let a0 = norm(s.face < 0 ? PI - this.blade.x : this.blade.x);

        if(a0 > 2)a0 -= TAU;

        let x, y, a, len = 1;

        if(u < TOSS){
            const k = ease.in(u / TOSS);

            x = mix(H[0], O.x, k); y = mix(H[1], O.y, k); a = mix(a0, O.a, k); len = mix(p.len || 1, 1, k);
        }else if(u < CATCH){
            const k = (u - TOSS) / (CATCH - TOSS);

            x = mix(O.x, C.x, k); y = mix(O.y, C.y, k) - 4 * k * (1 - k) * 12; a = mix(O.a, C.a, k); len = mix(1, .8, k);
        }else{
            const k = part(u, CATCH, STUCK), d = k < .45 ? -ease.bump(k / .45) * 1.2 : 0;

            x = G.x; y = mix(C.y, G.y, ease.in(part(k, .45, 1))) + d; a = G.a; len = .8;
            if(u >= STUCK)a += Math.sin(P.t * 41) * .09 * Math.exp(-P.t * 6);
        }

        const f = u < CATCH ? s.face : P.f;

        return {x, y, len, f, a:f < 0 ? PI - a : a};
    }

    /* след удара в мировых углах */
    cutAir(s){
        const b = BLOWS[this.atk.i];
        const aim = Math.atan2(Math.sin(s.aim), Math.abs(Math.cos(s.aim)));
        const flip = a => s.face < 0 ? PI - a : a;
        const cols = (SWORDS[s.sword] || SWORDS[0]).cols.map(h => R.pack(h));

        if(b.thrust)this.smears.add({from:flip(aim), to:flip(aim), thrust:1, r:50, life:.17, cols});
        else this.smears.add({
            from:flip(aim + b.o0 * .92), to:flip(aim + b.o1 * 1.02),
            r:b.heavy ? 42 : 38, w:b.heavy ? 23 : 18, life:b.spin ? .26 : .22, flat:b.spin ? .7 : 1, under:SINK, cols
        });
    }

    /* ============================================================
       РИСУНОК
       ============================================================ */
    paint(s){
        if(s.whirl > .5)return this.paintTop(s);

        const rig = this.sheet.rig, p = this.p, t = this.t;
        const spin = p.spin ? Math.cos(p.spin * TAU) : 1;
        const face = (Math.abs(this.turn) < .62 ? (this.turn < 0 ? -.62 : .62) : this.turn) * (Math.abs(spin) < .3 ? .3 * (spin < 0 ? -1 : 1) : spin);
        const M = s.mood;

        rig.begin(face, 1);

        const armed = !(M && M.sword === "none");
        const side = face < 0 ? -1 : 1;
        const away = armed && !p.free && this.prop.k > 0;
        const held = armed && !p.free && !away;
        const two = p.two > .5 && !away;
        const hand = [p.nx, p.ny - p.toss * .12], off = [p.fx, p.fy];
        let fly = null;

        /* меч отдельно от руки: падает, летит или стоит в земле */
        if(armed && p.free)this.dropped(rig, s);

        if(away){
            const u = this.prop.k, H = this.spot(p.nx, p.ny);

            fly = this.flight(s, [H[0] * face, H[1]], face);

            const at = this.reach(fly.x / face, fly.y);
            const near = 1 - ease.io(part(u, TOSS, TOSS + .12));
            const far = this.prop.fly ? 0 : ease.io(part(u, CATCH - .16, CATCH - .02)) * (1 - ease.io(part(u, STUCK + .05, .95)));

            hand[0] = mix(hand[0], at[0], near); hand[1] = mix(hand[1], at[1], near);
            off[0] = mix(off[0], at[0], far); off[1] = mix(off[1], at[1], far);

            if(u >= CATCH)this.loose(rig, s, fly);
        }

        /* плащ */
        if(this.capeP){
            rig.next();

            const torn = (u, v) => v > .955 + Math.sin(u * 23) * .035;

            rig.mesh(this.capeP, 4, 7, RED, (u, v) =>
                .62 - v * .22 + Math.sin(u * 7 + t * 2.4 - v * 3) * .13 + Math.sin(u * 19 - v * 5 + t * 1.3) * .07 - (u < .1 ? .18 : 0) - (v > .82 ? .14 : 0), torn);
            /* золотая кайма по подолу */
            rig.mesh(this.capeP, 4, 7, GOLD, (u, v) => .5 + Math.sin(u * 13 + t * 2.4) * .22, (u, v) => v < .865 || v > .915);
        }

        rig.push(0, p.y - 11, p.rot);
        rig.push(0, 11, 0, p.sx, p.sy);

        this.leg(rig, p.hx + p.la, p.hy + .4, p.ax, p.ay, p.ar, true);
        this.leg(rig, p.hx + p.lb, p.hy + .4, p.bx, p.by, p.br, false);

        /* корпус: начало координат в тазу, но числа — как у стоящей модели */
        rig.push(p.hx, p.hy, p.lean);
        rig.push(0, 6);

        const back = held && Math.cos(p.ww) * side < .12 && Math.sin(p.ww) < .55 && !two;

        /* дальняя рука за корпусом, если не занята мечом */
        const far = () => this.sleeve(rig, -BONE.shoulder, -9.8, off[0], off[1], off[0] > 0 ? -1 : 1, true, p.ext);

        if(!two && !p.overhead && off[0] < 3)far();
        if(back)this.blow0(rig, s, hand, side);

        this.torso(rig);

        if(two || off[0] >= 3 && !p.overhead)far();

        /* голова */
        rig.push(p.hdx + .3, -11 + p.hdy, p.hr);
        rig.next();
        rig.push(0, 0, 0, .5, .5);
        rig.stamp(HELMET, INKS, HELM_W / 2, 24.4);
        rig.pop();
        this.eyes(rig, s);
        rig.pop();

        if(p.overhead)far();

        /* рука с мечом */
        if(held && !back)this.blow0(rig, s, hand, side);

        this.sleeve(rig, BONE.shoulder - .2, -9.8, hand[0], hand[1], hand[0] < 0 ? -1 : 1, false);
        this.shoulder(rig, BONE.shoulder + .3, -10, STEEL);

        rig.pop();
        rig.pop();
        rig.pop();
        rig.pop();

        if(fly && this.prop.k < CATCH)this.loose(rig, s, fly);

        /* плюмаж — в координатах корня, как и плащ */
        if(this.crestP){
            rig.next();
            const f = this.crestP, n = f.length / 2;

            /* бородки пера: короткие пряди по нижней стороне */
            for(let i = 1; i < n; i++){
                const x = f[i * 2], y = f[i * 2 + 1], dx = x - f[i * 2 - 2], dy = y - f[i * 2 - 1], d = Math.hypot(dx, dy) || 1;

                rig.limb(x, y, 1.1, x + dx / d * 1.5 + dy / d * -1.5, y + dy / d * 1.5 + dx / d * 1.5 * -Math.sign(dx || 1) + .7, .35, PLUME);
            }

            rig.tube(Array.from(f), 2, 1.1, PLUME);

            for(let i = 1; i < n; i++){
                const a = i * 2 - 2, b = i * 2;

                rig.hair(f[a], f[a + 1] - 1.1, f[b], f[b + 1] - .8, PLUME, .98);
                rig.hair(f[a], f[a + 1] + .2, f[b], f[b + 1] + .3, PLUME, .14);
            }

            rig.next();
            const c0 = this.crown(-.2, -12.3);
            rig.ball(c0[0], c0[1], 1.6, 1.2, GOLD);
            rig.pip(c0[0] - .6, c0[1] - .5, GOLD, .99, 2);
        }

        this.extras(rig, s);

        /* след укола лежит ровно на клинке */
        const g = this.grip;

        if(g)for(const q of this.smears.list)if(q.thrust){
            q.from = g.a;
            q.ox = g.x - s.face * 2;
            q.oy = g.y + 10 - this.p.y;
        }
    }

    /* нога: кольчуга, наколенник, понож и пластинчатый сапог */
    leg(rig, hx, hy, fx, fy, fr, far){
        const steel = far ? DIM : STEEL, v = far ? .42 : .6;
        const j = R.ik(hx, hy, fx, fy - 1.6, BONE.thigh, BONE.shin, -1);

        rig.next();
        rig.limb(hx, hy, 1.8, j[0], j[1], 1.5, far ? DIM : MAIL);
        rig.next();
        rig.limb(j[0], j[1], 1.5, j[2], j[3], 1.35, steel);
        rig.hair(j[0] + .7, j[1] + .3, j[2] + .6, j[3], steel, far ? .7 : .96);
        rig.next();
        rig.ball(j[0] + .2, j[1], 1.35, 1.25, steel);
        rig.pip(j[0] + .2, j[1] - .3, GOLD, far ? .3 : .75, 1);

        rig.push(j[2], j[3] + 1.6, fr);
        rig.next();
        rig.poly([-1.9, -2.9, 1.3, -2.9, 1.7, -2.1, 3.3, -1.7, 4, -.7, 3.9, 0, -2, 0], steel, {v, bevel:.8});
        /* сочленения сапога и подошва */
        rig.hair(1, -2.2, .7, -.5, steel, far ? .05 : .2);
        rig.hair(2.3, -1.9, 2.1, -.5, steel, far ? .05 : .2);
        rig.hair(-1.9, -.3, 3.7, -.3, steel, .04);
        rig.poly([-2, -3.3, 1.4, -3.3, 1.5, -2.6, -2.1, -2.6], GOLD, {v:far ? .28 : .62});
        rig.pop();
    }

    /* рука: кольчужный рукав, налокотник, наруч с каймой и латная перчатка */
    sleeve(rig, sx, sy, tx, ty, bend, far, ext){
        const steel = far ? DIM : STEEL;
        const j = X.arm(rig, sx, sy, tx, ty, far ? DIM : MAIL, {hand:STEEL, lower:steel, sleeve:1, bend, upper:X.BONE.upper * (ext || 1), fore:X.BONE.fore * (ext || 1)});
        const dx = j[2] - j[0], dy = j[3] - j[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;

        rig.next();
        rig.ball(j[0], j[1], 1.3, 1.3, steel);
        rig.pip(j[0] - .3, j[1] - .4, steel, .98, 1);
        /* кайма наруча у запястья и пальцы перчатки */
        rig.next();
        rig.line(j[2] - ux * 1.7 - uy * 1.3, j[3] - uy * 1.7 + ux * 1.3, j[2] - ux * 1.7 + uy * 1.3, j[3] - uy * 1.7 - ux * 1.3, GOLD, far ? .3 : .62);
        for(const o of [-.55, .45])rig.hair(j[2] + ux * .2 - uy * o, j[3] + uy * .2 + ux * o, j[2] + ux * 1.4 - uy * o, j[3] + uy * 1.4 + ux * o, STEEL, .16);
    }

    /* наплечник из двух пластин с золотой кромкой */
    shoulder(rig, x, y, steel){
        rig.next();
        rig.ball(x + .2, y + 1.2, 2.1, 1.5, steel);
        rig.next();
        rig.ball(x, y, 2.5, 2, steel);
        for(let i = 0; i < 7; i++){
            const a = .25 + i / 6 * 2.6;

            rig.pip(x + Math.cos(a) * 2.2, y + Math.sin(a) * 1.7, steel === DIM ? steel : GOLD, .62 - i * .05, 1);
        }
        rig.pip(x - .7, y - .8, steel, .99, 2);
    }

    /* кираса, пояс, набедренные пластины, шарф */
    torso(rig){
        rig.next();
        rig.poly([-3.7, -7.4, 3.7, -7.4, 4, -4.6, -4, -4.6], MAIL, {v:.45, cyl:[0, 4.6]});

        /* набедренники под поясом */
        for(const [x, w, v] of [[-4.1, 2.6, .34], [1.5, 2.7, .44], [-1.6, 3.2, .56]]){
            rig.next();
            rig.poly([x, -5.2, x + w, -5.2, x + w + .15, -3.7, x + w / 2, -2.9, x - .15, -3.7], STEEL, {v, bevel:.6});
            rig.hair(x + .1, -3.7, x + w / 2, -3.1, STEEL, .95);
        }

        /* кираса: грудь выпуклая, гребень посередине, солнце кузнеца */
        rig.next();
        rig.poly([-3.8, -11.2, 3.8, -11.2, 4.7, -8.9, 3.9, -6.7, 1.2, -6, -1.4, -6, -3.9, -6.7, -4.7, -8.9], STEEL, {v:.5, cyl:[0, 4.8], bevel:.7, power:.3});
        rig.hair(.9, -10.8, .9, -6.3, STEEL, .98);
        rig.hair(1.4, -10.8, 1.4, -6.3, STEEL, .16);
        rig.hair(-3.7, -7, -1.2, -6.4, GOLD, .66);
        rig.hair(-1.2, -6.4, 1.2, -6.4, GOLD, .8);
        rig.hair(1.2, -6.4, 3.8, -7, GOLD, .5);
        rig.pip(.8, -8.7, GOLD, .9, 2);
        for(const [x, y] of [[.05, -8.4], [2.05, -8.4], [1.05, -9.4], [1.05, -7.4]])rig.pip(x, y, GOLD, .6, 1);
        for(const x of [-3.2, -2.1])rig.pip(x, -9.9, STEEL, .06, 1);

        /* пояс, пряжка, подсумок */
        rig.next();
        box(rig, -4, -6, 8, 1.4, LEATHER, .52);
        rig.hair(-3.9, -5.9, 3.9, -5.9, LEATHER, .86);
        for(const x of [-2.9, -1.9, 2.4, 3.2])rig.pip(x, -5.3, LEATHER, .04, 1);
        rig.next();
        box(rig, -.8, -6.4, 2.4, 2.2, GOLD, .7);
        box(rig, -.2, -5.8, 1.2, 1, LEATHER, .05);
        rig.pip(-.7, -6.3, GOLD, .99, 1);
        rig.next();
        rig.poly([-4.4, -5.4, -2.6, -5.4, -2.5, -3.4, -4.5, -3.4], LEATHER, {v:.62, bevel:.6});
        rig.hair(-4.3, -4.6, -2.6, -4.6, LEATHER, .1);
        rig.pip(-3.6, -4.6, GOLD, .8, 1);

        /* наплечник дальней стороны и шарф со складками */
        this.shoulder(rig, -3.9, -9.9, DIM);
        rig.next();
        rig.ball(.2, -10.7, 5.4, 1.8, RED);
        rig.hair(-4.4, -10.6, 4.6, -10.1, RED, .12);
        rig.hair(-3.6, -11.3, 3.4, -10.9, RED, .95);
        rig.hair(-2.4, -9.7, 2, -9.4, RED, .22);
    }

    /* ---------- ярость: рыцарь-юла ----------
       Меч вытянут в сторону и описывает круг в плоскости пола. Всё, что
       указывает от зрителя, рисуется раньше тела, остальное — поверх. */
    paintTop(s){
        const rig = this.sheet.rig, t = this.t, a = this.top;
        const cs = Math.cos(a), sn = Math.sin(a), F = .36;
        const face = Math.abs(cs) < .45 ? .45 * (cs < 0 ? -1 : 1) : cs;
        const sway = Math.sin(t * 4.7) * .09, hop = 1.6 + Math.abs(Math.sin(t * 8)) * 1.4;
        const back = sn < -.25;

        rig.begin(1, 1);
        rig.push(0, -hop, sway);

        /* клинок и вытянутая рука */
        const arm = (g, front, armed) => {
            const x = Math.cos(g), y = Math.sin(g) * F;

            if(y >= 0 !== front)return;

            const sx = x * 3.2, sy = -10 + y * 3, hx = x * 9.6, hy = -10.6 + y * 9;

            if(armed && !front)this.topSword(rig, s, hx, hy, x, y);
            rig.next();
            rig.limb(sx, sy, 1.8, (sx + hx) / 2, (sy + hy) / 2, 1.6, MAIL);
            rig.next();
            rig.limb((sx + hx) / 2, (sy + hy) / 2, 1.6, hx, hy, 1.5, STEEL);
            rig.next();
            rig.ball(hx, hy, 1.7, 1.6, STEEL);
            if(armed && front)this.topSword(rig, s, hx, hy, x, y);
            this.shoulder(rig, sx * 1.25, sy - .2, STEEL);
        };

        /* плащ раскрыт веером и догоняет плечи */
        const cape = front => {
            const g0 = a + Math.PI * .86;

            if(Math.sin(g0 - .3) >= 0 !== front)return;

            const P = [];

            for(let j = 0; j < 7; j++)for(let i = 0; i < 4; i++){
                const v = j / 6, g = g0 + (i - 1.5) * .34 * (1 + v * .5) - v * .8, R = 3 + v * 17;

                P.push(Math.cos(g) * R, -11 + Math.sin(g) * R * F + v * v * 5 + Math.sin(t * 30 + j + i) * v * .8);
            }

            rig.next();
            rig.mesh(P, 4, 7, RED, (u, v) => .66 - v * .2 + Math.sin(u * 9 + t * 20) * .14, (u, v) => v > .955 + Math.sin(u * 23) * .035);
            rig.mesh(P, 4, 7, GOLD, () => .6, (u, v) => v < .865 || v > .915);
        };

        const plume = front => {
            const f = [];

            for(let i = 0; i < 6; i++){
                const g = a + Math.PI - i * .32, R = i * 2.6;

                f.push(Math.cos(g) * R, -24.4 + Math.sin(g) * R * F - Math.sin(i * .7) * 1.6);
            }

            if(Math.sin(a + Math.PI - .6) >= 0 !== front)return;

            rig.next();
            rig.tube(f, 2, 1, PLUME);
            for(let i = 2; i < f.length; i += 2)rig.hair(f[i - 2], f[i - 1] - 1, f[i], f[i + 1] - .7, PLUME, .98);
        };

        cape(false);
        plume(false);
        arm(a, false, true);
        arm(a + Math.PI, false, false);

        /* корпус поворачивается сужением, ноги — пируэт */
        rig.push(0, 0, 0, face, 1);
        this.leg(rig, -1, -5.6, -2.8, -3.2 + Math.sin(a) * .8, .5, true);
        this.leg(rig, .8, -5.6, .6, hop, .1, false);
        this.torso(rig);
        rig.push(.3, -11, 0);
        rig.next();
        rig.push(0, 0, 0, .5, .5);
        rig.stamp(HELMET, INKS, HELM_W / 2, 24.4);
        rig.pop();

        if(back){
            /* затылок: забрала не видно */
            rig.poly([-4.4, -6.8, 5.6, -6.8, 5.9, -2.6, 3.6, -.6, -3.2, -.6, -4.7, -2.6], STEEL, {v:.42, cyl:[0, 6]});
            rig.hair(.4, -6.6, .4, -1, STEEL, .1);
        }else{
            for(const x of [-.6, 3]){
                rig.next(R.F_FLAT);
                box(rig, x, -5.4, 2, 3, RAGE, .6);
                rig.pip(x + .3, -5, WHITE, .95, 2);
            }
        }

        rig.pop();
        rig.pop();

        cape(true);
        plume(true);
        rig.next();
        rig.ball(0, -23.6, 1.6, 1.2, GOLD);
        arm(a + Math.PI, true, false);
        arm(a, true, true);
        rig.pop();
        rig.glow(Math.cos(a) * 30, -11 + Math.sin(a) * 30 * F - hop, 9, "#ff7a3c", .5);
    }

    topSword(rig, s, x, y, dx, dy){
        rig.push(x, y, Math.atan2(dy, dx), Math.max(.4, Math.hypot(dx, dy)), 1);
        sword(rig, s.sword, this.t);
        rig.pop();
    }

    /* меч в кулаке: угол — экранный, поэтому разворот корпуса его не сплющивает */
    blow0(rig, s, hand, side){
        const p = this.p, at = rig.at(hand[0], hand[1]);

        this.grip = {x:at[0], y:at[1] - p.toss, a:p.ww + p.rot * side};
        this.loose(rig, s, Object.assign({len:p.len || 1, f:side}, this.grip), true);
    }

    loose(rig, s, o, held){
        const keep = rig.m;

        rig.m = [rig.den, 0, 0, rig.den, rig.ox + .5, rig.oy + .5];

        /* всё, что ниже земли, скрыто: клинок действительно в ней */
        if(held ? this.p.stuck : this.prop.k > CATCH){
            const y0 = held ? .5 : this.prop.y - (s.wy || 0);

            rig.clip = (x, y) => y < y0;
        }

        rig.push(o.x, o.y, o.a, o.len, o.f < 0 ? -1 : 1);
        sword(rig, s.sword, this.t);
        rig.pop();
        rig.clip = null;
        rig.m = keep;
    }

    /* гибель: меч выпал из руки — кувырок и звон о землю */
    dropped(rig, s){
        const p = this.p;
        const k = part(Math.max(0, p.dropT), .04, .5);
        const x = 7 + ease.out(k) * 6, y = -12 + k * k * 11 - ease.bump(part(p.dropT, .5, .72)) * 2;

        rig.push(x, y, mix(-1.2, .06, ease.in(k)) + ease.bump(part(p.dropT, .5, .72)) * .2);
        sword(rig, s.sword, this.t);
        rig.pop();
    }

    /* ---------- глаза: ноль — шея, прорезь y -6…-2 ---------- */
    eyes(rig, s){
        const M = s.mood, t = this.t, p = this.p;
        const low = s.hp <= Math.max(1, s.max * .25);
        const col = low ? HURT : EYE;
        const L = -1.3, Q = 2.9;      /* левый и правый глаз */

        rig.next(R.F_FLAT);

        if(this.ouch < .3 && !(M && M.act === "fall")){
            for(const x of [L - .4, Q]){
                const d = x < 1 ? 1 : -1;

                rig.line(x + (d > 0 ? 0 : 2), -5, x + 1, -3.9, col, .7);
                rig.line(x + 1, -3.9, x + (d > 0 ? 0 : 2), -2.8, col, .7);
            }
            return;
        }

        const e = M ? M.eyes : "";
        const et = M ? M.et || 0 : 0;

        if(e === "hidden")return;

        if(e === "closed"){
            box(rig, L - .3, -3.4, 2.6, .9, col, .2);
            box(rig, Q - .3, -3.4, 2.6, .9, col, .2);
            return;
        }

        if(e === "sleepy"){
            const shut = t % 2.6 < .3;

            for(const x of [L, Q])box(rig, x, shut ? -3.2 : -4, 2, shut ? .9 : 1.7, col, .3);
            return;
        }

        if(e === "happy"){
            for(const x of [L - .5, Q - .5]){
                rig.line(x, -3, x + 1.4, -4.6, col, .9);
                rig.line(x + 1.4, -4.6, x + 2.8, -3, col, .5);
            }
            return;
        }

        if(e === "sad"){
            for(const x of [L, Q])box(rig, x, -4.2, 2, 2, col, .35);
            box(rig, L, -4.4, 1, 1, VOID, .6);
            box(rig, Q + 1.1, -4.4, 1, 1, VOID, .6);
            return;
        }

        if(e === "wide" || e === "shock"){
            /* те же жёлтые глаза: замерли, дрожат, вздёрнуты. Всё остальное — пот и поза */
            const shock = e === "shock";
            const jit = shock ? Math.round(Math.sin(t * 43)) * .5 : 0;

            for(const x of [L + jit, Q + jit]){
                box(rig, x, shock ? -5.2 : -5.7, 2, shock ? 2.3 : 3.2, col, .45);
                rig.dot(x + .4, shock ? -4.6 : -5, col, .95);
            }

            return;
        }

        if(e === "stars"){
            /* восторг: прищур и искры в самих глазах */
            const on = Math.sin(et * 11) > 0;

            for(const x of [L - .5, Q - .5]){
                rig.line(x, -3, x + 1.4, -4.8, col, .95);
                rig.line(x + 1.4, -4.8, x + 2.8, -3, col, .6);
            }

            rig.dot((on ? L : Q) + .9, -4.8, STAR, .95);
            return;
        }

        if(e === "angry" || this.atk || s.block > 0){
            box(rig, L, -4.2, 2, 1.9, col, .6);
            box(rig, Q, -4.2, 2, 1.9, col, .6);
            rig.line(L - .6, -5.2, L + 2, -4.2, VOID, .2);
            rig.line(Q + 2.2, -5.2, Q, -4.2, VOID, .2);
            return;
        }

        if(s.dash > 0){
            box(rig, L - 1, -3.9, 3, 1, col, .8);
            box(rig, Q - .4, -3.9, 3, 1, col, .8);
            return;
        }

        const blink = (t + Math.sin(t * .37) * .42) % 3.9 < .11;
        const aim = Math.sin(s.aim);
        const oy = aim < -.55 ? -.6 : aim > .6 ? .5 : 0;
        const ox = clamp(p.hdx, -.8, .8);

        for(const x of [L + ox, Q + ox]){
            if(blink)box(rig, x, -3.7, 2, .9, col, .4);
            else{
                box(rig, x, -5.4 + oy, 2, 3.1, col, .45);
                rig.dot(x + .4, -4.8 + oy, col, .95);
            }
        }
    }

    extras(rig, s){
        const M = s.mood, p = this.p, t = this.t;

        if(!M)return;

        if(M.icon)X.sign(rig, M.icon, p.hx * .6 + p.hdx, p.y - 25 - (M.icon === "!" ? 1 : 0), M.it || 0);

        rig.next(R.F_FLAT);

        /* звёздочки вокруг шлема */
        if(M.eyes === "stars"){
            for(let i = 0; i < 5; i++){
                const q = (M.et * .9 + i * .2) % 1, a = i * 2.4 + Math.floor(M.et * .9 + i * .2) * 1.7, r = 10 + q * 9;
                const x = Math.cos(a) * r, y = -15 + Math.sin(a) * r * .8 - q * 4, z = Math.sin(q * PI) * 2;

                rig.line(x - z, y, x + z, y, STAR, .5);
                rig.line(x, y - z, x, y + z, STAR, .5);
                rig.dot(x, y, STAR, .95);
            }
        }

        if(p.spark >= 0){
            const z = 3 - p.spark * 9;

            if(z > 0){
                rig.line(7 - z, -21, 7 + z, -21, WHITE, .8);
                rig.line(7, -21 - z, 7, -21 + z, WHITE, .8);
            }
        }

        if(p.shine){
            const w = SWORDS[s.sword] || SWORDS[0];
            const tip = this.spot(p.nx + Math.cos(p.wa) * (w.len + 4), p.ny + Math.sin(p.wa) * (w.len + 4));
            const g = (p.shine * 1.4) % 1;

            for(let i = 0; i < 8; i++){
                const a = i / 8 * TAU + p.shine * .8, r = 4 + g * 12;

                rig.dot(tip[0] + Math.cos(a) * r, tip[1] + Math.sin(a) * r, STAR, 1 - g);
            }

            const z = 3 + Math.sin(p.shine * 12);

            rig.line(tip[0] - z, tip[1], tip[0] + z, tip[1], STAR, .9);
            rig.line(tip[0], tip[1] - z, tip[0], tip[1] + z, STAR, .9);
        }

        /* пыль из-под воткнутого клинка */
        for(const q of this.puffs)rig.dot((q.x - (s.wx || 0)) * (this.turn < 0 ? -1 : 1), q.y - (s.wy || 0), MIST, 1 - q.t / q.max, q.t < .14 ? 2 : 1);

        /* пар из забрала */
        const g = Math.max(M.pant || 0, (M.cold || 0) * .8);

        if(g > .05){
            const c = (t * (M.pant > .3 ? 1.02 : .42)) % 1;

            for(let i = 0; i < 3; i++){
                const q = c * 1.4 - i * .18;

                if(q > 0 && q < 1)rig.dot(8 + q * 8, -12 - q * 4 + i * 1.4, MIST, 1 - q, q < .5 ? 2 : 1);
            }
        }

        this.sweat(rig, M);
    }

    /* ---------- пот: главный язык рыцаря ----------
       испуг — брызги во все стороны и крупные капли по шлему,
       тревога, жара и усталость — одна ленивая капля */
    sweat(rig, M){
        const p = this.p, t = this.t, et = M.et || 0;
        const x0 = p.hx + p.hdx, y0 = p.y + p.hy + 6 + p.hdy;
        const bead = (x, y, r, a) => {
            rig.push(x, y, a || 0);
            rig.next();
            rig.poly([-r * .85, -r * .2, 0, -r * 2.6, r * .85, -r * .2], TEAR, {v:.5});
            rig.ball(0, 0, r, r, TEAR);
            if(r > 1.2)rig.dot(-r * .4, -r * .2, WHITE, .95);
            rig.pop();
        };

        /* брызги в миг испуга */
        if(M.eyes === "shock" && et < .62){
            const k = ease.out(et / .62);

            for(let i = 0; i < 6; i++){
                const a = -PI * (.1 + i * .16), r = 10 + k * (7 + (i % 2) * 5);

                bead(x0 + Math.cos(a) * r, y0 - 17 + Math.sin(a) * r * .8 + k * k * 9, (i % 2 ? 1.4 : 1.8) * Math.min(1, (1 - et / .62) * 2.6), a + PI / 2);
            }
        }

        const wet = Math.max(this.fear, M.pant || 0, M.heat || 0);

        if(wet < .08)return;

        /* капля набухает у виска, срывается и катится вдоль шлема: снаружи
           силуэта, чтобы её было видно и на светлой стали */
        const roll = (shift, dir, speed, r) => {
            const q = (t * speed + shift) % 1;

            if(q > .93)return;

            const grow = ease.out(Math.min(1, q / .24)) * Math.min(1, (.93 - q) * 9), run = ease.in(part(q, .26, .93));
            const at = this.crown(dir * (8.4 + Math.sin(Math.min(1, run * 1.6) * PI / 2) * 1.2), -8.4 + run * 11);

            bead(at[0], at[1], r * grow, 0);
        };

        roll(0, -1, .5 + wet * .3, 2.1);
        if(this.fear > .3)roll(.5, 1, .74, 1.9);
        if(this.fear > .75)roll(.27, -1, .9, 1.5);
    }

    /* собрать кадр целиком и положить на холст */
    render(ctx, s){
        this.paint(s);

        const flash = this.ouch < .1 ? .62 * (1 - this.ouch / .1) : this.parry < .12 ? .4 * (1 - this.parry / .12) : 0;
        const look = {
            outline:"#0b0f20", rim:"#eaf6ff", rimK:.1, back:s.back || "#7fb2e8", backK:.14, flash,
            melt:this.p.fade ? this.p.fade * 1.02 : 0, meltCol:"#ffb45a"
        };

        this.sheet.bake(look);

        /* полпикселя игры — целый пиксель экрана: движение плавнее и без дрожи */
        const x = Math.round(s.x * 2) / 2, y = Math.round(s.y * 2) / 2;
        const top = s.whirl > .06;

        if(top)this.vortex(ctx, x, y, s.whirl, false);

        if(!s.aloft && !s.air && !(s.dive && !s.castle)){
            const h = clamp(-(this.p.y) / 14, 0, .7);

            X.shadow(ctx, x, y, 8 * (1 - h * .5), (.44 - h * .2) * (1 - this.p.fade));
        }

        /* рывок: силуэты по пройденному пути */
        for(const g of this.echo){
            const c = s.project ? s.project(g.x, g.y, 0) : null;

            if(!c)continue;

            ctx.save();
            ctx.globalAlpha *= clamp(g.life / .2, 0, 1) * .34;
            ctx.globalCompositeOperation = "lighter";
            this.sheet.stamp(ctx, c.x, c.y);
            ctx.restore();
        }

        ctx.save();
        ctx.imageSmoothingEnabled = false;

        if(s.inv > 0 && !s.block && !top && !(root.ArtsBackTheatre && root.ArtsBackTheatre.active) && Math.floor(this.t * 16) % 2)ctx.globalAlpha *= .72;

        this.sheet.stamp(ctx, x, y);
        ctx.restore();
        if(top)this.vortex(ctx, x, y, s.whirl, true);
        else this.smears.draw(ctx, x + s.face * 2, y - 10 + this.p.y);
    }

    /* вихрь клинка: кольца разной высоты, как у юлы; дальняя половина за телом */
    vortex(ctx, x, y, power, front){
        const W = 184, H = 132, cx = W / 2, cy = 104;

        if(!this.gale){
            const c = document.createElement("canvas");

            c.width = W;
            c.height = H;
            this.gale = {c, q:c.getContext("2d"), d:new Uint32Array(W * H), at:-1};
            this.gale.i = new ImageData(new Uint8ClampedArray(this.gale.d.buffer), W, H);
        }

        const G = this.gale;

        if(G.at !== this.t || G.front !== front){
            galePaint(G.d, W, H, cx, cy, this.top, power, front, this.t);
            G.q.putImageData(G.i, 0, 0);
            G.at = this.t;
            G.front = front;
        }

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(G.c, x - cx / 2, y - cy / 2, W / 2, H / 2);
        ctx.restore();
    }
}

root.ArtsBackKnightBody = {galePaint, KnightBody, sword, SWORDS, BLOWS, WIND, STRIKE, REST, STEEL, GOLD, hero:null, clock:0};

if(typeof module === "object" && module && module.exports)module.exports = root.ArtsBackKnightBody;

/* ============================================================
   ПОДКЛЮЧЕНИЕ К ДВИЖКУ
   ============================================================ */

const E = root.ArtsBackEngine2;
const record = E && E.modules && E.modules.get("KnightRenderer");

if(!record)return;

const older = record.module;
const bodies = new WeakMap();
const hero = new KnightBody();
let failed = 0;

root.ArtsBackKnightBody.hero = hero;

function drive(ctx, d, p){
    const M = d.mood || null;
    const scene = Boolean(d.scene);
    let b = hero;

    if(scene){
        b = bodies.get(d.scene);
        if(!b)bodies.set(d.scene, b = new KnightBody());
    }

    /* во время сцен часы аниматора стоят, но рыцарь продолжает жить */
    const now = p.time + (scene ? 0 : root.ArtsBackKnightBody.clock);
    let dt = b.last === null ? 0 : now - b.last;

    /* один и тот же кадр могут рисовать дважды; после паузы время не проматываем */
    if(dt < 0 || dt > .25)dt = dt < 0 ? 0 : .016;
    dt = Math.min(dt, .05);
    b.last = now;

    let vx = 0, vy = 0;

    if(dt > 0){
        if(b.wx !== undefined && Math.abs(d.worldX - b.wx) < 60 && Math.abs(d.worldY - b.wy) < 60){
            vx = (d.worldX - b.wx) / dt;
            vy = (d.worldY - b.wy) / dt * (d.castle ? 1 : 0);
        }

        b.wx = d.worldX;
        b.wy = d.worldY;
    }

    /* клинок вниз — только у падающего удара; обычный прыжок свободен */
    const dive = d.jumping ? {k:d.jumpT || 0} : d.strike > 0 ? {k:d.strike} : null;

    if(dive)b.plunge = .3;
    else b.plunge = Math.max(0, (b.plunge || 0) - dt);

    const s = {
        x:d.x, y:d.y, wx:d.worldX, wy:d.worldY, face:d.facing || 1, aim:d.angle || 0,
        vx, vy:d.castle ? vy : Number(d.vy) || 0,
        air:Boolean(d.air), dive, plant:!dive && b.plunge > 0 ? b.plunge / .3 : 0,
        dash:d.dash || 0, dashX:d.dashX === undefined ? 1 : d.dashX,
        hurt:p.hurt || 0, inv:d.inv || 0, block:d.block || 0,
        hp:d.hp, max:d.max, sword:d.sword | 0, mood:M,
        idle:p.idle || 0, count:p.attackCount || 0, threat:Boolean(d.threat),
        whirl:M && M.whirl || (scene ? 0 : root.ArtsBackRage ? root.ArtsBackRage.power : 0),
        scene, castle:Boolean(d.castle), aloft:d.aloft, project:d.project, back:d.back
    };

    if(dt > 0){
        b.update(dt, s);

        for(const g of b.echo)g.life -= dt;
        b.echo = b.echo.filter(g => g.life > 0);

        if((s.dash > 0 || s.dive && s.dive.k > .5) && !scene && E.config.afterImages){
            b.echoT = (b.echoT || 0) - dt;

            if(b.echoT <= 0){
                b.echoT = .028;
                b.echo.push({x:d.worldX, y:d.worldY, life:.2});
            }
        }
    }

    b.render(ctx, s);
}

record.module = {
    draw(ctx, d, p){
        if(failed >= 3 || !ctx || !d || !p || (d.hp <= 0 && !(d.mood && d.mood.act === "fall")))return older.draw(ctx, d, p);

        ctx.save();

        try{
            drive(ctx, d, p);
            failed = 0;
        }catch(error){
            failed++;
            console.warn("[KNIGHT 0.26]", error);
            ctx.restore();
            return older.draw(ctx, d, p);
        }

        ctx.restore();

        return true;
    }
};

/* старые следы рывка рисовали прежнего рыцаря — теперь их рисует render() */
if(typeof update === "function"){
    const updateBefore = update;

    update = function(){
        const result = updateBefore.apply(this, arguments);

        try{
            if(failed < 3 && !form011){
                if(effects.some(e => e.type === "ghost"))effects = effects.filter(e => e.type !== "ghost");
                afterImages09.length = 0;
            }
        }catch(error){}

        return result;
    };
}

record.version = "0.26-CHIBI";
console.info("[KNIGHT 0.26] рыцарь на общем скелете");

})(typeof window !== "undefined" ? window : globalThis);
