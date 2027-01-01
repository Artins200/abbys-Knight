/* ============================================================
   КОЛОСС БЕЗДНЫ — последняя форма Пожирателя Звёзд
   ------------------------------------------------------------------
   Череп величиной с башню, дуги костяных шипов вместо плеч, длинные
   предплечья и кисти, парящие сами по себе. Нижней половины нет: под
   черепом — рёбра, а в них бьётся украденное Солнце.

   Кости один раз собираются на PixelRig в спрайты, а живым кадром
   правят только положения, повороты, челюсть, огонь в глазницах и
   расходящаяся клетка рёбер — поэтому гигант стоит дёшево.
   ============================================================ */
;(function colossus024(root){

"use strict";

const R = root.ArtsBackPixelRig;
const Souls = root.ArtsBackBossSouls;
const {PixelRig, material, clamp, mix, ik, hash, noise, TAU} = R;

const BONE = material(["#1d1234", "#43345f", "#76679a", "#a99cc4", "#d6cce6", "#f4eeff", "#ffffff"], {amb:.4, dif:.56});
const DEEP = material(["#0a0616", "#170d2c"], {});
const CRACK = material(["#0d0719", "#2a1c46"], {glow:true});
const EMBER = material(["#7a1c4a", "#e0484e", "#ff9a3c", "#ffe08a", "#fffbe6"], {glow:true});
const SUN = material(["#a02a1c", "#e8601c", "#ffa02c", "#ffd860", "#fffbd0"], {amb:.5, dif:.5});

const LOOK = {outline:"#07040f", rim:"#ffffff", rimK:.34, back:"#a06aff", backK:.42};

function toCanvas(rig, look){
    rig.finish(look || LOOK);

    const cv = document.createElement("canvas");

    cv.width = rig.w;
    cv.height = rig.h;
    cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(rig.out.buffer.slice(0)), rig.w, rig.h), 0, 0);

    const lit = document.createElement("canvas");

    lit.width = rig.w;
    lit.height = rig.h;

    const q = lit.getContext("2d");

    q.drawImage(cv, 0, 0);
    q.globalCompositeOperation = "source-in";
    q.fillStyle = "#ffffff";
    q.fillRect(0, 0, rig.w, rig.h);

    return {img:cv, lit, ox:rig.ox, oy:rig.oy};
}

function crackLine(rig, points, m, v){
    for(let i = 0; i < points.length - 2; i += 2)rig.line(points[i], points[i + 1], points[i + 2], points[i + 3], m, v);
}

/* ---------- череп; damage 0..2 — чем дальше, тем меньше от него осталось ---------- */

const smile = x => 37 - x * x * .0118;

