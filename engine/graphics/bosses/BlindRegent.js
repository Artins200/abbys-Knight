/* ============================================================
   БОСС 0 — СЛЕПОЙ РЕГЕНТ
   Король в потускневшем золоте: повязка на глазах, седые волосы,
   нимб-корона, пурпурная мантия и рунный двуручник, на который он
   опирается. Во второй фазе нимб раскалывается, руны горят алым.
   ============================================================ */
;(function blindRegent023(root){

"use strict";

const R = root.ArtsBackPixelRig;
const B = root.ArtsBackBosses;
const {material, Cloth, ik, mix, TAU} = R;
const {spin, foot, track, swoosh, motes, gather, shock} = B.parts;

const GOLD = material(["#2c1710", "#573018", "#8c5622", "#c98a30", "#f0c557", "#fff0a8"], {metal:true});
const PLATE = material(["#17121f", "#2a2238", "#433955", "#665a7a", "#9689a6", "#d3c8da"], {metal:true});
const STEEL = material(["#2b3350", "#525f86", "#8593b8", "#b9c7e0", "#e6f0ff", "#ffffff"], {metal:true});
const CAPE = material(["#160a24", "#28103d", "#421a5c", "#61297f", "#843f9f", "#a864bd"]);
const LINING = material(["#2a0714", "#4d0e20", "#7a1a2e", "#a92f3f"]);
const FUR = material(["#6d6480", "#a79db4", "#d9d2de", "#fbf7f4"]);
const HAIR = material(["#5b5872", "#8d8ba6", "#c3c2d4", "#eeeef6", "#ffffff"]);
const SKIN = material(["#4a3346", "#7d5a66", "#b28b8b", "#dcbcae", "#f3ddcb"]);
const BAND = material(["#12091c", "#221232", "#3a1f50"]);
const AMBER = material(["#8a3410", "#e07a1e", "#ffb545", "#ffe39a", "#fffbe0"], {glow:true});
const RED = material(["#6d0a22", "#cf1f3c", "#ff4d5c", "#ff9a94", "#fff0e6"], {glow:true});
const DARK = material(["#0c0812", "#1a1222"]);

const HEAD = [
    "...hHHHHHh...",
    "..hHwwwHHHh..",
    ".hHwwHHHHHHh.",
    ".hHwHsSSSSLs.",
    ".hHHsSSSLLLs.",
    ".bBBCCCCCCBb.",
    ".bBCCCeCCeCb.",
    ".bbBBCCCCBBb.",
    ".hHssSSSLSL..",
    ".hHhsSSSLLS..",
    ".hHhssSkkk...",
    "..hhsssSSS...",
    "...h.ssss...."
];

const HEADMAP = {
    h:[HAIR, .1], H:[HAIR, .5], w:[HAIR, .85],
    s:[SKIN, .15], S:[SKIN, .5], L:[SKIN, .8],
    b:[BAND, .1], B:[BAND, .45], C:[BAND, .9],
    k:[DARK, .1]
};

const BLADE = 37;

function pose(a, E){
    const t = a.t, k = a.k, v = a.variant;
    const breath = Math.sin(t * 1.9);

    /* покой: обе руки на навершии, меч вонзён перед собой */
    const p = {
        x:0, hip:-25 + breath * .35, lean:.02, head:breath * .02, chest:breath,
        hx:13, hy:-37 + breath * .4, wa:1.57, two:1, ox:13, oy:-37,
        lx:-6, ly:0, rx:7, ry:0, halo:1
    };

    if(a.mode === "idle" || a.mode === "walk"){
        const m = a.move;

        if(m > .02){
            const near = foot(a.walk, 7, 5), far = foot(a.walk + Math.PI, 7, 5);
            const bob = Math.abs(Math.cos(a.walk));

            p.lx = mix(p.lx, -2 + near[0], m);
            p.ly = near[1] * m;
            p.rx = mix(p.rx, 3 + far[0], m);
            p.ry = far[1] * m;
            p.hip = mix(p.hip, -26 + bob * 1.8, m);
            p.lean = mix(p.lean, .1, m);
            p.head = mix(p.head, -.05 + Math.sin(a.walk) * .03, m);

            /* волочит клинок за собой */
            p.hx = mix(p.hx, -13 + Math.sin(a.walk) * 1.5, m);
            p.hy = mix(p.hy, -25 + bob, m);
            p.wa = mix(p.wa, 2.5 + Math.sin(a.walk) * .04, m);
            p.two = 1 - m;
            p.ox = 13 - Math.sin(a.walk) * 4;
            p.oy = -27 + bob;
        }
    }

    if(a.mode === "windup"){
        const w = E.out(Math.min(1, k * 1.5)), s = k > .7 ? Math.sin(t * 60) * .5 : 0;

        if(v === 0){
            /* двуручный удар сверху */
            Object.assign(p, {hx:-3 + s, hy:mix(-40, -58, w), wa:mix(1, -2.25, w), hip:-26, lean:-.16 * w, head:-.12, lx:-9, rx:9});
        }else if(v === 1){
            /* широкий мах */
            Object.assign(p, {hx:-16 + s, hy:-35, wa:mix(1.8, 3.35, w), two:0, ox:14, oy:-36, hip:-22, lean:-.1 * w, lx:-10, rx:8});
        }else{
            /* укол */
            Object.assign(p, {hx:-13 + s, hy:-41, wa:mix(1.4, .03, w), two:0, ox:17, oy:-40, hip:-22, lean:-.14, lx:-11, rx:8});
        }
    }

    if(a.mode === "strike"){
        const back = E.io(Math.max(0, k - .55) / .45);

        if(v === 0){
            Object.assign(p, {x:5, hx:19, hy:-15, wa:.42, hip:-18, lean:.42, head:.1, lx:-12, rx:14});
        }else if(v === 1){
            Object.assign(p, {x:4, hx:20, hy:-34, wa:-.55, two:0, ox:-9, oy:-34, hip:-20, lean:.25, lx:-11, rx:13});
        }else{
            Object.assign(p, {x:9, hx:25, hy:-37, wa:0, two:0, ox:-12, oy:-38, hip:-19, lean:.4, lx:-16, rx:14});
        }

        if(back > 0){
            p.x *= 1 - back;
            p.lean *= 1 - back * .6;
        }
    }

    if(a.mode === "cast"){
        const w = E.bump(Math.min(1, k * 1.2));

        if(v === 2)Object.assign(p, {x:8, hx:25, hy:-36, wa:0, two:0, ox:-12, oy:-37, hip:-19, lean:.38, lx:-15, rx:13});
        else if(v === 1)Object.assign(p, {hx:16, hy:-42, wa:mix(-2.4, .3, E.out(k)), two:0, ox:-12, oy:-40, hip:-23, lean:.12, lx:-9, rx:9});
        else Object.assign(p, {hx:9, hy:-44 - w * 5, wa:-1.57, hip:-24, lean:-.05, head:-.1});
    }

    if(a.mode === "rush")Object.assign(p, {x:4, hx:22, hy:-34, wa:0, two:0, ox:-12, oy:-36, hip:-20, lean:.42, lx:-14, rx:12});

    if(a.mode === "dodge")Object.assign(p, {x:-3, hx:12, hy:-38, wa:-1.1, hip:-19, lean:-.24, lx:-11, rx:4, ry:-3});

    if(a.mode === "weak"){
        const pant = Math.sin(t * 5);

        Object.assign(p, {hx:12, hy:-36, wa:1.45, hip:-19 + pant * .7, lean:.3 + pant * .02, head:.28, lx:-8, rx:10});
    }

    if(a.mode === "roar"){
        const w = E.bump(Math.min(1, k * 1.1)), s = Math.sin(t * 55) * w * .7;

        Object.assign(p, {x:s, hx:16, hy:-50, wa:mix(1.57, -1.15, E.out(Math.min(1, k * 3))), two:0, ox:-17, oy:-48, hip:-24, lean:-.2 * w, head:-.3 * w, lx:-9, rx:9, halo:1 + w * .35});
    }

    if(a.mode === "intro"){
        const w = E.io(Math.min(1, k * 1.3));

        Object.assign(p, {hip:mix(-15, -25, w), lean:mix(.42, 0, w), head:mix(.45, 0, w), hy:mix(-34, -37, w), lx:-8, rx:9, halo:w});
    }

    if(a.mode === "death"){
        const w = E.io(Math.min(1, k * 2.4));

        Object.assign(p, {hx:15, hy:mix(-38, -28, w), wa:mix(1.57, 1.25, w), hip:mix(-24, -12, w), lean:mix(-.1, .55, w), head:.5 * w, lx:-13, rx:10, halo:1 - w});
    }

    p.lean -= a.flinch * .1;
    p.head -= a.flinch * .14;

    return p;
}

/* опорные точки тела */
function bones(p){
    const S = (x, y) => spin(p.x, p.hip, p.lean, x, y);

    return {
        S,
        near:S(-10.5, -19.5 - p.chest * .3),
        far:S(10, -19.5 - p.chest * .3),
        neck:S(1.5, -24 - p.chest * .3),
        core:S(1, -16)
    };
}

function step(a, dt, px, py){
    const p = a.pose, b = bones(p), s = a.sim;

    if(!s.cape){
        s.cape = new Cloth(7, 9, (q, r) => [(q - 3) * r * .55 - r * 1.15, r * 5.2], {stiff:.075, wind:.06});
        s.hair = new Cloth(3, 6, (q, r) => [(q - 1) * .6 - r * .75, r * 3.2], {stiff:.09, wind:.05, speed:2.2});
        s.band = new Cloth(2, 7, (q, r) => [-r * 2.6, r * 1.9 + q * 0], {stiff:.05, wind:.2, speed:3});
        s.tab = new Cloth(3, 6, (q, r) => [(q - 1) * r * .25, r * 3.7], {stiff:.12, wind:.025});
    }

    const cape = [], hair = [];

    for(let q = 0; q < 7; q++)cape.push(...b.S(-13 + q * 3.6, -21 + Math.abs(q - 3) * .5));
    for(let q = 0; q < 3; q++)hair.push(...b.S(-5 + q * 3.2, -27));

    const knot = spin(b.neck[0], b.neck[1], p.lean + p.head, -6, -8);
    const belt = [...b.S(-3, 0), ...b.S(1, 0), ...b.S(5, 0)];

    s.cape.step(dt, cape, px * 1.2, py, a.t);
    s.hair.step(dt, hair, px, py, a.t);
    s.band.step(dt, [knot[0], knot[1], knot[0], knot[1] + 2], px * 1.4, py, a.t);
    s.tab.step(dt, belt, px, py, a.t);

    const c = Math.cos(p.wa), n = Math.sin(p.wa);

    track(
        a,
        [p.hx + c * 6, p.hy + n * 6],
        [p.hx + c * BLADE, p.hy + n * BLADE],
        (a.mode === "strike" && a.k < .5) || (a.mode === "cast" && a.variant && a.k < .5) || a.mode === "rush"
    );
}

function leg(rig, hx, hy, fx, fy, dim){
    const [kx, ky, ax, ay] = ik(hx, hy, fx, fy - 4, 11.5, 11.5, -1);

    rig.shift = dim;
    rig.next();
    rig.limb(hx, hy, 4.8, kx, ky, 3.7, PLATE);
    rig.next();
    rig.limb(kx, ky, 3.7, ax, ay, 2.9, GOLD);
    rig.next();
    rig.poly([ax - 3.5, ay - 1, ax + 3, ay - 1, ax + 8, fy - 2, ax + 8.5, fy, ax - 4, fy], GOLD, {v:.44, bevel:1.4, power:.5});
    rig.next();
    rig.ball(kx + .8, ky, 3.4, 3.6, GOLD);
    rig.dot(kx + .5, ky - 1.5, GOLD, .99);
    rig.shift = 0;
}

function arm(rig, S, hx, hy, bend, dim){
    const [ex, ey, x, y] = ik(S[0], S[1], hx, hy, 11.5, 12, bend);

    rig.shift = dim;
    rig.next();
    rig.limb(S[0], S[1], 4.3, ex, ey, 3.4, PLATE);
    rig.next();
    rig.limb(ex, ey, 3.6, mix(ex, x, .8), mix(ey, y, .8), 3, GOLD);
    rig.next();
    rig.ball(ex, ey, 3, 3, GOLD);
    rig.next();
    rig.ball(x, y, 3, 2.8, PLATE);
    rig.shift = 0;
}

function pauldron(rig, S, lean, size, dim){
    rig.push(S[0], S[1], lean, size);
    rig.shift = dim;
    rig.next();
    rig.poly([-6, 2, -6, 5, 4, 5, 5, 1], PLATE, {v:.5, bevel:1.2});
    rig.next();
    rig.poly([-8, 2, -8, -3, -5, -6.5, 0, -7.5, 5, -5, 6, 1, 2, 3, -4, 3.5], GOLD, {v:.5, bevel:2, power:.5});
    rig.line(-6, -1, 4, -2, GOLD, .12);
    rig.line(-6, 0, 4, -1, GOLD, .86);
    rig.next();
    rig.poly([-7, -4, -13, -10, -3, -7], GOLD, {v:.72});
    rig.shift = 0;
    rig.pop();
}

function sword(rig, a, p, hot){
    rig.push(p.hx, p.hy, p.wa);

    /* рукоять и гарда */
    rig.next();
    rig.limb(-8, 0, 1.4, 5, 0, 1.4, DARK);
    rig.next();
    rig.ball(-9, 0, 2.3, 2.3, hot);

    /* клинок */
    rig.next();
    rig.poly([6, -3.2, 31, -2.6, BLADE + 1, 0, 31, 2.6, 6, 3.2], STEEL, {v:.62, bevel:1.3, power:.55});
    rig.line(7, 0, 32, 0, STEEL, .22);

    const pulse = .55 + Math.sin(a.t * 3) * .15 + a.power * .4;

    for(let i = 0; i < 5; i++){
        const x = 10 + i * 4.6;

        rig.line(x, 0, x + 2, 0, hot, pulse - i * .05 + a.power * .2);
        if(i % 2)rig.dot(x + 1, -1, hot, pulse - .1);
    }

    rig.next();
    rig.poly([4, -7.5, 7.5, -9, 7, -2, 8.5, 0, 7, 2, 7.5, 9, 4, 7.5, 3, 0], GOLD, {v:.55, bevel:1.4, power:.5});
    rig.next();
    rig.ball(5.6, 0, 1.9, 1.9, hot);

    rig.glow(20, 0, 15 + a.power * 14, a.fury > .5 ? "#ff3350" : "#ffb145", .16 + a.power * .5);
    rig.pop();
}

function halo(rig, a, p, H, hot){
    const f = a.fury, spinA = a.t * (.25 + a.power * .8);

    rig.push(H[0] - 1.5, H[1] - 6, 0, Math.max(.05, p.halo));
    rig.next();

    for(let i = 0; i < 12; i++){
        const ang = i / 12 * TAU + spinA;
        const broken = f > .5 && i % 4 === 1;
        const out = f * (i % 3) * 1.6 + (broken ? 3 : 0);
        const r = 11 + out;
        const len = i % 2 ? 3.4 : 6;
        const w = .16;

        rig.poly([
            Math.cos(ang - w) * r, Math.sin(ang - w) * r,
            Math.cos(ang) * (r + len), Math.sin(ang) * (r + len),
            Math.cos(ang + w) * r, Math.sin(ang + w) * r
        ], GOLD, {v:.68 + Math.sin(ang - 2.2) * .3});

        if(!broken){
            const s = TAU / 24 * (f > .5 ? .8 : 1.05);

            rig.poly([
                Math.cos(ang - s) * (r - 2.4), Math.sin(ang - s) * (r - 2.4),
                Math.cos(ang - s) * r, Math.sin(ang - s) * r,
                Math.cos(ang + s) * r, Math.sin(ang + s) * r,
                Math.cos(ang + s) * (r - 2.4), Math.sin(ang + s) * (r - 2.4)
            ], GOLD, {v:.52 + Math.cos(ang + 2.3) * .3});
        }
    }

    rig.glow(0, 0, 22 + a.power * 10, f > .5 ? "#ff3350" : "#ffc861", .22 + a.power * .3);
    rig.pop();
}

function draw(rig, a, p, E){
    const b = bones(p), s = a.sim;
    const hot = a.fury > .5 ? RED : AMBER;
    const H = spin(b.neck[0], b.neck[1], p.lean + p.head, 1, -7);

    halo(rig, a, p, H, hot);

    /* мантия: пурпур снаружи, багровая подкладка у края */
    rig.next();
    rig.mesh(s.cape.p, 7, 9, CAPE, (u, v) => {
        const fold = Math.sin(u * 17 + v * 2.2 + Math.sin(a.t * 1.2) * .5);

        return .4 + fold * .24 - v * .1 + (1 - u) * .12;
    }, (u, v) => v > .9 + Math.sin(u * 31) * .05 + Math.sin(u * 13 + 1) * .05);

    rig.flags = R.F_FLAT;
    rig.mesh(s.cape.p, 7, 9, GOLD, (u, v) => .45 + Math.sin(u * 17 + v * 2.2) * .3,
        (u, v) => v < .8 + Math.sin(u * 13) * .03 || v > .84 + Math.sin(u * 13) * .03);
    rig.mesh(s.cape.p, 7, 9, LINING, (u, v) => .5 + Math.sin(u * 17 + v * 2) * .4,
        (u, v) => u < .68 || v < .25 || v > .8);

    /* волосы за спиной */
    rig.next();
    rig.mesh(s.hair.p, 3, 6, HAIR, (u, v) => .62 + Math.sin(u * 14 + v * 3) * .28 - v * .25,
        (u, v) => v > .8 + Math.sin(u * 20) * .15);

    leg(rig, p.x + 4, p.hip, p.x + p.rx, p.ry, -.16);

    const farHand = p.two > .5 ? [p.hx - Math.cos(p.wa) * 3, p.hy - Math.sin(p.wa) * 3 + 2] : [p.ox, p.oy];
    const behind = p.two < .5;

    if(behind){
        arm(rig, b.far, farHand[0], farHand[1], p.ox < b.far[0] ? -1 : 1, -.12);
        pauldron(rig, b.far, p.lean, .78, -.14);
    }

    leg(rig, p.x - 4, p.hip, p.x + p.lx, p.ly, 0);

    /* торс */
    rig.push(p.x, p.hip, p.lean);
    rig.next();
    rig.poly([-6, -11, 7, -11, 8, 2, -7, 2], PLATE, {v:.48, cyl:[0, 9]});
    rig.line(-6, -8, 7, -8, PLATE, .1);
    rig.line(-6, -5, 7, -5, PLATE, .1);

    /* латная юбка */
    rig.next();
    rig.poly([-8, -2, -1, -2, -2, 9, -11, 7], GOLD, {v:.5, bevel:1.6, power:.45});
    rig.next();
    rig.poly([4, -2, 9, -2, 11, 6, 4, 8], GOLD, {v:.4, bevel:1.6, power:.4});
    rig.pop();

    /* набедренная ткань */
    rig.next();
    rig.mesh(s.tab.p, 3, 6, CAPE, (u, v) => .62 + Math.sin(u * 7 + a.t) * .16 - v * .15,
        (u, v) => v > 1 - Math.abs(u - .5) * .4);
    rig.flags = R.F_FLAT;
    rig.mesh(s.tab.p, 3, 6, GOLD, () => .72, (u, v) => (u > .16 && u < .84) && v < .8 || v > 1 - Math.abs(u - .5) * .4);

    rig.push(p.x, p.hip, p.lean);

    /* кираса */
    const c = p.chest * .3;

    rig.next();
    rig.poly([-9, -20 - c, -4, -23 - c, 6, -23 - c, 10, -20 - c, 10, -13, 7, -8, 0, -6, -7, -8, -10, -14], GOLD, {v:.46, cyl:[0, 12], bevel:1.6, power:.4});
    rig.line(1, -20, 1, -8, GOLD, .18);
    rig.line(-7, -12, 0, -10, GOLD, .2);
    rig.line(2, -10, 8, -12, GOLD, .2);
    rig.next();
    rig.poly([-8, -3, 9, -3, 9, 0, -8, 0], GOLD, {v:.66, cyl:[0, 10]});
    rig.next();
    rig.ball(1, -1.6, 2.4, 2, hot);

    /* сердце-самоцвет: разгорается, когда регент уязвим */
    const beat = .5 + Math.sin(a.t * (a.weak ? 9 : 3)) * .2 + a.weak * .3 + a.power * .3;

    rig.next();
    rig.poly([1, -20, 4.2, -16, 1, -11.5, -2.2, -16], GOLD, {v:.3});
    rig.poly([1, -18.6, 3, -16, 1, -13, -1, -16], hot, {v:beat});
    rig.glow(1, -16, 9 + a.weak * 9, a.fury > .5 ? "#ff3350" : "#ffb145", .25 + a.weak * .55);

    /* горностаевый воротник */
    rig.next();

    for(let i = 0; i < 6; i++){
        const x = -10 + i * 4.2;

        rig.ball(x, -21 - c - Math.sin(i / 5 * Math.PI) * -1.5, 3.2, 2.9, FUR);
        if(i % 2)rig.dot(x, -20, DARK, .1);
    }

    rig.pop();

    /* концы повязки летят за головой */
    rig.next();
    rig.mesh(s.band.p, 2, 7, BAND, (u, v) => .75 - v * .3 + Math.sin(v * 12 - a.t * 4) * .25);

    /* голова */
    rig.push(b.neck[0], b.neck[1], p.lean + p.head);
    rig.next();
    rig.limb(0, 1, 2.6, 1, -3, 2.4, SKIN);
    rig.next();
    HEADMAP.e = [hot, .72 + Math.sin(a.t * 2.4) * .15 + a.power * .3];
    rig.stamp(HEAD, HEADMAP, 5.6, 13);
    rig.glow(4, -7, 7 + a.power * 5, a.fury > .5 ? "#ff3350" : "#ffc060", .35 + a.power * .4);

    /* корона */
    rig.next();
    rig.poly([-6, -11, -6.8, -17, -3.6, -13.6, -1.6, -19, .8, -14, 3.4, -20.5, 4.6, -14, 7.8, -17, 7, -11], GOLD, {v:.62, bevel:1.2, power:.45});
    rig.line(-6, -11, 6, -11, GOLD, .22);
    rig.dot(-2, -13, hot, .7);
    rig.dot(3, -13, hot, .95);
    rig.dot(3, -14, hot, .7);
    rig.pop();

    /* меч поверх тела, руки поверх меча */
    swoosh(rig, a, hot);
    sword(rig, a, p, hot);

    if(!behind){
        arm(rig, b.far, farHand[0], farHand[1], 1, -.08);
        pauldron(rig, b.far, p.lean, .78, -.1);
    }

    arm(rig, b.near, p.hx, p.hy, p.hx < b.near[0] - 4 ? -1 : 1, .03);
    pauldron(rig, b.near, p.lean, 1, .02);

    if(a.move > .4 && a.mode === "walk"){
        rig.next(R.F_FLAT);

        const tx = p.hx + Math.cos(p.wa) * BLADE, ty = p.hy + Math.sin(p.wa) * BLADE;

        for(let i = 0; i < 4; i++){
            const k = (a.t * 4 + i * .27) % 1;

            rig.dot(tx - k * 9, ty - Math.sin(k * 3) * (3 + i * 1.5), hot, 1 - k);
        }
    }

    if(a.mode === "windup"){
        const x = p.hx + Math.cos(p.wa) * 24, y = p.hy + Math.sin(p.wa) * 24;

        gather(rig, a, x, y, hot, a.k, 26);
    }

    if(a.mode === "strike" && a.variant === 0)shock(rig, 32, a.k * 1.3, hot, 34);
    if(a.mode === "roar")shock(rig, 0, a.k * 1.2, hot, 58);
    if(a.fury > .3)motes(rig, a, hot, {n:9, w:46, h:52, speed:.55});
}

B.MODELS[0] = {
    key:"regent",
    attacks:3,
    glow:a => a.fury > .5 ? "#ff3350" : "#ffb145",
    pose, step, draw, core:a => bones(a.pose).core,
    look:a => ({
        outline:"#0d0714",
        rim:"#fff2cf", rimK:.22,
        back:a.fury > .5 ? "#ff3350" : "#b06adf",
        backK:.24 + a.power * .3 + a.fury * .1,
        meltCol:"#ffcf6a"
    })
};

})(typeof window !== "undefined" ? window : globalThis);
