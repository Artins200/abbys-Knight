/* ============================================================
   БОСС 4 — ПОЖИРАТЕЛЬ ЗВЁЗД
   Рогатый череп в плаще из ночного неба: внутри силуэта живёт
   настоящая туманность со звёздами. В груди — чёрная дыра с
   аккреционным диском и зубами, кисти рук парят отдельно от тела,
   вокруг вращаются пойманные планеты. Во второй фазе дыра раскрывается.
   ============================================================ */
;(function starDevourer023(root){

"use strict";

const R = root.ArtsBackPixelRig;
const B = root.ArtsBackBosses;
const {material, Cloth, mix, clamp, pack, blend, noise, hash, TAU} = R;
const {spin, curve, track, swoosh, motes, gather, shock} = B.parts;

const BONE = material(["#2a2140", "#5d5079", "#9e90b4", "#d8cfe2", "#fbf7ff"]);
const HORN = material(["#130b24", "#2c1b4c", "#523582", "#8a63b8", "#cda6ee"]);
const GOLD = material(["#2f1a18", "#6d3f1e", "#b9782c", "#f0b94c", "#fff0b0"], {metal:true});
const VIOLET = material(["#4b1187", "#9a35e0", "#dc74ff", "#ffc9ff", "#ffffff"], {glow:true});
const DISC = material(["#7d1b4a", "#e0484e", "#ff9a3c", "#ffdf7a", "#fffbe0"], {glow:true});
const HOLE = material(["#020106", "#07030f"], {glow:true});
const ROCK = [
    material(["#3a1630", "#7a2c4a", "#c45a5e", "#f7a878"]),
    material(["#0f2a4c", "#1f5f8c", "#4fb0c4", "#b6f2e4"]),
    material(["#3b2c10", "#8a6a24", "#d8b04a", "#fff0a8"])
];

/* космос: туманность не вращается вместе с телом — будто окно в небо */
const DEEP = [pack("#070616"), pack("#0d0b2a"), pack("#171244"), pack("#2a1a68"), pack("#4a2592"), pack("#7a35b4")];
const TEAL = pack("#1f6fb0"), ROSE = pack("#d0489c"), STAR = pack("#ffffff"), DUST = pack("#b9a4ff");

let clock = 0, storm = 0;

const COSMOS = material(["#070616", "#171244", "#4a2592"], {
    fn(x, y, v){
        const sx = x + clock * 2.2, sy = y - clock * 1.1;
        const n = noise(sx * .07, sy * .07) * .62 + noise(sx * .17 + 40, sy * .17) * .38;
        let c = DEEP[clamp((v * 3.1 + n * 4.2 - 1.05 + storm) | 0, 0, 5)];

        if(n > .57)c = blend(c, ROSE, (n - .57) * 1.7);
        else if(n < .36)c = blend(c, TEAL, (.36 - n) * 1.7);

        const px = Math.floor(sx * .5), py = Math.floor(sy * .5);
        const h = hash(px * 3 + 11, py * 5 + 7);

        /* звёзды мерцают каждая в своём ритме */
        if(h > .955 && hash(Math.floor(sx), Math.floor(sy)) > .5){
            const tw = .5 + Math.sin(clock * (2 + h * 40) + h * 900) * .5;

            c = blend(c, h > .985 ? STAR : DUST, .35 + tw * .65);
        }

        return c;
    }
});

const SKULL = [
    "....bBBBBb....",
    "..bBBLLLLBBb..",
    ".bBBLWWLLLBBb.",
    ".bBLWWLLvLLBb.",
    "bBBLLLLvVvLBBb",
    "bBkkkLLLvLkkkb",
    "bkkekkLLLkkekk",
    "bkkEekLLLkEekk",
    "bBkkkBLBLBkkkb",
    ".bBkekBkBkekb.",
    "..bBkBLkLBkb..",
    "...bBLLkLLb...",
    "...bBBLBLBb...",
    "....bBLBLb....",
    ".....bLLBb....",
    ".....bBLb.....",
    "......bb......"
];

const MAP = {
    b:[BONE, .12], B:[BONE, .42], L:[BONE, .68], W:[BONE, .95], k:[HOLE, .1]
};

function pose(a, E){
    const t = a.t, k = a.k, v = a.variant;
    const f = Math.sin(t * 1.3);

    const p = {
        x:Math.sin(t * .8) * 1.4, y:-7 + f * 2.4, lean:Math.sin(t * .8 + 1) * .03, head:Math.sin(t * .9) * .05,
        hx:-25 + Math.sin(t * 1.1) * 1.6, hy:-30 + Math.sin(t * 1.3 + 2) * 2.6, ha:.55,
        ox:27 + Math.sin(t * 1.2 + 1) * 1.6, oy:-33 + Math.sin(t * 1.4) * 2.6, oa:-.45,
        open:.35, maw:1 + a.fury * .18 + Math.sin(t * 2) * .03, writhe:1, spread:1,
        heart:0, arms:0
    };

    if(a.mode === "walk"){
        const m = a.move;

        p.lean += .2 * m;
        p.head -= .12 * m;
        p.hx -= 3 * m;
        p.hy += 4 * m;
        p.ox -= 5 * m;
        p.writhe += .5 * m;
    }

    if(a.mode === "windup"){
        const w = E.out(Math.min(1, k * 1.5)), s = k > .7 ? Math.sin(t * 60) * .6 : 0;

        if(v === 0)Object.assign(p, {hx:mix(-25, -19, w) + s, hy:mix(-30, -66, w), ha:-.9, ox:mix(27, 21, w) - s, oy:mix(-33, -68, w), oa:-2.2, open:1, y:-10 - 4 * w, head:-.2 * w, spread:1.1});
        else if(v === 1)Object.assign(p, {hx:mix(-25, -15, w), hy:mix(-30, -38, w), ha:.1, ox:mix(27, 17, w), oy:mix(-33, -38, w), oa:3.0, open:.9, maw:1.1 + w * .75, y:-9, head:-.3 * w + s * .05, writhe:2.2, spread:1.1});
        else Object.assign(p, {hx:mix(-25, -31, w) + s, hy:mix(-30, -52, w), ha:-.5, ox:28, oy:-28, open:1, lean:-.16 * w, spread:1.05});
    }

    if(a.mode === "strike"){
        if(v === 0)Object.assign(p, {hx:14, hy:-7, ha:1.25, ox:35, oy:-8, oa:1.75, open:1, y:-3, lean:.3, head:.15, writhe:2});
        else if(v === 1)Object.assign(p, {hx:-36, hy:-44, ha:-2.6, ox:39, oy:-46, oa:-.5, open:1, maw:.72, y:-10, head:-.4, spread:1.35, writhe:2.6});
        else Object.assign(p, {x:5, hx:35, hy:-24, ha:.5, ox:20, oy:-44, open:1, lean:.3, writhe:1.8});
    }

    if(a.mode === "cast" || a.mode === "channel"){
        const w = a.mode === "channel" ? 1 : E.bump(Math.min(1, k * 1.15));
        const g = t * 3;

        if(v === 1 && a.mode !== "channel")Object.assign(p, {hx:-31, hy:-50, ha:-2.2, ox:34, oy:-52, oa:-.9, open:1, maw:1.2 + w * .3, y:-10, head:-.3, spread:1.2, writhe:2});
        else Object.assign(p, {
            hx:Math.cos(g) * 27 - 1, hy:-36 + Math.sin(g) * 17, ha:g + 1.6,
            ox:Math.cos(g + Math.PI) * 27 + 1, oy:-36 + Math.sin(g + Math.PI) * 17, oa:g + Math.PI + 1.6,
            open:1, maw:1.2 + w * .65, y:-10, head:-.24, spread:1.15, writhe:2.4
        });
    }

    if(a.mode === "rush")Object.assign(p, {x:4, hx:34, hy:-30, ox:38, oy:-42, open:1, lean:.4, writhe:2});
    if(a.mode === "dodge")Object.assign(p, {x:-3, hx:-20, hy:-26, ox:20, oy:-28, open:.2, lean:-.32, maw:.7, spread:.8});

    if(a.mode === "weak"){
        const pant = Math.sin(t * 4.4);

        Object.assign(p, {hx:-19, hy:-10 + pant, ha:1.3, ox:22, oy:-11 - pant, oa:1.6, open:.5, y:-2 + pant * .8, lean:.16, head:.3, maw:1.35 + pant * .06, spread:.92, writhe:.6});
    }

    if(a.mode === "roar"){
        const w = E.bump(Math.min(1, k * 1.1)), s = Math.sin(t * 50) * w;

        Object.assign(p, {x:s, hx:-36, hy:-48, ha:-2.5, ox:39, oy:-50, oa:-.6, open:1, maw:1 + w * .95, y:-8 - 6 * w, head:-.42 * w, spread:1 + w * .4, writhe:3});
    }

    if(a.mode === "intro"){
        const w = E.io(Math.min(1, k * 1.25));

        Object.assign(p, {y:mix(6, -7, w), maw:mix(1.9, 1, w), hx:mix(-6, -25, w), hy:mix(-34, -30, w), ox:mix(8, 27, w), oy:mix(-34, -33, w), head:mix(.4, 0, w), spread:mix(.6, 1, w), open:mix(1, .35, w)});
    }

    if(a.mode === "death"){
        const w = E.in(Math.min(1, k * 1.7));

        /* дыра поглощает самого хозяина */
        Object.assign(p, {hx:mix(-34, -4, w), hy:mix(-46, -32, w), ox:mix(36, 6, w), oy:mix(-48, -32, w), ha:t * 3, oa:-t * 3, open:1, maw:mix(1.5, 2.1, w), head:mix(-.4, .5, w), spread:mix(1.2, .55, w), y:-8, writhe:3});
    }

    if(a.mode === "kneel"){
        /* рухнул на колени: руки в пол, голова висит, в пасти — чужое солнце */
        const w = E.out(k), pant = Math.sin(t * 3.1);

        Object.assign(p, {
            x:Math.sin(t * 40) * (1 - w) * 1.6, y:mix(-6, 11, w) + pant * .7, lean:mix(-.2, .24, w), head:mix(-.3, .42, w) + pant * .02,
            hx:mix(-26, 21, w), hy:mix(-40, -3, w), ha:1.45, ox:mix(30, 33, w), oy:mix(-44, -5, w), oa:1.7,
            open:.75, maw:mix(1.4, 1.12, w), writhe:mix(2.4, .35, w), spread:mix(1.2, 1.12, w),
            heart:clamp((a.clipT - 1.2) / .5, 0, 1)
        });
    }

    if(a.mode === "burst"){
        const w = E.out(Math.min(1, k * 1.6)), s = Math.sin(t * 57) * 1.3;

        Object.assign(p, {
            x:s, y:mix(9, -12, w) + s * .4, lean:mix(.2, -.12, w), head:mix(.4, -.62, w),
            hx:mix(18, -40, w), hy:mix(-6, -52, w), ha:-2.5, ox:mix(30, 43, w), oy:mix(-6, -55, w), oa:-.6,
            open:1, maw:mix(1.2, 2, w), writhe:3.2, spread:mix(1.1, 1.5, w), heart:1, arms:w
        });
    }

    if(a.mode === "limp"){
        /* летит спиной вниз: руки и щупальца тянет вверх встречным ветром */
        const s = Math.sin(t * 13);

        Object.assign(p, {
            x:0, y:-2, lean:.1 + s * .05, head:.5 + s * .06, hx:-24 + s * 2, hy:-56, ha:-1.8, ox:24 - s * 2, oy:-60, oa:-1.3,
            open:.8, maw:.62, writhe:2.6, spread:.9, heart:.75
        });
    }

    if(a.mode === "broken"){
        /* сил нет: сложился пополам, голова висит у самой земли */
        const w = E.out(k), pant = Math.sin(t * 2.6) * (a.calm || 0);

        Object.assign(p, {
            x:-4, y:mix(2, 15, w) + pant * .6, lean:mix(.1, .8, w), head:mix(.4, 1.3, w) + pant * .04 - (a.grip || 0) * .5,
            hx:mix(-24, 20, w), hy:mix(-40, -3, w), ha:1.5, ox:mix(24, -16, w), oy:mix(-40, -4, w), oa:1.6,
            open:.7, maw:.6, writhe:.3, spread:.8, heart:.8
        });
    }

    p.lean -= a.flinch * .1;
    p.head += a.flinch * .16;

    return p;
}

function bones(p){
    const py = -26 + p.y;
    const S = (x, y) => spin(p.x, py, p.lean, x, y);

    return {S, px:p.x, py, neck:S(1, -19), core:S(1, -4)};
}

function step(a, dt, px, py){
    const p = a.pose, b = bones(p), s = a.sim;

    if(!s.cloak){
        s.cloak = new Cloth(9, 9, (q, r) => {
            const u = (q - 4) / 4, k = r / 8;

            return [u * k * 9 - k * 3, r * 4.7 - Math.abs(u) * k * 3];
        }, {stiff:.1, wind:.075, speed:1.6});
        s.mantle = new Cloth(6, 7, (q, r) => [(q - 2.5) * r * .9 - r * 1.4, r * 4.6], {stiff:.06, wind:.1, speed:1.3});
    }

    const top = [], back = [];

    for(let q = 0; q < 9; q++){
        const u = (q - 4) / 4;

        top.push(...b.S(u * 13, -14 + u * u * 4));
    }

    for(let q = 0; q < 6; q++)back.push(...b.S(-12 + q * 4.8, -15));

    s.cloak.step(dt, top, px, py, a.t);
    s.mantle.step(dt, back, px * 1.2, py, a.t);

    track(a, [p.hx - 3, p.hy + 11], [p.hx + 8, p.hy - 13], a.mode === "strike" && a.variant === 2 && a.k < .45);
}

function tendrils(rig, a, p, b, front){
    for(let i = 0; i < 8; i++){
        if((i % 2 === 0) !== front)continue;

        const q = i - 3.5;
        const g = a.t * 1.5 * (.6 + p.writhe * .4) + i * 1.37;
        const w = Math.sin(g) * 3.4 * p.writhe, u = Math.cos(g * .83) * 3 * p.writhe;
        const x0 = b.px + q * 3, y0 = b.py + 6;
        const x2 = b.px * .4 + q * 6.4 * p.spread + w - a.move * 5, y2 = 1 - Math.abs(Math.sin(g * .5)) * 5 * p.writhe;
        const pts = curve(x0, y0, x0 + q * 3 + u, y0 + 13, x2, y2, 7);

        /* загнутый кончик */
        const s = Math.sin(g) > 0 ? 1 : -1;

        pts.push(x2 + 2.6 * s, y2 - 1.6, x2 + 2.8 * s, y2 - 4.4);
        rig.shift = front ? .04 : -.16;
        rig.next();
        rig.tube(pts, 3.3, .7, COSMOS);

        /* присоски-огоньки */
        if(front)for(let j = 3; j < 7; j++)rig.dot(pts[j * 2], pts[j * 2 + 1], VIOLET, .35 + Math.sin(a.t * 4 - j + i) * .22 + a.power * .3);
    }

    rig.shift = 0;
}

function hand(rig, a, x, y, ang, open, dim, flip){
    /* дымный след вместо предплечья */
    rig.next(R.F_FLAT);

    for(let i = 0; i < 6; i++){
        const k = i / 6;
        const w = Math.sin(a.t * 3 + i * 1.1 + (flip > 0 ? 0 : 2)) * k * 2.4;

        rig.alpha = .75 * (1 - k * .8);
        rig.ball(x - Math.cos(ang) * (2 + k * 14) - Math.sin(ang) * w, y - Math.sin(ang) * (2 + k * 14) + Math.cos(ang) * w + k * 2, 3 - k * 1.8, 2.8 - k * 1.8, COSMOS);
    }

    rig.alpha = 1;
    rig.push(x, y, ang, 1, flip);
    rig.shift = dim;

    /* золотой браслет, ладонь, пальцы-когти */
    rig.next();
    rig.ball(0, 0, 3.9, 3.4, BONE);
    rig.next();
    rig.poly([-4.6, -3.6, -2.4, -4, -2.4, 4, -4.6, 3.6], GOLD, {v:.6, bevel:.9, power:.4});

    for(let i = 0; i < 4; i++){
        const f = (i - 1.6) * mix(.15, .42, open);
        const l = i === 0 || i === 3 ? 4.6 : 5.6;
        const x1 = 2 + Math.cos(f) * l, y1 = Math.sin(f) * l * 1.2 + (i - 1.5) * .7;
        const g = f * .4 + mix(1.15, .32, open);

        rig.next();
        rig.limb(1.6, (i - 1.5) * 1.4, 1.3, x1, y1, 1.1, BONE);
        rig.limb(x1, y1, 1.1, x1 + Math.cos(g) * 6.6, y1 + Math.sin(g) * 6.6, .45, BONE);
        rig.dot(x1 + Math.cos(g) * 6.4, y1 + Math.sin(g) * 6.4, VIOLET, .6 + a.power * .4);
    }

    /* большой палец */
    rig.next();
    rig.limb(-.5, 2.4, 1.2, 2.6, 5.4, .8, BONE);
    rig.next();
    rig.ball(.4, -.2, 1.5, 1.4, VIOLET);
    rig.shift = 0;
    rig.pop();
    rig.glow(x, y, 9 + a.power * 9, "#c373ff", .24 + a.power * .4);
}

function maw(rig, a, p, b){
    const [cx, cy] = b.core;
    const r = 7.6 * p.maw;
    const spinA = a.t * (2 + a.power * 5);
    const wide = r * 1.95, thin = r * .55, tilt = -.34;
    const hot = a.fury > .5 || a.power > .5 ? DISC : DISC;

    const ringSide = front => {
        rig.next(R.F_FLAT);

        for(let q = 0; q < 3; q++){
            const rx = wide - q * 2.2, ry = thin - q * .7;

            for(let i = 0; i < 74; i++){
                const g = i / 74 * TAU;
                const s = Math.sin(g);

                if((s > 0) !== front)continue;

                const n = noise(Math.cos(g - spinA) * 2.4 + 9 + q, Math.sin(g - spinA) * 2.4 + 9);

                if(n < .3 && q !== 1)continue;

                const x = Math.cos(g) * rx, y = s * ry;

                rig.dot(
                    cx + x * Math.cos(tilt) - y * Math.sin(tilt),
                    cy + x * Math.sin(tilt) + y * Math.cos(tilt),
                    hot, .22 + n * .62 + q * .12 + (Math.cos(g) < 0 ? .1 : 0)
                );
            }
        }
    };

    ringSide(false);

    /* зубы по краю пасти */
    rig.next();

    for(let i = 0; i < 12; i++){
        const g = i / 12 * TAU + Math.sin(a.t * .7) * .1;
        const o = r + 2.6, n = r * (.5 + (i % 2) * .16);
        const w = .19;

        rig.poly([
            cx + Math.cos(g - w) * o, cy + Math.sin(g - w) * o * 1.06,
            cx + Math.cos(g + w) * o, cy + Math.sin(g + w) * o * 1.06,
            cx + Math.cos(g) * n, cy + Math.sin(g) * n * 1.06
        ], BONE, {v:.62 - Math.sin(g) * .2 - Math.cos(g) * .1});
    }

    /* горизонт событий: тьма и тонкое фотонное кольцо */
    rig.clip = (x, y) => {
        const d = Math.hypot(x - cx, (y - cy) / 1.06), g = Math.atan2(y - cy, x - cx);

        return d < r * (.86 + Math.abs(Math.sin(g * 6 + 1.57)) * .1);
    };
    rig.next(R.F_FLAT);
    rig.ball(cx, cy, r, r * 1.06, HOLE);

    for(let i = 0; i < 26; i++){
        const k = (a.t * (.7 + a.power) + hash(i, 40)) % 1;
        const g = hash(i, 41) * TAU + k * 5;

        rig.dot(cx + Math.cos(g) * r * (1 - k), cy + Math.sin(g) * r * (1 - k), i % 3 ? VIOLET : DISC, .3 + k * .6);
    }

    rig.clip = null;

    for(let i = 0; i < 34; i++){
        const g = i / 34 * TAU;

        rig.dot(cx + Math.cos(g) * r * .62, cy + Math.sin(g) * r * .64, VIOLET, .35 + noise(Math.cos(g - spinA) * 2 + 5, Math.sin(g - spinA) * 2 + 5) * .6 + a.power * .2);
    }

    ringSide(true);
    rig.glow(cx, cy, r * 3 + a.power * 12, "#ff8a4c", .2 + a.power * .3 + a.weak * .3);
    rig.glow(cx, cy, r * 1.8, "#c373ff", .3 + a.power * .4);
}

/* украденное солнце: живое сердце, бьётся всё быстрее */
function sunHeart(rig, a, p, b){
    if(p.heart < .03)return;

    const [cx, cy] = b.core;
    const pace = a.mode === "burst" ? 9 : 3.2 + clamp(a.clipT - 1.4, 0, 4) * 1.5;
    const beat = Math.pow(Math.max(0, Math.sin(a.t * pace)), 6) + Math.pow(Math.max(0, Math.sin(a.t * pace - .7)), 8) * .6;
    const r = (3.6 + beat * 2.1) * p.heart * (a.mode === "burst" ? 1.5 : 1);

    rig.next(R.F_FLAT);

    for(let i = 0; i < 12; i++){
        const g = i / 12 * TAU + a.t * .7, l = r + 2 + beat * 6 + (i % 2) * 2;

        rig.line(cx + Math.cos(g) * r, cy + Math.sin(g) * r, cx + Math.cos(g) * l, cy + Math.sin(g) * l, DISC, .75);
    }

    rig.next();
    rig.ball(cx - r * .46, cy - r * .32, r * .74, r * .78, DISC);
    rig.ball(cx + r * .46, cy - r * .32, r * .74, r * .78, DISC);
    rig.poly([cx - r * 1.14, cy - r * .1, cx + r * 1.14, cy - r * .1, cx, cy + r * 1.35], DISC, {v:.62});
    rig.dot(cx - r * .6, cy - r * .6, DISC, 1, 2);
    rig.line(cx - r * .2, cy - r * .9, cx + r * .5, cy - r * 1.9, DISC, .5, true);
    rig.glow(cx, cy, 16 + beat * 26, "#ffb84a", (.35 + beat * .6) * p.heart);
    rig.glow(cx, cy, 8 + beat * 10, "#fff2c0", (.4 + beat * .6) * p.heart);
}

/* из тела вырываются чужие руки */
function manyArms(rig, a, p, b, front){
    if(p.arms < .03)return;

    const [cx, cy] = b.core;

    for(let i = 0; i < 6; i++){
        if((i % 2 === 0) !== front)continue;

        const side = i % 2 ? 1 : -1, row = i >> 1;
        const w = p.arms * (.9 + Math.sin(a.t * 7 + i * 2) * .06);
        const ex = cx + side * (17 + row * 7) * w, ey = cy - (20 - row * 15) * w;
        const hx = cx + side * (41 - Math.abs(row - 1) * 7) * w + Math.sin(a.t * 9 + i) * 2, hy = cy + (-46 + row * 29) * w;

        rig.shift = front ? 0 : -.12;
        rig.next();
        rig.limb(cx + side * 3, cy, 3.4, ex, ey, 2.4, BONE);
        rig.next();
        rig.ball(ex, ey, 3, 3, BONE);
        rig.next();
        rig.limb(ex, ey, 2.4, hx, hy, 1.9, BONE);

        const g = Math.atan2(hy - ey, hx - ex);

        rig.next();
        rig.ball(hx, hy, 3.4, 3.2, BONE);

        for(let f = 0; f < 4; f++){
            const q = g + (f - 1.5) * .5;
            const mx = hx + Math.cos(q) * 5.5, my = hy + Math.sin(q) * 5.5;
            const z = q + (f - 1.5) * .12 + Math.sin(a.t * 12 + f) * .15;

            rig.next();
            rig.limb(hx, hy, 1.4, mx, my, 1.1, BONE);
            rig.limb(mx, my, 1.1, mx + Math.cos(z) * 6, my + Math.sin(z) * 6, .4, BONE);
        }

        rig.shift = 0;
    }
}

function planets(rig, a, p, b, front){
    for(let i = 0; i < 3; i++){
        const g = a.t * (.7 - i * .13) * (1 + a.power * 2) + i * 2.1;
        const z = Math.sin(g);

        if((z > 0) !== front)continue;

        const pull = a.mode === "death" || a.mode === "burst" || a.mode === "limp" ? 1 - a.k : 1;

        /* планеты разлетелись вместе с сердцем */
        if(a.mode === "broken")continue;

        const x = b.px + Math.cos(g) * (31 + i * 4) * pull;
        const y = b.py - 15 + z * 9 * pull + Math.cos(g) * -5;
        const r = [3.2, 2.5, 2][i] * (1 + z * .15);

        rig.shift = front ? 0 : -.18;
        rig.next();
        rig.ball(x, y, r, r, ROCK[i]);

        if(i === 0){
            rig.next(R.F_FLAT);

            for(let q = 0; q < 18; q++){
                const h = q / 18 * TAU;

                if(Math.sin(h) < -.2)continue;

                rig.dot(x + Math.cos(h) * 5.6, y + Math.sin(h) * 1.6 + Math.cos(h) * -1.2, GOLD, .8);
            }
        }

        rig.shift = 0;

        /* хвост орбиты */
        rig.next(R.F_FLAT);

        for(let q = 1; q < 7; q++){
            const h = g - q * .09, zz = Math.sin(h);

            rig.alpha = .55 - q * .07;
            rig.dot(b.px + Math.cos(h) * (31 + i * 4) * pull, b.py - 15 + zz * 9 * pull + Math.cos(h) * -5, VIOLET, .7);
        }

        rig.alpha = 1;
    }
}

/* голова отдельно: в сцене казни она остаётся в руке рыцаря */
function head(rig, a, p, nx, ny, ang){
    rig.push(nx, ny, ang);

    /* рога держат звезду */
    rig.next();
    rig.tube([4, -11, 11, -14, 15.5, -20, 15, -27, 10.5, -31.5, 6, -32], 2.8, .5, HORN);
    rig.next();
    rig.tube([-4, -11, -11, -14, -15.5, -20, -15, -27, -10.5, -31.5, -6, -32], 3.1, .5, HORN);

    for(const q of [-1, 1]){
        rig.line(q * 9, -15, q * 10, -11, GOLD, .75);
        rig.line(q * 14, -21, q * 17, -20, GOLD, .75);
        rig.next();
        rig.tube([q * 14.5, -22, q * 19, -25, q * 20, -30], 1.6, .4, HORN);
    }

    /* отсечённая голова гаснет: off 0..1 */
    const live = 1 - (a.off || 0);
    const beat = Math.sin(a.t * 2.6) * live;
    const sr = (2.6 + beat * .4 + a.power * 2.2) * live;

    if(live > .05){
        const ray = (sr + 3 + beat * 1.2 + a.power * 4) * live;

        rig.next(R.F_FLAT);
        rig.ball(0, -25, sr, sr, VIOLET);
        rig.dot(-1, -26, VIOLET, 1, 2);
        rig.line(-ray, -25, ray, -25, VIOLET, .72);
        rig.line(0, -25 - ray, 0, -25 + ray, VIOLET, .72);
        rig.glow(0, -25, 17 + a.power * 14, "#d98aff", (.5 + a.power * .4) * live);
    }

    rig.next();
    MAP.e = live < .4 ? [HOLE, .1] : [VIOLET, .5 + a.power * .4 + a.fury * .12];
    MAP.E = live < .15 ? [HOLE, .1] : [VIOLET, .98 * live];
    MAP.v = live < .4 ? [BONE, .3] : [VIOLET, .3 + a.power * .4];
    MAP.V = live < .3 ? [BONE, .2] : [VIOLET, .8 + beat * .15];
    rig.stamp(SKULL, MAP, 7, 13);
    rig.glow(0, -5, 12 + a.power * 7, "#d98aff", (.34 + a.power * .4) * live);
    rig.pop();
}

function draw(rig, a, p, E){
    clock = a.t;
    storm = a.power * .5 + a.fury * .25;

    const b = bones(p), s = a.sim;
    const ang = p.lean + p.head;

    if(a.part === "head"){
        head(rig, a, p, 0, 0, 0);

        return;
    }

    planets(rig, a, p, b, false);

    /* мантия-шлейф за спиной */
    rig.next();
    rig.shift = -.14;
    rig.mesh(s.mantle.p, 6, 7, COSMOS, (u, v) => .34 + Math.sin(u * 14 + v * 3) * .2,
        (u, v) => v > .82 + Math.sin(u * 23) * .16);
    rig.shift = 0;

    tendrils(rig, a, p, b, false);
    manyArms(rig, a, p, b, false);

    /* дальние костяные рёбра-шипы на плечах */
    for(const q of [[8, -13, 22, -21, 26, -33], [6, -14, 17, -26, 18, -38]]){
        const u = b.S(q[0], q[1]), m = b.S(q[2] * p.spread, q[3]), w = b.S(q[4] * p.spread, q[5]);

        rig.shift = -.14;
        rig.next();
        rig.tube(curve(u[0], u[1], m[0], m[1], w[0], w[1], 6), 2.4, .5, BONE);
        rig.shift = 0;
    }

    /* плащ-небо */
    rig.next();
    rig.mesh(s.cloak.p, 9, 9, COSMOS, (u, v) => {
        const nx = u * 2 - 1;

        return .5 - nx * .2 + Math.sin(u * 19 + v * 2 + Math.sin(a.t) * .6) * .2 - v * .05;
    }, (u, v) => v > .86 + Math.sin(u * 25) * .1);
    rig.flags = R.F_FLAT;

    /* светящаяся кайма */
    rig.mesh(s.cloak.p, 9, 9, VIOLET, (u, v) => .2 + noise(u * 8, a.t) * .5 + a.power * .25,
        (u, v) => v > .86 + Math.sin(u * 25) * .1 || v < .825 + Math.sin(u * 25) * .1);

    tendrils(rig, a, p, b, true);

    /* плечи */
    rig.next();
    rig.push(b.px, b.py, p.lean);
    rig.poly([-15, -8, -13, -15, -5, -20, 6, -20, 14, -15, 16, -8, 9, -4, -8, -4], COSMOS, {v:.56, cyl:[0, 17]});
    rig.pop();

    maw(rig, a, p, b);
    sunHeart(rig, a, p, b);
    manyArms(rig, a, p, b, true);

    /* ближние шипы */
    for(const q of [[-9, -12, -23, -19, -27, -31], [-6, -14, -17, -25, -18, -37], [-11, -9, -24, -12, -32, -20]]){
        const u = b.S(q[0], q[1]), m = b.S(q[2] * p.spread, q[3]), w = b.S(q[4] * p.spread, q[5]);

        rig.next();
        rig.tube(curve(u[0], u[1], m[0], m[1], w[0], w[1], 6), 2.7, .5, BONE);
    }

    /* золотая цепь-ожерелье */
    for(let i = 0; i < 8; i++){
        const q = b.S(-10 + i * 3, -15 + Math.sin(i / 7 * Math.PI) * 3.4);

        rig.next();
        rig.ball(q[0], q[1], 1.6, 1.5, GOLD);
    }

    hand(rig, a, p.ox, p.oy, p.oa, p.open, -.06, -1);

    if(a.part !== "body")head(rig, a, p, b.neck[0], b.neck[1], ang);
    else{
        /* срез шеи: из него утекает ночь */
        rig.next(R.F_FLAT);

        for(let i = 0; i < 14; i++){
            const k = (a.t * .9 + hash(i, 61)) % 1;

            rig.alpha = 1 - k;
            rig.dot(b.neck[0] + (hash(i, 62) - .5) * 9 + Math.sin(k * 5 + i) * 3, b.neck[1] - 2 - k * 24, i % 3 ? VIOLET : DISC, .6, i % 4 ? 1 : 2);
        }

        rig.alpha = 1;
    }

    swoosh(rig, a, VIOLET);
    hand(rig, a, p.hx, p.hy, p.ha, p.open, 0, 1);
    planets(rig, a, p, b, true);

    if(a.mode === "windup"){
        if(a.variant === 1)gather(rig, a, b.core[0], b.core[1], DISC, a.k, 38);
        else gather(rig, a, a.variant === 0 ? (p.hx + p.ox) / 2 : p.hx, a.variant === 0 ? p.hy : p.hy, VIOLET, a.k, 28);
    }

    if(a.mode === "channel")gather(rig, a, b.core[0], b.core[1], VIOLET, 1, 42);

    if(a.mode === "strike"){
        shock(rig, a.variant === 0 ? 24 : 0, a.k * 1.3, a.variant === 1 ? DISC : VIOLET, a.variant === 1 ? 60 : 36);

        if(a.variant === 0){
            /* трещины в реальности */
            rig.next(R.F_FLAT);

            for(let i = 0; i < 7; i++){
                const g = Math.min(1, a.k * 3) * (1 - Math.max(0, a.k - .6) / .4);
                const c = -Math.PI * (.12 + i / 7 * .8);
                let x = 24, y = 0;

                for(let j = 0; j < 4; j++){
                    const l = (4 + hash(i, j) * 5) * g;
                    const n = c + (hash(i, j + 9) - .5) * 1.3;
                    const X = x + Math.cos(n) * l * 1.3, Y = y + Math.sin(n) * l * .8;

                    rig.line(x, y, X, Y, VIOLET, .95 - j * .2);
                    x = X;
                    y = Y;
                }
            }
        }
    }

    if(a.mode === "roar")shock(rig, 0, a.k * 1.2, VIOLET, 64);

    motes(rig, a, VIOLET, {n:a.fury > .5 ? 18 : 10, w:72, h:72, speed:.24, sway:7});
}

B.MODELS[4] = {
    key:"void",
    attacks:3,
    glow:() => "#c373ff",
    pose, step, draw, core:a => bones(a.pose).core,
    look:a => ({
        outline:"#04020c",
        rim:"#d9b8ff", rimK:.3,
        back:a.fury > .5 ? "#ff8a5c" : "#c373ff",
        backK:.36 + a.power * .3,
        meltCol:"#e6a0ff"
    })
};

})(typeof window !== "undefined" ? window : globalThis);