function cranium(damage){
    const g = new PixelRig(156, 134, 78, 70);

    g.begin();

    /* сколотая макушка: сквозь дыру видно темноту внутри */
    const chip = (x, y) => {
        const a = Math.atan2(y + 42, x - 33), d = Math.hypot(x - 33, y + 42);
        const b = Math.hypot(x + 38, y + 30), c = Math.atan2(y + 30, x + 38);

        if(d < 13 + Math.sin(a * 5) * 2.4 + Math.sin(a * 11) * 1.3)return false;
        if(damage > 0 && b < 12 + Math.sin(c * 6) * 2.6)return false;

        return !(damage > 1 && x > 15 + Math.sin(y * .9) * 2.4 + Math.sin(y * .37) * 3 && y < -25 + Math.abs(((x * 1.7) % 9) - 4.5) * 1.5);
    };

    g.ball(0, -17, 46, 38, DEEP);
    g.next();
    g.clip = chip;
    g.ball(0, -17, 51, 42, BONE);
    g.flags = R.F_FLAT;
    g.ball(-38, 16, 14, 13, BONE);
    g.ball(38, 16, 14, 13, BONE);
    g.poly([-42, 4, 42, 4, 38, 26, 27, 36, 0, 42, -27, 36, -38, 26], BONE, {v:.56, cyl:[0, 46]});

    /* надбровья и скулы */
    g.limb(-38, -4, 6, -9, -3, 6.5, BONE);
    g.limb(38, -4, 6, 9, -3, 6.5, BONE);
    g.limb(-36, 21, 5.5, -14, 25, 4, BONE);
    g.limb(36, 21, 5.5, 14, 25, 4, BONE);
    g.limb(0, -6, 5, 0, 14, 4, BONE);
    g.clip = null;

    /* глазницы: глубокая тень по краю, внутри — ничто */
    for(const s of [-1, 1]){
        g.next(R.F_FLAT);
        g.shift = -.34;
        g.ball(s * 21, 6.5, 16.5, 14, BONE, s * .12);
        g.shift = 0;
        g.next(R.F_FLAT);
        g.ball(s * 21, 7, 14.6, 12.4, DEEP, s * .12);

        /* злая складка над глазом */
        g.poly([s * 4, 0, s * 9, -7, s * 37, -9, s * 38, -4], BONE, {v:.86});
        g.poly([s * 5, 1.5, s * 10, -3.4, s * 36, -5.6, s * 36, -3.6], BONE, {v:.3});
    }

    /* нос */
    g.next(R.F_FLAT);
    g.poly([-1, 13, -7.5, 25, -5, 27.5, -1, 25], DEEP, {v:.2});
    g.poly([1, 13, 7.5, 25, 5, 27.5, 1, 25], DEEP, {v:.2});

    /* верхние зубы идут по дуге улыбки до самых скул */
    g.next(R.F_FLAT);

    for(let x = -37; x <= 37; x++)for(let y = -6; y < 7; y++)g.dot(x, smile(x) + y, DEEP, .2);

    for(let i = -7; i < 7; i++){
        const x0 = i * 5.1 + .5, x1 = x0 + 4.2;

        if(damage > 0 && (i === 3 || i === -6) || damage > 1 && (i === -2 || i === 5))continue;

        const h = i === -4 || i === 3 ? 9.5 : 7.5;

        g.next(R.F_FLAT);
        g.poly([x0, smile(x0) - 5, x1, smile(x1) - 5, x1 - .4, smile(x1) - 5 + h, x0 + 2, smile(x0) - 4 + h, x0 + .4, smile(x0) - 5 + h - 1], BONE, {v:.8, cyl:[x0 + 2, 3.4]});
    }

    /* трещины */
    g.next(R.F_FLAT);

    const m = damage > 1 ? EMBER : CRACK, v = damage > 1 ? .7 : .1;

    crackLine(g, [24, -34, 17, -28, 19, -21, 11, -15, 13, -9], m, v);
    crackLine(g, [19, -21, 26, -16, 25, -11], m, v);
    crackLine(g, [36, 28, 33, 21, 38, 16, 35, 11], m, v);
    crackLine(g, [-30, -22, -24, -24, -20, -20], CRACK, .3);

    if(damage > 0){
        crackLine(g, [-28, -24, -20, -17, -22, -9, -15, -5], m, v);
        crackLine(g, [-2, -58, 3, -48, -3, -40, 2, -30, -4, -22], m, v);
        crackLine(g, [3, -48, 11, -44, 13, -38], m, v);
    }

    if(damage > 1){
        crackLine(g, [-49, -8, -40, -12, -36, -6, -28, -9], m, .85);
        crackLine(g, [-4, -22, 4, -14, 1, -6, 6, 3], m, .85);
        crackLine(g, [-34, 28, -28, 22, -31, 16], m, .8);
    }

    return toCanvas(g);
}

function jaw(damage){
    const g = new PixelRig(110, 62, 55, 20);
    const low = x => 5 - x * x * .0105;

    g.begin();
    g.poly([-40, -14, -34, 12, -20, 24, -8, 28, 8, 28, 20, 24, 34, 12, 40, -14, 33, -12, 27, 0, 0, 8, -27, 0, -33, -12], BONE, {v:.52, cyl:[0, 44], bevel:2});
    g.next(R.F_FLAT);
    g.limb(-10, 23, 4.5, 10, 23, 4.5, BONE);

    for(let i = -6; i < 6; i++){
        const x0 = i * 5.1 + .5, x1 = x0 + 4.2;

        if(damage > 0 && i === 1 || damage > 1 && (i === -4 || i === 4))continue;

        const h = i === -4 || i === 3 ? 9 : 7;

        g.next(R.F_FLAT);
        g.poly([x0 + .4, low(x0) - h + 2, x0 + 2, low(x0) - h, x1 - .3, low(x1) - h + 2, x1, low(x1) + 3, x0, low(x0) + 3], BONE, {v:.78, cyl:[x0 + 2, 3.4]});
    }

    g.next(R.F_FLAT);
    crackLine(g, [14, 26, 11, 19, 15, 14, 12, 9], damage > 1 ? EMBER : CRACK, damage > 1 ? .7 : .1);

    return toCanvas(g);
}

