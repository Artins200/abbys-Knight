/* ============================================================
   ОМЕГА — последняя форма Пожирателя Звёзд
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

/* The finale uses the same crisp sprite rig at the reference's proportions.
   This is a temporary renderer pose, not a second boss state: combat and
   Duel continue to use Colossus.draw with their original hitboxes. */
function absolutePeak(q, B, glow){
    const names = ["x","y","omegaScale","tilt","jaw","damage","flash","fire","cage","dead","alpha","eyes","peakClean","hiddenParts","look","core"];
    const saved = {};

    for(const key of names)saved[key] = B[key];

    const hands = B.allHands().map(h => ({h, x:h.x, y:h.y, rot:h.rot, pose:h.pose, flash:h.flash}));
    const u = Math.max(.28, Math.min(B.w / 678, B.h / 452));
    let core = null;

    B.peakClean = true;
    B.omegaScale = u;
    B.x = B.w / 2;
    B.y = (B.h - 452 * u) / 2 + 129 * u;
    B.tilt = 0;
    B.look = [0, 0];
    B.jaw = .18;
    B.damage = 0;
    B.flash = 0;
    B.fire = 0;
    B.cage = .62;
    B.dead = 0;
    B.alpha = 1;
    B.eyes = 1;
    B.hiddenParts = Object.create(null);

    for(const h of B.hands){
        h.x = B.x + h.side * 137 * u;
        h.y = B.y + 126 * u;
        h.rot = -h.side * .25;
        h.pose = "open";
        h.flash = 0;
    }
    for(const h of B.raised){
        h.x = B.x + h.side * 302 * u;
        h.y = B.y + 20 * u;
        h.rot = Math.PI;
        h.pose = "open";
        h.flash = 0;
    }
    for(const h of B.outer){
        h.x = B.x + h.side * 187 * u;
        h.y = B.y + 211 * u;
        h.rot = -h.side * .55;
        h.pose = "open";
        h.flash = 0;
    }

    try{
        B.draw(q, glow);
        core = [B.x, B.y + 156 * u];
    }finally{
        for(const key of names)B[key] = saved[key];
        for(const s of hands){
            s.h.x = s.x; s.h.y = s.y; s.h.rot = s.rot; s.h.pose = s.pose; s.h.flash = s.flash;
        }
    }

    return core;
}
root.ArtsBackAbsolutePeak = absolutePeak;

/* Omega из референса — монохромный скелет, а не фиолетовый
   колосс. Единственный тёплый accent — золотой глаз и радужное сердце. */
const BONE = material(["#17131a", "#3d3740", "#777078", "#b8b2ba", "#e8e4ea", "#ffffff", "#ffffff"], {amb:.78, dif:.32});
const DEEP = material(["#050407", "#0b090e"], {});
const CRACK = material(["#09070b", "#242027"], {glow:false});
const EMBER = material(["#6b4308", "#d99a18", "#ffd84a", "#fff0a0", "#fffbe6"], {glow:true});
const SUN = material(["#a02a1c", "#e8601c", "#ffa02c", "#ffd860", "#fffbd0"], {amb:.5, dif:.5});

