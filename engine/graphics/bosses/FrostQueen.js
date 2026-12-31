/* ============================================================
   БОСС 3 — КОРОЛЕВА ИНЕЯ
   Парит над полом: сапфировое платье-колокол с ледяным подолом,
   веер-воротник из сосулек, белые волосы, посох со снежным кристаллом.
   Вокруг неё кружат осколки. Во второй фазе раскрываются ледяные крылья.
   ============================================================ */
;(function frostQueen023(root){

"use strict";

const R = root.ArtsBackPixelRig;
const B = root.ArtsBackBosses;
const {material, Cloth, ik, mix, TAU, hash} = R;
const {spin, track, swoosh, motes, gather, shock} = B.parts;

const GOWN = material(["#070d2b", "#101f52", "#1c3a86", "#2f62b4", "#5b99da", "#a9dcfa"], {amb:.34, dif:.5});
const SILK = material(["#26407c", "#4a74b4", "#86b6de", "#c4e6f7", "#f4fdff"]);
const ICE = material(["#2560a0", "#4a9fd2", "#8fd8f2", "#cff5ff", "#ffffff"]);
const HAIR = material(["#6d86ba", "#a3bfe4", "#d9ebfb", "#ffffff"]);
const SKIN = material(["#56699c", "#8fa8d2", "#c5daf0", "#eaf6ff", "#ffffff"]);
const SILVER = material(["#1f2c56", "#48619c", "#8ba7d4", "#cfe2f7", "#ffffff"], {metal:true});
const FROST = material(["#1767ad", "#39bdf0", "#8df0ff", "#e2ffff", "#ffffff"], {glow:true});
const DARK = material(["#070a1e", "#121a3a"]);

const FACE = [
    "..hHwwwHHh..",
    ".hHwwwwwwHh.",
    ".HwwHHHwwwH.",
    "hHwHSSSSSwH.",
    "hHHSSLLLLSH.",
    "hHSkkSLkkSh.",
    "hHSkeSLekSh.",
    "hHsSSSLLSs..",
    "hHsSSSLSSs..",
    "hHssSSrrS...",
    "hH.ssSSS....",
    "hH..sss....."
];

const MAP = {
    h:[HAIR, .1], H:[HAIR, .45], w:[HAIR, .8],
    s:[SKIN, .2], S:[SKIN, .55], L:[SKIN, .85],
    k:[DARK, .7], r:[SILVER, .3]
};

const STAFF = 21;

function pose(a, E){
    const t = a.t, k = a.k, v = a.variant;
    const drift = Math.sin(t * 1.5);

    /* покой: посох в ближней руке, другая ладонь держит снежинку */
    const p = {
        x:0, y:-5 + drift * 1.6, lean:.02 + Math.sin(t * .9) * .02, head:-.03 + Math.sin(t * .9 + 1) * .03,
        hx:-13, hy:-29 + drift, wa:-1.62 + Math.sin(t * 1.1) * .03,
        ox:18, oy:-36 + drift * 1.4, wing:a.fury * (.82 + Math.sin(t * 2.2) * .08), orbit:1, bloom:.6, flare:1
    };

    if(a.mode === "walk"){
        const m = a.move;

        p.lean += .16 * m;
        p.head -= .1 * m;
        p.y += Math.sin(a.walk * .7) * 1.2 * m;
        p.ox = mix(p.ox, 13, m);
        p.oy = mix(p.oy, -29, m);
        p.hx = mix(p.hx, -14, m);
        p.wa = mix(p.wa, -1.9, m);
        p.flare += .1 * m;
    }

    if(a.mode === "windup"){
        const w = E.out(Math.min(1, k * 1.5)), s = k > .7 ? Math.sin(t * 58) * .5 : 0;

        if(v === 0)Object.assign(p, {hx:2 + s, hy:mix(-34, -55, w), wa:-1.57, ox:mix(18, 6, w), oy:mix(-36, -58, w), y:-5 - 7 * w, head:-.22 * w, orbit:1 + w * .4, bloom:1, wing:Math.max(p.wing, a.fury)});
        else if(v === 1)Object.assign(p, {hx:-15, hy:-26, wa:-2.2, ox:mix(18, -5, w) + s, oy:mix(-36, -43, w), lean:-.12 * w, orbit:mix(1, .5, w), bloom:1.3});
        else Object.assign(p, {hx:-17 + s, hy:-36, wa:mix(-1.8, -2.9, w), ox:16, oy:-34, lean:-.14 * w, head:-.05, orbit:1.2});
    }

    if(a.mode === "strike"){
        if(v === 0)Object.assign(p, {x:2, hx:14, hy:-30, wa:-1.5, ox:20, oy:-26, y:-1, lean:.16, head:.12, orbit:2.1, bloom:1.2, flare:1.35});
        else if(v === 1)Object.assign(p, {x:3, hx:-14, hy:-26, wa:-2.2, ox:27, oy:-42, lean:.14, head:-.05, orbit:2.2, bloom:1.6});
        else Object.assign(p, {x:4, hx:20, hy:-34, wa:-.15, ox:-12, oy:-34, lean:.22, orbit:1.7, flare:1.25});
    }

    if(a.mode === "cast" || a.mode === "channel"){
        const w = E.bump(Math.min(1, k * 1.15));

        if(v === 0)Object.assign(p, {hx:-21, hy:-41, wa:-1.95, ox:24, oy:-44, y:-9, head:-.2, orbit:1 + w * 1.3, bloom:1.4, flare:1.3});
        else if(v === 1)Object.assign(p, {hx:9, hy:-47, wa:-1.57, ox:18, oy:-34, y:-6, head:-.1, orbit:1.5, bloom:1});
        else Object.assign(p, {hx:-14, hy:-28, wa:-1.7, ox:12, oy:-59, y:-7, head:-.32, orbit:1.3, bloom:1.7});
    }

    if(a.mode === "rush")Object.assign(p, {x:4, hx:22, hy:-34, wa:-.1, ox:-10, oy:-34, lean:.34, flare:1.2});
    if(a.mode === "dodge")Object.assign(p, {x:-3, hx:-10, hy:-34, wa:-1.2, ox:17, oy:-44, lean:-.3, y:-10, orbit:.7, flare:1.3});

    if(a.mode === "weak"){
        const pant = Math.sin(t * 4.6);

        Object.assign(p, {hx:12, hy:-27 + pant * .5, wa:-1.42, ox:7, oy:-25, y:-1 + pant * .6, lean:.26 + pant * .02, head:.24, wing:a.fury * .25, orbit:.6, bloom:.2, flare:.92});
    }

    if(a.mode === "roar"){
        const w = E.bump(Math.min(1, k * 1.1)), s = Math.sin(t * 54) * w * .5;

        Object.assign(p, {x:s, hx:-22, hy:-44, wa:-2.1, ox:24, oy:-46, y:-6 - 8 * w, lean:-.12 * w, head:-.32 * w, wing:E.out(Math.min(1, k * 1.8)) * 1.18, orbit:1 + w * 1.6, bloom:1.6, flare:1 + w * .4});
    }

    if(a.mode === "intro"){
        const w = E.io(Math.min(1, k * 1.25));

        Object.assign(p, {y:mix(2, -5, w), head:mix(.35, -.03, w), lean:mix(.12, .02, w), ox:mix(4, 18, w), oy:mix(-28, -36, w), hx:mix(3, -13, w), orbit:mix(2.2, 1, w), flare:mix(.7, 1, w)});
    }

    if(a.mode === "death"){
        const w = E.io(Math.min(1, k * 2.4));

        Object.assign(p, {y:mix(-9, 6, w), lean:mix(-.2, .5, w), head:mix(-.4, .5, w), hx:mix(-18, 14, w), hy:mix(-46, -12, w), wa:mix(-2.2, -.3, w), ox:mix(22, 17, w), oy:mix(-48, -8, w), wing:a.fury * (1 - w), orbit:1 + w * 1.6, bloom:0, flare:1.15});
    }

    p.lean -= a.flinch * .09;
    p.head -= a.flinch * .12;

    return p;
}

function bones(p){
    const py = -27 + p.y;
    const S = (x, y) => spin(p.x, py, p.lean, x, y);

    return {S, px:p.x, py, near:S(-6, -16), far:S(6, -16), neck:S(.5, -18), core:S(.4, -11)};
}

function step(a, dt, px, py){
    const p = a.pose, b = bones(p), s = a.sim;

    if(!s.gown){
        s.gown = new Cloth(9, 8, (q, r) => {
            const u = (q - 4) / 4, k = r / 7;

            return [u * (Math.pow(k, .8) * 12 + k * 4) - k * k * 3, r * 3.9 - Math.abs(u) * k * 2.4];
        }, {stiff:.13, wind:.05, speed:1.5});
        s.hair = new Cloth(4, 8, (q, r) => [(q - 1.5) * .5 - r * 1.5, r * 3.7], {stiff:.07, wind:.09, speed:1.8});
        s.sleeve = new Cloth(3, 6, (q, r) => [(q - 1) * r * .5 - r * .4, r * 3.4], {stiff:.08, wind:.07});
        s.veil = new Cloth(5, 9, (q, r) => [(q - 2) * r * .7 - r * 1.9, r * 4.3], {stiff:.06, wind:.1, speed:1.3});
    }

    const waist = [], hair = [], veil = [];

    for(let q = 0; q < 9; q++)waist.push(...b.S((q - 4) * 1.15, Math.abs(q - 4) * -.2));
    for(let q = 0; q < 5; q++)veil.push(...b.S(-6 + q * 2.6, -15));

    const ang = p.lean + p.head;

    for(let q = 0; q < 4; q++)hair.push(...spin(b.neck[0], b.neck[1], ang, -5.5 + q * 2.1, -9 + q * .4));

    s.gown.step(dt, waist, px * .8, py, a.t);
    s.hair.step(dt, hair, px * 1.2, py, a.t);
    s.veil.step(dt, veil, px * 1.3, py, a.t);
    s.sleeve.step(dt, [p.ox - 5, p.oy + 1, p.ox - 3, p.oy + 1.5, p.ox - 1, p.oy + 2], px, py, a.t);

    const c = Math.cos(p.wa), n = Math.sin(p.wa);

    track(
        a, [p.hx + c * 6, p.hy + n * 6], [p.hx + c * (STAFF + 8), p.hy + n * (STAFF + 8)],
        (a.mode === "strike" && a.variant === 2 && a.k < .45) || a.mode === "rush"
    );
}

/* ледяной кристалл: светлая и тёмная грани */
function shard(rig, x, y, ang, len, wid, bright){
    rig.push(x, y, ang);
    rig.poly([0, -wid, len * .52, -wid * .85, len, 0, len * .3, 0], ICE, {v:.78 + bright});
    rig.poly([0, wid, len * .52, wid * .85, len, 0, len * .3, 0], ICE, {v:.36 + bright});
    rig.poly([0, -wid, 0, wid, len * .3, 0], ICE, {v:.56 + bright});
    rig.pop();
}

function wings(rig, a, p, b, side){
    const w = p.wing;

    if(w < .06)return;

    const far = side > 0;
    const S = b.S(far ? 3 : -3, -13);
    const flap = Math.sin(a.t * 2.2) * .07;

    rig.shift = far ? -.32 : -.2;

    for(let i = 5; i >= 0; i--){
        const ang = (far ? -.12 - i * .27 * w - flap : Math.PI + .12 + i * .27 * w + flap) + (1 - w) * (far ? 1.2 : -1.2);
        const len = (20 + Math.sin((i + 1) / 6 * Math.PI) * 17 + i * 1.6) * (.35 + w * .65);

        rig.next();
        shard(rig, S[0], S[1], ang, len, 3 - i * .16, a.power * .14 - i * .02);

        const tip = [S[0] + Math.cos(ang) * len, S[1] + Math.sin(ang) * len];

        rig.dot(tip[0], tip[1], FROST, .75 + Math.sin(a.t * 4 + i) * .2);
    }

    rig.shift = 0;
    rig.glow(S[0] + (far ? 18 : -18), S[1] - 14, 32, "#58d8ff", .22 * w + a.power * .2);
}

function orbit(rig, a, p, b, front){
    const n = 7;

    rig.next();

    for(let i = 0; i < n; i++){
        const g = a.t * (1 + a.power * 1.6) + i / n * TAU;
        const z = Math.sin(g);

        if((z > 0) !== front)continue;

        const r = 25 * p.orbit;
        const x = p.x + Math.cos(g) * r;
        const y = b.py - 6 + z * 11 * p.orbit + Math.sin(a.t * 2 + i * 2) * 2;
        const aim = a.mode === "windup" ? -.1 : -Math.PI / 2 + Math.cos(g) * .35;

        rig.shift = front ? .06 : -.2;
        rig.next();
        shard(rig, x - Math.cos(aim) * 3, y - Math.sin(aim) * 3, aim, 8 + hash(i, 3) * 3, 1.9, .05);
        rig.shift = 0;

        if(front)rig.glow(x, y, 7, "#8df0ff", .25 + a.power * .3);
    }
}

function flake(rig, x, y, r, spinA, v){
    for(let i = 0; i < 6; i++){
        const g = spinA + i / 6 * TAU;
        const c = Math.cos(g), s = Math.sin(g);

        rig.line(x, y, x + c * r, y + s * r, FROST, v);

        if(r > 3.4){
            const m = .6;

            rig.dot(x + c * r * m - s * r * .3, y + s * r * m + c * r * .3, FROST, v - .15);
            rig.dot(x + c * r * m + s * r * .3, y + s * r * m - c * r * .3, FROST, v - .15);
        }
    }

    rig.dot(x, y, FROST, 1);
}

function arm(rig, S, hx, hy, bend, dim){
    const [ex, ey, x, y] = ik(S[0], S[1], hx, hy, 11, 11.5, bend);

    rig.shift = dim;
    rig.next();
    rig.limb(S[0], S[1], 2.6, ex, ey, 2, GOWN);
    rig.next();
    rig.limb(ex, ey, 2, x, y, 1.6, SILK);
    rig.next();
    rig.ball(x, y, 2, 1.9, SKIN);
    rig.limb(x, y, 1, x + (x - ex) * .2, y + (y - ey) * .2 - .6, .6, SKIN);

    /* наплечник-льдинка */
    rig.next();
    shard(rig, S[0], S[1] + 1, bend > 0 && dim < 0 ? -.55 : -2.6, 8.5, 2.6, 0);
    rig.shift = 0;
}

function staff(rig, a, p){
    rig.push(p.hx, p.hy, p.wa);
    rig.next();
    rig.limb(-22, 0, .9, STAFF, 0, 1, SILVER);
    rig.next();
    rig.poly([STAFF - 3, 0, STAFF + 1, -5.5, STAFF + 3, -5, STAFF + 1, 0, STAFF + 3, 5, STAFF + 1, 5.5], SILVER, {v:.7, bevel:1, power:.4});
    rig.next();
    shard(rig, STAFF, 0, 0, 13, 3.1, .06 + a.power * .15);
    rig.dot(STAFF + 5, -1, FROST, 1);
    rig.glow(STAFF + 6, 0, 15 + a.power * 15, "#6fe6ff", .32 + a.power * .5);
    rig.pop();

    if(a.power > .25){
        const c = Math.cos(p.wa), n = Math.sin(p.wa);

        rig.next(R.F_FLAT);
        rig.alpha = Math.min(1, a.power);
        flake(rig, p.hx + c * (STAFF + 6), p.hy + n * (STAFF + 6), 5 + a.power * 5, a.t * 1.7, .8);
        rig.alpha = 1;
    }
}

function draw(rig, a, p, E){
    const b = bones(p), s = a.sim;
    const ang = p.lean + p.head;

    /* ледяная дымка под подолом */
    rig.next(R.F_FLAT);

    for(let i = 0; i < 9; i++){
        const k = (a.t * .35 + i / 9) % 1;

        rig.alpha = Math.sin(k * Math.PI) * .3;
        rig.ball(p.x - 18 + i * 4.4 + Math.sin(a.t + i) * 4, 1 - k * 3, 5 + k * 3, 1.8, ICE);
    }

    rig.alpha = 1;

    wings(rig, a, p, b, 1);
    wings(rig, a, p, b, -1);
    orbit(rig, a, p, b, false);

    /* прозрачный шлейф */
    rig.next();
    rig.alpha = .55;
    rig.mesh(s.veil.p, 5, 9, SILK, (u, v) => .62 + Math.sin(u * 13 + v * 4 - a.t) * .28 - v * .3,
        (u, v) => v > .92 + Math.sin(u * 20) * .06);
    rig.alpha = 1;

    /* волосы */
    rig.next();
    rig.mesh(s.hair.p, 4, 8, HAIR, (u, v) => .55 + Math.sin(u * 16 + v * 5 - a.t * .8) * .32 - v * .12,
        (u, v) => v > .84 + Math.sin(u * 19 + 1) * .14);

    /* веер-воротник */
    for(let i = 0; i < 7; i++){
        const g = -Math.PI / 2 - .15 + (i - 3) * .36;
        const c = b.S(0, -15);

        rig.next();
        shard(rig, c[0], c[1], g + p.lean, 15 + (i === 3 ? 0 : 3) - Math.abs(i - 3) * 1.4, 2.4, -.06);
    }

    /* платье */
    const flare = p.flare;
    const g = s.gown.p, wide = new Float32Array(g.length);

    for(let r = 0; r < 8; r++)for(let q = 0; q < 9; q++){
        const i = (r * 9 + q) * 2, k = r / 7;

        wide[i] = p.x + (g[i] - p.x) * mix(1, flare, k);
        wide[i + 1] = g[i + 1];
    }

    const hem = (u, v) => v > .93 + Math.sin(u * 26) * .06;

    rig.next();
    rig.mesh(wide, 9, 8, GOWN, (u, v) => {
        const nx = u * 2 - 1;

        return .42 - nx * .24 + Math.sin(u * 23 + v * 1.8 + Math.sin(a.t * 1.3) * .5) * (.1 + v * .16) - v * .06;
    }, hem);
    rig.flags = R.F_FLAT;

    /* верхняя юбка расходится и открывает морозный узор */
    rig.mesh(wide, 9, 8, SILK, (u, v) => .5 + Math.sin(u * 23 + v * 1.8) * .3 - v * .1,
        (u, v) => hem(u, v) || Math.abs(u - .55) > .05 + v * .1);
    rig.mesh(wide, 9, 8, FROST, (u, v) => .5 + Math.sin(a.t * 2 + v * 8) * .2 + a.power * .3,
        (u, v) => {
            const d = Math.abs(u - .55);

            return hem(u, v) || !(Math.abs(d - (.05 + v * .1)) < .014 || (d < .012 && v > .15) || (Math.abs(((v * 5) % 1) - .5 - d * 2.4) < .1 && d < .04 + v * .08 && v > .2));
        });

    /* иней по подолу */
    rig.mesh(wide, 9, 8, ICE, (u, v) => .6 + Math.sin(u * 40) * .35,
        (u, v) => hem(u, v) || v < .84 + Math.sin(u * 26) * .05 + Math.sin(u * 57) * .03);

    for(let q = 0; q < 9; q++){
        const i = (7 * 9 + q) * 2;

        shard(rig, wide[i], wide[i + 1] - 4, Math.PI / 2 + (q - 4) * -.08 + .1, 5 + (q % 2) * 3, 1.5, -.05);
    }

    arm(rig, b.far, p.ox, p.oy, 1, -.12);

    /* рукав дальней руки */
    rig.next();
    rig.mesh(s.sleeve.p, 3, 6, SILK, (u, v) => .66 - v * .3 + Math.sin(u * 8 + v * 4) * .2,
        (u, v) => v > .86 + Math.sin(u * 14) * .12);

    /* корсет */
    rig.push(b.px, b.py, p.lean);
    rig.next();
    rig.poly([-6, -17, 6.4, -17, 5.6, -10, 3.6, -4, 5, 1.5, -5, 1.5, -3.6, -4, -6, -10], GOWN, {v:.46, cyl:[0, 7.5]});
    rig.line(-4, -12, 0, -9, SILVER, .8);
    rig.line(0, -9, 4.6, -12, SILVER, .8);
    rig.line(0, -9, 0, 1, SILVER, .62);
    rig.line(-3, -5, 0, -3, SILVER, .5);
    rig.line(0, -3, 3, -5, SILVER, .5);
    rig.next();
    rig.poly([-4.6, -17.6, 5, -17.6, 2.6, -13.5, .4, -12.5, -2, -13.5], SKIN, {v:.6});
    rig.next();
    rig.poly([.4, -14, 2.6, -11, .4, -7.6, -1.8, -11], FROST, {v:.55 + a.weak * .3 + a.power * .3 + Math.sin(a.t * 3) * .1});
    rig.glow(.4, -11, 8 + a.weak * 9, "#8df0ff", .3 + a.weak * .55);

    /* пояс */
    rig.next();
    rig.poly([-5, -.5, 5, -.5, 5.6, 2, 0, 4, -5.6, 2], SILVER, {v:.6, bevel:1, power:.4});
    rig.dot(-.5, .8, FROST, .8, 2);
    rig.pop();

    /* голова */
    rig.push(b.neck[0], b.neck[1], ang);
    rig.next();
    rig.limb(0, 2, 1.7, .4, -3, 1.6, SKIN);
    rig.line(-1.5, .4, 2, .4, SILVER, .9);
    rig.next();
    MAP.e = [FROST, .55 + a.power * .4 + a.fury * .15];
    rig.stamp(FACE, MAP, 5.8, 13);
    rig.glow(1, -7, 7 + a.power * 5, "#8df0ff", .3 + a.power * .35 + a.fury * .12);

    /* корона */
    const spikes = [[-5.4, -10.5, -.5, 7], [-3, -11.6, -.24, 11], [0, -12, 0, 16], [3, -11.6, .24, 11], [5.4, -10.5, .5, 7]];

    for(const q of spikes){
        rig.next();
        shard(rig, q[0], q[1], -Math.PI / 2 + q[2], q[3], 1.7, .08);
    }

    rig.next();
    rig.poly([-6.4, -11.4, -3, -12.6, 0, -11, 3, -12.6, 6.4, -11.4, 6, -9.6, 0, -9, -6, -9.6], SILVER, {v:.7, bevel:.9, power:.3});
    rig.dot(0, -11, FROST, .8);
    rig.glow(0, -20, 12, "#8df0ff", .24 + a.power * .3);
    rig.pop();

    /* снежинка над ладонью */
    if(p.bloom > .25){
        rig.next(R.F_FLAT);
        flake(rig, p.ox + 2, p.oy - 8, 4 * p.bloom + Math.sin(a.t * 3) * .3, a.t * .8, .72);
        rig.glow(p.ox + 2, p.oy - 8, 10 * p.bloom, "#8df0ff", .4);
    }

    swoosh(rig, a, FROST);
    staff(rig, a, p);
    arm(rig, b.near, p.hx, p.hy, p.hx < b.near[0] ? -1 : 1, .02);
    orbit(rig, a, p, b, true);

    if(a.mode === "windup"){
        const c = Math.cos(p.wa), n = Math.sin(p.wa);

        gather(rig, a, a.variant === 1 ? p.ox + 2 : p.hx + c * (STAFF + 6), a.variant === 1 ? p.oy - 8 : p.hy + n * (STAFF + 6), FROST, a.k, 28);
    }

    if(a.mode === "strike" && a.variant === 0){
        /* ледяные пики из пола */
        for(let i = 0; i < 6; i++){
            const u = Math.max(0, Math.min(1, a.k * 3.4 - i * .15)) * (1 - Math.max(0, a.k - .75) / .25);
            const h = (15 + hash(i, 12) * 14) * E.out(u);

            if(h < 3)continue;

            rig.next();
            shard(rig, 22 + i * 5.6, 2, -Math.PI / 2 + .1 + (i % 2 ? .16 : -.1), h, 3, .05);
        }

        shock(rig, 26, a.k * 1.3, FROST, 34);
    }

    if((a.mode === "cast" && a.variant === 0) || a.mode === "roar")shock(rig, 0, a.k * 1.2, FROST, 60);

    motes(rig, a, FROST, {n:a.fury > .5 ? 18 : 11, w:70, h:66, y:-66, dir:-1, speed:.28, sway:6});
}

B.MODELS[3] = {
    key:"ice",
    attacks:3,
    glow:() => "#6fe6ff",
    pose, step, draw, core:a => bones(a.pose).core,
    look:a => ({
        outline:"#060a1f",
        rim:"#ffffff", rimK:.26,
        back:"#6fe6ff",
        backK:.24 + a.power * .3 + a.fury * .1,
        meltCol:"#c8fbff"
    })
};

})(typeof window !== "undefined" ? window : globalThis);
