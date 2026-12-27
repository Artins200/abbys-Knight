/* ============================================================
   ФИНАЛ, ЧАСТЬ 3 — «ОМЕГА» (финальная фаза и сцена без слов)
   ------------------------------------------------------------------
   Три фазы боя в небе кончились: Колосс висит в облаках, но не
   падает. На нём ещё держится ультра броня — тяжёлый панцирь,
   собранный из обломков замка и чужой воли.

   · БРОНЯ. Панцирь трещит и сходит с него пластина за пластиной.
     Под сталью — белая кость, какой её ещё никто не видел.
   · ДУШИ. Четыре души павших боссов — Слепой Регент, Матерь Гнили,
     Палач Пепла и Королева Инея — поднимаются из облаков и входят в
     пустые рёбра. В груди загорается радужная душа.
   · ОМЕГА. Кости распрямляются, из-под рёбер выходят ещё четыре
     руки. Один глаз горит оранжевым, второй — пустая глазница.
     Сил у него мало: он еле держит собственный вес.
   · ФИНАЛЬНАЯ ФАЗА. Рыцарь рубит руки, вскрывает клетку рёбер и
     достаёт душу. Потом скелет оседает в облака, а четыре огонька
     возвращаются туда, откуда пришли.
   · ЭХО. Над облаками встают четыре павших босса — по одному знаку
     на каждого, — кланяются и растворяются.
   · РАССВЕТ. Небо ломается светом, затмение гаснет, камера уходит
     на общий план. Рыцарь остаётся один в золотом небе.

   Слов нет. Около трёх минут; хореография боя — секунд тридцать
   пять, остальное — сцена. ESC пропускает.

       ArtsBackOmega.begin(next, {sword, ruins})
   ============================================================ */