const LOOK = {outline:"#050407", rim:"#ffffff", rimK:.34, back:"#8b858e", backK:.28};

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
        g.ball(s * 22, 6.5, 18.5, 15.5, BONE, s * .12);
        g.shift = 0;
        g.next(R.F_FLAT);
        g.ball(s * 22, 7, 16.8, 14.2, DEEP, s * .12);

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

    for(let i = -6; i < 6; i++){
        const x0 = i * 6.2 + .5, x1 = x0 + 5.2;

        if(damage > 0 && (i === 3 || i === -6) || damage > 1 && (i === -2 || i === 5))continue;

        const h = i === -4 || i === 3 ? 12 : 10;

        g.next(R.F_FLAT);
        g.poly([x0, smile(x0) - 5, x1, smile(x1) - 5, x1 - .4, smile(x1) - 5 + h, x0 + 2, smile(x0) - 4 + h, x0 + .4, smile(x0) - 5 + h - 1], BONE, {v:.8, cyl:[x0 + 2, 3.4]});
    }

    /* трещины */
    g.next(R.F_FLAT);

    const m = damage > 1 ? EMBER : CRACK, v = damage > 1 ? .7 : .1;

    crackLine(g, [24, -34, 17, -28, 19, -21, 11, -15, 13, -9], m, v);
    crackLine(g, [19, -21, 26, -16, 25, -11], m, v);
    crackLine(g, [36, 28, 33, 21, 38, 16, 35, 11], m, v);
    crackLine(g, [-30, -22, -24, -24, -20, -20], CRACK, .55);
    crackLine(g, [-38, -35, -31, -29, -34, -20, -27, -14], CRACK, .5);
    crackLine(g, [39, -25, 33, -18, 37, -10], CRACK, .45);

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

    for(let i = -5; i < 5; i++){
        const x0 = i * 7 + .5, x1 = x0 + 5.8;

        if(damage > 0 && i === 1 || damage > 1 && (i === -4 || i === 4))continue;

        const h = i === -4 || i === 3 ? 11 : 9;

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

/* ---------- лопатки и рёбра ---------- */

/* В референсе плечо — не пламя и не броня, а плоская костяная
   лопатка с большим тёмным окном. Отдельный спрайт даёт именно такой
   силуэт и остаётся лёгким при анимации. */
function scapula(){
    const g = new PixelRig(150, 150, 75, 75);

    g.begin();
    /* Плоский треугольник с отростком, а не круглая броня.
       Тёмное окно — сквозное, как на референсе. */
    g.poly([-48, 38, -55, 4, -42, -28, -20, -48, 2, -42, 24, -58, 38, -42, 50, -18, 44, 12, 34, 40, 12, 54, -12, 48, 34, -34, 42], BONE, {v:.72, bevel:1.2, power:.4});
    g.next(R.F_FLAT);
    g.poly([-13, -20, 1, -25, 13, -15, 14, 6, 5, 21, -8, 18, -16, 4], DEEP, {v:.1});
    g.poly([-8, -15, 0, -18, 8, -12, 9, 4, 3, 13, -6, 11, -10, 3], CRACK, {v:.1});
    g.limb(-39, 27, 2.2, -20, 37, 1.4, BONE);
    g.limb(23, -29, 2, 34, -12, 1.3, BONE);
    crackLine(g, [-42, -17, -31, -10, -35, 2], CRACK, .35);
    crackLine(g, [20, 31, 29, 20, 25, 10], CRACK, .3);
    crackLine(g, [-30, -25, -20, -12, -25, 2, -15, 14], CRACK, .28);
    crackLine(g, [28, -30, 18, -18, 25, -5], CRACK, .25);

    return toCanvas(g);
}

function rib(n){
    const g = new PixelRig(150, 130, 12, 12);
    const paths = [
        [0, 0, 20, 0, 40, 2, 58, 8, 68, 20, 62, 32, 45, 38, 25, 40],
        [0, 0, 25, 2, 50, 6, 72, 16, 84, 30, 76, 44, 55, 52, 30, 54],
        [0, 0, 30, 4, 60, 12, 86, 26, 100, 44, 90, 62, 65, 74, 35, 78],
        [0, 0, 35, 8, 75, 20, 105, 40, 118, 65, 105, 88, 75, 102, 40, 108],
        [0, 0, 30, 12, 65, 28, 90, 50, 100, 75, 85, 96, 55, 108, 25, 112]
    ];

    g.begin();
    g.tube(paths[n] || paths[2], n < 3 ? 4.8 : 6.4, 1.5, BONE);
    g.next();
    g.ball(0, 0, 5.5, 5.5, BONE);

    return toCanvas(g);
}

function vertebra(){
    const g = new PixelRig(42, 34, 21, 17);

    g.begin();
    g.limb(-17, 0, 2.2, 17, 0, 2.2, BONE);
    g.next();
    g.poly([-10, -7, 10, -7, 12, 6, 8, 10, -8, 10, -12, 6], BONE, {v:.78, bevel:.8});
    g.next(R.F_FLAT);
    g.poly([-5, -3, 5, -3, 6, 3, -6, 3], DEEP, {v:.1});
    g.next();
    g.ball(-10, -5, 3, 2.5, BONE);
    g.ball(10, -5, 3, 2.5, BONE);

    return toCanvas(g);
}

function joint(){
    const g = new PixelRig(60, 60, 30, 30);

    g.begin();
    g.ball(0, 0, 23, 23, BONE);
    g.next(R.F_FLAT);
    g.ball(0, 0, 12, 12, DEEP);
    g.next();
    g.ball(-7, -8, 5, 4, BONE);
    g.ball(7, 8, 4, 3, BONE);

    return toCanvas(g);
}

function pelvis(){
    const g = new PixelRig(190, 150, 95, 25);

    g.begin();
    for(const side of [-1, 1]){
        g.tube([0, 0, side * 28, -8, side * 48, 8, side * 52, 32, side * 35, 52, side * 12, 58], 6, 2, BONE);
    }
    g.next();
    g.ball(0, 0, 15, 12, BONE);
    g.next(R.F_FLAT);
    g.ball(0, 4, 6, 5, DEEP);

    return toCanvas(g);
}

function heart(){
    /* Общий спрайт используется и в бою, и в сценах, где сердце
       вырвано из груди. Поэтому оно не превращается в оранжевый круг. */
    if(Souls){
        const img = Souls.heart("omega");
        const lit = document.createElement("canvas");

        lit.width = img.width;
        lit.height = img.height;
        const q = lit.getContext("2d");

        q.imageSmoothingEnabled = false;
        q.drawImage(img, 0, 0);
        q.globalCompositeOperation = "source-in";
        q.fillStyle = "#ffffff";
        q.fillRect(0, 0, lit.width, lit.height);

        return {img, plain:Souls.heart(4), lit, ox:img.width / 2, oy:img.height / 2};
    }

    /* Запасной вариант для старых сборок без нового модуля. */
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
        scapula:scapula(),
        joint:joint(),
        vertebra:vertebra(),
        pelvis:pelvis(),
        upper:boneShaft(52, false),
        fore:boneShaft(94, true),
        hand:{},
        rib:[rib(0), rib(1), rib(2), rib(3), rib(4)],
        heart:heart()
    };

    for(const name in HANDS)art.hand[name] = hand(name);

    return art;
}