/* ---------- плечи: кости-языки пламени ---------- */

function spike(n){
    const g = new PixelRig(92, 78, 20, 52);
    const k = [1, .86, .72][n];

    g.begin();
    g.push(0, 0, 0, k);
    g.poly([-13, 13, -14, 1, -7, -9, 4, -13, 17, -19, 27, -31, 33, -46, 37, -33, 34, -22, 48, -30, 60, -31, 50, -21, 38, -10, 47, -8, 35, 1, 22, 5, 14, 13, 2, 17], BONE, {v:.56, bevel:4, power:.5});
    g.next(R.F_FLAT);
    crackLine(g, [-6, 5, 2, 2, 8, -6, 18, -10], CRACK, .4);
    crackLine(g, [10, 8, 18, 0, 28, -4], CRACK, .4);
    g.next();
    g.ball(-4, 4, 9.5, 9, BONE);
    g.ball(-6, 2, 4, 3.4, BONE);
    g.pop();

    return toCanvas(g);
}

function boneShaft(length, two){
    const g = new PixelRig(length + 28, 34, 12, 17);

    g.begin();

    if(two){
        g.limb(0, 4, 5, length * .5, 7.5, 3.1, BONE);
        g.limb(length * .5, 7.5, 3.1, length, 3, 4.6, BONE);
        g.next();
    }

    g.limb(0, -3, 6.4, length * .22, -3.5, 4.2, BONE);
    g.limb(length * .22, -3.5, 4.2, length * .75, -5, 3.9, BONE);
    g.limb(length * .75, -5, 3.9, length, -2, 5.8, BONE);
    g.next();
    g.ball(0, 0, 7.4, 8, BONE);
    g.next();
    g.ball(length, 0, 6.6, 7.6, BONE);
    g.next(R.F_FLAT);
    crackLine(g, [length * .3, -6, length * .36, -3, length * .46, -5, length * .52, -2], CRACK, .3);

    return toCanvas(g);
}

/* ---------- кисть; пальцы смотрят вниз (+y) ---------- */

const HANDS = {
    open:{spread:.2, curl:[.14, .2, .26], reach:1},
    claw:{spread:.33, curl:[-.1, .62, .72], reach:1},
    fist:{spread:.1, curl:[.95, 1.35, 1.2], reach:.8},
    flat:{spread:.42, curl:[.02, .06, .04], reach:1.06},
    grab:{spread:.26, curl:[.26, .44, .5], reach:1}
};

function hand(name){
    const h = HANDS[name];
    const g = new PixelRig(118, 128, 59, 20);

    g.begin();
    g.ball(0, 2, 9, 7, BONE);
    g.next();
    g.ball(-6, 9, 6.4, 5.6, BONE);
    g.next();
    g.ball(5, 9, 6.8, 5.8, BONE);

    /* большой палец */
    const thumb = [[-9, 11], [-19, 23], [-23 + h.curl[1] * 9, 36], [-20 + h.curl[2] * 12, 46]];

    g.next();
    g.limb(...thumb[0], 4.2, ...thumb[1], 3.4, BONE);
    g.next();
    g.limb(...thumb[1], 3.8, ...thumb[2], 2.7, BONE);
    g.next();
    g.limb(...thumb[2], 3.1, ...thumb[3], .7, BONE);

    for(let i = 0; i < 4; i++){
        const q = i - 1.3;
        const l = [27, 31, 30, 25][i] * h.reach;
        let a = Math.PI / 2 - q * h.spread;
        let x = q * 5.4, y = 12;

        /* пясть */
        let nx = x + Math.cos(a) * 17, ny = y + Math.sin(a) * 17;

        g.next();
        g.limb(x, y, 3.3, nx, ny, 3.1, BONE);

        /* фаланги */
        for(let j = 0; j < 3; j++){
            x = nx;
            y = ny;
            a += h.curl[j] * (name === "fist" ? 1.5 : 1) * (q < -.2 ? 1 : 1) * .62;

            const len = l * [.5, .38, .36][j];

            nx = x + Math.cos(a) * len;
            ny = y + Math.sin(a) * len;
            g.next();
            g.ball(x, y, 3.9 - j * .5, 3.8 - j * .5, BONE);
            g.limb(x, y, 3.2 - j * .5, nx, ny, j === 2 ? .7 : 2.7 - j * .4, BONE);
        }
    }

    return toCanvas(g);
}

/* ---------- рёбра и сердце ---------- */