;(function omega029(){

"use strict";

const T = window.ArtsBackTheatre;
const F = window.ArtsBackFallenCastle;
const Sky = window.ArtsBackSkyBattle;
const Col = window.ArtsBackColossus;
const Sov = window.ArtsBackSovereign;
const Wings = window.ArtsBackWings;
const mood = window.ArtsBackKnightMood;
const R = window.ArtsBackPixelRig;

if(!T || !F || !Sky || !Col || !Sov || !Wings || !mood || !R){
    console.warn("[OMEGA 0.29] финальная фаза недоступна");
    return;
}

const {px, glow, soft, clamp, layer} = T;
const {disc, sky, clouds} = F;
const {hash, mix, TAU} = R;
const wait = T.wait, tween = T.tween, snd = Sky.snd;

/* исполнитель шагов: как Sky.run, но не падает на пустом шаге */
function run(gen){
    let step = null, done = false;

    return dt => {
        for(let i = 0; i < 9 && !done; i++){
            if(!step){
                const n = gen.next();

                if(n.done){
                    done = true;
                    break;
                }

                step = n.value;

                if(typeof step !== "function"){
                    /* вложенный генератор: играем его как шаг */
                    if(step && typeof step.next === "function")step = run(step);
                    else{
                        console.error("[OMEGA 0.29] пустой шаг в", gen.name || "?", step);
                        step = () => true;
                    }
                }
            }

            if(!step(i ? 0 : dt))break;

            step = null;
        }

        return done;
    };
}

const W = () => VW, H = () => VH;

const out3 = k => 1 - (1 - k) ** 3, in2 = k => k * k, line = k => k;

let b = null;            /* небо и омега-скелет */
let D = null;            /* сцена */
let film = null;

/* души павших боссов: цвет, имя голоса, знак */
const SOULS = [
    {col:"#ffb45a", lit:"#fff0b0", roar:"roar0", name:"regent", glyph:"crown"},
    {col:"#8bff69", lit:"#e1ff9d", roar:"roar1", name:"mother", glyph:"thorn"},
    {col:"#ff6233", lit:"#ffdc70", roar:"roar2", name:"ash", glyph:"flame"},
    {col:"#88eaff", lit:"#e4ffff", roar:"roar3", name:"frost", glyph:"shard"}
];

/* ============================================================
   КАМЕРА
   ============================================================ */

function look(x, y, zoom, rate, roll){
    if(typeof x === "function"){
        [zoom, rate, roll] = [y, zoom, rate];
        D.look = x;
    }else D.look = () => [x, y];

    D.zoom = zoom;
    D.rate = rate || 6;
    D.lean = roll || 0;
}

const wide = rate => look(W() / 2, H() * .5, .84, rate || 5);

function camera(dt){
    const k = 1 - Math.exp(-dt * D.rate), [x, y] = D.look();

    D.x += (x - D.x) * k;
    D.y += (y - D.y) * k;
    D.z += (D.zoom - D.z) * k;
    D.r += (D.lean - D.r) * k;
    D.kick = Math.max(0, D.kick - dt * 4);
}

function lens(q){
    const c0 = Math.abs(Math.cos(D.r)), s0 = Math.abs(Math.sin(D.r)), w = W(), h = H();
    const least = Math.max(c0 + s0 * h / w, c0 + s0 * w / h);
    const z = Math.max(D.z * (1 + D.kick * .05), least);
    const hw = (w * c0 + h * s0) / 2 / z, hh = (w * s0 + h * c0) / 2 / z;

    q.save();
    q.imageSmoothingEnabled = false;
    q.translate(w / 2, h / 2);
    q.rotate(D.r);
    q.scale(z, z);
    q.translate(-clamp(D.x, hw, w - hw), -clamp(D.y, hh, h - hh));
    q.drawImage(film.canvas, 0, 0, w, h);
    q.restore();
}

/* несколько дел сразу; закончено, когда закончены все */
function both(...jobs){
    const list = jobs.map(j => typeof j === "function" ? j : run(j)), fin = list.map(() => false);

    return dt => {
        let all = true;

        list.forEach((j, i) => {
            if(!fin[i])fin[i] = Boolean(j(dt));
            all = all && fin[i];
        });

        return all;
    };
}

const side = job => { D.jobs.push(typeof job === "function" ? job : run(job)); };

/* ============================================================
   УДАРЫ
   ============================================================ */

function impact(x, y, k, col){
    D.stars.push({x, y, t:0, max:.1 + k * .09, k, a:Math.random() * 3});
    Sky.ring(x, y, 34 + k * 74, col || "#fff0b0", .34);
    if(k > .9)Sky.ring(x, y, 60 + k * 120, "#ffffff", .5);
    Sky.spark(x, y, Math.round(10 + k * 22), "#ffe9a0", .9 + k);
    Sky.spark(x, y, Math.round(4 + k * 10), "#ffffff", 1.3 + k);
    Sky.shakeBy(.5 + k);
    D.stop = Math.max(D.stop, .025 + k * .04);
    D.kick = 1;
}

function slash(x, y, k){
    const p = b.p;

    p.body.slash();
    p.swing = .2;
    p.swingA = p.aim = Math.atan2(y - p.y + 13, x - p.x);
    p.count++;
    impact(x, y, k);
    snd("heavy", {vol:.7, gap:0});
    snd(k > .9 ? "boom" : "slash", {vol:.8, gap:0});
}

function wound(x, y, k, vx, vy){
    slash(x, y, k);
    b.c.flash = Math.max(b.c.flash, .35 + k * .4);
    D.rec.vx += vx || 0;
    D.rec.vy += vy || 0;
    if(k > .8){
        snd("pain4", {vol:.9, gap:.5});
        for(let i = 0; i < 6; i++)Sky.debris(x + (Math.random() - .5) * 26, y + (Math.random() - .5) * 26);
    }
}

/* полёт рыцаря по дуге */
function fly(to, time, o){
    o = o || {};

    const at = typeof to === "function" ? to : () => to;
    const ease = o.ease || soft;

    let x0, y0, t = 0;

    return dt => {
        const p = b.p, [x, y] = at();

        if(x0 === undefined){
            x0 = p.x;
            y0 = p.y;
            if(!o.quiet)snd("wing", {vol:.45, rate:1.2, gap:.08});
        }

        t = Math.min(time, t + dt);

        const k = ease(t / time), u = 1 - k, n = o.bend || 0;
        const cx = (x0 + x) / 2 - (y - y0) * n, cy = (y0 + y) / 2 + (x - x0) * n;
        const nx = u * u * x0 + 2 * u * k * cx + k * k * x, ny = u * u * y0 + 2 * u * k * cy + k * k * y;
        const d = Math.hypot(nx - p.x, ny - p.y);

        if(d > .5 && !o.keep)p.aim = Math.atan2(ny - p.y, nx - p.x);
        if(!o.keep && dt > 0 && d / dt > 260)p.body.dash = .07;
        if(o.roll)p.roll = t >= time ? 0 : k * TAU * o.roll;

        p.x = nx;
        p.y = ny;

        return t >= time;
    };
}

/* кулак омеги */
function* punch(i, to, o){
    o = o || {};

    const h = b.c.hands[i], at = typeof to === "function" ? to : () => to;
    let [x, y] = at(), a = Math.atan2(y - h.y, x - h.x);

    Sky.take(h, o.pose || "fist");
    h.want = a - Math.PI / 2;
    yield Sky.move(h, h.x - Math.cos(a) * (o.back || 26), h.y - Math.sin(a) * (o.back || 26), o.wind === undefined ? .13 : o.wind);
    [x, y] = at();
    a = Math.atan2(y - h.y, x - h.x);
    h.rot = h.want = a - Math.PI / 2;
    snd("wing", {vol:.6, rate:.7, gap:.03});
    h.fast = 1;
    yield Sky.move(h, x - Math.cos(a) * 30, y - Math.sin(a) * 30, o.time || .11, in2);
    h.fast = 0;
}

/* малое щупальце-рука бьёт сверху */
function* swat(i, to, o){
    o = o || {};

    const arm = b.c.arms[i], at = typeof to === "function" ? to : () => to;
    const [x, y] = at(), from = [arm.x, arm.y], t = o.time || .16, back = o.back || 46;

    arm.target = [from[0] - (x - from[0]) * .22, from[1] - back];
    snd("wing", {vol:.4, rate:1.6, gap:.05});

    yield wait(t * .55);

    arm.target = [x, y];
    snd("slash", {vol:.5, rate:1.2, gap:.03});

    yield wait(t * .45);

    arm.target = null;

    return [x, y];
}

/* меч и кулак встречаются */
function* clash(i, x, y, k, bend, quick){
    const s = i ? 1 : -1, q = quick || 1;

    look(x, y, 1.2 + k * .2, 11, s * -.07);
    yield both(
        fly([x - s * 24, y + 15], .17 * q, {bend:bend === undefined ? s * .35 : bend, ease:in2}),
        punch(i, [x + s * 5, y - 3], {wind:.07 * q, time:.1 * q})
    );
    b.c.hands[i].flash = .9;
    slash(x, y, k);
    snd("clang", {vol:.7, gap:0});
    snd("punch", {vol:.6, gap:0});
    D.rec.vx += s * 60;

    const h = b.c.hands[i];

    side(Sky.move(h, h.x + s * 34, h.y - 16, .15, out3));
    yield fly([x - s * 46, y + 24], .1 * q, {keep:true, quiet:true, ease:out3});
}

/* рыцаря отбросило */
function* thrown(x, y, o){
    o = o || {};

    const p = b.p, dir = x < p.x ? -1 : 1;

    p.body.hurt = .3;
    p.body.eyes("shock", "");
    D.wings = .12;
    snd("crunch", {vol:.9});
    snd("hurt", {vol:.8});
    impact(p.x, p.y - 12, 1, "#ff9ab0");
    yield fly([x, y], .4, {keep:true, quiet:true, ease:out3, roll:dir * 1.75});

    p.roll = dir * .5;
    yield wait(.13);
    p.roll = 0;
    rise();
}

function rise(){
    const p = b.p;

    p.body.eyes("");
    D.wings = 1;
    Sky.ring(p.x, p.y - 13, 74, "#ffd060", .34);
    Sky.ring(p.x, p.y - 13, 42, "#ffffff", .26);
    Sky.spark(p.x, p.y - 13, 24, "#ffd060", 1.7);
    snd("wing", {vol:.9, rate:.9, gap:0});
}

function burst(){
    const p = b.p;

    Sky.ring(p.x, p.y - 13, 56, "#ffe9a0", .3);
    Sky.spark(p.x, p.y - 13, 16, "#ffd060", 1.4);
    snd("wing", {vol:.8, rate:1.4, gap:0});
}

const skull = (dx, dy) => () => [b.c.x + dx, b.c.y + dy];
const core = () => b.c.core;

/* обломок: пыль и искры в точке */
function dust(x, y, n, col){
    for(let i = 0; i < (n || 8); i++)D.dust.push({
        x:x + (Math.random() - .5) * 30, y:y + (Math.random() - .5) * 24,
        vx:(Math.random() - .5) * 50, vy:-10 - Math.random() * 40,
        t:0, max:.6 + Math.random() * .9, r:2 + Math.random() * 4, col:col || "#c8b8d8"
    });
}

/* ============================================================
   1. БРОНЯ
   ============================================================ */

function* armor(){
    const w = W(), h = H(), c0 = b.c, p = b.p;

    D.act = "armor";
    D.white = 1;
    D.bars = 0;
    D.x = c0.x;
    D.y = c0.y + 30;
    D.z = 1.55;
    D.r = 0;
    look(() => [c0.x, c0.y + 24], 1.9, 1.6, -.02);

    /* после вспышки прошлого боя — тишина */
    snd("wing", {vol:.3, rate:.5});
    yield tween(1.4, k => { D.white = 1 - soft(k); });
    yield wait(.5);

    /* камера отходит: видно, что на нём ещё держится панцирь */
    snd("heart", {vol:.7, rate:.7});
    look(() => [c0.x, c0.y + 26], 1.25, 1.5, .01);
    yield tween(3.4, k => {
        c0.y = 70 + soft(k) * 6;
        c0.beat = Math.max(c0.beat, Math.pow(Math.max(0, Math.sin(k * 12)), 8) * .6);
    });
    D.bars = .6;
    yield wait(.6);

    /* рыцарь подлетает снизу и видит его целиком */
    Object.assign(p, {x:w * .18, y:h * .92});
    p.body.eyes("wide", "?");
    yield both(
        fly([w * .24, h * .74], .9, {bend:.3}),
        tween(.9, k => { D.bars = .6 + soft(k) * .4; })
    );
    p.body.eyes("");
    wide(2.2);
    yield wait(1.1);

    /* панцирь трещит */
    look(() => [c0.x, c0.y + 80], 1.55, 4);
    snd("crunch", {vol:.9});
    snd("charge", {vol:.7, rate:.6});
    yield tween(1.8, k => {
        c0.crack = soft(k);
        c0.flash = Math.max(c0.flash, k > .9 ? .2 : 0);
    });
    c0.crack = 1;
    D.shake = 1;
    yield wait(.35);

    /* ---------- пластина за пластиной ---------- */

    const pz = id => c0.plates.find(v => v.id === id);

    function* fall(id, o){
        o = o || {};

        const plate = pz(id);

        if(!plate)return;

        c0.launch(id, o.k || 1);
        D.shake = Math.max(D.shake, o.shake || 1.1);
        D.kick = Math.max(D.kick, .7);
        snd(o.sound || "slam", {vol:.9, gap:0});
        snd("crunch", {vol:.5, gap:0});
        dust(c0.x + (plate.x || 0), c0.y + (plate.y || 0) - 6, 10, "#a898c0");

        if(o.zoom)look(() => [c0.x + (plate.x || 0) * .4, c0.y + (plate.y || 0) + 20], o.zoom, 7);

        yield wait(o.wait || .42);
    }

    look(() => [c0.x, c0.y + 10], 1.2, 3.4, -.03);

    /* корона */
    yield* fall("crown1", {zoom:1.75, shake:.9});
    yield wait(.2);
    yield* fall("crown0", {shake:.8});
    yield* fall("crown2", {shake:.8, wait:.5});

    /* шлем расходится на две половины */
    look(() => [c0.x, c0.y + 2], 1.5, 3.2, .02);
    snd("shatter", {vol:.8});
    yield* fall("helm-1", {zoom:1.85, shake:1.4});
    yield* fall("helm1", {zoom:1.85, shake:1.4, wait:.4});

    /* под шлемом — белый череп и один живой глаз */
    c0.flash = 1;
    c0.eyes = 1;
    Sky.ring(c0.x, c0.y + 8, 90, "#ff9a3c", .45);
    snd("roar4", {vol:.8, gap:0});
    D.white = .45;
    look(() => [c0.x, c0.y + 14], 1.95, 4);
    yield wait(1.2);
    D.white = 0;

    /* наплечники */
    wide(2.4);
    yield* fall("pauldron-1", {zoom:1.05, shake:1.3, sound:"quake"});
    yield* fall("pauldron1", {zoom:1.05, shake:1.3, sound:"quake", wait:.5});

    /* рыцарь уходит от падающей пластины */
    look(w * .5, h * .58, 1.02, 7);
    const drop = pz("pauldron-1");

    if(drop){
        snd("slam", {vol:1});
        Sky.ring(w * .2, h * .8, 130, "#c8b8d8", .6);
        D.shake = 1.6;
        dust(w * .2, h * .8, 18, "#b8a8c8");
        p.body.hurt = .2;
        side(fly([w * .34, h * .9], .3, {bend:.5}));
        yield wait(.3);
        side(fly([w * .44, h * .7], .3, {bend:-.4}));
        yield wait(.4);
    }

    /* наручи и кулаки */
    wide(2.6);
    yield* fall("vambrace-1", {shake:.9});
    yield* fall("vambrace1", {shake:.9});
    yield* fall("gauntlet-1", {shake:1.2, sound:"slam"});
    yield* fall("gauntlet1", {shake:1.2, sound:"slam", wait:.5});

    /* последний — нагрудник: рыцарь встаёт на него и отталкивается */
    look(() => [c0.x, c0.y + 66], 1.4, 3.6, 0);
    snd("heart", {vol:1, rate:.6});
    yield tween(.5, k => { c0.beat = Math.max(c0.beat, k); });
    yield wait(.4);

    const chest = pz("chest");

    if(chest){
        chest.crackK = 1;
        snd("shatter", {vol:.9});
        yield wait(.25);
        c0.flash = .8;
        c0.launch("chest", 1.2);
        snd("quake", {vol:1.1, gap:0});
        snd("crunch", {vol:.9, gap:0});
        D.shake = 1.8;
        D.kick = 1;
        dust(c0.x, c0.y + 96, 20, "#b8a8c8");

        /* рыцарь спрыгивает вниз, панцирь летит за ним */
        side(fly([w * .3, h * .86], .34, {bend:.4}));
        yield wait(.55);
        side(fly([w * .46, h * .8], .26, {bend:-.3}));
    }

    /* ветер уносит обломки; на костях не осталось стали */
    c0.armor = 0;
    D.shake = 1.4;
    snd("wing", {vol:1, rate:.6, gap:0});
    snd("choir", {vol:.5});
    Sky.ring(c0.x, c0.y + 80, 200, "#fff0d0", .8);
    Sky.spark(c0.x, c0.y + 80, 40, "#e8d8ff", 1.6);

    look(() => [c0.x, c0.y + 12], .92, 1.6, .01);
    p.body.eyes("stars");
    yield wait(1.3);
    p.body.eyes("");

    /* камера обходит его: кости, рёбра, пустая клетка */
    look(() => [c0.x - 16, c0.y + 26], .96, .9, .015);
    snd("wing", {vol:.5, rate:.7});
    yield wait(1.6);
    look(() => [c0.x + 14, c0.y + 30], .98, .9, -.012);
    dust(c0.x - 40, c0.y + 92, 8, "#b8a8c8");
    yield wait(1.5);

    /* тишина перед душами */
    look(() => [c0.x, c0.y + 60], 1.12, 1.4);
    snd("heart", {vol:.8, rate:.7});
    yield wait(1.5);
}

/* ============================================================
   2. ДУШИ
   ============================================================ */

function* souls(){
    const w = W(), h = H(), c0 = b.c, p = b.p;

    D.act = "souls";
    c0.soul = 0.001;
    c0.cageTo = .95;
    c0.riseTo = 0;
    c0.wakeTo = 0;
    look(() => [c0.x, c0.y + 60], 1.4, 2.4, 0);
    yield wait(.8);

    /* облака внизу шевелятся: души уже рядом */
    look(() => [c0.x, c0.y + 92], 1.2, 2);
    snd("wing", {vol:.35, rate:.7});
    snd("choir", {vol:.25, rate:.7});
    yield wait(1.4);

    /* четыре огонька поднимаются из облаков */
    const spawn = [
        [w * .12, h + 24], [w * .34, h + 40], [w * .66, h + 34], [w * .88, h + 20]
    ];

    D.souls = SOULS.map((s, i) => ({
        ...s, i, x:spawn[i][0], y:spawn[i][1], vx:0, vy:0,
        t:0, phase:"rise", a:0, r:60 + i * 12, spin:i % 2 ? 1 : -1
    }));

    for(let i = 0; i < 4; i++){
        snd("choir", {vol:.35, rate:.8 + i * .1, gap:.2});
        snd("heart", {vol:.5, rate:.8, gap:.3});
        yield wait(.42);
    }

    /* они кружат вокруг пустой клетки */
    yield tween(2.6, k => {
        for(const s of D.souls){
            const e = soft(k);
            const g = s.t * .9 + s.i * 1.7;
            const tx = c0.x + Math.cos(g) * s.r * 1.5;
            const ty = c0.y + 96 + Math.sin(g) * s.r * .8;

            s.x = mix(spawn[s.i][0], tx, e);
            s.y = mix(spawn[s.i][1], ty, e);
            s.t += .016;
        }
    });

    /* они медлят перед тем, как войти */
    look(() => [c0.x, c0.y + 88], 1.45, 2.6);
    for(const s of D.souls)Sky.ring(s.x, s.y, 44, s.col, .5);
    snd("choir", {vol:.4, rate:.9});
    yield wait(1.7);

    /* первый огонёк входит в рёбра */
    const enter = (i, o) => (function*(){
        const s = D.souls[i], [cx, cy] = c0.core;

        s.phase = "dive";
        snd(s.roar, {vol:.75, rate:1.25, gap:0});
        snd("charge", {vol:.5, rate:1.4, gap:0});

        yield tween(o.time || .85, k => {
            const e = in2(k);
            const g = k * 5.2;

            s.x = mix(c0.x + Math.cos(s.i * 1.7) * s.r * 1.5, cx, e) + Math.cos(g) * (1 - e) * 22;
            s.y = mix(c0.y + 96 + Math.sin(s.i * 1.7) * s.r * .8, cy, e) + Math.sin(g) * (1 - e) * 18;
        });

        s.phase = "in";
        c0.soul = clamp(c0.soul + .25, 0, 1);
        c0.flash = Math.max(c0.flash, .6);
        c0.heart = 1;
        D.shake = Math.max(D.shake, .8);
        D.kick = 1;
        Sky.ring(cx, cy, 90, s.col, .55);
        Sky.spark(cx, cy, 26, s.lit, 1.5);
        snd("heart", {vol:1, gap:0});
        snd("shatter", {vol:.4, gap:0});
        dust(cx, cy, 10, s.col);
        yield wait(o.wait || .5);
    })(o || {});

    yield* enter(0, {wait:.55});
    yield* enter(2, {wait:.35});
    yield* enter(1, {wait:.5});
    yield* enter(3, {wait:.4});

    /* все четыре внутри: клетка светится изнутри */
    look(() => [c0.core[0], c0.core[1]], 1.6, 2.2);
    snd("heart", {vol:.7, rate:.8});
    yield wait(1.4);

    /* радужная душа разгорается */
    c0.soul = 1;
    c0.heart = 1;
    D.white = .55;
    D.shake = 2;
    snd("choir", {vol:1});
    snd("titan", {vol:.9});
    snd("heart", {vol:1, gap:0});

    for(let i = 0; i < 3; i++){
        Sky.ring(c0.core[0], c0.core[1], 120 + i * 60, ["#ff8a9a", "#7ce0ff", "#ffe08a"][i], .7);
        Sky.shakeBy(1.4);
        yield wait(.22);
    }

    look(() => [c0.core[0], c0.core[1] + 4], 1.8, 3.4);
    yield tween(.9, k => {
        c0.cageTo = .78;
        D.white = .55 * (1 - soft(k));
    });

    /* глаз загорается окончательно */
    c0.eyes = 1;
    c0.stare = 1;
    yield wait(.6);

    yield tween(1.1, k => { c0.jaw = soft(k) * .55; });
    yield wait(.5);
    yield tween(.7, k => { c0.jaw = .55 * (1 - soft(k)); });

    /* рыцарь отлетает назад: перед ним уже не тот враг */
    p.body.eyes("wide");
    side(fly([w * .16, h * .7], 1.1, {bend:-.3}));
    look(() => [c0.x, c0.y + 24], .95, 1.8);
    yield wait(1.8);
    look(() => [c0.x, c0.y + 8], .86, .9, .01);
    yield wait(1.6);
}

/* ============================================================
   3. ОМЕГА
   ============================================================ */

function* wake(){
    const w = W(), h = H(), c0 = b.c, p = b.p;

    D.act = "wake";

    /* скелет распрямляется: рёбра выше, череп поднимается */
    snd("crunch", {vol:.9});
    snd("crunch", {vol:.6, rate:.8, wait:.4});
    c0.riseTo = 1;
    c0.jaw = .25;
    look(() => [c0.x, c0.y + 20], 1, 1.4, .01);

    yield tween(2.2, k => {
        c0.y = 76 - soft(k) * 8;
        c0.beat = Math.max(c0.beat, .3 + Math.sin(k * 6) * .2);
    });

    /* четыре малые руки выходят из-под рёбер */
    snd("crunch", {vol:.8, rate:1.1});
    yield tween(.35, k => { c0.wake = soft(k) * .15; });
    snd("roar4", {vol:.7, gap:0});
    yield tween(1.5, k => { c0.wake = .15 + soft(k) * .85; });

    for(let i = 0; i < 4; i++){
        const arm = c0.arms[i];

        Sky.ring(arm.x, arm.y, 30, "#e8d8ff", .3);
        snd("wing", {vol:.35, rate:1.5, gap:.08});
        yield wait(.13);
    }

    /* главные руки поднимаются */
    for(const hand of c0.hands){
        Sky.take(hand, "claw");
        hand.want = -hand.side * .3;
        side(Sky.move(hand, c0.x + hand.side * w * .44, h * .42, 1.2, out3));
    }

    snd("charge", {vol:.7, rate:.7});
    yield wait(.6);

    /* лучший кадр: он целиком, как на картинке */
    wide(1.6);
    D.bars = 0;
    c0.stare = 1;
    c0.flash = .4;
    snd("titan", {vol:.9});
    snd("heart", {vol:.9, rate:.85});
    yield wait(1.2);

    look(() => [c0.x, c0.y + 8], .9, .8, -.008);
    yield wait(1.5);

    Sky.ring(c0.core[0], c0.core[1], 170, "#ffd0ff", .6);
    snd("choir", {vol:.45, rate:.85});
    yield wait(1.1);

    /* рука поднимается — и падает: бой начался */
    for(const hand of c0.hands)Sky.give(hand);
    c0.stare = 0;

    look(() => [c0.x, c0.y + 34], .98, 5);
    yield both(
        punch(1, () => [p.x + 14, p.y - 18], {wind:.2, time:.13, pose:"flat", back:50}),
        fly([w * .26, h * .84], .24, {bend:-.4})
    );
    snd("slam", {vol:1, gap:0});
    D.shake = 1.6;
    dust(p.x, p.y - 20, 12, "#c8b8d8");
    yield wait(.12);
    D.bars = 1;
}

/* ============================================================
   4. ФИНАЛЬНАЯ ФАЗА
   ============================================================ */

function* fight(){
    const w = W(), h = H(), c0 = b.c, p = b.p;

    D.act = "fight";

    /* ---------- 0. он поднимает голову: бой начался ---------- */

    look(() => [mix(c0.x, p.x, .55), h * .44], .9, 3.2);
    c0.jaw = .5;
    c0.look = [-.5, .2];
    snd("growl4", {vol:.9, rate:.72});
    snd("titan", {vol:.6, rate:1.1, gap:.5});
    yield wait(1.1);
    c0.jaw = .2;
    yield wait(1);

    /* ---------- 1. рыцарь идёт на него ---------- */

    look(() => [p.x + 30, p.y - 26], 1.14, 3.6, .03);
    snd("charge", {vol:.5, rate:1.3});
    yield fly([c0.x - w * .18, h * .52], 1.3, {bend:.3});
    yield wait(.5);

    /* ---------- 2. первый удар: кулак сверху, рыцарь уходит ---------- */

    yield both(
        punch(1, () => [p.x + 4, p.y - 4], {wind:.2, time:.12, pose:"fist", back:52}),
        fly([p.x - 46, p.y + 42], .24, {bend:-.45, roll:-.5})
    );
    snd("slam", {vol:1, gap:0});
    D.shake = 1.7;
    D.kick = 1;
    Sky.ring(c0.hands[1].x, c0.hands[1].y + 24, 130, "#c8b8d8", .55);
    dust(c0.hands[1].x, c0.hands[1].y + 28, 14, "#b8a8c8");
    look(() => [c0.hands[1].x, c0.hands[1].y + 10], 1.18, 7);
    yield wait(.9);

    /* ---------- 4. хлопок двумя кистями, рыцарь между пальцами ---------- */

    look(() => [c0.x, c0.y + 70], .98, 4);
    snd("charge", {vol:.6, rate:.8});
    yield wait(.5);

    yield both(
        fly([c0.x, c0.y + 122], .3, {keep:true, quiet:true}),
        punch(0, [c0.x - 16, c0.y + 120], {wind:.26, time:.13, pose:"flat", back:58}),
        punch(1, [c0.x + 16, c0.y + 120], {wind:.26, time:.13, pose:"flat", back:58})
    );
    impact(c0.x, c0.y + 120, 1.4, "#ffd0ff");
    snd("boom", {vol:1, gap:0});
    D.shake = 1.9;
    D.white = .4;
    yield wait(.14);
    D.white = 0;
    yield wait(.5);

    /* рыцарь выскальзывает из ладоней */
    yield fly([w * .54, h * .5], .35, {bend:-.4, quiet:true});
    yield wait(.3);

    /* ---------- 4б. ладони смыкаются над ним ---------- */

    Sky.take(c0.hands[0], "grab");
    Sky.take(c0.hands[1], "grab");
    snd("crunch", {vol:.85});
    yield both(
        Sky.move(c0.hands[0], c0.x - 22, c0.y + 118, .5, out3),
        Sky.move(c0.hands[1], c0.x + 22, c0.y + 118, .5, out3)
    );
    look(() => [c0.x, c0.y + 116], 1.45, 8);
    D.shake = 1.2;
    snd("heart", {vol:.7, rate:1.35});
    yield wait(1.1);

    /* свет между пальцами: рыцарь вырывается */
    p.body.eyes("shock", "");
    D.white = .7;
    snd("boom", {vol:1, gap:0});
    snd("shatter", {vol:.7, gap:0});
    Sky.spark(c0.x, c0.y + 118, 44, "#ffe9a0", 2);
    D.shake = 1.9;
    c0.flash = .7;
    yield wait(.15);
    D.white = 0;
    yield fly([c0.x + 8, c0.y + 36], .45, {bend:.5, roll:-1});
    p.body.eyes("");
    Sky.give(c0.hands[0]);
    Sky.give(c0.hands[1]);
    yield wait(.6);

    /* ---------- 3. рыцарь бежит по руке и рубит кисть ---------- */

    yield fly([c0.hands[1].x - 42, c0.hands[1].y - 22], .45, {bend:-.2, quiet:true});
    yield wait(.2);
    yield fly([c0.hands[1].x - 10, c0.hands[1].y + 4], .3, {ease:in2, quiet:true});
    wound(c0.hands[1].x - 6, c0.hands[1].y + 4, .95, 130, -20);
    snd("chop", {vol:.9, gap:0});
    yield wait(.6);

    /* кисть обвисает */
    const h1 = c0.hands[1];

    h1.pose = "open";
    h1.want = Math.PI * .5;
    side(Sky.move(h1, c0.x + w * .32, h * .84, 1.4, out3));
    snd("growl4", {vol:.75, rate:.92});
    yield fly([w * .6, h * .72], .3, {bend:.45});
    yield wait(.6);

    /* ---------- 5. левая кисть: он рубит и её ---------- */

    look(() => [c0.hands[0].x, c0.hands[0].y], 1.2, 8);
    side(punch(0, [c0.x - 4, c0.y + 118], {wind:.08, time:.1, pose:"flat", back:30}));
    yield fly([c0.hands[0].x - 22, c0.hands[0].y + 28], .25, {ease:in2, bend:.4});
    wound(c0.hands[0].x - 4, c0.hands[0].y + 10, 1, -170, -40);
    snd("chop", {vol:.9, gap:0});
    c0.hands[0].pose = "open";
    c0.hands[0].want = -Math.PI * .5;
    side(Sky.move(c0.hands[0], c0.x - w * .32, h * .86, 1.4, out3));
    snd("growl4", {vol:.8, rate:.85});
    Sky.give(c0.hands[1]);
    yield wait(.7);

    /* он остался без кистей: только малые руки */
    c0.damage = 1;
    c0.jaw = .35;
    c0.look = [.3, -.2];
    look(() => [c0.x, c0.y + 10], 1.12, 3, -.02);
    yield fly([w * .46, h * .66], .35, {bend:.5});
    snd("crunch", {vol:.7, rate:.8});
    yield wait(.9);

    /* ---------- 6. малые руки бьют по одной ---------- */

    for(let i = 0; i < 4; i++){
        const arm = c0.arms[i], s = i % 2 ? 1 : -1;

        look(() => [mix(arm.x, c0.x, .28), mix(arm.y, c0.y, .28)], 1.12, 7, s * -.03);
        snd("growl4", {vol:.5 + i * .06, rate:1.15, gap:.15});
        yield wait(.3);
        yield swat(i, [p.x + s * 22, p.y - 14], {time:.3, back:42});
        yield wait(.12);
        arm.cut = true;
        wound(arm.x, arm.y, .55, arm.side * 90, 40);
        snd("chop", {vol:.6, gap:0, rate:1 + i * .07});
        dust(arm.x, arm.y, 8, "#d8c8e8");
        yield fly([p.x + s * 36, p.y + 12], .16, {bend:s * .3, roll:s * .8});
        yield wait(.45);
    }

    /* ---------- 7. рыцарь на секунду замирает ---------- */

    wide(2.2);
    c0.damage = 1.6;
    c0.jaw = .3;
    c0.hurry = 1.4;
    p.body.eyes("closed");
    Sky.ring(p.x, p.y - 13, 60, "#ffd060", .4);
    snd("choir", {vol:.35, rate:1.2});
    yield wait(1.6);
    p.body.eyes("");

    /* ---------- 7б. ещё одна встреча ---------- */

    look(() => [c0.hands[1].x, c0.hands[1].y], 1.2, 6);
    yield wait(.3);
    yield clash(1, c0.hands[1].x - 12, c0.hands[1].y + 22, .85, -.35);
    Sky.give(c0.hands[1]);
    yield wait(.5);

    /* он проседает: держаться больше нечем */
    c0.damage = 1;
    c0.jaw = .45;
    look(() => [c0.x, c0.y + 20], 1.02, 2.4, .01);
    yield tween(1.8, k => {
        c0.y += 5 * (1 - soft(k)) * .05;
        c0.tilt = Math.sin(k * 4) * .04;
    });
    snd("crunch", {vol:.6, rate:.75});
    Sky.give(c0.hands[0]);
    yield wait(1.2);

    /* ---------- 8. последний замах ---------- */

    c0.damage = 2;
    c0.flash = .4;
    c0.jaw = .5;
    snd("growl4", {vol:.85, rate:.78});
    look(() => [c0.x, c0.y + 22], 1.02, 3);
    yield tween(.6, k => { c0.tilt = Math.sin(k * 9) * .07; });
    c0.tilt = 0;

    yield both(
        punch(0, () => [p.x - 8, p.y - 12], {wind:.28, time:.22, pose:"open", back:44}),
        fly([p.x - 44, p.y + 8], .24, {ease:line, quiet:true})
    );
    slash(p.x - 6, p.y - 8, .8);
    snd("parry", {vol:.8, gap:0});
    snd("clang", {vol:.6, gap:0});
    D.rec.vx += 150;
    D.slow = .55;
    yield fly([w * .3, h * .64], .3, {bend:.5, roll:1});
    D.slow = 1;
    c0.hands[0].pose = "fist";
    yield wait(.5);

    /* ---------- 9. вскрыть клетку ---------- */

    look(() => [c0.core[0], c0.core[1]], 1.45, 5);
    snd("heart", {vol:1, rate:.7});
    yield wait(.4);
    yield tween(1.5, k => {
        c0.cage = .6 + k * .4;
        c0.jaw = .5 + k * .4;
        Sky.shakeBy(.22);
    });
    yield wait(.6);

    /* он закрывает душу ладонью — но рука уже не слушается */
    Sky.take(c0.hands[0], "open");
    yield Sky.move(c0.hands[0], c0.core[0] - 34, c0.core[1] - 12, .7, out3);
    c0.hands[0].rot = .9;
    snd("crunch", {vol:.6});
    yield wait(1);

    /* ---------- 10. рыцарь входит в рёбра ---------- */

    const [cx, cy] = c0.core;

    D.blaze = 1;
    p.body.eyes("");
    p.body.mood.whirl = 1;
    snd("spin", {vol:1});
    snd("charge", {vol:.9});
    look(() => [cx, cy], 1.8, 5);
    yield wait(.5);
    yield fly([cx * .5, cy + 58], .3, {bend:.3, quiet:true});
    yield fly([cx + 6, cy - 2], .22, {ease:line, quiet:true});
    p.body.mood.whirl = 0;

    snd("chop", {vol:1.2, gap:0});
    snd("shatter", {vol:1, gap:0});
    snd("heart", {vol:1, gap:0});

    impact(cx, cy, 1.8, "#ffd0ff");
    Sky.ring(cx, cy, 260, "#ffffff", .7);
    Sky.spark(cx, cy, 70, "#ffe08a", 2.4);
    D.split = {t:0, x:W() / 2, y:H() / 2};
    D.slow = .35;
    D.shake = 2.4;
    D.white = .9;
    D.stop = .18;

    c0.flash = 1;

    yield wait(1.4);

    D.split = null;
    D.slow = 1;
    D.white = 1.4;
    D.blaze = 0;
    snd("death", {vol:1});
    snd("quake", {vol:1});
    yield wait(.5);
}

/* ============================================================
   5. ПЕПЕЛ
   ============================================================ */

function* ash(){
    const w = W(), h = H(), c0 = b.c, p = b.p;

    D.act = "ash";

    /* ---------- 1. он гаснет ---------- */

    c0.eyes = 0;
    c0.hurry = .8;
    c0.damage = 2;
    c0.jaw = .55;
    look(() => [c0.x, c0.y + 12], .92, 1.6, .01);
    p.body.act("slump");
    D.wings = .5;

    yield tween(2.2, k => { D.white = 1.4 * (1 - soft(k)); });
    snd("wing", {vol:.4, rate:.6});
    yield wait(1.6);

    /* ---------- 2. душа выходит из рёбер ---------- */

    const soul = {x:c0.core[0], y:c0.core[1], vx:0, vy:-26, col:"#ffd0ff", lit:"#ffffff", glyph:"flame", t:0};

    D.escape = [soul];
    c0.soul = 0;
    snd("heart", {vol:.9, rate:.55});
    Sky.ring(c0.core[0], c0.core[1], 160, "#ffd0ff", .8);
    Sky.ring(c0.core[0], c0.core[1], 90, "#ffffff", .5);
    look(() => [c0.x, c0.y + 46], 1.06, 2);
    yield wait(1.6);
    snd("choir", {vol:.4, rate:.75});
    yield wait(1.4);

    /* ---------- 3. кости оседают ---------- */

    snd("crunch", {vol:.8, rate:.7});
    yield wait(.9);

    c0.shatter();
    snd("shatter", {vol:1, gap:0});
    snd("quake", {vol:.9, gap:0});
    Sky.ring(c0.x, c0.y + 40, 300, "#fff0b0", 1);
    Sky.spark(c0.x, c0.y + 40, 90, "#ffe08a", 2.6);
    dust(c0.x, c0.y + 40, 26, "#b8a8c8");
    D.shake = 1.8;
    D.kick = 1;
    D.slow = .7;
    look(() => [c0.x, c0.y + 34], .96, 1.4);

    for(let i = 0; i < 40; i++){
        if(i % 3 === 0)snd("pop", {vol:.25, rate:.6 + Math.random() * .5, gap:.03});
        if(i % 6 === 0){
            dust(c0.x + (Math.random() - .5) * 200, c0.y + 10 + Math.random() * 130, 6, "#c8b8d8");
            Sky.shakeBy(.18);
        }

        yield wait(.13);
    }

    D.slow = 1;
    yield wait(.8);

    /* ---------- 4. четыре души уходят в небо ---------- */

    D.escape = SOULS.map((s, i) => ({
        ...s, x:c0.x + (hash(i, 31) - .5) * 90, y:c0.y + 20 + hash(i, 32) * 70,
        vx:(hash(i, 33) - .5) * 40, vy:-26 - i * 5, t:0
    }));

    look(() => [c0.x, c0.y + 16], .9, 1.4);
    snd("choir", {vol:.6, rate:.9});

    for(const s of D.escape){
        snd("choir", {vol:.25, rate:.9 + Math.random() * .4, gap:.2});
        Sky.ring(s.x, s.y, 70, s.col, .45);
        Sky.spark(s.x, s.y, 10, s.lit, .8);
        yield wait(.7);
    }

    yield wait(1.4);

    /* ---------- 5. эхо четырёх боссов ---------- */

    D.act = "echo";

    look(() => [c0.x, c0.y + 30], .84, 1.2);
    D.ghosts = SOULS.map((s, i) => ({
        ...s, i, x:c0.x + (i - 1.5) * 74, y:c0.y + 150 + (i % 2) * 16, k:0
    }));

    snd("choir", {vol:.5, rate:.7});
    snd("titan", {vol:.35, rate:.8, gap:.6});

    yield tween(3.2, k => {
        const e = soft(k);

        for(const g of D.ghosts){
            g.k = e * .95;
            g.y -= .06;
        }
    });

    yield wait(2.4);

    /* они кланяются и растворяются */
    for(const g of D.ghosts){
        Sky.ring(g.x, g.y, 56, g.col, .4);
        snd("choir", {vol:.3, rate:1.1 + Math.random() * .3, gap:.3});
        yield wait(.45);
    }

    yield tween(5.4, k => {
        const e = soft(k);

        for(const g of D.ghosts){
            g.k = .95 * (1 - e);
            g.y -= .5 * (1 + e * 2);
        }
    });

    D.ghosts = [];

    /* ---------- 6. пепел оседает ---------- */

    D.act = "dawn";
    look(() => [c0.x, c0.y + 20], .9, 1, .008);
    p.body.eyes("closed");
    snd("choir", {vol:.3, rate:.8});
    yield wait(1.2);

    yield* dawn();

    /* последний кадр: рыцарь один */
    D.black = 1;
    yield tween(1.2, k => { D.black = 1; });
    yield wait(.8);
}

/* ============================================================
   6. РАССВЕТ
   ============================================================ */

function* dawn(){
    const w = W(), h = H(), c0 = b.c, p = b.p;

    /* ---------- 1. в пустоте трескается свет ---------- */

    look(() => [c0.x, c0.y - 6], .8, 1.2, .01);
    snd("charge", {vol:.7, rate:.55});
    snd("heart", {vol:.5, rate:.5, gap:.4});

    for(let i = 0; i < 3; i++){
        Sky.ring(c0.core[0], c0.core[1] - 60, 90 + i * 90, ["#ffd0ff", "#ffe08a", "#ffffff"][i], .6);
        Sky.shakeBy(.5);
        yield wait(.5);
    }

    /* щель в небе */
    D.white = .5;
    snd("shatter", {vol:.6, gap:0});
    yield wait(.16);
    D.white = 0;
    yield wait(1.2);

    /* ---------- 2. рассвет ---------- */

    snd("choir", {vol:.8, rate:.7});
    snd("wing", {vol:.6, rate:.6});
    D.wings = .85;

    yield tween(9, k => {
        b.dawnTo = soft(k);
        D.white = soft(k) * .18;
    });

    yield wait(.8);

    /* ---------- 3. камера отходит: небо целиком ---------- */

    wide(1.2);
    look(() => [W() / 2, H() * .52], .74, .9, 0);
    yield wait(3.4);

    Sky.spark(p.x, p.y - 13, 18, "#ffe9a0", 1.2);
    snd("wing", {vol:.5, rate:1.1});
    yield wait(1.6);

    /* ---------- 4. рыцарь один ---------- */

    look(() => [p.x, p.y - 16], 1.24, 1.6, .01);
    yield wait(1.4);
    p.body.eyes("closed");
    snd("choir", {vol:.35, rate:.95});
    yield wait(2.2);

    /* он смотрит на меч */
    p.body.eyes("");
    look(() => [p.x + 8, p.y - 8], 1.6, 1.2, -.012);
    yield wait(2.6);

    /* ---------- 5. круг вокруг него ---------- */

    look(() => [p.x, p.y - 12], 1.2, .8, .014);
    yield wait(2.4);
    look(() => [p.x, p.y - 12], 1.06, .7, -.014);
    yield wait(2.4);

    b.dawnTo = 1;
    D.wings = .5;
    yield wait(1.6);

    /* ---------- 6. последний широкий кадр ---------- */

    wide(1);
    snd("wing", {vol:.7, rate:.75});
    yield wait(2.6);

    side(fly([p.x + 18, p.y - 26], 2.4, {bend:.2, quiet:true}));
    yield wait(3.2);

    Sky.spark(p.x, p.y - 13, 24, "#ffffff", 1.6);
    Sky.ring(p.x, p.y - 13, 90, "#ffd060", .5);
    p.body.eyes("closed");
    yield wait(2.4);

    /* ---------- 7. белый свет ---------- */

    snd("choir", {vol:.9, rate:.6, gap:0});
    yield tween(3.4, k => { D.white = .25 + soft(k) * .9; });
    yield wait(1.4);
    yield tween(1.6, k => { D.white = 1.15 + soft(k) * .6; });
    yield wait(1.2);
}

/* ============================================================
   КАДР
   ============================================================ */

function ribbon(q, tail, wide0){
    const n = tail.length;

    for(const [k, col] of [[1, "#c8501c"], [.7, "#ffa03c"], [.38, "#ffe9a0"], [.16, "#ffffff"]]){
        q.fillStyle = col;

        for(let i = 1; i < n; i++){
            const a = tail[i - 1], z = tail[i], d = Math.hypot(z[0] - a[0], z[1] - a[1]);

            if(d > 190)continue;

            const m = Math.max(1, Math.ceil(d / 3));

            for(let j = 0; j < m; j++){
                const u = (i - 1 + j / m) / n, s = Math.round(wide0 * k * u * (d > 2 ? 1 : .4));

                if(s < 1)continue;
                q.fillRect(Math.round(mix(a[0], z[0], j / m) - s / 2), Math.round(mix(a[1], z[1], j / m) - s / 2), s, s);
            }
        }
    }
}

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

function soulOrb(q, s, t){
    const k = clamp(s.k || 1, 0, 1);
    const flick = .8 + Math.sin(t * 9 + s.i * 2) * .2;

    glow(q, s.x, s.y, 26 * k * flick, s.col, .55 * k);
    glow(q, s.x, s.y, 10 * k, s.lit, .8 * k);

    /* хвост */
    for(let i = 0; i < 7; i++){
        const u = i / 7;

        q.globalAlpha = (1 - u) * .5 * k;
        disc(q, s.x - s.vx * .012 * i * 3, s.y - s.vy * .012 * i * 3, 3.4 - u * 2.4, i % 2 ? s.col : s.lit);
    }

    q.globalAlpha = k;
    disc(q, s.x, s.y, 2.6, s.lit);

    glyph(q, s.glyph, s.x, s.y - 8, s.col, s.lit, .8 + flick * .3);
    q.globalAlpha = 1;
}

function under(q){
    const p = b.p;

    for(const d of D.dust){
        const k = d.t / d.max;

        q.globalAlpha = (1 - k) * .5;
        disc(q, d.x, d.y, d.r * (.7 + k), d.col);
    }

    q.globalAlpha = 1;

    if(!p.hide)ribbon(q, D.tail, D.blaze ? 13 : 8);
}

function above(q){
    const t = D.t;

    /* души */
    for(const s of D.souls || [])if(s.phase !== "in")soulOrb(q, s, t);
    for(const s of D.escape || [])soulOrb(q, { ...s, k:clamp(1 - s.t / 4.2, 0, 1) }, t);
    for(const g of D.ghosts || [])if(g.k > .01)soulOrb(q, g, t);

    /* трещины по панцирю */
    if(b.c.crack > .05 && b.c.armor > 0){
        const c0 = b.c;

        q.save();
        q.globalAlpha = b.c.crack * (.4 + Math.sin(t * 11) * .18);

        for(const p of c0.plates){
            if(p.t >= 0 || p.gone)continue;

            const a = ART_PLATE_W(p.art);

            if(!a)continue;

            for(let i = 0; i < 4; i++){
                const x = p.wx + (hash(i, p.art.length) - .5) * a.w * .5;
                const y = p.wy + (hash(i + 9, p.art.length) - .5) * a.h * .5;

                px(q, x, y, 2, 1, "#fff6d0");
                px(q, x, y + 1, 1, 2, "#ffb04a");
            }
        }

        q.restore();
    }

    for(const s of D.stars)star(q, s);
}

function ART_PLATE_W(key){
    try{
        return window.ArtsBackSovereign && window.ArtsBackSovereign.build && window.ArtsBackSovereign.build().plate[key];
    }catch(error){
        return null;
    }
}

function star(q, s){
    const k = s.t / s.max, f = 1 - k;

    for(let i = 0; i < 8; i++){
        const a = s.a + i * TAU / 8, l = (i % 2 ? 16 : 40) * (.5 + s.k * .8) * (.5 + k * .7);

        for(let j = 0; j < l; j += 2){
            const z = Math.max(1, (1 - j / l) * (i % 2 ? 4 : 7) * f * (.6 + s.k * .5));

            px(q, s.x + Math.cos(a) * j - z / 2, s.y + Math.sin(a) * j - z / 2, z, z, j < l * .5 ? "#ffffff" : "#ffe08a");
        }
    }

    glow(q, s.x, s.y, 50 * (.6 + s.k), "#ffd060", f);
}

function bars(q, k){
    const h = Math.round(20 * k);

    px(q, 0, 0, W(), h, "#05040a");
    px(q, 0, H() - h, W(), h, "#05040a");
}

/* разрез радужной души: белая вспышка, потом цвета расходятся */
function splitFrame(q){
    const w = W(), h = H(), s0 = D.split, t = s0.t, x = s0.x, y = s0.y;

    px(q, 0, 0, w, h, "#07040f");

    const e = clamp((.9 - t) / .6, 0, 1);

    glow(q, x, y, 140 * (1 + Math.sin(t * 30) * .05), "#ffb0d0", .7 * e);

    const cols = ["#ff5a6a", "#ffb04a", "#ffe87a", "#7ce87a", "#5ec8ff", "#b07aff"];

    for(let i = 0; i < cols.length; i++)for(const s of [-1, 1]){
        const a = (i - 2.5) * .34 + (s < 0 ? Math.PI : 0) - Math.PI / 2;

        q.strokeStyle = cols[i];
        q.lineWidth = 2;
        q.beginPath();
        q.moveTo(x, y);
        q.lineTo(x + Math.cos(a) * 300 * clamp(t / .4, 0, 1), y + Math.sin(a) * 300 * clamp(t / .4, 0, 1));
        q.stroke();
    }

    /* осколки света */
    if(t > .2)for(let i = 0; i < 70; i++){
        const g = hash(i, 71) * TAU, v = (60 + hash(i, 72) * 260) * (t - .2);

        px(q, x + Math.cos(g) * v, y + Math.sin(g) * v, 2, 2, i % 3 ? cols[i % cols.length] : "#ffffff");
    }
}

function skyFrame(q){
    const w = W(), h = H(), t = D.t;

    film = T.film(film, w, h);
    Sky.draw(film);

    lens(q);

    if(D.split)splitFrame(q);

    for(const s of D.cuts){
        const k = s.t / .32, l = s.l * Math.min(1, s.t / .05), wide0 = 5 * (1 - k);

        for(let i = -l; i < l; i += 2){
            const u = 1 - (i / s.l) ** 2, x = s.x + Math.cos(s.a) * i, y = s.y + Math.sin(s.a) * i;

            px(q, x, y - wide0 * u * .5 - 1, 2, wide0 * u + 2, "#d8203c");
            px(q, x, y - wide0 * u * .3, 2, Math.max(1, wide0 * u * .6), "#ffffff");
        }
    }

    bars(q, D.bars);

    if(D.white > 0){
        q.globalAlpha = Math.min(1, D.white);
        px(q, 0, 0, w, h, "#fff6e6");
        q.globalAlpha = 1;
    }

    if(D.black > 0){
        q.globalAlpha = Math.min(1, D.black);
        px(q, 0, 0, w, h, "#05040a");
        q.globalAlpha = 1;
    }
}

/* ============================================================
   ШАГ
   ============================================================ */

function update(dt){
    if(D.stop > 0){
        D.stop -= dt;

        return;
    }

    dt *= D.slow;
    D.t += dt;

    if(D.main && D.main(dt)){
        D.main = null;
        D.done = true;
    }

    D.jobs = D.jobs.filter(j => !j(dt));

    for(const s of D.stars)s.t += dt;
    D.stars = D.stars.filter(s => s.t < s.max);

    for(const d of D.dust){
        d.t += dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy += 40 * dt;
        d.vx *= 1 - dt * 1.2;
    }

    D.dust = D.dust.filter(d => d.t < d.max);

    for(const s of D.escape || []){
        s.t += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy -= 26 * dt;
    }

    for(const s of D.souls || [])if(s.phase === "rise")s.t += dt;

    if(D.split)D.split.t += dt;
    D.white = Math.max(0, D.white - dt * (D.act === "armor" ? 1.2 : 0));
    D.flash = Math.max(0, D.flash - dt * 4);
    D.shake = Math.max(0, D.shake - dt * 2.4);

    const p = b.p, c0 = b.c, r = D.rec;

    /* Колосса отбрасывает и возвращает пружиной */
    r.vx += (-r.x * 30 - r.vx * 5.4) * dt;
    r.vy += (-r.y * 30 - r.vy * 5.4) * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;

    if(!c0.dead){
        c0.x = W() / 2 + r.x;
        c0.y = (D.act === "wake" || D.act === "fight" ? 68 : 70) + r.y + Math.sin(D.t * .9) * 3;
    }

    Sky.update(dt);

    p.wings = D.wingNow += (D.wings - D.wingNow) * Math.min(1, dt * (D.wings > D.wingNow ? 18 : 12));

    const v = dt > 0 ? Math.hypot(p.x - D.px, p.y - D.py) / dt : 0;

    D.speed += (v - D.speed) * Math.min(1, dt * 20);
    if(v > 60)D.course = Math.atan2(p.y - D.py, p.x - D.px);
    D.px = p.x;
    D.py = p.y;
    D.tail.push([p.x, p.y - 13]);
    if(D.tail.length > 15)D.tail.shift();

    camera(dt);

    /* тряска камеры — через kick */
    if(D.shake > 0)D.kick = Math.max(D.kick, D.shake * .3);
}

function draw(q){
    skyFrame(q);
}


/* ============================================================
   ВХОД
   ============================================================ */

function begin(next, o){
    o = o || {};

    b = Sky.create({max:1, hearts:6, sword:o.sword});
    b.lock = b.calm = true;
    b.title = null;
    b.hint = 0;
    b.phase = b.tone = 2;
    b.think = null;
    b.also = null;
    b.second = null;
    b.white = 0;
    b.track = 0;
    b.cine = true;
    b.c = new Sov.Sovereign(W(), H());
    b.c.cageTo = .3;
    b.c.cage = .3;
    b.c.armor = 1;
    b.c.eyes = 1;
    b.c.soul = 0;
    b.c.riseTo = 0;
    b.c.wakeTo = 0;

    Object.assign(b.p, {x:W() * .18, y:H() * .92, inv:0, aim:-1.2, wings:1});
    for(const h of b.c.hands)Sky.give(h);

    b.under = under;
    b.above = above;

    D = {
        act:"armor", t:0, sword:o.sword || 0, ruins:o.ruins, done:false, main:null, jobs:[],
        x:W() / 2, y:b.p.y - 40, z:2.05, r:0, look:() => [W() / 2, H() / 2], zoom:2.05, rate:5, lean:0, kick:0,
        stop:0, slow:1, blaze:0, bars:0, white:1, black:0, flash:0, shake:0,
        rec:{x:0, y:0, vx:0, vy:0}, wings:1, wingNow:1, speed:0, course:0, px:b.p.x, py:b.p.y,
        tail:[], stars:[], cuts:[], dust:[], souls:null, escape:null, split:null
    };

    D.main = run(function*(){
        yield* armor();
        yield* souls();
        yield* wake();
        yield* fight();
        yield* ash();
    }());

    T.battle = true;
    T.music = "final";

    T.start({
        skippable:true,
        script:function*(){ yield T.until(() => D.done); },
        update, draw,
        end(){
            Sky.end();
            T.battle = false;
            b = D = film = null;
            if(next)next();
        }
    });
}

window.ArtsBackOmega = {
    version:"0.29",
    begin,
    get state(){ return D; },
    get foe(){ return b && b.c; }
};

console.info("[OMEGA 0.29] финальная фаза готова");
})();