class Colossus{

    constructor(width, height){
        build();
        this.w = width;
        this.h = height;
        this.t = 0;
        this.x = width / 2;
        /* Endings use the original compact pose. SkyBattle opts into the
           oversized combat pose with configureCombat(). */
        this.omegaScale = Math.max(.28, Math.min(.52, height / 520, width / 960));
        this.homeY = (height - 452 * this.omegaScale) / 2 + 129 * this.omegaScale;
        this.y = this.homeY;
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
        this.spread = 1;
        this.dead = 0;
        this.scale = 1;
        this.omega = true;
        this.combat = false;
        this.hyper = false;
        this.shed = 0;
        this.pixelHeart = false;
        this.rainbow = false;
        this.soulPulse = 0;
        this.alpha = 1;
        this.hiddenParts = Object.create(null);
        this.hands = [-1, 1].map(s => ({
            side:s, x:this.x + s * 137 * this.omegaScale, y:this.y + 126 * this.omegaScale,
            rot:-s * .25, pose:"open", flash:0,
            /* SkyBattle uses these two hands for attacks and hitboxes. */
            free:true, want:0, weak:0, hot:0
        }));
        /* Внешние поднятые кисти и нижние кисти — decorative-части
           референса. Они не участвуют в атаках и хитбоксах. */
        this.raised = [-1, 1].map(s => ({
            side:s, x:this.x + s * 302 * this.omegaScale, y:this.y + 20 * this.omegaScale,
            rot:Math.PI, pose:"open", flash:0
        }));
        /* Нижние кисти — третья пара рук референса. Они имеют
           собственные суставы и не являются декором неподвижного спрайта. */
        this.outer = [-1, 1].map(s => ({
            side:s, x:this.x + s * 187 * this.omegaScale, y:this.y + 211 * this.omegaScale,
            rot:-s * .55, pose:"open", flash:0
        }));
        this.outerManual = false;
        this.debris = {};
        this.core = [this.x, this.y + 156 * this.omegaScale];
    }

