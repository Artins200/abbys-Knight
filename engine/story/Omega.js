/* ============================================================
   ФИНАЛ — «ОМЕГА» (переход в четвёртую фазу и его конец)
   ------------------------------------------------------------------
   Три фазы боя в небе кончились. Он не падает: он собирает души
   всех, кого рыцарь убил до него, и меняет тело — из чужой смерти
   вырастает белый скелет с радужной душой в рёбрах.

   Этот файл — только два перехода, оба живут внутри боя:

   · transform(B). Души Регента, Матери, Палача и Королевы встают
     из облаков, входят в грудь; белая вспышка — и вместо Колосса
     стоит Омега: кости распрямляются, из-под рёбер выходят ещё
     четыре руки, в клетке горит радужная душа. Дальше игрок
     дерётся с ним сам, и это самая злая фаза боя.

   · fall(B). Кости Омеги падают вниз, под ними снова старый облик;
     он висит в небе из последних сил — и начинается сцена Duel.

       B  — состояние ArtsBackSkyBattle
   ============================================================ */
;(function omega029(){

"use strict";

const T = window.ArtsBackTheatre;
const Sky = window.ArtsBackSkyBattle;
const Sov = window.ArtsBackSovereign;
const Col = window.ArtsBackColossus;
const R = window.ArtsBackPixelRig;

if(!T || !Sky || !Sov || !Col || !R){
    console.warn("[OMEGA 0.30] переход недоступен");
    return;
}

const {px, glow, soft, clamp} = T;
const {hash, mix, TAU} = R;

const wait = T.wait, tween = T.tween, snd = Sky.snd;

const W = () => VW, H = () => VH;

const out3 = k => 1 - (1 - k) ** 3, in2 = k => k * k;

/* души павших боссов: цвет, голос, знак */
const SOULS = [
    {col:"#ffb45a", lit:"#fff0b0", roar:"roar0", glyph:"crown"},
    {col:"#8bff69", lit:"#e1ff9d", roar:"roar1", glyph:"thorn"},
    {col:"#ff6233", lit:"#ffdc70", roar:"roar2", glyph:"flame"},
    {col:"#88eaff", lit:"#e4ffff", roar:"roar3", glyph:"shard"}
];

/* ============================================================
   ЗНАКИ И ОГОНЬКИ
   ============================================================ */

function glyph(q, kind, x, y, col, lit, s){
    s = s || 1;

    q.save();
    q.translate(Math.round(x), Math.round(y));
    q.scale(s, s);

    if(kind === "crown"){
        for(let i = -2; i <= 2; i++){
            const hgt = i === 0 ? 7 : i === 2 || i === -2 ? 3 : 5;

            px(q, i * 3 - 1, -hgt, 2, hgt, col);
            px(q, i * 3 - 1, -hgt, 2, 1, lit);
        }

        px(q, -7, 0, 15, 2, col);
    }else if(kind === "thorn"){
        for(let i = 0; i < 3; i++){
            const a = -1.6 + i * 1.1;

            px(q, Math.cos(a) * 5 - 1, Math.sin(a) * 5 - 1, 2, 2, lit);
            px(q, Math.cos(a) * 8 - 1, Math.sin(a) * 8 - 1, 2, 2, col);
        }
    }else if(kind === "flame"){
        for(let i = 0; i < 6; i++){
            const w0 = Math.max(1, 3 - Math.abs(i - 2));

            px(q, -w0, 2 - i * 2, w0 * 2, 2, i < 2 ? lit : col);
        }
    }else{
        for(let i = 0; i < 3; i++){
            const a = i * TAU / 3;

            px(q, Math.cos(a) * 5 - 1, Math.sin(a) * 5 - 2, 2, 4, i ? col : lit);
        }
    }

    q.restore();
}

function orb(q, s, t){
    const k = clamp(s.k === undefined ? 1 : s.k, 0, 1);
    const flick = .8 + Math.sin(t * 9 + (s.i || 0) * 2) * .2;

    if(k <= .01)return;

    glow(q, s.x, s.y, 42 * k * flick, s.col, .7 * k);
    glow(q, s.x, s.y, 16 * k, s.lit, .85 * k);

    for(let i = 0; i < 6; i++){
        const u = i / 6;

        q.globalAlpha = (1 - u) * .45 * k;
        px(q, s.x - (s.vx || 0) * .01 * i * 2 - 2, s.y - (s.vy || 0) * .01 * i * 2 - 2, 4 - u * 2, 4 - u * 2, i % 2 ? s.col : s.lit);
    }

    q.globalAlpha = k;
    px(q, s.x - 1, s.y - 1, 3, 3, s.lit);
    glyph(q, s.glyph, s.x, s.y - 9, s.col, s.lit, .85 + flick * .3);
    q.globalAlpha = 1;
}

/* ============================================================
   1. ДУШИ ВХОДЯТ — ТЕЛО МЕНЯЕТСЯ
   ============================================================ */

function* transform(B){
    const c0 = B.c, p = B.p, w = W(), h = H();
    const cx = c0.x, cy = c0.y + 40;

    /* кадр без интерфейса, пока идёт переход */
    B.cine = true;
    B.calm = true;
    B.stop = .16;
    B.cageTo = .62;
    B.track = 40;

    /* --- он поднимает голову и тянется к облакам --- */

    snd("titan", {vol:.95});
    snd("charge", {vol:.7, rate:.6, gap:.5});
    c0.jaw = .5;
    c0.cage = Math.max(c0.cage, .55);
    yield wait(.3);

    const souls = SOULS.map((s, i) => ({
        ...s, i, x:w * (.08 + i * .28), y:h * .78 + i % 2 * 14, k:0, vx:0, vy:-46
    }));

    B.above = q => {
        for(const s of souls)orb(q, s, B.t);
    };

    /* --- четыре огонька выходят из облаков --- */

    snd("choir", {vol:.7, rate:.85});

    yield tween(.8, k => {
        for(const s of souls)s.k = .35 + soft(k) * .65;
    });

    /* встают кругом у груди */
    const from = souls.map(s => [s.x, s.y]);

    yield tween(.95, k => {
        const e = soft(k);

        souls.forEach((s, i) => {
            const a = i / 4 * TAU + .8;

            s.x = mix(from[i][0], cx + Math.cos(a) * 86, e);
            s.y = mix(from[i][1], cy + Math.sin(a) * 52, e);
        });
    });

    yield wait(.12);

    /* --- по одной — в грудь --- */

    for(let i = 0; i < 4; i++){
        const s = souls[i], x0 = s.x, y0 = s.y;

        snd(s.roar, {vol:.85, rate:1.2, gap:0});
        snd("heart", {vol:.8, gap:.1});

        yield tween(.34, k => {
            const e = in2(k);

            s.x = mix(x0, cx, e);
            s.y = mix(y0, cy, e);
            s.k = 1 - e * e;
        });

        s.k = 0;
        c0.flash = Math.max(c0.flash || 0, .6);
        B.white = .4;
        B.shake = Math.max(B.shake, .8);
        Sky.ring(cx, cy, 96, s.col, .5);
        Sky.spark(cx, cy, 26, s.lit, 1.6);
        yield wait(.1);
    }

    B.above = null;

    /* --- белая вспышка: тело другое --- */

    B.white = 1.5;
    B.stop = .24;
    B.shake = 2.6;
    snd("boom", {vol:1, gap:0});
    snd("shatter", {vol:1, gap:0});
    snd("quake", {vol:1, gap:0});
    Sky.ring(cx, cy, 300, "#ffffff", .8);
    Sky.spark(cx, cy, 100, "#ffe08a", 2.6);

    const body = new Sov.Sovereign(w, h);

    body.x = c0.x;
    body.y = 78;
    body.armor = 0;
    body.crack = 0;
    body.damage = 1;
    body.soul = 1;
    body.heart = 1;
    body.eyes = 1;
    body.fire = .6;
    body.cage = .62;
    body.hurry = 1.5;
    body.rise = 0;
    body.wake = 0;
    body.riseTo = 0;
    body.wakeTo = 0;
    body.flash = 1;
    body.t = c0.t || 0;
    body.core = [body.x, body.y + 88];

    for(const hd of body.hands)Sky.give(hd);

    B.c = body;
    B.tone = 2;

    yield wait(.6);

    /* --- кости распрямляются, руки выходят из-под рёбер --- */

    snd("crunch", {vol:.9});
    snd("roar4", {vol:1, gap:.2});
    body.riseTo = 1;

    yield wait(.42);

    snd("crunch", {vol:.8, rate:1.1});

    for(let i = 0; i < 4; i++){
        body.wakeTo = .25 + i * .25;
        Sky.ring(body.arms[i].x, body.arms[i].y, 34, "#e8d8ff", .3);
        snd("wing", {vol:.4, rate:1.5, gap:.06});
        yield wait(.11);
    }

    body.wakeTo = 1;
    snd("titan", {vol:.8, rate:1.1});

    yield wait(.5);

    /* --- лучший кадр: он целиком --- */

    B.white = .25;
    body.flash = 1;
    body.stare = 1;
    Sky.ring(body.core[0], body.core[1], 180, "#ffd0ff", .7);
    Sky.ring(body.core[0], body.core[1], 110, "#ffffff", .5);
    snd("choir", {vol:.9});
    snd("heart", {vol:1, rate:.85});

    yield wait(.65);

    B.cine = false;
    B.title = {t:0, max:2.6, a:"ОМЕГА", b:"тело из чужих душ"};
    body.stare = 0;

    yield wait(.35);

    B.calm = false;
    B.big = false;
    B.turn = false;
    B.move = 0;
    B.track = 16;
}

/* ============================================================
   2. КОСТИ ПАДАЮТ — ОН СНОВА ПРЕЖНИЙ
   ============================================================ */

function* fall(B){
    const c0 = B.c, p = B.p, w = W(), h = H();

    B.cine = false;
    B.calm = true;
    B.stop = .18;
    B.shake = 2;
    B.cageTo = .62;
    B.track = 34;

    /* глаз гаснет, душа уходит */
    c0.eyes = 0;
    c0.soul = 0;
    c0.heart = 0;
    c0.hurry = .7;
    c0.damage = 2;

    for(const hd of c0.hands){
        Sky.take(hd, "open");
        hd.weak = 2;
    }

    snd("death", {vol:1});
    snd("pain4", {vol:.9, gap:.3});
    p.body.eyes("");

    yield tween(.7, k => {
        c0.jaw = .3 + soft(k) * .5;
        c0.tilt = soft(k) * .12;
    });

    yield wait(.4);

    /* кости падают вниз */
    c0.shatter();
    snd("shatter", {vol:1, gap:0});
    snd("quake", {vol:1, gap:0});
    Sky.ring(c0.x, c0.y + 30, 290, "#fff0b0", 1);
    Sky.spark(c0.x, c0.y + 30, 80, "#ffe08a", 2.2);
    B.shake = 2.4;

    for(let i = 0; i < 6; i++){
        Sky.spark(c0.x + (hash(i, 3) - .5) * 150, c0.y + 20 + hash(i, 4) * 90, 8, "#d8c8e8", 1);
        if(i % 2 === 0)snd("pop", {vol:.3, rate:.7 + i * .1, gap:.05});
        yield wait(.3);
    }

    /* под костями — прежний облик */
    const old = new Col.Colossus(w, h);

    old.x = c0.x;
    old.y = 82;
    old.damage = 2;
    old.jaw = .55;
    old.eyes = 1;
    old.cage = 1;
    old.flash = 1;

    B.c = old;
    B.white = .9;
    snd("crunch", {vol:.9});
    snd("wing", {vol:.7, rate:.6});

    yield wait(1);

    snd("pain4", {vol:.9});
    snd("roar4", {vol:.85, rate:.85});

    yield wait(1.8);

    /* он висит в небе из последних сил — дальше сцена Duel */
    yield tween(.9, k => { B.white = .2 + soft(k) * 1.2; });
    yield wait(.6);
}

window.ArtsBackOmega = {
    version:"0.30",
    transform,
    fall,
    souls:SOULS
};

console.info("[OMEGA 0.30] переход в четвёртую фазу готов");
})();
