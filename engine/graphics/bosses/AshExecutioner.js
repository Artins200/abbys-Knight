/* ============================================================
   БОСС 2 — ПАЛАЧ ПЕПЛА
   Ходячая печь в чёрном железе: в животе за решёткой горит топка,
   по латам ползут трещины лавы, из шлема бьёт огненная грива.
   Секира с раскалённой кромкой лежит на плече. Во второй фазе
   железо раскаляется, грива и топка разгораются.
   ============================================================ */
;(function ashExecutioner023(root){

"use strict";

const R = root.ArtsBackPixelRig;
const B = root.ArtsBackBosses;
const {material, Cloth, ik, mix, hash, noise} = R;
const {spin, foot, track, swoosh, motes, gather, shock} = B.parts;

const IRON = material(["#0b090e", "#1b1820", "#302a35", "#4e4650", "#7c717b", "#bdb0b2"], {metal:true});
const HOTIRON = material(["#170608", "#3a0f0e", "#6e1c12", "#a83618", "#e0682a", "#ffb765"], {metal:true});
const BRASS = material(["#25120d", "#4f2816", "#874a1f", "#bd7a2e", "#eab052", "#ffe29a"], {metal:true});
const CLOTH = material(["#1c080b", "#3b0f14", "#651a1d", "#92302a", "#bd5138"]);
const HORN = material(["#2e211f", "#6b5140", "#a98a65", "#dcc497", "#fff3d2"]);
const WOOD = material(["#150d0c", "#2f1c16", "#523324", "#7d5337"]);
const LAVA = material(["#6b1206", "#c9320a", "#ff6f16", "#ffb52e", "#ffe98a", "#fffbe6"], {glow:true});
const DARK = material(["#060507", "#0f0b0f"]);

const HELM = [
    "..iIIIIIIi..",
    ".iIlLLIIIIi.",
    "iIlLLIIIIIIi",
    "iILLIIIIIIIi",
    "iBBBBBBBBBBB",
    "iIkeeekeeekI",
    "iIkeEekeEekI",
    "iIIkkIIIkkIi",
    "iIIIIILIIIi.",
    ".iIkIkLkIkI.",
    ".iIkekekekI.",
    ".iIkekekekI.",
    "..iIkIkIkIi.",
    "..iiIIIIIi..",
    "....iiii...."
];

const MAP = {
    i:[IRON, .1], I:[IRON, .42], l:[IRON, .66], L:[IRON, .9],
    B:[BRASS, .7], k:[DARK, .1]
};

const HAFT = 30;

function pose(a, E){
    const t = a.t, k = a.k, v = a.variant;
    const breath = Math.sin(t * 1.6);

    /* покой: секира на плече, вторая рука сжата */
    const p = {
        x:0, hip:-21 + breath * .5, lean:.1 + breath * .012, head:.02 - breath * .02, chest:breath,
        hx:-4, hy:-36 + breath * .5, wa:-2.38, back:1, two:0, ox:18, oy:-19 + breath * .6,
        lx:-9, ly:0, rx:9, ry:0, stomp:0
    };

    if(a.mode === "walk"){
        const m = a.move;
        const near = foot(a.walk * .88, 8, 6), far = foot(a.walk * .88 + Math.PI, 8, 6);
        const bob = Math.abs(Math.cos(a.walk * .88));

        p.lx = mix(p.lx, -3 + near[0], m);
        p.ly = near[1] * m;
        p.rx = mix(p.rx, 4 + far[0], m);
        p.ry = far[1] * m;
        p.hip = mix(p.hip, -22.5 + bob * 2.6, m);
        p.lean = mix(p.lean, .16 + Math.sin(a.walk * .88) * .05, m);
        p.ox = mix(p.ox, 15 - Math.sin(a.walk * .88) * 6, m);
        p.oy = mix(p.oy, -20 + bob * 1.5, m);
        p.hy += bob * 1.2 * m;
    }

    if(a.mode === "windup"){
        const w = E.out(Math.min(1, k * 1.4)), s = k > .7 ? Math.sin(t * 62) * .6 : 0;

        if(v === 0)Object.assign(p, {hx:-5 + s, hy:mix(-34, -54, w), wa:mix(-2, -2.5, w), back:0, two:1, hip:-22, lean:-.22 * w, head:-.1, lx:-11, rx:11});
        else if(v === 1)Object.assign(p, {hx:-14 + s, hy:-27, wa:mix(-2.6, -3.35, w), back:0, two:1, hip:-17, lean:-.05 * w, lx:-13, rx:11});
        else Object.assign(p, {x:-4 * w + s, hx:-6, hy:-28, wa:-2.3, ox:13, oy:-32, hip:-16, lean:.34 * w, head:-.15, lx:-14, rx:9, ry:-5 * w});
    }

    if(a.mode === "strike"){
        if(v === 0)Object.assign(p, {x:6, hx:19, hy:-19, wa:.06, back:0, two:1, hip:-14, lean:.52, head:-.12, lx:-14, rx:17});
        else if(v === 1)Object.assign(p, {x:5, hx:21, hy:-28, wa:.42, back:0, two:1, hip:-17, lean:.28, lx:-14, rx:15});
        else Object.assign(p, {x:12, hx:-8, hy:-26, wa:-2.5, ox:20, oy:-34, hip:-17, lean:.6, head:-.35, lx:-18, rx:16});

        p.stomp = 1;
    }

    if(a.mode === "cast"){
        if(v === 2)Object.assign(p, {x:9, hx:-8, hy:-26, wa:-2.5, ox:20, oy:-34, hip:-17, lean:.55, head:-.3, lx:-17, rx:15});
        else if(v === 1)Object.assign(p, {hx:19, hy:-32, wa:.1, back:0, two:1, hip:-18, lean:.2, lx:-12, rx:13});
        else Object.assign(p, {hx:16, hy:-41, wa:1.5, back:0, two:1, hip:-17, lean:.24, head:.05, lx:-12, rx:13, stomp:1});
    }

    if(a.mode === "rush")Object.assign(p, {x:5, hx:-9, hy:-27, wa:-2.7, ox:20, oy:-32, hip:-17, lean:.55, head:-.3, lx:-16, rx:15});
    if(a.mode === "dodge")Object.assign(p, {x:-3, hx:-3, hy:-30, wa:-2.2, ox:17, oy:-34, hip:-16, lean:-.16, lx:-13, rx:6, ry:-3});

    if(a.mode === "weak"){
        const pant = Math.sin(t * 5.2);

        /* опирается на секиру, топка распахнута */
        Object.assign(p, {hx:17, hy:-41 + pant * .5, wa:1.54, back:0, two:1, hip:-16 + pant * .9, lean:.34 + pant * .02, head:.2, lx:-12, rx:9});
    }

    if(a.mode === "roar"){
        const w = E.bump(Math.min(1, k * 1.1)), s = Math.sin(t * 50) * w * .9;

        Object.assign(p, {x:s, hx:-18, hy:-40, wa:-2.05, back:0, ox:26, oy:-40, hip:-19, lean:-.26 * w, head:-.42 * w, lx:-13, rx:14, stomp:1});
    }

    if(a.mode === "intro"){
        const w = E.io(Math.min(1, k * 1.25));

        Object.assign(p, {hip:mix(-12, -21, w), lean:mix(.62, .1, w), head:mix(.4, 0, w), hx:mix(15, -4, w), hy:mix(-20, -36, w), wa:mix(1.4, -2.38, w), back:w > .75 ? 1 : 0, two:w < .5 ? 1 : 0});
    }

    if(a.mode === "death"){
        const w = E.io(Math.min(1, k * 2.4));

        Object.assign(p, {hx:mix(4, 20, w), hy:mix(-32, -15, w), wa:mix(-1, .04, w), back:0, ox:mix(18, 17, w), oy:mix(-26, -3, w), hip:mix(-20, -10, w), lean:mix(-.1, .75, w), head:.35 * w, lx:-15, rx:9});
    }

    p.lean -= a.flinch * .07;
    p.head -= a.flinch * .16;

    return p;
}

function bones(p){
    const c = p.chest * .4;
    const S = (x, y) => spin(p.x, p.hip, p.lean, x, y);

    return {S, near:S(-13.5, -20 - c), far:S(13, -19 - c), neck:S(6, -25 - c), core:S(1, -10.5)};
}

function step(a, dt, px, py){
    const p = a.pose, b = bones(p), s = a.sim;

    if(!s.cape){
        s.cape = new Cloth(6, 7, (q, r) => [(q - 2.5) * r * .5 - r * .9, r * 5], {stiff:.09, wind:.05});
        s.apron = new Cloth(4, 6, (q, r) => [(q - 1.5) * r * .4, r * 3.1], {stiff:.13, wind:.03});
    }

    const cape = [], apron = [];

    for(let q = 0; q < 6; q++)cape.push(...b.S(-14 + q * 4.6, -18));
    for(let q = 0; q < 4; q++)apron.push(...b.S(-6 + q * 4.6, 1));

    s.cape.step(dt, cape, px, py, a.t);
    s.apron.step(dt, apron, px, py, a.t);

    const c = Math.cos(p.wa), n = Math.sin(p.wa);

    track(
        a,
        [p.hx + c * 14, p.hy + n * 14],
        [p.hx + c * (HAFT + 7), p.hy + n * (HAFT + 7)],
        (a.mode === "strike" && a.variant < 2 && a.k < .45) || (a.mode === "cast" && a.variant < 2 && a.k < .35)
    );
}

function leg(rig, hx, hy, fx, fy, dim, hot){
    const [kx, ky, ax, ay] = ik(hx, hy, fx, fy - 4, 9.8, 9.8, -1);

    rig.shift = dim;
    rig.next();
    rig.limb(hx, hy, 6.4, kx, ky, 5, IRON);
    rig.next();
    rig.limb(kx, ky, 4.8, ax, ay, 3.6, IRON);
    rig.poly([kx - 1, ky + 3, kx + 1, ky + 6, kx, ay - 1, kx - 1, ay - 2], LAVA, {v:.35 + hot * .4});
    rig.next();
    rig.poly([ax - 5, ay - 2, ax + 4, ay - 2, ax + 9, fy - 3, ax + 9.5, fy, ax - 5.5, fy], IRON, {v:.42, bevel:1.5, power:.5});
    rig.line(ax - 4, fy - 1, ax + 8, fy - 1, BRASS, .4);
    rig.next();
    rig.ball(kx + 1, ky, 4.6, 4.4, IRON);
    rig.poly([kx + 1, ky - 2, kx + 7, ky - 4, kx + 4, ky + 1], HORN, {v:.7});
    rig.shift = 0;
}

function arm(rig, S, hx, hy, bend, dim, hot){
    const [ex, ey, x, y] = ik(S[0], S[1], hx, hy, 12.5, 12.5, bend);

    rig.shift = dim;
    rig.next();
    rig.limb(S[0], S[1], 5.6, ex, ey, 4.8, IRON);
    rig.next();
    rig.limb(ex, ey, 4.6, mix(ex, x, .85), mix(ey, y, .85), 4.8, IRON);
    rig.line(mix(ex, x, .25), mix(ey, y, .25), mix(ex, x, .6), mix(ey, y, .6), LAVA, .3 + hot * .5);

    /* браслет */
    const nx = -(y - ey) / 12.5, ny = (x - ex) / 12.5;

    rig.line(mix(ex, x, .72) + nx * 4, mix(ey, y, .72) + ny * 4, mix(ex, x, .72) - nx * 4, mix(ey, y, .72) - ny * 4, BRASS, .75);
    rig.next();
    rig.ball(x, y, 4.4, 4, IRON);
    rig.dot(x - 2, y - 2, IRON, .95);
    rig.shift = 0;
}

function pauldron(rig, S, lean, size, dim, a, hot){
    rig.push(S[0], S[1], lean, size);
    rig.shift = dim;

    /* шипы */
    for(const q of [[-9, -6, -15, -14, -4, -9], [-3, -9, -4, -18, 3, -9]]){
        rig.next();
        rig.poly(q, HORN, {v:.62, bevel:1, power:.4});
    }

    rig.next();
    rig.poly([-9, 4, -9, 8, 7, 8, 8, 3], IRON, {v:.4, bevel:1.4, power:.5});
    rig.next();
    rig.poly([-12, 4, -12, -3, -8, -9, -1, -11, 6, -8, 9, -1, 8, 4, 0, 6], IRON, {v:.44, bevel:2.6, power:.5});
    rig.line(-11, 3, 7, 3, BRASS, .35);
    rig.line(-11, 4, 7, 4, BRASS, .8);

    /* трещина лавы */
    const z = .4 + hot * .5 + Math.sin(a.t * 3 + size * 9) * .1;

    rig.line(-7, -5, -3, -2, LAVA, z);
    rig.line(-3, -2, -5, 1, LAVA, z - .1);
    rig.line(-3, -2, 2, -3, LAVA, z - .15);
    rig.shift = 0;
    rig.pop();
}

function flame(rig, x, y, h, w, lean, t, seed, dim){
    /* язык пламени: три вложенные капли */
    for(let q = 0; q < 3; q++){
        const k = 1 - q * .3;
        const s = Math.sin(t * 9 + seed * 2.3) * 2 + Math.sin(t * 15 + seed) * 1;
        const hh = h * k * (.82 + Math.sin(t * 11 + seed * 1.7) * .18);
        const ww = w * k;

        rig.poly([
            x - ww, y, x - ww * .9, y - hh * .35,
            x + lean * hh * .5 + s * .4, y - hh * .7,
            x + lean * hh + s, y - hh,
            x + lean * hh * .4 + ww * .7, y - hh * .5,
            x + ww, y - hh * .15, x + ww * .8, y
        ], LAVA, {v:.12 + q * .26 - dim});
    }
}

function axe(rig, a, p, hot){
    rig.push(p.hx, p.hy, p.wa);

    rig.next();
    rig.limb(-13, 0, 1.6, HAFT + 6, 0, 1.6, WOOD);

    for(let i = 0; i < 4; i++)rig.line(-9 + i * 4, -1, -8 + i * 4, 1, BRASS, .6);

    rig.next();
    rig.ball(-14, 0, 2.6, 2.4, BRASS);

    /* обратный шип */
    rig.next();
    rig.poly([HAFT - 5, -1, HAFT - 1, -9, HAFT + 1, -1], IRON, {v:.6, bevel:1.2, power:.5});

    /* полотно: полумесяц */
    rig.next();
    rig.poly([
        HAFT - 6, 1, HAFT - 13, 10, HAFT - 11, 15, HAFT - 4, 18.5, HAFT + 4, 18,
        HAFT + 11, 13.5, HAFT + 13, 8, HAFT + 6, 5, HAFT + 4, 1
    ], IRON, {v:.52, bevel:2, power:.45});

    /* раскалённая кромка */
    const e = [HAFT - 13, 10, HAFT - 11, 15, HAFT - 4, 18.5, HAFT + 4, 18, HAFT + 11, 13.5, HAFT + 13, 8];

    for(let q = 0; q < 2; q++){
        rig.flags = R.F_FLAT;

        for(let i = 0; i < 5; i++){
            const u = q * 1.3;

            rig.line(e[i * 2] * 1 + (HAFT - e[i * 2]) * u * .06, e[i * 2 + 1] - u, e[i * 2 + 2] + (HAFT - e[i * 2 + 2]) * u * .06, e[i * 2 + 3] - u, LAVA, (q ? .42 : .72) + hot * .3 + Math.sin(a.t * 5 + i) * .08);
        }
    }

    /* руна и обойма */
    rig.line(HAFT - 3, 6, HAFT + 1, 12, LAVA, .4 + hot * .5);
    rig.line(HAFT + 1, 12, HAFT + 4, 7, LAVA, .4 + hot * .5);
    rig.next();
    rig.poly([HAFT - 6, -2.4, HAFT + 5, -2.4, HAFT + 5, 2.4, HAFT - 6, 2.4], BRASS, {v:.5, bevel:1.2, power:.5});
    rig.next();
    rig.poly([HAFT + 5, -2, HAFT + 12, 0, HAFT + 5, 2], HORN, {v:.7});

    rig.glow(HAFT, 12, 17 + hot * 14, "#ff6a1c", .26 + hot * .5);
    rig.pop();
}

function draw(rig, a, p, E){
    const b = bones(p), s = a.sim;
    const hot = Math.min(1, a.power * .9 + a.fury * .35 + a.weak * .3);
    const metal = a.fury > .5 ? HOTIRON : IRON;
    const H = spin(b.neck[0], b.neck[1], p.lean + p.head, 0, -8);
    const run = Math.min(1.3, a.move * .8 + (a.mode === "rush" || a.mode === "strike" ? .8 : 0));

    /* трубы на спине */
    for(const q of [[-10, -21, -15, -36, 3], [-4, -23, -7, -40, 3.2]]){
        const u = b.S(q[0], q[1]), w = b.S(q[2], q[3]);

        rig.shift = -.12;
        rig.next();
        rig.limb(u[0], u[1], q[4], w[0], w[1], q[4] - .4, IRON);
        rig.next();
        rig.ball(w[0], w[1], q[4] + .8, 1.8, BRASS);
        rig.ball(w[0], w[1], q[4] - .6, 1, LAVA);
        rig.shift = 0;

        /* дым и искры */
        rig.next(R.F_FLAT);

        for(let i = 0; i < 6; i++){
            const k = (a.t * .7 + i / 6 + q[0] * .1) % 1;

            rig.alpha = (1 - k) * .5;
            rig.ball(w[0] - k * (7 + run * 10) + Math.sin(k * 7 + i) * 2, w[1] - 3 - k * 17, 1.6 + k * 2.6, 1.4 + k * 2.2, IRON);
        }

        rig.alpha = 1;
        rig.glow(w[0], w[1] - 2, 9, "#ff6a1c", .35 + hot * .4);
    }

    /* рваный плащ с тлеющим краем */
    rig.next();
    rig.mesh(s.cape.p, 6, 7, CLOTH, (u, v) => .42 + Math.sin(u * 14 + v * 2.5) * .24 - v * .12,
        (u, v) => v > .84 + Math.sin(u * 27) * .12);
    rig.flags = R.F_FLAT;
    rig.mesh(s.cape.p, 6, 7, LAVA, (u, v) => .25 + noise(u * 9, a.t * 1.6) * .6,
        (u, v) => v > .84 + Math.sin(u * 27) * .12 || v < .79 + Math.sin(u * 27) * .12);

    if(p.back > .5)axe(rig, a, p, hot);

    leg(rig, p.x + 6, p.hip, p.x + p.rx, p.ry, -.14, hot);

    const mid = p.two > .5;
    const off = mid ? [p.hx + Math.cos(p.wa) * 11, p.hy + Math.sin(p.wa) * 11] : [p.ox, p.oy];

    if(!mid){
        arm(rig, b.far, off[0], off[1], 1, -.1, hot);
        pauldron(rig, b.far, p.lean, .84, -.1, a, hot);
    }

    leg(rig, p.x - 6, p.hip, p.x + p.lx, p.ly, 0, hot);

    /* корпус-печь */
    rig.push(p.x, p.hip, p.lean);

    const c = p.chest * .5;

    rig.next();
    rig.poly([-10, -4, 11, -4, 10, 5, 4, 8, -5, 8, -10, 4], IRON, {v:.36, bevel:1.4, power:.4});
    rig.next();
    rig.poly([-13 - c * .4, -20 - c, -8, -25 - c, 8, -25 - c, 14 + c * .4, -20 - c, 15, -10, 11, -1, 0, 1, -11, -1, -14, -10], metal, {v:.4, cyl:[0, 17], bevel:2.2, power:.35});

    /* заклёпки */
    for(const q of [[-9, -20], [10, -20], [-11, -11], [12, -11], [-8, -3], [9, -3]]){
        rig.dot(q[0], q[1], BRASS, .8, 2);
    }

    /* топка */
    const open = 1 + a.weak * .16 + a.power * .14;
    const beat = .55 + Math.sin(a.t * 4) * .12 + hot * .35;

    rig.next();
    rig.ball(1, -10.5, 9 * open, 8.2 * open, BRASS);
    rig.next();
    rig.ball(1, -10.5, 7.2 * open, 6.6 * open, DARK);
    rig.clip = (() => {
        const o = rig.at(1, -10.5), r = 6.9 * open;

        return (x, y) => (x - o[0]) * (x - o[0]) + (y - o[1]) * (y - o[1]) * 1.15 < r * r;
    })();
    rig.next(R.F_FLAT);
    rig.ball(1, -5 - hot * 2, 7.4 * open, 5 * open, LAVA2(beat - .2));

    for(let i = 0; i < 5; i++){
        flame(rig, -4.5 + i * 2.8, -5, 8 + hot * 6 + (i % 2) * 2, 2.1, 0, a.t, i, -hot * .2);
    }

    rig.clip = null;

    /* решётка */
    for(let i = -1; i <= 1; i++){
        rig.next();
        rig.limb(1 + i * 4, -17, .8, 1 + i * 4, -4, .8, IRON);
    }

    rig.next();
    rig.limb(-6, -10.5, .8, 8, -10.5, .8, IRON);
    rig.glow(1, -10, 21 + hot * 13, "#ff7a22", .42 + hot * .35);

    /* трещины на груди */
    const z = .3 + hot * .6 + Math.sin(a.t * 2.4) * .08;

    rig.flags = R.F_FLAT;
    rig.line(-8, -17, -11, -13, LAVA, z);
    rig.line(-11, -13, -10, -9, LAVA, z - .08);
    rig.line(10, -16, 12, -12, LAVA, z);
    rig.line(12, -12, 10, -7, LAVA, z - .08);
    rig.pop();

    /* фартук палача */
    rig.next();
    rig.mesh(s.apron.p, 4, 6, CLOTH, (u, v) => .5 + Math.sin(u * 9 + a.t * .8) * .2 - v * .1,
        (u, v) => v > .86 + Math.sin(u * 22) * .12);
    rig.flags = R.F_FLAT;
    rig.mesh(s.apron.p, 4, 6, BRASS, () => .62, (u, v) => v > .1 && !(v > .55 && v < .63 && u > .25 && u < .75) && !(u > .44 && u < .56 && v > .4 && v < .75));

    /* цепь на поясе */
    for(let i = 0; i < 7; i++){
        const q = b.S(-9 + i * 3.2, 1 + Math.sin(i / 6 * Math.PI) * 3.4);

        rig.next();
        rig.ball(q[0], q[1], 1.7, 1.3, i % 2 ? BRASS : IRON);
    }

    /* огненная грива */
    const lean = -.35 - run * .7;
    const big = 1 + a.fury * .45 + a.power * .5;

    rig.next(R.F_FLAT);

    for(let i = 0; i < 6; i++){
        const q = spin(H[0], H[1], p.lean + p.head, -6 + i * 1.9, -3 - Math.sin(i / 5 * 3.1) * 3);

        flame(rig, q[0], q[1], (10 + (i % 3) * 3.5) * big, 3.1, lean, a.t, i + 3, 0);
    }

    rig.glow(H[0] - 3, H[1] - 9, 20 * big, "#ff6a1c", .4 + hot * .3);

    /* рога и шлем */
    rig.push(b.neck[0], b.neck[1], p.lean + p.head);
    rig.shift = -.1;
    rig.next();
    rig.tube([4, -9, 10, -11, 14, -16, 14.5, -22], 2.4, .5, HORN);
    rig.shift = 0;
    rig.next();
    MAP.e = [LAVA, .42 + hot * .35 + Math.sin(a.t * 3) * .06];
    MAP.E = [LAVA, .85 + hot * .15];
    rig.stamp(HELM, MAP, 5.5, 13);
    rig.next();
    rig.tube([-6, -9.5, -11.5, -11, -15.5, -15, -16, -21, -13.5, -26], 2.7, .5, HORN);
    rig.line(-10, -13, -9, -9, HORN, .1);
    rig.line(-13, -15, -12, -11, HORN, .1);
    rig.glow(2, -6, 10 + hot * 6, "#ff7a22", .4 + hot * .4);
    rig.pop();

    swoosh(rig, a, LAVA);

    if(p.back <= .5)axe(rig, a, p, hot);

    if(mid){
        arm(rig, b.far, off[0], off[1], 1, -.06, hot);
        pauldron(rig, b.far, p.lean, .84, -.08, a, hot);
    }

    arm(rig, b.near, p.hx, p.hy, p.hx < b.near[0] - 3 ? -1 : 1, -.05, hot);
    pauldron(rig, b.near, p.lean, 1, .02, a, hot);

    /* эффекты */
    if(a.mode === "windup"){
        const x = p.hx + Math.cos(p.wa) * HAFT, y = p.hy + Math.sin(p.wa) * HAFT;

        if(a.variant < 2)gather(rig, a, x, y, LAVA, a.k, 30);
        else gather(rig, a, p.x + 1, p.hip - 10, LAVA, a.k, 30);
    }

    if((a.mode === "strike" && a.variant === 0) || (a.mode === "cast" && a.variant === 0)){
        /* разлом: языки огня бегут вперёд */
        rig.next(R.F_FLAT);

        for(let i = 0; i < 7; i++){
            const g = Math.sin(Math.min(1, Math.max(0, a.k * 2 - i * .13)) * Math.PI);

            if(g > .05)flame(rig, 30 + i * 7, 2, g * (17 + hash(i, 6) * 13), 3.4, .1, a.t, i, 0);
        }

        rig.glow(48, -4, 34, "#ff6a1c", .5 * (1 - a.k));
        shock(rig, 34, a.k * 1.4, LAVA, 34);
    }

    if((a.mode === "strike" && a.variant === 2) || a.mode === "rush" || (a.mode === "cast" && a.variant === 2)){
        rig.next(R.F_FLAT);

        for(let i = 0; i < 7; i++)flame(rig, p.x - 14 - i * 5, 1, 9 + hash(i, 2) * 9 - i, 3, -.7, a.t, i, 0);
    }

    if(a.mode === "roar")shock(rig, 0, a.k * 1.2, LAVA, 60);

    motes(rig, a, LAVA, {n:a.fury > .5 ? 18 : 10, w:52, h:66, speed:.55, sway:4});
}

const cores = [];

function LAVA2(v){
    const i = Math.max(0, Math.min(4, v * 5 | 0));

    if(!cores[i])cores[i] = {ramp:LAVA.ramp.slice(i, i + 2), n:2, metal:false, glow:true, amb:.45, dif:.4, fn:null};

    return cores[i];
}

B.MODELS[2] = {
    key:"ash",
    attacks:3,
    glow:() => "#ff6a1c",
    pose, step, draw, core:a => bones(a.pose).core,
    look:a => ({
        outline:"#0a0608",
        rim:"#ffe0c0", rimK:.2,
        back:"#ff6a1c",
        backK:.34 + a.power * .3 + a.fury * .1,
        meltCol:"#ff8a2a"
    })
};

})(typeof window !== "undefined" ? window : globalThis);