    configureCombat(){
        this.combat = true;
        this.hyper = true;
        this.shed = 0;
        this.omegaScale = Math.max(.55, Math.min(this.h / 340, this.w / 500));
        this.homeY = 70 * this.omegaScale;
        this.x = this.w / 2;
        this.y = this.homeY;

        const u = this.omegaScale;

        for(const h of this.hands){
            h.x = this.x + h.side * 137 * u;
            h.y = this.y + 126 * u;
            h.rot = -h.side * .25;
        }
        for(const h of this.raised){
            h.x = this.x + h.side * 302 * u;
            h.y = this.y + 20 * u;
        }
        for(const h of this.outer){
            h.x = this.x + h.side * 187 * u;
            h.y = this.y + 211 * u;
        }
        this.core = [this.x, this.y + 156 * u];
        return this;
    }

    home(side){
        const u = this.omegaScale;
        const bob = this.combat ? Math.sin(this.t * 1.15) * 3 * u : Math.sin(this.t * 1.15 + side) * 3 * u;

        return [this.x + side * 137 * u, this.y + 126 * u + bob];
    }

    allHands(){
        return [...this.hands, ...this.raised, ...this.outer];
    }

    arm(side){
        const u = this.omegaScale, h = this.hands[side < 0 ? 0 : 1];
        const sx = this.x + side * 102 * u, sy = this.y + 96 * u;
        const fixed = [this.x + side * 165 * u, this.y + 126 * u];
        const e0 = ik(sx, sy, h.x, h.y, 52 * u, 94 * u, side > 0 ? -1 : 1);
        const k = clamp(Math.hypot(h.x - fixed[0], h.y - fixed[1]) / Math.max(1, 70 * u), 0, 1);
        const ex = mix(fixed[0], e0[0], k), ey = mix(fixed[1], e0[1], k);

        return {sx, sy, ex, ey, hx:h.x, hy:h.y, hand:h};
    }

    /* Координаты декоративной поднятой руки. При ручном перемещении
       кисти вся рука движется вместе с ней, а не остаётся на старом
       месте референса. */
    raisedArm(side){
        const u = this.omegaScale, h = this.raised[side < 0 ? 0 : 1], outer = this.outer[side < 0 ? 0 : 1];
        const dx = h.x - (this.x + side * 302 * u), dy = h.y - (this.y + 20 * u);
        const odx = outer.x - (this.x + side * 187 * u), ody = outer.y - (this.y + 211 * u);
        const at = (x, y) => [this.x + x * u + dx, this.y + y * u + dy];
        const outerAt = (x, y) => [this.x + x * u + odx, this.y + y * u + ody];

        return {
            h,
            outer,
            shoulder:[this.x + side * 102 * u, this.y + 96 * u],
            wrist0:at(side * 302, 31),
            wrist1:at(side * 303, 51),
            elbow:at(side * 279, 121),
            outerElbow:outerAt(side * 220, 145),
            outer:[outer.x, outer.y]
        };
    }

    /* Одна и та же трансформации используется рисованием и сценой
       разрушения: рёбра не «отваливаются» в неизвестной точке. */
    ribTransform(side, row){
        const u = this.omegaScale, o = this.cage;
        const breath = Math.sin(this.t * 1.3);

        return {
            x:this.x + side * (1 + o * 4) * u,
            y:this.y + (65 + row * 17 + o * row * 2) * u,
            rot:side * (o * .16 + Math.sin(this.t * 1.4 + row) * .025) + breath * .008 * row,
            sx:side * u,
            sy:u * [1, .92, .82, .7, .65][row]
        };
    }

    spineTransform(i){
        const u = this.omegaScale;

        return {x:this.x, y:this.y + (62 + i * 14) * u, rot:0, sx:.86 * u, sy:.72 * u};
    }