function rib(n){
    const g = new PixelRig(66, 74, 10, 12);
    const k = 1 - n * .13;

    g.begin();
    g.push(0, 0, 0, k);
    g.tube([0, 0, 13, -3, 26, 3, 35, 15, 36, 29, 28, 42, 15, 50], 4.4, 1, BONE);
    g.next();
    g.ball(0, 0, 5, 5, BONE);
    g.pop();

    return toCanvas(g);
}

function heart(){
    const g = new PixelRig(52, 56, 26, 28);

    g.begin();
    g.limb(4, -10, 5, 9, -21, 3.2, SUN);
    g.next();
    g.limb(-3, -10, 5, -9, -19, 3, SUN);
    g.next();
    g.ball(-6, -4, 11, 11, SUN);
    g.flags = R.F_FLAT;
    g.ball(7, -4, 10.5, 11, SUN);
    g.poly([-16, 0, 17, 0, 9, 13, 1, 21, -8, 13], SUN, {v:.52, cyl:[0, 18]});
    g.next(R.F_FLAT);
    crackLine(g, [-2, -8, -6, 0, -3, 8, -6, 14], EMBER, .3);
    crackLine(g, [8, -12, 6, -6, 10, -1], EMBER, .2);

    return toCanvas(g, {outline:"#4a0f1c", rim:"#fffbe0", rimK:.7, back:"#ffe08a", backK:.6});
}

/* ============================================================
   СБОРКА
   ============================================================ */

let art = null;

function build(){
    if(art)return art;

    art = {
        skull:[cranium(0), cranium(1), cranium(2)],
        jaw:[jaw(0), jaw(1), jaw(2)],
        spike:[spike(0), spike(1), spike(2)],
        upper:boneShaft(52, false),
        fore:boneShaft(94, true),
        hand:{},
        rib:[rib(0), rib(1), rib(2)],
        heart:heart()
    };

    for(const name in HANDS)art.hand[name] = hand(name);

    return art;
}

/* The ordinary model has no leg rig. During the final cutscene its whole
   silhouette bends forward around the lower ribs; keeping the same transform
   for the core makes the merger target follow the visible heart exactly. */
function kneelPoint(c, x, y){
    const k = clamp(c.kneel || 0, 0, 1);
    if(k <= 0)return [x, y];

    const pivotY = c.y + 150, a = k * .16, drop = k * 26;
    const dx = x - c.x, dy = y - pivotY, co = Math.cos(a), si = Math.sin(a);

    return [c.x + dx * co - dy * si, pivotY + drop + dx * si + dy * co];
}

