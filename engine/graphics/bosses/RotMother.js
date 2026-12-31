/* ============================================================
   БОСС 1 — МАТЕРЬ ГНИЛИ
   Костяная маска под огромной шляпкой гриба, тонкий стан, вздутая
   утроба с тлеющими личинками и юбка из корней, на которых она ползёт.
   В покое баюкает светящийся кокон. Во второй фазе шляпка трескается,
   маска раскалывается и показывает пасть.
   ============================================================ */
;(function rotMother023(root){

"use strict";

const R = root.ArtsBackPixelRig;
const B = root.ArtsBackBosses;
const {material, Cloth, ik, mix, TAU, hash} = R;
const {spin, foot, curve, track, swoosh, motes, gather, shock} = B.parts;

const CAP = material(["#270820", "#4f0f36", "#841d4d", "#bb3862", "#e66f86", "#ffb9b4"], {amb:.3, dif:.5});
const GILL = material(["#2a1018", "#5b2a33", "#99605a", "#d6a78c"]);
const MOSS = material(["#0c1410", "#1a2819", "#2e4427", "#4c6a35", "#7a9a48", "#b4cf70"], {amb:.36, dif:.5});
const SAC = material(["#1c1a10", "#3a3a18", "#5f6a24", "#8d9c37", "#c2cf62", "#eef3a6"], {amb:.3, dif:.52});
const ROOT = material(["#120d0e", "#271c1b", "#443129", "#6a503d", "#957a58", "#c4a97c"]);
const MASK = material(["#4a3d38", "#8c7a66", "#cdbd9a", "#f1e7ca", "#fffdf0"]);
const SILK = material(["#4c5a44", "#7f8f6a", "#b5c395", "#e2ebc4"]);
const LIME = material(["#1d5a12", "#52b01e", "#a0ee3c", "#dfff80", "#fcffe4"], {glow:true});
const ACID = material(["#6d7a08", "#b9c814", "#ecff3e", "#fbffa0", "#ffffee"], {glow:true});
const DARK = material(["#07090a", "#101511"]);

const FACE = [
    "..mmMMMMm..",
    ".mMMMLLLMm.",
    ".mMMLLLLLM.",
    "mMkkMLLkkMm",
    "mkkkkLkkkkm",
    "mkekkLkekkm",
    "mMkkMLLkkMm",
    ".mdMMLLMdM.",
    ".mdMkMkMdM.",
    ".mMkkkkkMm.",
    "..mMkkkMm..",
    "..mMMMMm...",
    "...mMMm...."
];

const FACE2 = [
    "..mmMMkMm..",
    ".mMMMLkLMm.",
    ".mMMLkkLLM.",
    "mMkkMLkkkMm",
    "mkkkkkkkkkm",
    "mkekkkkekkm",
    "mMkkkkkkkMm",
    ".mttkttkttm",
    ".kggggggggk",
    ".kggggggggk",
    ".mttkttkttm",
    "..mMMtMMm..",
    "...mMMm...."
];

const MAP = {
    m:[MASK, .2], M:[MASK, .5], L:[MASK, .85],
    k:[DARK, .1], t:[MASK, .95]
};

function pose(a, E){
    const t = a.t, k = a.k, v = a.variant;
    const rock = Math.sin(t * 1.5);

    /* покой: баюкает кокон */
    const p = {
        x:0, y:-1 + Math.sin(t * 1.5 + 1) * .7, lean:.05 + rock * .035, head:.08 + rock * .06,
        hx:15, hy:-30 + rock * .7, ox:21, oy:-33 + rock * .7,
        claw:.1, cap:1, sac:1 + Math.sin(t * 2.2) * .035, cradle:1, reach:0
    };

    if(a.mode === "walk"){
        const m = a.move, s = Math.sin(a.walk);

        p.lean += (.12 + s * .05) * m;
        p.y += Math.abs(Math.cos(a.walk)) * 1.6 * m;
        p.head += Math.sin(a.walk + .8) * .07 * m;
        p.sac += Math.abs(s) * .05 * m;
    }

    if(a.mode === "windup"){
        const w = E.out(Math.min(1, k * 1.5)), s = k > .7 ? Math.sin(t * 55) * .6 : 0;

        p.cradle = 0;

        if(v === 0)Object.assign(p, {hx:-8 + s, hy:mix(-36, -64, w), ox:16 - s, oy:mix(-36, -66, w), claw:1, lean:-.18 * w, head:-.2 * w, y:-3 * w});
        else if(v === 1)Object.assign(p, {hx:-15, hy:-24, ox:19, oy:-24, claw:.7, lean:.12, head:.25 * w, y:5 * w + s, cap:1 - .24 * w, sac:1 + .16 * w});
        else Object.assign(p, {hx:-23 + s, hy:mix(-34, -50, w), ox:18, oy:-30, claw:1, lean:-.2 * w, head:-.05});
    }

    if(a.mode === "strike"){
        p.cradle = 0;

        if(v === 0)Object.assign(p, {x:5, hx:23, hy:-8, ox:31, oy:-10, claw:1, lean:.42, head:-.15, y:3, reach:1});
        else if(v === 1)Object.assign(p, {hx:-21, hy:-44, ox:25, oy:-46, claw:1, lean:-.08, head:-.25, y:-6, cap:1.28, sac:.88});
        else Object.assign(p, {x:5, hx:28, hy:-22, ox:14, oy:-28, claw:1, lean:.32, head:.05});
    }

    if(a.mode === "cast" || a.mode === "channel"){
        const w = E.bump(Math.min(1, k * 1.15));

        p.cradle = 0;

        if(v === 1)Object.assign(p, {hx:9, hy:-22, ox:15, oy:-22, claw:.8, lean:.16, head:.3, sac:1 + w * .28, y:1});
        else Object.assign(p, {hx:-18, hy:-50 - w * 6, ox:24, oy:-52 - w * 6, claw:1, lean:-.1, head:-.22, cap:1 + w * .2, y:-3});
    }

    if(a.mode === "rush")Object.assign(p, {hx:24, hy:-34, ox:28, oy:-38, claw:1, lean:.4, cradle:0});
    if(a.mode === "dodge")Object.assign(p, {hx:14, hy:-38, ox:18, oy:-42, lean:-.28, head:.1, y:5, cap:.8});

    if(a.mode === "weak"){
        const pant = Math.sin(t * 5);

        Object.assign(p, {hx:14, hy:-13, ox:20, oy:-15, claw:.5, lean:.34 + pant * .02, head:.3, y:5 + pant * .7, cap:.93 + pant * .03, sac:1.08 + pant * .06, cradle:0});
    }

    if(a.mode === "roar"){
        const w = E.bump(Math.min(1, k * 1.1)), s = Math.sin(t * 52) * w * .8;

        Object.assign(p, {x:s, hx:-22, hy:-50, ox:28, oy:-52, claw:1, lean:-.24 * w, head:-.36 * w, cap:1 + w * .28, sac:1 + w * .2, y:-6 * w, cradle:0});
    }

    if(a.mode === "intro"){
        const w = E.io(Math.min(1, k * 1.2));

        Object.assign(p, {y:mix(16, -1, w), cap:mix(.55, 1, w), head:mix(.5, .08, w), lean:mix(.4, .05, w), cradle:w});
    }

    if(a.mode === "death"){
        const w = E.io(Math.min(1, k * 2.4));

        Object.assign(p, {y:mix(-4, 14, w), cap:mix(1.2, .6, w), lean:mix(-.2, .5, w), head:mix(-.3, .6, w), hx:mix(-14, 14, w), hy:mix(-50, -6, w), ox:mix(24, 24, w), oy:mix(-50, -6, w), claw:1, sac:mix(1.1, .7, w), cradle:0});
    }

    p.lean -= a.flinch * .1;
    p.cap -= a.flinch * .1;

    return p;
}

function bones(p){
    const px = p.x, py = -21 + p.y;
    const S = (x, y) => spin(px, py, p.lean, x, y);

    return {S, px, py, near:S(-6.5, -19), far:S(7, -19), neck:S(2, -22), core:S(1, -12)};
}

function step(a, dt, px, py){
    const p = a.pose, b = bones(p), s = a.sim;

    if(!s.veil){
        /* мицелий, свисающий из-под шляпки */
        s.veil = new Cloth(9, 6, (q, r) => [(q - 4) * r * .12 - r * .2, r * (q % 2 ? 4.6 : 3.4)], {stiff:.09, wind:.07, speed:1.9});
        s.shawl = new Cloth(5, 7, (q, r) => [(q - 2) * r * .75 - r * .8, r * 4], {stiff:.08, wind:.05});
    }

    const H = spin(b.neck[0], b.neck[1], p.lean + p.head, 0, -12);
    const rim = [], back = [];

    for(let q = 0; q < 9; q++){
        const e = spin(H[0], H[1], p.lean * .5 + p.head, (q - 4) * 4.9, 2 + Math.abs(q - 4) * .2);

        rim.push(e[0], e[1]);
    }

    for(let q = 0; q < 5; q++)back.push(...b.S(-9 + q * 3.6, -20));

    s.veil.step(dt, rim, px, py, a.t);
    s.shawl.step(dt, back, px, py, a.t);

    track(a, [p.hx - 2, p.hy + 9], [p.hx + 5, p.hy - 13], a.mode === "strike" && a.variant === 2 && a.k < .45);
}

function roots(rig, a, p, front){
    const n = 9;

    for(let i = 0; i < n; i++){
        if((i % 2 === 0) !== front)continue;

        const q = i - (n - 1) / 2;
        const g = foot(a.walk * .9 + i * 1.35, 5 * a.move, 5 * a.move);
        const wave = Math.sin(a.t * 1.7 + i * 1.3);
        const x0 = p.x + q * 3.1 - 2, y0 = -15 + p.y;
        const x2 = p.x * .5 + q * 6.6 - 2 + g[0] + wave * 1.2;
        const y2 = g[1] - (front ? 0 : 2) + 1;

        rig.shift = front ? 0 : -.22;
        rig.next();
        rig.tube(curve(x0, y0, x0 + q * 4.6 + wave * 1.6, -11 + p.y * .5 - Math.abs(q) * .4, x2, y2 - 1, 6), 3.4, 1, ROOT);

        /* кончик загибается */
        rig.tube(curve(x2, y2 - 1, x2 + (q < 0 ? -4 : 4), y2, x2 + (q < 0 ? -6 : 6), y2 - 3 - wave, 3), 1.1, .6, ROOT);
    }

    rig.shift = 0;
}

function claw(rig, x, y, ang, open, m, dim){
    rig.push(x, y, ang);
    rig.shift = dim;
    rig.next();
    rig.ball(0, 0, 2.5, 2.3, MOSS);

    for(let i = 0; i < 4; i++){
        const f = (i - 1.5) * mix(.16, .44, open);
        const x1 = Math.cos(f) * 5.4, y1 = Math.sin(f) * 5.4;
        const c = f * .5 + mix(.9, .3, open);

        rig.next();
        rig.limb(0, 0, 1.3, x1, y1, 1, MOSS);
        rig.limb(x1, y1, 1, x1 + Math.cos(c) * 5.5, y1 + Math.sin(c) * 5.5, .55, m);
    }

    rig.shift = 0;
    rig.pop();
}

function arm(rig, S, hx, hy, bend, open, dim, m){
    const [ex, ey, x, y] = ik(S[0], S[1], hx, hy, 15, 16, bend);

    rig.shift = dim;
    rig.next();
    rig.limb(S[0], S[1], 2.7, ex, ey, 1.9, MOSS);
    rig.next();
    rig.limb(ex, ey, 2.1, x, y, 1.6, MOSS);
    rig.next();
    rig.ball(ex, ey, 2.5, 2.4, MOSS);

    /* гриб-трутовик на плече */
    rig.next();
    rig.ball(S[0] - 1.5 * bend, S[1] - 1.6, 5.4, 3.2, CAP, -.25 * bend);
    rig.line(S[0] - 5 * bend, S[1] + .6, S[0] + 3 * bend, S[1] + .8, GILL, .9);

    /* шип на локте */
    rig.poly([ex - 2, ey - 1, ex - 5 * bend, ey - 5, ex + 1, ey - 2], ROOT, {v:.6});
    rig.shift = 0;
    claw(rig, x, y, Math.atan2(y - ey, x - ex), open, open > .6 ? m : MASK, dim);
}

function cap(rig, a, p, H, ang, hot, front){
    const k = p.cap, wx = 23 * (2 - k) * .5 + 23 * .5, hy = 14 * k;
    const c = Math.cos(ang), s = Math.sin(ang);

    /* пластинки снизу */
    if(!front){
        rig.next();
        rig.push(H[0], H[1] + 1, ang);
        rig.ball(0, 0, wx - 1, 5.4, GILL);

        for(let i = -8; i <= 8; i++){
            const x = i / 8 * (wx - 3);

            rig.line(x * .35, -1, x, 3.6 - Math.abs(i) * .22, GILL, i % 2 ? .12 : .8);
        }

        rig.glow(0, 5, 17, a.fury > .5 ? "#e8ff3c" : "#8dff46", .16 + a.power * .35);
        rig.pop();
        return;
    }

    /* купол: шар, срезанный волнистым краем */
    rig.next();
    rig.clip = (x, y) => {
        const dx = x - H[0], dy = y - H[1];
        const u = dx * c + dy * s, w = dy * c - dx * s;

        return w < .8 + Math.sin(u * .55 + 1) * .9 + (u * u) / 260;
    };
    rig.ball(H[0], H[1], wx, hy, CAP, ang);

    rig.push(H[0], H[1], ang);

    /* светящиеся бородавки */
    const spots = [[-14, -5, 2.6], [-7, -9, 3.2], [2, -11, 2.4], [9, -7.5, 3.4], [16, -3.5, 2.2], [0, -4.5, 2], [-18, -1.6, 1.6], [6, -2.4, 1.4]];

    spots.forEach((q, i) => {
        const pulse = .62 + Math.sin(a.t * 2.3 + i * 1.7) * .16 + a.power * .3;

        rig.next();
        rig.ball(q[0] * wx / 23, q[1] * k, q[2], q[2] * .72, GILL);
        rig.next();
        rig.ball(q[0] * wx / 23 - .3, q[1] * k - .4, q[2] - 1, Math.max(.7, q[2] * .72 - .8), hot);
        rig.dot(q[0] * wx / 23 - 1, q[1] * k - 1, hot, pulse);
    });

    /* трещины второй фазы */
    if(a.fury > .3){
        rig.next(R.F_FLAT);

        for(const q of [[-4, -13, -7, -6, -3, -1], [6, -12, 11, -6, 9, -1], [-15, -8, -12, -3, -15, 0]]){
            rig.line(q[0], q[1] * k, q[2], q[3] * k, hot, .55 + a.power * .4);
            rig.line(q[2], q[3] * k, q[4], q[5], hot, .75 + a.power * .3);
        }
    }

    rig.pop();
    rig.clip = null;
    rig.glow(H[0], H[1] - 6, 24, a.fury > .5 ? "#e8ff3c" : "#8dff46", .12 + a.power * .3);
}

function draw(rig, a, p, E){
    const b = bones(p), s = a.sim;
    const hot = a.fury > .5 ? ACID : LIME;
    const tone = a.fury > .5 ? "#e8ff3c" : "#8dff46";
    const ang = p.lean + p.head;
    const H = spin(b.neck[0], b.neck[1], ang, 1, -11);

    roots(rig, a, p, false);

    /* шаль из гнилого шёлка */
    rig.next();
    rig.mesh(s.shawl.p, 5, 7, MOSS, (u, v) => .34 + Math.sin(u * 15 + v * 3) * .22 - v * .08,
        (u, v) => v > .84 + Math.sin(u * 24) * .14);

    /* утроба с личинками */
    const sx = p.x - 7, sy = -20 + p.y;

    rig.next();
    rig.ball(sx, sy, 16.5 * p.sac, 12.5 * p.sac, SAC, -.15);

    const eggs = [[-9, -3, 3.6], [-2, -7, 3], [-4, 3, 4.2], [5, -1, 3.4], [-12, 4, 2.4], [3, 6, 2.6]];

    eggs.forEach((q, i) => {
        const x = sx + q[0] * p.sac, y = sy + q[1] * p.sac;
        const beat = .45 + Math.sin(a.t * 2.8 + i * 1.9) * .22 + a.power * .35 + a.weak * .2;

        rig.next();
        rig.ball(x, y, q[2] + .8, q[2] + .5, MOSS);
        rig.next();
        rig.ball(x, y, q[2], q[2] - .3, hot);
        rig.ball(x + .6, y + .6, q[2] - 1.2, q[2] - 1.4, material0(beat, hot));

        /* силуэт личинки */
        rig.limb(x - 1, y + .8, .9, x + 1 + Math.sin(a.t * 3 + i) * .8, y - .6, .5, DARK);
        rig.glow(x, y, q[2] * 3.2, tone, .16 + beat * .2);
    });

    /* прожилки */
    rig.next(R.F_FLAT);
    rig.tube(curve(sx - 13, sy - 5, sx - 4, sy - 13, sx + 8, sy - 9, 6), .7, .5, MOSS);
    rig.tube(curve(sx - 15, sy + 2, sx - 7, sy, sx + 1, sy + 1, 6), .7, .4, MOSS);

    roots(rig, a, p, true);

    /* дальняя рука */
    const cradle = p.cradle;

    arm(rig, b.far, p.ox, p.oy, 1, p.claw, -.16, hot);

    /* торс: рёбра и талия */
    rig.push(b.px, b.py, p.lean);
    rig.next();
    rig.poly([-5, -20, 6, -20, 7, -14, 4, -6, 6, 3, -7, 3, -4, -6, -7, -14], MOSS, {v:.46, cyl:[0, 8], bevel:1.2, power:.25});

    for(let i = 0; i < 4; i++){
        rig.line(-4 + i * .4, -16 + i * 2.6, 1, -14.4 + i * 2.6, MOSS, .06);
        rig.line(1, -14.4 + i * 2.6, 5 - i * .5, -16 + i * 2.6, MOSS, .1);
        rig.line(-4 + i * .4, -17 + i * 2.6, 0, -15.4 + i * 2.6, MOSS, .82);
    }

    /* сердце-гриб между рёбер */
    rig.next();
    rig.ball(1, -12, 2, 2.6, hot);
    rig.glow(1, -12, 8 + a.weak * 9, tone, .3 + a.weak * .5);

    /* полки-трутовики на бёдрах */
    for(const q of [[-6, 2, 8, 3], [6, 3, 6.5, 2.6], [0, 5, 9, 3]]){
        rig.next();
        rig.ball(q[0], q[1], q[2], q[3], CAP);
        rig.line(q[0] - q[2] + 2, q[1] + q[3] - 1, q[0] + q[2] - 2, q[1] + q[3] - 1, GILL, .95);
    }

    rig.pop();

    /* шея, голова, шляпка */
    cap(rig, a, p, H, p.lean * .5 + p.head, hot, false);

    rig.push(b.neck[0], b.neck[1], ang);
    rig.next();
    rig.limb(0, 3, 2.2, 1, -4, 1.9, MOSS);
    rig.next();
    MAP.e = [hot, .8 + Math.sin(a.t * 2) * .15];
    MAP.g = [hot, .35 + a.power * .5 + Math.sin(a.t * 6) * .1];
    MAP.d = a.fury > .5 ? [hot, .5] : [MASK, .06];
    rig.stamp(a.fury > .5 ? FACE2 : FACE, MAP, 4.4, 10.5);
    rig.glow(1, -5, 9 + a.power * 5, tone, .3 + a.power * .4);
    rig.pop();

    /* нити мицелия перед лицом, капли на концах */
    rig.next(R.F_FLAT);

    for(let q = 0; q < 9; q++){
        if(q > 3 && q < 7)continue;

        for(let r = 0; r < 5; r++){
            const i = (r * 9 + q) * 2, j = i + 18;

            rig.line(s.veil.p[i], s.veil.p[i + 1], s.veil.p[j], s.veil.p[j + 1], SILK, .7 - r * .13);
        }

        const e = (5 * 9 + q) * 2;

        rig.dot(s.veil.p[e], s.veil.p[e + 1], hot, .7 + Math.sin(a.t * 3 + q) * .25, q % 2 ? 2 : 1);
    }

    cap(rig, a, p, H, p.lean * .5 + p.head, hot, true);

    /* кокон на руках */
    if(cradle > .3){
        const cx = 17 + p.x, cy = p.hy - 5;

        rig.push(cx, cy, -.35 + Math.sin(a.t * 1.5) * .12, cradle);
        rig.next();
        rig.ball(0, 0, 8.6, 5.6, SILK);
        rig.next();
        rig.ball(4, -1, 3.4, 3.4, hot);
        rig.dot(3, -2, DARK, .1);
        rig.dot(6, -2, DARK, .1);
        rig.line(-6, 3, -1, -5, SILK, .1);
        rig.line(-3, 4, 1, -5, SILK, .1);
        rig.line(-8, 0, -4, -4, SILK, .1);
        rig.glow(2, 0, 14, tone, .34 + Math.sin(a.t * 1.5) * .08);
        rig.pop();
    }

    swoosh(rig, a, hot);
    arm(rig, b.near, p.hx, p.hy, p.hx < b.near[0] - 2 ? -1 : 1, p.claw, .02, hot);

    /* эффекты атак */
    if(a.mode === "windup")gather(rig, a, a.variant === 1 ? H[0] : (p.hx + p.ox) / 2, a.variant === 1 ? H[1] - 4 : p.hy, hot, a.k, 28);

    if(p.reach > .15 && a.mode === "strike"){
        /* корни-шипы из-под земли */
        for(let i = 0; i < 6; i++){
            const g = Math.max(0, Math.min(1, (a.k * 3.2 - i * .16))) * (1 - Math.max(0, a.k - .7) / .3);
            const h = (13 + hash(i, 4) * 13) * E.out(g);

            if(h < 2)continue;

            const x = 20 + i * 5.4;

            rig.next();
            rig.poly([x - 2.6, 1, x + (i % 2 ? 2.4 : -1), -h, x + 2.8, 1], ROOT, {v:.6, bevel:1.2});
            rig.dot(x + (i % 2 ? 1.6 : -1), -h, hot, .95, 2);
        }
    }

    if((a.mode === "strike" && a.variant === 1) || (a.mode === "cast" && a.variant !== 1) || a.mode === "roar"){
        /* облако спор из шляпки */
        rig.next(R.F_FLAT);

        for(let i = 0; i < 34; i++){
            const g = Math.min(1, a.k * 1.25), q = hash(i, 8);
            const ang2 = -Math.PI * (.08 + .84 * hash(i, 2));
            const d = E.out(g) * (16 + q * 34);

            if(g > .5 + q * .5)continue;

            rig.dot(H[0] + Math.cos(ang2) * d * 1.15, H[1] - 4 + Math.sin(ang2) * d * .7 + g * g * 9, hot, 1 - g * .7, q > .6 ? 2 : 1);
        }
    }

    if(a.mode === "strike")shock(rig, a.variant === 0 ? 30 : 0, a.k * 1.3, hot, a.variant === 1 ? 52 : 30);
    if(a.mode === "roar")shock(rig, 0, a.k * 1.2, hot, 58);

    motes(rig, a, hot, {n:a.fury > .5 ? 14 : 8, w:58, h:54, speed:.3, sway:5});
}

/* внутренний свет личинки: два тона одной палитры без лишних объектов */
const inner = {};

function material0(v, m){
    const key = (m === ACID ? 10 : 0) + Math.max(0, Math.min(4, v * 5 | 0));

    if(!inner[key]){
        const c = m.ramp[key % 10];

        inner[key] = {ramp:Uint32Array.of(c), n:1, metal:false, glow:true, amb:.5, dif:0, fn:null};
    }

    return inner[key];
}

B.MODELS[1] = {
    key:"rot",
    attacks:3,
    glow:a => a.fury > .5 ? "#e8ff3c" : "#8dff46",
    pose, step, draw, core:a => bones(a.pose).core,
    look:a => ({
        outline:"#0b0a0c",
        rim:"#ffe9d8", rimK:.18,
        back:a.fury > .5 ? "#e8ff3c" : "#8dff46",
        backK:.26 + a.power * .3,
        meltCol:"#c8ff5a"
    })
};

})(typeof window !== "undefined" ? window : globalThis);