    pelvisTransform(side){
        const u = this.omegaScale;

        return {
            pelvis:{x:this.x, y:this.y + 220 * u, rot:0, sx:u, sy:u},
            upper:{x:this.x + side * 30 * u, y:this.y + 220 * u, x2:this.x + side * 62 * u, y2:this.y + 260 * u, sx:Math.hypot(32, 40) / 52 * u, sy:u},
            knee:{x:this.x + side * 62 * u, y:this.y + 260 * u, rot:0, sx:.25 * u, sy:.25 * u},
            lower:{x:this.x + side * 62 * u, y:this.y + 260 * u, x2:this.x + side * 55 * u, y2:this.y + 315 * u, sx:Math.hypot(7, 55) / 94 * u, sy:u}
        };
    }

    /* рассыпаться: каждая кость летит сама */
    shatter(){
        this.dead = .0001;
    }

    update(dt){
        this.t += dt;
        this.flash = Math.max(0, this.flash - dt * 5);
        this.core = [this.x, this.y + 156 * this.omegaScale];

        for(const h of this.hands)h.flash = Math.max(0, h.flash - dt * 5);

        for(const h of this.raised){
            h.flash = Math.max(0, h.flash - dt * 5);
            if(!this.raisedManual){
                h.x = this.x + h.side * 302 * this.omegaScale;
                const wave = this.combat ? Math.sin(this.t * 1.1) : Math.sin(this.t * 1.1 + h.side);

                h.y = this.y + 20 * this.omegaScale + wave * 3 * this.omegaScale;
                if(this.hyper && this.shed > 0){
                    const k = clamp(this.shed, 0, 1);

                    h.x += h.side * k * 48 * this.omegaScale;
                    h.y += k * k * 190 * this.omegaScale;
                }
            }
        }

        for(const h of this.outer){
            h.flash = Math.max(0, h.flash - dt * 5);
            if(!this.outerManual){
                h.x = this.x + h.side * 187 * this.omegaScale;
                const wave = this.combat ? Math.sin(this.t * 1.1) : Math.sin(this.t * 1.1 + h.side + 1);

                h.y = this.y + 211 * this.omegaScale + wave * 2 * this.omegaScale;
                if(this.hyper && this.shed > 0){
                    const k = clamp(this.shed, 0, 1);

                    h.x += h.side * k * 62 * this.omegaScale;
                    h.y += k * k * 230 * this.omegaScale;
                }
            }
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

    part(q, key, s, x, y, rot, sx, sy, flash){
        if(this.hiddenParts && this.hiddenParts[key])return;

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
        const a = art, t = this.t, X = this.x, Y = this.y, u = this.omegaScale;
        const d = this.peakClean ? 0 : Math.min(2, this.damage), breath = Math.sin(t * 1.3);
        const shed = this.hyper ? clamp(this.shed || 0, 0, 1) : 0, extraAlpha = 1 - shed;

        q.save();
        q.imageSmoothingEnabled = false;
        q.globalAlpha *= this.alpha === undefined ? 1 : this.alpha;

        const P = (x, y) => [X + x * u, Y + y * u];
        const put = (key, sprite, x, y, rot, sx, sy, flash) => {
            const p = P(x, y);

            this.part(q, key, sprite, p[0], p[1], rot || 0,
                (sx === undefined ? 1 : sx) * u, (sy === undefined ? 1 : sy) * u, flash || 0);
        };
        const betweenAt = (key, sprite, p0, p1, flash) => {
            const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
            const base = sprite === a.upper ? 52 : 94;

            const peakK = this.peakClean ? 1.15 : 1;

            this.part(q, key, sprite, p0[0], p0[1], Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), len / base, u * peakK, flash || 0);
        };
        const between = (key, sprite, x1, y1, x2, y2, flash) => betweenAt(key, sprite, P(x1, y1), P(x2, y2), flash);

        if(this.hyper && extraAlpha > .01 && glow){
            q.save();
            q.globalAlpha *= extraAlpha;
            glow(q, X, Y + 112 * u, (170 + shed * 90) * u, "#7a28ff", .30);
            glow(q, X, Y + 156 * u, (82 + this.beat * 24) * u, "#ffd84a", .24 + this.beat * .12);
            q.restore();
        }

        if(this.dead <= 0 && !this.omega)this.ring(q, X, Y + 8 * u, false);

        /* ---------- внешние поднятые руки референса ---------- */

        q.save();
        q.globalAlpha *= extraAlpha;
        for(const h of this.raised){
            const s = h.side, key = s > 0 ? "R" : "L", r = this.raisedArm(s);

            /* Две отдельные руки на каждой стороне: верхняя кисть
               и нижняя кисть имеют свои плечо, локоть и предплечье. */
            betweenAt("raisedUpper" + key, a.upper, r.shoulder, r.elbow, this.flash * .4);
            betweenAt("raisedFore" + key, a.fore, r.elbow, r.wrist1, h.flash);
            betweenAt("raisedWrist" + key, a.upper, r.wrist1, r.wrist0, h.flash * .5);
            this.part(q, "raisedElbow" + key, a.joint, r.elbow[0], r.elbow[1], 0, s * .82 * u, .82 * u, h.flash * .5);
            this.part(q, "raisedWristJoint" + key, a.joint, r.wrist1[0], r.wrist1[1], 0, s * .82 * u, .82 * u, h.flash * .5);
            betweenAt("outerUpper" + key, a.upper, r.shoulder, r.outerElbow, this.flash * .4);
            betweenAt("outerFore" + key, a.fore, r.outerElbow, r.outer, h.flash);
            this.part(q, "outerElbow" + key, a.joint, r.outerElbow[0], r.outerElbow[1], 0, s * .72 * u, .72 * u, h.flash * .5);
        }
        q.restore();

        /* ---------- нижний отдел: the pelvis and lower ribs stay in the peak ---------- */

        /* These are Omega-only growths, not part of the ordinary skeleton.
           Let them fall away during the victory shed instead of popping out
           when the final Colossus is installed. */
        const lowerAlpha = 1 - clamp((shed - .12) / .88, 0, 1);

        q.save();
        q.globalAlpha *= lowerAlpha;
        q.translate(0, shed * shed * 120 * u);
        put("pelvis", a.pelvis, 0, 220, 0, 1, 1, 0);
        for(const s of [-1, 1]){
            between("pelvisUpper" + s, a.upper, s * 30, 220, s * 62, 260, 0);
            put("knee" + s, a.joint, s * 62, 260, 0, .25, .25, 0);
            between("pelvisLower" + s, a.fore, s * 62, 260, s * 55, 315, 0);
        }
        q.restore();

        /* ---------- ключицы, лопатки и боевые руки ---------- */

        for(const s of [-1, 1]){
            const key = s > 0 ? "R" : "L", sway = Math.sin(t * 1.25 + s) * .025;

            between("clavicle" + key, a.upper, s * 35, 65, s * 88, 72, this.flash * .4);
        }

        const growthAlpha = 1 - clamp((shed - .18) / .82, 0, 1);

        q.save();
        q.globalAlpha *= growthAlpha;
        q.translate(0, shed * shed * 150 * u);
        for(const s of [-1, 1]){
            const key = s > 0 ? "R" : "L", sway = this.combat || this.peakClean ? 0 : Math.sin(t * 1.25 + s) * .025;

            put("scapula" + key, a.scapula, s * 117, 61, s * (-.12 + sway), s, 1, this.flash * .7);
        }
        q.restore();

        for(const h of this.hands){
            const s = h.side, p = this.arm(s), key = s > 0 ? "1" : "-1";
            const upperLength = Math.hypot(p.ex - p.sx, p.ey - p.sy), foreLength = Math.hypot(p.hx - p.ex, p.hy - p.ey);

            this.part(q, "upper" + key, a.upper, p.sx, p.sy, Math.atan2(p.ey - p.sy, p.ex - p.sx), upperLength / 52, u * 1.15, this.flash * .5);
            this.part(q, "fore" + key, a.fore, p.ex, p.ey, Math.atan2(p.hy - p.ey, p.hx - p.ex), foreLength / 94, u * 1.22, h.flash);
        }

        /* ---------- плотная грудная клетка ---------- */

        const hx = X, hy = Y + 156 * u;

        this.core = [hx, hy];

        for(const s of [-1, 1])for(let i = 4; i >= 0; i--){
            const r = this.ribTransform(s, i);

            const peakK = this.peakClean ? 1.25 : 1;

            this.part(q, "rib" + i + s, a.rib[i], r.x, r.y, r.rot, r.sx * peakK, r.sy * peakK, this.flash * .4);
        }

        /* Позвоночник поверх корней рёбер разбивает горизонтальные
           линии и остаётся видимым, как на референсе. */
        for(let i = 0; i < 19; i++){
            const r = this.spineTransform(i);

            this.part(q, "spine" + i, a.vertebra, r.x, r.y, r.rot, r.sx, r.sy, 0);
        }

        if(this.heart > 0){
            if(this.peakClean || this.pixelHeart){
                const beat = 1 + this.beat * .1;
                const size = 124 * u * beat * this.heart;

                if(Souls && Souls.soul)Souls.soul(q, hx, hy, size, "omega", this.heart, true, t, this.rainbow, this.soulPulse || 0);
                else if(Souls)Souls.draw(q, "omega", hx, hy, 1.03 * u * beat * this.heart, this.heart, t, true, 1.3);
            }else{
                const b = 1 + this.beat * .16;

                if(Souls){
                    const mixHeart = this.heartMix === undefined ? (this.rainbow === false ? 0 : 1) : clamp(this.heartMix, 0, 1);
                    const scale = 1.03 * u * b * this.heart;

                    /* Before the final transformation the stolen sun is still
                       visible. During the transformation the two hearts crossfade
                       instead of popping from orange to rainbow. */
                    if(mixHeart < 1)Souls.draw(q, 4, hx, hy, scale, this.heart * (1 - mixHeart), t, true, 1.3);
                    if(mixHeart > 0)Souls.draw(q, "omega", hx, hy, scale, this.heart * mixHeart, t, true, 1.3);
                }else{
                    if(glow){
                        glow(q, hx, hy, (34 + this.beat * 30 + this.cage * 20) * u * this.heart, "#b84aff", .42 + this.beat * .28);
                        glow(q, hx, hy, (18 + this.beat * 12) * u * this.heart, "#ffd84a", .58 + this.beat * .25);
                    }

                    q.save();
                    q.translate(Math.round(hx), Math.round(hy));
                    q.scale(b * this.heart * u, b * this.heart * u * 1.15);
                    q.drawImage(a.heart.img, -a.heart.ox, -a.heart.oy);
                    q.restore();
                }
            }
        }

        /* ---------- череп ---------- */

        const headAlpha = 1 - clamp((shed - .42) / .58, 0, 1);

        q.save();
        q.globalAlpha *= headAlpha;
        q.translate(0, shed * shed * 170 * u);
        const J = this.jaw * 27;

        this.part(q, "jaw", a.jaw[d], X - this.tilt * 20 * u, Y + (51 + J) * u, this.tilt * .8, u * 1.12, u * 1.08, this.flash);

        if(this.dead <= 0 && J > 2){
            q.save();
            q.translate(X, Y);
            q.scale(u, u);

            const w = 30;

            for(let i = -w; i <= w; i++){
                const top = smile(i) + 1, bottom = 35 - i * i * .009 + J;

                if(bottom <= top)continue;

                q.fillStyle = this.peakClean ? "#000000" : "#0a0616";
                q.fillRect(Math.round(i - this.tilt * 14), Math.round(top), 1, Math.round(bottom - top));

                const f = this.peakClean ? 0 : noise(i * .13, t * 5) * (bottom - top) * (.35 + this.fire * .65);

                q.fillStyle = this.fire > .3 ? "#ff9a3c" : "#6a2aa8";
                q.fillRect(Math.round(i - this.tilt * 14), Math.round(bottom - f), 1, Math.round(f));
                q.fillStyle = this.fire > .3 ? "#fff0b0" : "#b45aff";
                q.fillRect(Math.round(i - this.tilt * 14), Math.round(bottom - f * .45), 1, Math.round(f * .45));
            }
            q.restore();

            if(glow && !this.peakClean){ const p = P(0, 40 + J * .5); glow(q, p[0], p[1], (30 + J + this.fire * 26) * u, this.fire > .3 ? "#ff8a3c" : "#a04aff", .4 + this.fire * .5); }
        }

        this.part(q, "skull", a.skull[d], X, Y, this.tilt, u * 1.16 * (this.peakClean ? -1 : 1), u * 1.08, this.flash);

        if(this.dead <= 0){
            this.gaze(q, glow, d);
            if(!this.omega)this.ring(q, X, Y + 8 * u, true);
        }
        q.restore();

        /* ---------- все шесть кистей поверх тела ---------- */

        q.save();
        q.globalAlpha *= extraAlpha;
        for(const h of this.raised)this.part(q, "raisedHand" + (h.side > 0 ? "R" : "L"), a.hand[h.pose || "open"], h.x, h.y, h.rot, h.side > 0 ? u * 1.45 : -u * 1.45, u * 1.45, h.flash);
        for(const h of this.outer)this.part(q, "outerHand" + (h.side > 0 ? "R" : "L"), a.hand[h.pose || "open"], h.x, h.y, h.rot, h.side > 0 ? u * 1.08 : -u * 1.08, u * 1.08, h.flash);
        q.restore();
        for(const h of this.hands)this.part(q, "hand" + h.side, a.hand[h.pose], h.x, h.y, h.rot, h.side > 0 ? u * 1.12 : -u * 1.12, u * 1.12, h.flash);

        q.restore();
    }

    /* огонь в глазницах следит за рыцарем */
    gaze(q, glow, d){
        if(this.eyes <= 0)return;

        const t = this.t, u = this.omegaScale;
        const sides = this.omega ? [1] : [-1, 1];
        const cols = this.omega ? ["#8a5808", "#ffd84a", "#fffbd0"] : d > 1 ? ["#ff5a24", "#ffc04a", "#fffbe0"] : d > 0 ? ["#e0487a", "#ff9a5c", "#fff0c8"] : ["#8a3ae0", "#d08aff", "#ffffff"];

        for(const s of sides){
            const lx = s * (this.omega ? 24 : 21) + this.look[0] * 5 + Math.sin(this.tilt) * -8;
            const ly = (this.omega ? 0 : 8) + this.look[1] * 4 + s * this.tilt * 20;
            const r = (5 + Math.sin(t * 7 + s) * .5 + d * .7) * this.eyes;

            if(glow)glow(q, this.x + lx * u * 1.16, this.y + ly * u * 1.08, r * u * 6, cols[0], .75 * this.eyes);

            q.save();
            q.translate(this.x, this.y);
            q.scale(u * 1.16, u * 1.08);

            if(this.omega){
                /* Золотой глаз — не круглый огонёк, а яркий пиксельный
                   знак внутри чёрной глазницы. */
                const flicker = Math.sin(t * 9) > .82 ? 1 : 0;

                for(const [radius, col] of [[12, "#6b4308"], [9, "#ffd84a"], [4, "#fffbd0"]]){
                    q.fillStyle = col;
                    for(let yy = -radius; yy <= radius; yy++)for(let xx = -radius; xx <= radius; xx++){
                        if(Math.abs(xx) + Math.abs(yy) > radius)continue;
                        q.fillRect(Math.round(lx + xx + (radius === 9 ? flicker : 0)), Math.round(ly + yy), 1, 1);
                    }
                }
                q.fillStyle = "#ff9a18";
                q.fillRect(Math.round(lx + 4), Math.round(ly + 4), 3, 3);
            }else{
                for(let i = -5; i <= 5; i++){
                    const h = (noise(i * .6 + s * 9, t * 6) * (9 + d * 6) + 2) * (1 - Math.abs(i) / 6.5) * this.eyes;

                    q.fillStyle = cols[0];
                    q.fillRect(Math.round(lx + i), Math.round(ly - h), 1, Math.round(h + r * .7));
                }

                for(const [k, col] of [[1, cols[0]], [.72, cols[1]], [.4, cols[2]]]){
                    q.fillStyle = col;

                    for(let y = -Math.ceil(r); y <= r; y++){
                        const w = Math.sqrt(Math.max(0, r * r * k * k - y * y));

                        if(w > .3)q.fillRect(Math.round(lx - w), Math.round(ly + y), Math.max(1, Math.round(w * 2)), 1);
                    }
                }
            }
            q.restore();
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

root.ArtsBackOmegaColossus = {Colossus, build, HANDS, absolutePeak};

})(typeof window !== "undefined" ? window : globalThis);