class Colossus{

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
        this.heart = 1;
        this.pixelHeart = false;
        this.rainbow = false;
        this.soulPulse = 0;
        this.soulCrack = 0;
        this.kneel = 0;
        this.spread = 1;
        this.dead = 0;
        this.scale = 1;
        this.hands = [-1, 1].map(s => ({
            side:s, x:this.x + s * width * .37, y:this.h * .66, rot:0, pose:"open", flash:0
        }));
        this.debris = {};
        this.core = [this.x, this.y + 88];
    }

    home(side){
        return [this.x + side * this.w * .375, this.h * .63 + Math.sin(this.t * 1.15 + side) * 5];
    }

    /* рассыпаться: каждая кость летит сама */
    shatter(){
        this.dead = .0001;
    }

    update(dt){
        this.t += dt;
        this.flash = Math.max(0, this.flash - dt * 5);
        this.core = kneelPoint(this, this.x, this.y + 88);

        for(const h of this.hands)h.flash = Math.max(0, h.flash - dt * 5);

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

    part(q, key, s, x, y, rot, sx, sy, flash){
        let dx = 0, dy = 0, dr = 0;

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

    draw(q, glow){
        const a = art, t = this.t, X = this.x, Y = this.y;
        const d = Math.min(2, this.damage);
        const breath = Math.sin(t * 1.3);
        const W = this.w;

        q.save();
        q.imageSmoothingEnabled = false;

        const kneel = clamp(this.kneel || 0, 0, 1);

        if(kneel > 0){
            const pivotY = Y + 150;

            q.translate(X, pivotY + kneel * 26);
            q.rotate(kneel * .16);
            q.translate(-X, -pivotY);
        }

        if(this.dead <= 0)this.ring(q, X, Y + 8, false);

        /* ---------- плечи ---------- */

        const span = W * .365 * this.spread;
        const arch = u => [span * u, -4 + Math.sin(u * 2.1) * -20 + u * u * u * 46 + breath * 2.4 * u];

        for(const s of [-1, 1]){
            for(let i = 6; i >= 0; i--){
                const u = .2 + i * .125;
                const [px, py] = arch(u);
                const sway = Math.sin(t * 1.6 - i * .55) * .055;
                const k = 1 - Math.abs(i - 2.4) * .045;

                this.part(q, "spike" + i + (s > 0 ? "R" : "L"), a.spike[i > 4 ? 2 : i > 1 ? 0 : 1], X + s * px, Y + py, s * (-.42 + i * .13 + sway), s * k, k, this.flash * .7);
            }
        }

        /* ---------- руки: плечо → локоть → кисть ---------- */

        for(const h of this.hands){
            const s = h.side;
            const [px, py] = arch(1.02);
            const sx = X + s * px, sy = Y + py + 4;
            const dist = Math.hypot(h.x - sx, h.y - sy);
            const k = Math.max(1, dist / 136);
            const e = ik(sx, sy, h.x, h.y, 50 * k, 90 * k, s > 0 ? -1 : 1);

            this.part(q, "upper" + s, a.upper, sx, sy, Math.atan2(e[1] - sy, e[0] - sx), Math.hypot(e[0] - sx, e[1] - sy) / 52, s, this.flash * .5);
            this.part(q, "fore" + s, a.fore, e[0], e[1], Math.atan2(h.y - e[1], h.x - e[0]), Math.hypot(h.x - e[0], h.y - e[1]) / 94, s, h.flash);
        }

        /* ---------- рёбра и солнце ---------- */

        const hx = X, hy = Y + 88;

        this.core = kneelPoint(this, hx, hy);

        for(const s of [-1, 1])for(let i = 2; i >= 0; i--){
            const o = this.cage;

            this.part(q, "rib" + i + s, a.rib[i], hx + s * (3 + o * (18 - i * 3)), hy - 26 + i * 12 - o * i * 3, s * (-o * (.62 - i * .12) + Math.sin(t * 1.4 + i) * .03), s, 1, this.flash * .4);
        }

        /* позвоночник */
        for(let i = 0; i < 4; i++)this.part(q, "spine" + i, a.rib[2], hx, hy - 34 - i * 7, Math.PI / 2, .22, .5, 0);

        if(this.heart > 0){
            const b = 1 + this.beat * .22;

            if(this.pixelHeart && Souls && Souls.soul){
                if(glow){
                    glow(q, hx, hy, (28 + this.beat * 24) * this.heart, "#ffd84a", .42 + this.beat * .28);
                    glow(q, hx, hy, 15 * this.heart, "#fffbd0", .55);
                }
                Souls.soul(q, hx, hy, 64 * b * this.heart, "omega", this.heart, true, this.t, this.rainbow, this.soulPulse || 0);

                if(this.soulCrack > 0){
                    q.save();
                    q.globalAlpha *= clamp(this.soulCrack, 0, 1);
                    q.fillStyle = "#2a1608";
                    for(const [x, y, w, h] of [[-3,-22,2,7],[-1,-15,2,6],[-4,-9,2,7],[-2,-2,2,6],[1,4,2,7],[3,11,2,6]])q.fillRect(Math.round(hx + x), Math.round(hy + y), w, h);
                    q.restore();
                }
            }else{
                if(glow){
                    glow(q, hx, hy, (30 + this.beat * 34 + this.cage * 26) * this.heart, "#ff9a3c", .5 + this.beat * .4);
                    glow(q, hx, hy, (15 + this.beat * 14) * this.heart, "#fff0b0", .7);
                }

                q.save();
                q.translate(Math.round(hx), Math.round(hy));
                q.scale(b * this.heart, b * this.heart);
                q.drawImage(a.heart.img, -a.heart.ox, -a.heart.oy);

                if(this.beat > .5 || this.flash > 0){
                    q.globalAlpha = Math.max((this.beat - .5) * .8, this.flash * .8);
                    q.drawImage(a.heart.lit, -a.heart.ox, -a.heart.oy);
                }

                q.restore();
            }

            /* когда клетка закрыта, передние рёбра держат сердце */
            if(this.cage < .5 && this.dead <= 0)for(const s of [-1, 1]){
                q.globalAlpha = 1 - this.cage * 2;
                this.part(q, "front" + s, a.rib[1], hx + s * 26, hy - 14, s * 1.25, s * .8, .8, 0);
                q.globalAlpha = 1;
            }
        }

        /* ---------- череп ---------- */

        const J = this.jaw * 27;

        this.part(q, "jaw", a.jaw[d], X - this.tilt * 20, Y + 39 + J, this.tilt * .8, 1, 1, this.flash);

        if(this.dead <= 0){
            /* глотка */
            if(J > 2){
                const w = 30;

                for(let i = -w; i <= w; i++){
                    const top = smile(i) + 1, bottom = 35 - i * i * .009 + J;

                    if(bottom <= top)continue;

                    q.fillStyle = "#0a0616";
                    q.fillRect(Math.round(X + i - this.tilt * 14), Math.round(Y + top), 1, Math.round(bottom - top));

                    const f = noise(i * .13, t * 5) * (bottom - top) * (.35 + this.fire * .65);

                    q.fillStyle = this.fire > .3 ? "#ff9a3c" : "#6a2aa8";
                    q.fillRect(Math.round(X + i - this.tilt * 14), Math.round(Y + bottom - f), 1, Math.round(f));
                    q.fillStyle = this.fire > .3 ? "#fff0b0" : "#b45aff";
                    q.fillRect(Math.round(X + i - this.tilt * 14), Math.round(Y + bottom - f * .45), 1, Math.round(f * .45));
                }

                if(glow)glow(q, X, Y + 40 + J * .5, 30 + J + this.fire * 26, this.fire > .3 ? "#ff8a3c" : "#a04aff", .4 + this.fire * .5);
            }
        }

        this.part(q, "skull", a.skull[d], X, Y, this.tilt, 1, 1, this.flash);

        if(this.dead <= 0){
            this.gaze(q, glow, d);
            this.ring(q, X, Y + 8, true);
        }

        /* ---------- кисти поверх всего ---------- */

        for(const h of this.hands)this.part(q, "hand" + h.side, a.hand[h.pose], h.x, h.y, h.rot, h.side > 0 ? 1 : -1, 1, h.flash);

        q.restore();
    }

    /* огонь в глазницах следит за рыцарем */
    gaze(q, glow, d){
        if(this.eyes <= 0)return;

        const t = this.t;
        const cols = d > 1 ? ["#ff5a24", "#ffc04a", "#fffbe0"] : d > 0 ? ["#e0487a", "#ff9a5c", "#fff0c8"] : ["#8a3ae0", "#d08aff", "#ffffff"];

        for(const s of [-1, 1]){
            const cx = this.x + s * 21 + this.look[0] * 5 + Math.sin(this.tilt) * -8, cy = this.y + 8 + this.look[1] * 4 + s * this.tilt * 20;
            const r = (4.2 + Math.sin(t * 7 + s) * .5 + d * .7) * this.eyes;

            if(glow)glow(q, cx, cy, r * 6, cols[0], .75 * this.eyes);

            /* языки пламени */
            for(let i = -4; i <= 4; i++){
                const h = (noise(i * .6 + s * 9, t * 6) * (8 + d * 6) + 2) * (1 - Math.abs(i) / 5.5) * this.eyes;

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

    /* расколотое кольцо звёзд вокруг черепа */
    ring(q, x, y, front){
        const t = this.t, rx = this.w * .3 * this.spread, ry = 37;
        const tilt = -.13 + Math.sin(t * .4) * .05;

        for(let i = 0; i < 240; i++){
            const g = i / 240 * TAU + t * .5;
            const s = Math.sin(g);

            if(s > 0 !== front)continue;

            const n = noise(Math.cos(g - t * .9) * 2.6 + 9, Math.sin(g - t * .9) * 2.6 + 9);

            if(n < .36)continue;

            const j = hash(i, 3) * 7 - 3.5;
            const px = Math.cos(g) * (rx + j * 1.6), py = s * (ry + j);

            q.globalAlpha = .35 + n * .65;
            q.fillStyle = n > .72 ? "#fff0c8" : n > .54 ? "#ffb05a" : "#c0509a";

            const z = n > .5 ? 2 : 1;

            q.fillRect(Math.round(x + px * Math.cos(tilt) - py * Math.sin(tilt)), Math.round(y + px * Math.sin(tilt) + py * Math.cos(tilt)), z, z);
        }

        q.globalAlpha = 1;
    }
}

void mix;
void clamp;

root.ArtsBackColossus = {Colossus, build, HANDS};

})(typeof window !== "undefined" ? window : globalThis);
