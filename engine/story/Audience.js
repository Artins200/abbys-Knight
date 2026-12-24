/* ============================================================
   ARTSBACK ENGINE II — AUDIENCE
   ------------------------------------------------------------------
   Встреча с боссом. Бой не начинается, пока они не поговорили.

   · босс дремлет: ничего не делает и не получает урона;
   · рыцарь вошёл — и остаётся там, где стоит, у самого входа: никто
     никого не переносит, по залу плывёт только камера;
   · к рыцарю она возвращается, когда важен его ответ: он молчит, но
     по нему всё видно;
   · босс поражён: отскок, «!» над головой, жесты под каждую реплику;
   · реплику закрывает только игрок, после последней начинается бой;
   · Пожиратель Звёзд не удивляется и молчит: медленный разворот и
     боевой клич, от которого дрожит экран.

   ESC пропускает сцену. Встретились один раз — повторно не играет.
   ============================================================ */
;(function audience025(){

"use strict";

const T = window.ArtsBackTheatre;
const X = window.ArtsBackChibi;
const R = window.ArtsBackPixelRig;
const B = window.ArtsBackBosses;
const mood = window.ArtsBackKnightMood;

if(!T || !X || !R || !B || !mood)return;

const {px, glow, soft, clamp, layer, wait, tween} = T;
const {ease, part} = X;
const mix = (a, b, k) => a + (b - a) * k;
const fx = (...a) => { try{ sound(...a); }catch(error){} };

/* ============================================================
   ПОЗЫ СЦЕНЫ — поверх обычных поз каждой модели
   ============================================================ */

/* отскок от удивления: подпрыгнул, замер, мелкая дрожь */
function jolt(a){
    const T = a.clipT;

    return {
        hop:Math.sin(clamp(T / .36, 0, 1) * Math.PI),
        back:ease.out(clamp(T / .16, 0, 1)),
        calm:ease.io(part(T, .55, 1.3)),
        shake:Math.sin(a.t * 61) * Math.exp(-T * 2.6)
    };
}

const beat = (a, v) => Math.sin(a.t * v);

const POSES = [

    /* Слепой Регент: сидит на троне, меч у ноги */
    {
        rest:a => ({x:-1, hip:-16, lean:-.1 + beat(a, 1.3) * .012, head:.34 + beat(a, 1.3) * .02, hx:19, hy:-37, wa:1.57, two:0, ox:3, oy:-24, lx:9, ly:0, rx:14, ry:0, halo:.3}),
        stir:a => ({x:-1, hip:-16, lean:.06, head:-.08 + beat(a, 2.2) * .09, hx:19, hy:-37, wa:1.57, two:0, ox:12, oy:-45 + beat(a, 6) * .5, lx:9, ly:0, rx:14, ry:0, halo:.75}),
        shock(a){
            const j = jolt(a), h = j.hop * 13;

            return {
                x:mix(0, -9, j.back) + j.shake * 1.4, hip:-26 - h + j.calm * 1.5, lean:mix(-.36, -.14, j.calm), head:mix(-.34, -.12, j.calm) + j.shake * .05,
                hx:mix(17, 15, j.calm), hy:mix(-50, -41, j.calm) - h, wa:mix(-1.1, .9, j.calm) + j.shake * .08, two:0,
                ox:mix(-17, -13, j.calm), oy:mix(-50, -42, j.calm) - h * .8, lx:-10, ly:-h, rx:10, ry:-h * .7, halo:1.35
            };
        },
        talk:a => ({hx:14, hy:-37, wa:1.57, two:0, ox:-13 + beat(a, 5.2) * 3, oy:-43 + beat(a, 7.4) * 3.5, lean:.1 + beat(a, 3) * .03, head:-.04 + beat(a, 7.4) * .07, hip:-24, lx:-8, rx:9, halo:1.05}),
        wrath:a => ({x:3 + beat(a, 57) * .35, hx:22, hy:-39, wa:-.04 + beat(a, 49) * .012, two:0, ox:-14, oy:-35, hip:-21, lean:.26, head:.06, lx:-13, rx:13, halo:1.25})
    },

    /* Матерь Гнили: свернулась вокруг кокона */
    {
        rest:a => ({y:13 + beat(a, 1.1) * .7, cap:.62 + beat(a, 1.1) * .02, head:.52, lean:.34, hx:16, hy:-17, ox:22, oy:-19, claw:.05, cradle:1, sac:.96 + beat(a, 1.6) * .04, reach:0}),
        stir:a => ({y:6, cap:.8, head:.1 + beat(a, 2.4) * .1, lean:.16, hx:15, hy:-25, ox:21, oy:-28, claw:.2, cradle:1, reach:0}),
        shock(a){
            const j = jolt(a);

            return {
                x:mix(0, -8, j.back) + j.shake * 1.6, y:-3 - j.hop * 13, lean:mix(-.4, -.14, j.calm), head:mix(-.42, -.14, j.calm) + j.shake * .06,
                hx:mix(-24, -14, j.calm), hy:mix(-52, -40, j.calm), ox:mix(30, 25, j.calm), oy:mix(-55, -42, j.calm),
                claw:1, cap:mix(1.36, 1.1, j.calm), sac:.84, cradle:0, reach:0
            };
        },
        talk:a => ({hx:11, hy:-28 + beat(a, 4.4) * 3, ox:25 + beat(a, 5) * 3, oy:-38 + beat(a, 6.6) * 4, claw:.5, cap:1.04 + beat(a, 6.6) * .03, lean:.12 + beat(a, 2.6) * .05, head:beat(a, 5) * .12, cradle:0, reach:0}),
        wrath:a => ({x:4 + beat(a, 53) * .5, y:-7, hx:-24, hy:-52, ox:32, oy:-50, claw:1, cap:1.24 + beat(a, 9) * .03, lean:.22, head:-.24, sac:1.16, cradle:0, reach:0})
    },

    /* Палач Пепла: на колене, опёрся о секиру */
    {
        rest:a => ({x:0, hip:-12 + beat(a, 1.2) * .5, lean:.46, head:.36, hx:18, hy:-32, wa:1.53, back:0, two:1, lx:-13, rx:9, stomp:0}),
        stir:a => ({hip:-15, lean:.24, head:-.12 + beat(a, 2.6) * .1, hx:18, hy:-36, wa:1.53, back:0, two:1, lx:-12, rx:10, stomp:0}),
        shock(a){
            const j = jolt(a), h = j.hop * 10;

            return {
                x:mix(0, -8, j.back) + j.shake * 1.5, hip:-22 - h, lean:mix(-.3, -.08, j.calm), head:mix(-.46, -.16, j.calm) + j.shake * .06,
                hx:mix(-9, 6, j.calm), hy:mix(-48, -34, j.calm) - h, wa:mix(-2.5, -1.2, j.calm), back:0, two:0,
                ox:mix(27, 21, j.calm), oy:mix(-46, -34, j.calm) - h, lx:-12, ly:-h, rx:12, ry:-h, stomp:0
            };
        },
        talk:a => ({hx:-6, hy:-33, wa:-2.3, back:0, two:0, ox:20 + beat(a, 5.4) * 3, oy:-32 + beat(a, 7) * 4, hip:-20, lean:.18 + beat(a, 3) * .04, head:beat(a, 7) * .08, lx:-11, rx:11, stomp:0}),
        wrath:a => ({x:4 + beat(a, 55) * .5, hx:23, hy:-30, wa:-.05, back:0, two:1, hip:-17, lean:.34, head:-.16, lx:-15, rx:15, stomp:1})
    },

    /* Королева Инея: застыла в молитве, осколки спят у ног */
    {
        rest:a => ({x:0, y:2 + beat(a, .9) * .5, lean:.1, head:.36, hx:5, hy:-27, wa:-1.5, ox:11, oy:-30, wing:0, orbit:.42, bloom:.1, flare:.8}),
        stir:a => ({y:-1, lean:.02, head:beat(a, 2) * .12, hx:-9, hy:-28, wa:-1.6, ox:14, oy:-33, orbit:.7, bloom:.5, flare:.9}),
        shock(a){
            const j = jolt(a);

            return {
                x:mix(0, -9, j.back) + j.shake * 1.2, y:-8 - j.hop * 12, lean:mix(-.36, -.12, j.calm), head:mix(-.3, -.08, j.calm) + j.shake * .05,
                hx:mix(-22, -15, j.calm), hy:mix(-46, -33, j.calm), wa:-2.2, ox:mix(20, 9, j.calm), oy:mix(-54, -47, j.calm),
                orbit:mix(2.4, 1.3, j.calm), bloom:1.6, flare:1.4, wing:0
            };
        },
        talk:a => ({hx:-14, hy:-30, wa:-1.75, ox:20 + beat(a, 4.6) * 3, oy:-39 + beat(a, 6) * 4, y:-6 + beat(a, 2) * 1, lean:.08, head:beat(a, 5) * .08, orbit:1.1, bloom:1, flare:1.05}),
        wrath:a => ({x:3 + beat(a, 51) * .3, y:-10, hx:20, hy:-37, wa:-.12, ox:-12, oy:-40, lean:.2, head:-.08, orbit:2, bloom:1.5, flare:1.35, wing:Math.max(a.fury, .7)})
    },

    /* Пожиратель Звёзд: спиной ко всему миру */
    {
        rest:a => ({x:0, y:-8 + beat(a, .9) * 2, lean:-.05, head:.2, hx:-17, hy:-19, ha:.9, ox:19, oy:-21, oa:-.9, open:.12, maw:.62, writhe:.45, spread:.84, heart:0, arms:0}),
        stir:a => ({x:0, y:-11 + beat(a, 1.1) * 2, lean:.02, head:-.03, hx:-22, hy:-26, ha:.7, ox:24, oy:-28, oa:-.6, open:.4, maw:.8, writhe:.9, spread:.96, heart:0, arms:0}),
        inhale(a){
            const k = ease.out(clamp(a.clipT / .85, 0, 1)), s = Math.sin(a.t * 47) * k;

            return {x:s * .6, y:-6 + k * 5, lean:.18 * k, head:.34 * k, hx:mix(-22, 9, k), hy:mix(-26, -29, k), ha:.4, ox:mix(24, 15, k), oy:mix(-28, -34, k), oa:2.6, open:mix(.4, 1, k), maw:mix(.8, .55, k), writhe:2.4, spread:mix(.96, .74, k), heart:0, arms:0};
        },
        cry(a){
            const w = ease.out(clamp(a.clipT / .14, 0, 1)) * (1 - ease.io(part(a.clipT, 2.6, 3))), s = Math.sin(a.t * 63) * w;

            return {x:s * 1.7, y:-9 - 9 * w + Math.cos(a.t * 51) * w, lean:-.16 * w, head:-.52 * w + s * .03, hx:-40, hy:-52 + s, ha:-2.5, ox:43, oy:-54 - s, oa:-.6, open:1, maw:1 + w * 1.15 + s * .05, writhe:3.4, spread:1 + w * .5, heart:0, arms:0};
        },
        wrath:a => ({x:3, y:-9, lean:.18, head:-.12, hx:26, hy:-32, ha:.4, ox:35, oy:-42, oa:.1, open:1, maw:1.25, writhe:2, spread:1.12, heart:0, arms:0})
    }
];

B.MODELS.forEach((model, id) => {
    const before = model.pose, extra = POSES[id];

    model.pose = (a, E) => {
        const p = before(a, E), fn = extra[a.mode];

        return fn ? Object.assign(p, fn(a)) : p;
    };
});

/* ============================================================
   ТРОН РЕГЕНТА
   ============================================================ */

let throne = null;

function buildThrone(){
    const M = R.material, sheet = new X.Sheet(92, 104, 46, 92), rig = sheet.rig;
    const stone = M(["#1a1630", "#332c4e", "#544a72", "#8478a0", "#b8aed0"]);
    const gold = M(["#5e3322", "#a4662c", "#df9e42", "#ffdb78", "#fff6cc"], {metal:true});
    const cloth = M(["#38102c", "#6c1c3e", "#a8324c", "#dc5a58"]);
    const sun = M(["#ff9a3c", "#ffd06a", "#fff3b8"], {glow:true});

    rig.begin(1, 1);

    /* ступени */
    rig.next();
    rig.poly([-33, 6, 33, 6, 33, 1, -33, 1], stone, {v:.4, bevel:1.4});
    rig.next();
    rig.poly([-27, 1, 27, 1, 27, -4, -27, -4], stone, {v:.52, bevel:1.4});

    /* лучи солнца над спинкой */
    for(let i = 0; i < 9; i++){
        const a = Math.PI + (i + .5) / 9 * Math.PI, r = i % 2 ? 21 : 27;

        rig.next();
        rig.poly([Math.cos(a - .13) * 12, -58 + Math.sin(a - .13) * 12, Math.cos(a) * r, -58 + Math.sin(a) * r, Math.cos(a + .13) * 12, -58 + Math.sin(a + .13) * 12], gold, {v:.45 + (i / 9) * .3, bevel:.8});
    }

    /* спинка */
    rig.next();
    rig.poly([-18, -4, -18, -52, -13, -63, 0, -69, 13, -63, 18, -52, 18, -4], gold, {v:.5, bevel:2, power:.5});
    rig.next();
    rig.poly([-13, -6, -13, -50, -9, -58, 0, -62, 9, -58, 13, -50, 13, -6], cloth, {v:.5, cyl:[0, 15]});
    for(let y = 0; y < 5; y++)for(let x = 0; x < 3; x++)rig.dot(-7 + x * 7 + (y % 2 ? 3 : 0), -48 + y * 8, gold, .8);
    rig.next();
    rig.ball(0, -66, 5, 5, gold);
    rig.next();
    rig.ball(0, -66, 2.8, 2.8, sun);

    /* сиденье и подлокотники */
    rig.next();
    rig.poly([-19, -4, 19, -4, 19, -15, -19, -15], stone, {v:.55, bevel:1.6});
    rig.next();
    rig.poly([-15, -14, 15, -14, 13, -19, -13, -19], cloth, {v:.66, bevel:1.4});

    for(const s of [-1, 1]){
        rig.next();
        rig.poly([s * 15, -6, s * 22, -6, s * 22, -25, s * 15, -25], gold, {v:s < 0 ? .42 : .6, bevel:1.4});
        rig.next();
        rig.ball(s * 18.5, -27, 4, 3.4, gold);
        rig.dot(s * 18.5 - 1, -29, gold, .98, 2);
    }

    sheet.bake({outline:"#0d0714", rim:"#fff2cf", rimK:.24, back:"#b06adf", backK:.2});

    return sheet;
}

const HOME = 134;                           /* где босс ждёт: ниже двери, чтобы её косяк не резал голову */
const SEAT = {x:0, y:HOME - 8};

function furniture(){
    if(!castleMode08() || home07 || Number(region07) !== 0 || hall08 !== bossHall08())return;
    if(!throne)throne = buildThrone();

    const s = project(worldW / 2 + SEAT.x, SEAT.y);

    X.shadow(c, s.x, s.y + 5, 36, .4);
    c.save();
    c.imageSmoothingEnabled = false;
    throne.stamp(c, s.x, s.y);
    c.restore();
}

/* гаснет зал, а не герои: темнота ложится под них */
function gloom(){
    const at = project(S.e.x, S.e.y, 0), r = 78 + Math.sin(S.t * 3) * 6 + S.warp * 34;

    c.save();
    c.globalAlpha = Math.min(.9, S.dark * 1.3);
    px(c, 0, 0, VW, VH, "#070212");
    c.globalAlpha = 1;
    glow(c, at.x, at.y - 34, r, "#ce79ff", S.dark * .9);
    c.restore();

    /* звёзды проступают в темноте */
    for(let i = 0; i < 54; i++){
        const x = (i * 97.3 + 13) % VW, y = (i * 61.7 + 29 + S.t * (3 + i % 5)) % VH;

        c.globalAlpha = S.dark * (.5 + .5 * Math.sin(S.t * 3 + i * 1.9));
        px(c, x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2, i % 3 ? "#cdb6ff" : "#ffffff");
    }

    c.globalAlpha = 1;
}

const warningsBefore = drawWarnings;

drawWarnings = function(){
    try{ furniture(); }catch(error){}
    if(S && S.dark > 0)gloom();

    return warningsBefore.apply(this, arguments);
};

/* ============================================================
   СЦЕНА
   ============================================================ */

const NAMES = ["СЛЕПОЙ РЕГЕНТ", "МАТЕРЬ ГНИЛИ", "ПАЛАЧ ПЕПЛА", "КОРОЛЕВА ИНЕЯ", "ПОЖИРАТЕЛЬ ЗВЁЗД"];
const TITLES = ["ВЛАДЫКА СОЛНЕЧНОГО ТРОНА", "ТА, ЧТО БАЮКАЕТ ТЛЕН", "ОГОНЬ ПОСЛЕДНЕГО ПРИГОВОРА", "ХОЗЯЙКА ВЕЧНОЙ ЗИМЫ", "КОНЕЦ ВСЕХ НЕБЕС"];
const COLORS = ["#ffb45a", "#8bff69", "#ff6233", "#88eaff", "#ce79ff"];
const VOICE = [{pitch:92, speed:34}, {pitch:150, speed:32}, {pitch:58, speed:30}, {pitch:190, speed:32}, {}];

let S = null;
let copy = null;
let mark = null;

function icon(kind){
    if(!mark)mark = new X.Sheet(92, 80, 46, 52);

    return mark;
}

function say(id, text){
    return T.say(NAMES[id], text, Object.assign({hold:true}, VOICE[id]));
}

function scene(e){
    const id = clamp(Math.round(e.bossID06 || 0), 0, 4), last = id === 4;
    const side = player.x <= e.x ? -1 : 1;

    S = {e, t:0, at:{x:player.x, y:player.y}, from:{x:camera.x, y:camera.y}, pan:0, home:0, zoom:0, bars:0, shake:0, look:null, warp:0, waves:[], icon:-1, card:-1, dust:[], dark:0, flash:0, up:0, near:0};

    const pose = name => { e.finale024 = name; };

    const boom = power => {
        S.shake = Math.max(S.shake, power);
        fx(62, .5, "sawtooth", .06, 26);
    };

    const startled = () => {
        pose("shock");
        S.icon = 0;
        boom(.8);
        fx(980, .1, "square", .03, 1500);
        fx(300, .24, "triangle", .05, 700);
        burst(e.x, e.y, "#cfc4d8", 14, 90);
    };

    /* камера плывёт к цели; рыцарь и босс стоят, где стояли */
    function* pan(who, time){
        const a = {x:S.at.x, y:S.at.y}, b = who === "hero" ? player : e;
        const n0 = S.near, n1 = who === "hero" ? 1 : 0;

        S.look = null;
        yield tween(time, k => {
            const m = soft(k);

            S.at.x = mix(a.x, b.x, m);
            S.at.y = mix(a.y, b.y, m);
            S.near = mix(n0, n1, m);
        });
        S.look = b;
    }

    function* open(){
        shots = [];
        bossHazards06 = [];
        player.vx = player.vy = 0;

        /* сначала рыцарь: дверь за спиной, полумрак впереди */
        S.look = player;
        yield tween(.75, k => {
            S.bars = soft(k * 1.4);
            S.zoom = S.pan = S.near = soft(k);
        });
        yield wait(.3);
        yield* pan("boss", clamp(Math.hypot(player.x - e.x, player.y - e.y) / 210, .8, 1.7));
    }

    /* ответ рыцаря: пот, дрожь, меч наготове */
    function* reply(eyes, act, time, sign){
        yield* pan("hero", .62);
        if(eyes)mood.eyes(eyes, time + .5, sign || "");
        if(act)mood.act(act, time + .4);
        if(eyes === "shock")fx(1250, .09, "triangle", .02, 780);
        yield wait(time);
        yield* pan("boss", .58);
    }

    function* name(){
        S.card = 0;
        yield wait(1.35);
    }

    function* close(){
        /* туда, где камера окажется в бою, — без рывка */
        updateCamera();
        S.back = {x:camera.x, y:camera.y};
        S.look = null;
        yield tween(clamp(Math.hypot(player.x - e.x, player.y - e.y) / 300, .7, 1.1), k => {
            S.home = soft(k);
            S.zoom = 1 - soft(k);
            S.bars = 1 - soft(k);
        });
    }

    function* script(){
        yield* open();
        yield wait(.35);

        if(id === 0){
            /* сидит, прислушивается: Регент слеп и сначала слышит шаги */
            pose("stir");
            fx(150, .3, "sine", .03, 210);
            yield wait(.55);
            yield say(id, "Хмм, кто посмел меня потревожить?");

            startled();
            yield tween(.4, k => { e.y = mix(HOME, HOME + 21, soft(k)); });
            yield wait(.35);
            yield say(id, "Эм, ты ещё кто? Почему на твоём мече следы моих воинов?");
            yield* reply("wide", "", 1.05);

            startled();
            yield wait(.45);
            yield say(id, "Ты одолел моих подопечных?!");
            yield* reply("shock", "flail", 1.25, "!");

            pose("wrath");
            boom(1.1);
            wave(e, id, 3);
            yield wait(.35);
            yield say(id, "Тебе это не сойдёт с рук!");
        }

        if(id === 1){
            startled();
            yield wait(.85);
            yield say(id, "Ты победил моих подопечных?");
            yield* reply("wide", "nod", 1.1);

            pose("talk");
            yield wait(.25);
            yield say(id, "Думаешь, мне не всё равно?");

            pose("wrath");
            boom(1.2);
            wave(e, id, 3);
            yield wait(.35);
            yield say(id, "Я тебя сокрушу, ведь мне нет равных!");
        }

        if(id === 2){
            pose("stir");
            yield wait(.7);
            startled();
            yield wait(.85);
            yield say(id, "А ты ещё кто? Тот, кто одолел мои войска?");
            yield* reply("shock", "startle", 1.2, "!");

            pose("wrath");
            boom(1.7);
            wave(e, id, 4);
            yield wait(.35);
            yield say(id, "Тебе конец!");
        }

        if(id === 3){
            pose("stir");
            fx(1300, .5, "sine", .02, 700);
            yield wait(.7);
            startled();
            yield wait(.85);
            yield say(id, "Живое тепло?.. Здесь, в моём дворце?");
            yield* reply("wide", "", 1.05);

            pose("talk");
            yield wait(.25);
            yield say(id, "Ты прошёл сквозь всех моих стражей?!");

            pose("wrath");
            boom(1.2);
            wave(e, id, 3);
            yield wait(.35);
            yield say(id, "Тогда я остужу твоё сердце сама!");
        }

        if(last){
            /* молчит. Долго. Потом поворачивается */
            yield tween(1.5, k => { S.dark = soft(k) * .5; });
            fx(46, 1.6, "sine", .1, 38);
            pose("stir");
            yield wait(.5);
            e.turn025 = 1.5;
            e.face025 = side;
            yield tween(1.5, k => { S.shake = Math.max(S.shake, k * .16); });
            fx(58, .9, "sine", .09, 44);
            yield wait(.85);

            /* вдох: всё вокруг тянет к нему */
            pose("inhale");
            S.pull = 1;
            fx(90, .85, "sawtooth", .05, 420);
            yield tween(.85, k => { S.up = soft(k); S.dark = .5 + k * .16; });
            S.pull = 0;

            /* клич */
            pose("cry");
            S.flash = 1;
            fx(44, 3.4, "sawtooth", .16, 30);
            fx(96, 3.2, "square", .06, 52);
            fx(210, 3, "sawtooth", .045, 88);
            fx(1400, .5, "square", .03, 120);

            let next = 0, reached = false;
            const x0 = player.x, y0 = player.y, d0 = Math.max(1, Math.hypot(player.x - e.x, player.y - e.y));
            const ux = (player.x - e.x) / d0, uy = (player.y - e.y) / d0;

            yield tween(3.5, (k, dt) => {
                const w = k < .84 ? 1 : 1 - (k - .84) / .16;

                S.up = 1 - soft(clamp(k * 5, 0, 1));
                S.warp = w;
                S.shake = Math.max(S.shake, 2.6 * w);
                next -= dt;

                if(next <= 0 && k < .86){
                    next = .1;
                    S.waves.push({t:0, r0:10, col:S.waves.length % 2 ? "#ffffff" : COLORS[id]});
                }

                /* камера летит вслед за волной — и вместе с ней бьёт в рыцаря */
                const m = soft(clamp((k - .3) / .26, 0, 1)) * (1 - soft(clamp((k - .8) / .2, 0, 1)));

                S.look = null;
                S.at.x = mix(e.x, player.x, m);
                S.at.y = mix(e.y, player.y, m);
                S.near = m * .5;

                if(k > .46){
                    if(!reached){
                        reached = true;
                        S.flash = Math.max(S.flash, .45);
                        mood.act("", 0);
                        mood.eyes("shock", 1.8, "");
                        fx(120, .4, "sawtooth", .07, 40);
                    }

                    /* его сдувает к двери: упирается и закрывается мечом */
                    const push = soft(clamp((k - .46) / .3, 0, 1)) * 16;

                    player.guard025 = 1;
                    player.x = clamp(x0 + ux * push, 24, worldW - 24);
                    player.y = clamp(y0 + uy * push, 40, worldH - 34);
                }

                if(Math.random() < .55)S.dust.push({x:Math.random() * VW, y:-4, v:60 + Math.random() * 130, s:1 + Math.floor(Math.random() * 3), t:0});
            });
            player.guard025 = 0;
            S.warp = 0;
            pose("wrath");
            S.look = e;
            yield tween(.5, k => { S.dark = .66 * (1 - k); });
        }

        /* клинок поднят ещё до того, как камера вернётся */
        mood.eyes("", 0);
        mood.act("ready", 60);
        yield* name();
        yield* close();
        mood.act("", 0);
    }

    T.start({
        skippable:true, script,
        update(dt){
            S.t += dt;
            if(S.look){
                S.at.x += (S.look.x - S.at.x) * (1 - Math.exp(-6 * dt));
                S.at.y += (S.look.y - S.at.y) * (1 - Math.exp(-6 * dt));
            }
            S.shake = Math.max(0, S.shake - dt * 2.6);
            S.flash = Math.max(0, S.flash - dt * 2.4);
            if(S.icon >= 0)S.icon += dt;
            if(S.card >= 0)S.card += dt;
            for(const q of S.waves)q.t += dt;
            for(const q of S.dust){ q.t += dt; q.y += q.v * dt; }
            S.waves = S.waves.filter(q => q.t < 1.1);
            S.dust = S.dust.filter(q => q.y < VH + 6);

            try{
                updateEffects(dt);
                mood.tick(dt);
                player.angle = Math.atan2(e.y - player.y, e.x - player.x);
            }catch(error){}
        },
        draw(q){ paint(q, e, id); },
        end(){ begin(e, id); }
    });
}

/* точка S.at всегда стоит в кадре на одном месте, чуть ниже середины:
   над головой остаётся воздух, под ногами — место для реплики */
const LINE = 175, FLAT = .68;      /* пол зала сжат по вертикали, как в updateCamera */

function aim(){
    const to = {x:clamp(S.at.x - VW / 2, -38, Math.max(-38, worldW - VW + 38)), y:S.at.y * FLAT - LINE};
    let x = mix(S.from.x, to.x, S.pan), y = mix(S.from.y, to.y, S.pan);

    if(S.back){
        x = mix(x, S.back.x, S.home);
        y = mix(y, S.back.y, S.home);
    }

    camera.x = Math.round(x);
    camera.y = Math.round(y);

    /* остаток меньше пикселя уходит в наезд: панорама без дрожи */
    return {x:x - camera.x, y:y - camera.y};
}

/* кольца силы вокруг разъярённого босса */
function wave(e, id, n){
    for(let i = 0; i < n; i++)S.waves.push({t:-i * .12, r0:6, col:i % 2 ? "#ffffff" : COLORS[id]});
}

function paint(q, e, id){
    const w = VW, h = VH, rest = aim();

    q.save();
    drawWorld();
    q.restore();
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalAlpha = 1;
    q.globalCompositeOperation = "source-over";

    const at = project(e.x, e.y, 0), eye = project(S.at.x, S.at.y, 0);
    const head = at.y - [58, 52, 56, 60, 62][id];

    /* вдох: искры со всего зала летят в пасть */
    if(S.pull)for(let i = 0; i < 46; i++){
        const f = 1 - (S.t * 1.5 + i * .137) % 1, a = i * 2.4 + S.t * .6, r = 18 + f * 210;

        q.globalAlpha = (1 - f) * .9;
        px(q, at.x + Math.cos(a) * r, at.y - 34 + Math.sin(a) * r * .62, 1 + f * 3, 1, i % 3 ? COLORS[id] : "#ffffff");
    }

    /* видимая звуковая волна: рваные кольца от груди */
    for(const v of S.waves){
        if(v.t < 0)continue;

        const k = v.t / 1.1, r = v.r0 + ease.out(k) * 270, n = Math.round(24 + r * .85);

        q.globalAlpha = (1 - k) * .85;
        q.fillStyle = v.col;

        for(let i = 0; i < n; i++){
            const a = i / n * TAU, j = Math.sin(i * 1.7 + S.t * 40) * (2 + k * 5) + Math.sin(i * .5) * 3;

            if((i * 7 + Math.floor(v.t * 30)) % 9 < 2)continue;
            q.fillRect(Math.round(at.x + Math.cos(a) * (r + j)), Math.round(at.y - 32 + Math.sin(a) * (r + j) * .66), 2 + Math.round((1 - k) * 2), 1 + Math.round((1 - k) * 2));
        }
    }

    q.globalAlpha = 1;

    /* «!» над головой */
    if(S.icon >= 0 && S.icon < 1.35){
        const s = icon();

        s.rig.begin(1, 1);
        s.rig.push(0, 0, 0, 1.45, 1.45);
        X.exclaim(s.rig, 0, 4, S.icon);
        s.rig.pop();
        s.bake({outline:"#0b0912", rim:"#ffffff", rimK:.2});
        s.stamp(q, at.x + (e.face025 || 1) * -4, head - 6);
    }

    /* ---------- камера ---------- */

    if(!copy || copy.canvas.width !== w || copy.canvas.height !== h)copy = layer(w, h);

    copy.drawImage(canvas, 0, 0);

    const z = 1 + S.zoom + S.up * .35 + S.near * .9, vw = w / z, vh = h / z;
    const fx0 = eye.x, fy0 = eye.y - mix(27, 17, S.near);
    const cx = clamp(mix(w / 2, fx0, S.zoom) - vw / 2 + rest.x * S.zoom, 0, w - vw), cy = clamp(mix(h / 2, fy0, S.zoom) - vh / 2 + rest.y * S.zoom, 0, h - vh);
    const sx = Math.round(Math.sin(S.t * 71) * S.shake * 4), sy = Math.round(Math.sin(S.t * 57) * S.shake * 3);

    q.imageSmoothingEnabled = false;
    px(q, 0, 0, w, h, "#05040a");

    if(S.warp > 0){
        /* воздух рвётся: строки кадра дрожат */
        for(let y = 0; y < h; y += 4){
            const d = Math.round(Math.sin(y * .11 + S.t * 46) * 4 * S.warp + Math.sin(y * .37 - S.t * 71) * 2 * S.warp);

            q.drawImage(copy.canvas, cx, cy + y / z, vw, 4 / z, sx + d, sy + y, w, 4);
        }
    }else q.drawImage(copy.canvas, cx, cy, vw, vh, sx, sy, w, h);

    /* каменная крошка с потолка */
    for(const d of S.dust){
        px(q, d.x - 1, d.y - 1, d.s + 2, d.s + 2, "#0b0912");
        px(q, d.x, d.y, d.s, d.s, "#8f86a8");
    }

    if(S.flash > 0){
        q.globalAlpha = S.flash;
        px(q, 0, 0, w, h, "#f6ecff");
        q.globalAlpha = 1;
    }

    const b = Math.round(22 * S.bars);

    px(q, 0, 0, w, b, "#05040a");
    px(q, 0, h - b, w, b, "#05040a");

    if(S.card >= 0)card(q, id);
}

/* имя босса: буквы сходятся к середине, под ними — черта */
function card(q, id){
    const t = S.card, k = soft(t / .34), out = 1 - soft((t - 1.15) / .5), y = VH - 74;
    const name = NAMES[id], gap = mix(26, 13, k), x0 = VW / 2 - (name.length - 1) * gap / 2;

    q.save();
    q.globalAlpha = k * out * .72;
    px(q, 0, y - 16, VW, 46, "#07050f");
    q.globalAlpha = k * out;
    px(q, VW / 2 - 150 * k, y - 16, 300 * k, 1, COLORS[id]);
    px(q, VW / 2 - 150 * k, y + 29, 300 * k, 1, COLORS[id]);
    q.textAlign = "center";
    q.textBaseline = "middle";
    q.font = "bold 18px monospace";

    for(let i = 0; i < name.length; i++){
        const x = Math.round(x0 + i * gap);

        q.fillStyle = "#05040a";
        q.fillText(name[i], x + 1, y + 2);
        q.fillText(name[i], x - 1, y + 1);
        q.fillStyle = i % 2 ? "#fff3d2" : "#ffe6b0";
        q.fillText(name[i], x, y);
    }

    q.font = "bold 8px monospace";
    q.fillStyle = COLORS[id];
    q.fillText(TITLES[id], VW / 2, y + 19);
    q.restore();
}

/* разговор окончен — бой */
function begin(e, id){
    S = null;
    mode = "play";
    panel = "";

    e.finale024 = "";
    e.hold025 = false;
    e.met025 = true;
    e.face025 = 0;
    e.turn025 = 0;
    e.vx = e.vy = 0;
    e.warn = 0;
    e.cd = .9;
    e.specialCD06 = 5;
    if(id === 0)e.y = Math.max(e.y, HOME + 19);

    player.vx = player.vy = 0;
    player.guard025 = 0;
    player.inv = Math.max(player.inv || 0, .9);
    mood.act("", 0);
    mood.met(e);

    try{
        clearInput();
        ring(e.x, e.y, 120, COLORS[id], .6);
        burst(e.x, e.y - 14, COLORS[id], 26, 160);
        shake = Math.max(shake, 8);
        sound(80, .6, "sawtooth", .06, 40);
    }catch(error){}
}

/* ============================================================
   СОН БОССА И ВСТРЕЧА
   ============================================================ */

let since = 0;

function sleeper(){
    if(!castleMode08() || hall08 !== bossHall08())return null;

    const e = enemies.find(q => q.type === "boss" && !q.dead);

    if(!e || e.met025)return null;

    /* сохранение посреди боя: знакомиться уже поздно */
    if(!e.hold025){
        if(e.hp < e.max * .98){
            e.met025 = true;
            return null;
        }

        e.hold025 = true;
        e.x = worldW / 2;
        e.y = HOME;
        e.finale024 = "rest";
        e.face025 = e.bossID06 === 4 ? (player.x <= e.x ? 1 : -1) : player.x <= e.x ? -1 : 1;
        since = 0;
    }

    return e;
}

/* спящего нет в списке целей и противников */
const enemiesBefore = updateEnemies;

updateEnemies = function(){
    const e = sleeper();

    if(!e)return enemiesBefore.apply(this, arguments);

    enemies = enemies.filter(q => q !== e);

    try{
        return enemiesBefore.apply(this, arguments);
    }finally{
        enemies.push(e);
        e.vx = e.vy = 0;
        e.dodgeT018 = 0;
    }
};

const hitBefore = hit;

hit = function(e){
    if(e && e.hold025)return;

    return hitBefore.apply(this, arguments);
};

const updateBefore = update;

update = function(dt){
    const result = updateBefore.apply(this, arguments);

    if(mode !== "play" || T.active || home07 || training || !player || player.hp <= 0)return result;

    const e = sleeper();

    if(!e)return result;

    since += dt;

    /* прямо с порога, как только зал проявился */
    if(since > .12 && !transition07 && !(player.jump > 0) && !(player.dash > 0))scene(e);

    return result;
};

window.ArtsBackAudience = {
    version:"0.26",
    get active(){ return Boolean(S); },
    get state(){ return S; },
    /* начать встречу сейчас (проверки) */
    meet(){
        const e = sleeper();

        if(e)scene(e);

        return Boolean(e);
    }
};

console.info("[AUDIENCE 0.26] боссы сначала говорят");

})();
