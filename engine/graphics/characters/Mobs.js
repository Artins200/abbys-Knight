/* ============================================================
   ARTSBACK ENGINE II — MOBS
   ------------------------------------------------------------------
   Обычные враги на общем скелете Chibi: ростом с рыцаря, не больше.
   Каждый кадр поза собирается заново:

   · ноги шагают, хвосты, плащи и колокола качаются на пружинах;
   · у каждой атаки видны замах, удар и отдача;
   · попадание откидывает назад, оглушение кружит звёзды над головой;
   · гибель — отлёт и распад на искры, а не исчезновение;
   · у каждой разновидности своя фигура, а не накладка поверх базовой.

   Игровую логику модуль не трогает: читает warn, rush, freeze, shield.
   Если модель упала с ошибкой, врага рисует прежний код.
   ============================================================ */
;(function mobs025(root){

"use strict";

const R = root.ArtsBackPixelRig;
const X = root.ArtsBackChibi;
const {material, clamp, mix, TAU, Cloth} = R;
const {ease, part, spring, box, leg, arm} = X;
const PI = Math.PI;

/* ---------- материалы ---------- */

const M = {
    red:material(["#3a1030", "#77203e", "#b33147", "#e4543f", "#ffa565"]),
    blood:material(["#2a0818", "#5e1026", "#9c1b30", "#d63a3c", "#ff8a5c"]),
    bone:material(["#4b3d4c", "#8d7b78", "#cdbd9e", "#f1e8c8", "#fffdec"]),
    moss:material(["#14302a", "#255a40", "#3f8a50", "#79bf62", "#c4ee8c"]),
    frost:material(["#1d3a6e", "#3b74b4", "#6fbfe8", "#b6f0ff", "#ffffff"]),
    fur:material(["#3c4a6c", "#6d7fa4", "#a7b9d6", "#dfeaf8", "#ffffff"]),
    slime:material(["#123c2c", "#1f7040", "#3fa850", "#86dd62", "#dcffa0"]),
    toad:material(["#1c3420", "#3a6a2c", "#6fa036", "#b0d24c", "#eaf79a"]),
    belly:material(["#6d6a34", "#aaa24c", "#dcd27a", "#fbf3b4"]),
    coal:material(["#120d18", "#2a1e2c", "#4a3640", "#76545a", "#a87c74"]),
    ember:material(["#7a1a14", "#c93a18", "#ff7a28", "#ffc04a", "#fff2a8"], {glow:true}),
    violet:material(["#1c0f3a", "#3b1e6e", "#6635a4", "#9a5fd8", "#d8a8ff"]),
    ghost:material(["#1d1244", "#3e2580", "#6d46b8", "#a882ec", "#ead8ff"]),
    robe:material(["#1f1436", "#3a2660", "#5b3f8c", "#8a68ba", "#c4a6ea"]),
    crimson:material(["#2e0a18", "#66142a", "#a4243a", "#dd4a48", "#ff9a78"]),
    night:material(["#12122a", "#252748", "#3d4270", "#6069a0", "#98a4d4"]),
    goblin:material(["#26401e", "#4a7428", "#7eac34", "#b8d850", "#ecf79a"]),
    leather:material(["#2c1610", "#54301c", "#844f2a", "#b27740", "#dba663"]),
    wood:material(["#341a14", "#6a3a22", "#9c5e32", "#cc8c4c", "#f0c27c"]),
    steel:material(["#1b2038", "#3a4a70", "#6d86ac", "#abc6e2", "#f2fbff"], {metal:true}),
    gold:material(["#5e3322", "#a4662c", "#df9e42", "#ffdb78", "#fff6cc"], {metal:true}),
    dark:material(["#080610", "#140e1e"]),
    tongue:material(["#6a1030", "#b02848", "#ec5a6c", "#ff9a98"])
};

const lamp = (...ramp) => material(ramp, {glow:true});
const L = {
    yellow:lamp("#ffb53e", "#ffe579", "#fffbd0"),
    red:lamp("#ff3b30", "#ff8a58", "#ffe0b0"),
    violet:lamp("#b45cff", "#e2a8ff", "#ffffff"),
    cyan:lamp("#4fd0ff", "#a8f2ff", "#ffffff"),
    green:lamp("#8ce95f", "#d4ff9a", "#ffffff"),
    white:lamp("#e8f0ff", "#ffffff", "#ffffff"),
    ink:lamp("#160b1c", "#160b1c")
};

/* ---------- головы: ручной пиксель-арт ---------- */

const palette = (m, extra) => Object.assign({
    "1":[m, .1], "2":[m, .3], "3":[m, .5], "4":[m, .7], "5":[m, .95],
    k:[M.dark, .5], b:[M.bone, .4], B:[M.bone, .85], g:[M.gold, .5], G:[M.gold, .9], w:[M.bone, .95]
}, extra);

const HEAD = {
    runner:[
        "b..........b.",
        "Bb........bB.",
        ".Bb.4433.bB..",
        "..b44543332..",
        "..4455433332.",
        ".344443333332",
        ".333333333332",
        ".233333333332",
        "..2333333332."
    ],
    skull:[
        "..44443..",
        ".4555443.",
        "455554443",
        "4kkk44kkk",
        "4kkk44kkk",
        "4kkk44kkk",
        "344433433",
        ".3443343.",
        ".2323232."
    ],
    hood:[
        "...4433...",
        ".34554332.",
        "3455443332",
        "3444433332",
        "344kkkkkk2",
        "333kkkkkkk",
        "333kkkkkkk",
        "2333kkkkk2",
        ".223kkkk2.",
        "..222332.."
    ],
    goblin:[
        "....44433....",
        "..345544332..",
        "..44554433332",
        "3.44444433333",
        "4343333333333",
        ".233333333332",
        "..23333333333",
        "...222333332."
    ]
};

/* ---------- мелкие помощники ---------- */

/* светящийся полумесяц за когтем или клинком */
function crescent(rig, x, y, r, a0, a1, w, m, v){
    const n = 9, pts = [];

    for(let i = 0; i <= n; i++){
        const a = mix(a0, a1, i / n);

        pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }

    for(let i = n; i >= 0; i--){
        const k = i / n, a = mix(a0, a1, k), q = r - w * Math.pow(k, .8);

        pts.push(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }

    rig.next(R.F_FLAT);
    rig.poly(pts, m, {v:v === undefined ? .6 : v});
}

const shoe = (m, v) => r => r.poly([-1.7, -2.4, 1.2, -2.4, 1.6, -1.5, 3.2, -1.2, 3.4, 0, -1.8, 0], m, {v:v === undefined ? .4 : v, bevel:1});
const claw = (m, v) => r => {
    r.poly([-1.6, -2, 1.4, -2, 3, 0, -1.8, 0], m, {v:v === undefined ? .4 : v});
    r.dot(2, -.6, M.bone, .9);
    r.dot(3.2, -.6, M.bone, .9);
};

function eyes(rig, list, m, y, o){
    const q = o || {};

    rig.next(R.F_FLAT);

    for(const x of list){
        if(q.hurt){
            const d = x < list[list.length - 1] ? 1 : -1;

            rig.line(x + (d > 0 ? 0 : 2), y, x + 1, y + 1, m, .7);
            rig.line(x + 1, y + 1, x + (d > 0 ? 0 : 2), y + 2, m, .7);
        }else if(q.blink)box(rig, x, y + 1, 2, .9, m, .3);
        else{
            box(rig, x, y, 2, q.h || 2, m, .5);
            if(q.angry)rig.dot(x + (x < list[list.length - 1] ? 1.2 : 0), y, M.dark, .2);
        }
    }
}

/* ============================================================
   СУЩЕСТВО
   ============================================================ */
class Mob{

    constructor(kind){
        this.kind = kind;
        this.t = Math.random() * 9;
        this.age = 0;
        this.phase = Math.random() * TAU;
        this.move = 0;
        this.run = 0;
        this.vx = 0;
        this.turn = 0;
        this.p = {};
        this.ouch = 9;
        this.hitFor = 0;          /* время с начала удара, -1 — нет удара */
        this.strike = 9;
        this.wind = 0;
        this.sway = {x:0, v:0};
        this.jelly = {x:0, v:0};
        this.last = null;
        this.hp = null;
        this.wasWarn = 0;
        this.wasAir = false;
        this.dead = -1;
        this.shield = true;
    }

    /* сгладить позу к цели */
    to(q, rate, dt){
        const k = 1 - Math.exp(-dt * (rate || 16)), p = this.p;

        for(const n in q)p[n] = p[n] === undefined ? q[n] : p[n] + (q[n] - p[n]) * k;

        return p;
    }

    step(dt, s){
        this.t += dt;
        this.age += dt;

        const f = s.face;

        if(!this.turn)this.turn = f;
        this.turn += clamp(f - this.turn, -dt * 13, dt * 13);
        this.vx += (s.vx * f - this.vx) * (1 - Math.exp(-dt * 14));

        const v = Math.hypot(this.vx, s.air ? 0 : s.vy);

        this.move += (clamp((v - 3) / 34, 0, 1) - this.move) * (1 - Math.exp(-dt * 13));
        this.run += (clamp((v - 34) / 50, 0, 1) - this.run) * (1 - Math.exp(-dt * 9));
        this.phase += dt * mix(8, 19, this.run) * this.move * (this.vx < -6 ? -1 : 1);

        /* замах → удар */
        const w = s.warn > 0 ? clamp(1 - s.warn / (s.warnMax || .5), 0, 1) : 0;

        this.wind = w;
        if(this.wasWarn > 0 && s.warn <= 0)this.strike = 0;
        else this.strike += dt;
        this.wasWarn = s.warn;
        if(s.rush > 0)this.strike = Math.min(this.strike, .12);

        if(this.hp !== null && s.hp < this.hp - .01 || s.hit > this.hitFor + .02){
            this.ouch = 0;
            this.jelly.v -= 9;
            this.sway.v -= 7;
        }
        this.hitFor = s.hit;
        this.hp = s.hp;
        this.ouch += dt;

        spring(this.sway, clamp(-this.vx / 90, -1, 1) + Math.sin(this.t * 2.6) * .07, dt, 95, 7);
        spring(this.jelly, clamp((s.air ? -s.vy / 420 : 0), -.35, .35), dt, 210, 9);
        if(this.wasAir && !s.air)this.jelly.v += 6;
        this.wasAir = s.air;
    }

    /* общая поза двуногого; o — характер движения */
    biped(dt, s, o){
        const q = o || {};
        const g = X.gait(this.phase, this.move, this.run, 1);
        const w = this.wind, still = 1 - this.move, t = this.t;
        const breath = Math.sin(t * (q.breath || 3)) * still;
        const h = this.strike < .34 ? this.strike / .34 : 1;            /* 0..1 удар */
        const hitK = this.strike < .34 ? ease.out3(clamp(h * 3, 0, 1)) * (1 - ease.io(part(h, .45, 1))) : 0;
        const wk = ease.out(w), shake = w > .55 ? Math.sin(t * 60) * .35 * (w - .55) : 0;
        const ow = this.ouch < .3 ? Math.sin(Math.min(1, this.ouch / .3 * 1.2) * PI) : 0;

        const P = {
            hx:shake - wk * 1.4 + hitK * 2.6 - ow * 2.4,
            hy:-6 + g.bob + breath * .3 + wk * 1.1,
            lean:(q.hunch || 0) + clamp(this.vx / 110, -1, 1) * .22 * this.move - wk * .26 + hitK * .5 - ow * .45,
            y:0, sx:1, sy:1,
            ax:-2.1 + g.ax - wk * 1.8 - hitK * 2.6, ay:g.ay, ar:g.ar + hitK * .5,
            bx:2.1 + g.bx + wk * .8 + hitK * 3, by:g.by - wk * .4, br:g.br,
            hdy:breath * .35 - g.bob * .25 - ow * .4, hdx:-ow, hr:-wk * .1 + hitK * .1 + ow * .3,
            nx:5.4 - g.arm * 2, ny:-6.6 - Math.abs(g.arm) * .8 + breath * .3,
            fx:-5 + g.arm * 4, fy:-6.6 - Math.abs(g.arm) * .8
        };

        if(s.air){
            const up = s.vy < 0;

            P.hy = -6.4;
            P.ax = -3; P.ay = up ? -1 : -2.4; P.ar = .7;
            P.bx = 3; P.by = up ? -2.4 : -.8; P.br = -.2;
        }

        P.wk = wk;
        P.hitK = hitK;
        P.ow = ow;

        return P;
    }

    /* собрать ноги, корпус, голову; r* — рисовальщики частей */
    frame(rig, p, o){
        rig.push(0, p.y || 0, 0, p.sx || 1, p.sy || 1);
        if(o.behind)o.behind(p);

        const far = o.farLeg || o.leg, near = o.leg;

        leg(rig, p.hx - 1.4, p.hy + .4, p.ax, p.ay, p.ar, far, o.shoeFar || o.shoe, o.thick);
        leg(rig, p.hx + 1.4, p.hy + .4, p.bx, p.by, p.br, near, o.shoe, o.thick);

        rig.push(p.hx, p.hy, p.lean);
        rig.push(0, 6);
        if(o.farArm)o.farArm(p);
        rig.next();
        o.torso(p);
        rig.push(p.hdx + (o.neckX || .3), -11 + p.hdy + (o.neckY || 0), p.hr);
        rig.next();
        o.head(p);
        rig.pop();
        if(o.nearArm)o.nearArm(p);
        rig.pop();
        rig.pop();
        rig.pop();
    }
}

/* ============================================================
   ВИДЫ: каждая функция получает (mob, rig, s, dt) и рисует кадр
   ============================================================ */

const KIND = {};

/* ---------- Бегун: рогатый задира с когтями ---------- */
KIND.crawler = {h:22, r:8, draw(m, rig, s, dt){
    const p = m.to(Object.assign(m.biped(dt, s, {hunch:.2}), {}), s.rush > 0 ? 40 : 18, dt);
    const w = p.wk, h = p.hitK;
    const jaw = Math.max(w * .8, h) + m.move * .15 * Math.abs(Math.sin(m.phase));

    if(s.rush > 0){
        p.lean += (.85 - p.lean) * Math.min(1, dt * 30);
        p.hy = -5.4;
    }

    m.frame(rig, p, {
        leg:M.red, farLeg:M.blood, shoe:claw(M.red, .5), shoeFar:claw(M.blood, .3),
        neckY:1.6, neckX:1.8,
        farArm:() => arm(rig, -3, -9, mix(p.fx, -7.5, w) + h * 13, mix(p.fy, -15, w) + h * 5, M.blood, {hand:M.blood, bend:-1, upper:4.2, fore:4.2}),
        torso:() => {
            rig.poly([-3.6, -10.6, 3.4, -10.8, 4, -8, 3, -4.6, -3, -4.6, -4.2, -8], M.red, {v:.42, cyl:[0, 4.4]});
            box(rig, -3.4, -6.2, 7, 1.7, M.leather, .4);
        },
        head:() => {
            /* нижняя челюсть */
            rig.poly([-4, -2, 5.4, -2, 5, 1 + jaw * 2, 0, 1.8 + jaw * 2.4, -3.6, 0], M.blood, {v:.45});
            rig.next(R.F_FLAT);
            rig.poly([-2.6, -2.2, 5.6, -2.2, 5, -.6 + jaw * 2.2, -2, -.6 + jaw * 1.6], M.dark, {v:.4});
            for(let i = 0; i < 4; i++){
                rig.dot(-1.6 + i * 2, -2, M.bone, .95);
                if(jaw > .3)rig.dot(-.8 + i * 1.8, -1 + jaw * 2, M.bone, .8);
            }
            rig.next();
            rig.stamp(HEAD.runner, palette(M.red), 6.2, 10.4);
            eyes(rig, [-1, 3.2], L.yellow, -5.2, {hurt:m.ouch < .25, angry:true, h:w > .2 ? 2.6 : 2});
        },
        nearArm:() => {
            const nx = mix(p.nx, 8, w) + h * 3.4, ny = mix(p.ny, -17, w) + h * 1.6;

            arm(rig, 3, -9, nx, ny, M.red, {hand:M.red, bend:1, upper:4.4, fore:4.4});
            rig.next();
            for(let i = -1; i < 2; i++)rig.limb(nx + i * .9, ny, .5, nx + i * 1.3 + 1.4 + h, ny + 2.2 - h * 2 - w * 4, .3, M.bone);
        }
    });

    if(m.strike < .16)for(let i = 0; i < 3; i++)crescent(rig, 3, -8, 11 + i * 2.6, -1.7, 1 - i * .12, 1.4, L.red, .5 + i * .2);
}};

/* ---------- Кровавый гончий: четыре лапы, галоп ---------- */
KIND.hound = {h:17, r:10, draw(m, rig, s, dt){
    const w = ease.out(m.wind), rush = s.rush > 0 || m.strike < .2 ? 1 : 0;
    const ph = m.phase * .9, g = m.move, t = m.t;
    const bound = Math.sin(ph) * g;
    const p = m.to({
        by:-6.4 + w * 1.8 - Math.max(0, bound) * 1.6 * m.run + Math.sin(t * 3) * .25 * (1 - g) - rush * 1,
        tilt:-bound * .14 * m.run + w * .2 - rush * .14,
        bx:-w * 2 + rush * 2.4 - (m.ouch < .25 ? 2 : 0),
        jaw:w * .5 + rush, neck:w * .3 - rush * .2
    }, rush ? 40 : 18, dt);

    const back = m.sway.x;

    rig.push(p.bx, p.by, p.tilt);

    /* хвост */
    const tail = [];

    for(let i = 0; i < 6; i++)tail.push(-6 - i * 1.5, -1 - i * (.9 + back * .7) + Math.sin(t * 5 - i * .7) * i * .22);
    rig.next();
    rig.tube(tail, 1.3, .5, M.blood);

    const paw = (x, off, m1, dark) => {
        const f = X.gait(ph + off, g, m.run, 1);
        const fx = x + (rush ? (x > 0 ? 5 : -5) : f.ax * .72), fy = -p.by + (rush ? -2.4 : f.ay * .8);
        const j = R.ik(x, 0, fx - p.bx * .4, fy - .6, 3.4, 3.4, x > 0 ? 1 : -1);

        rig.next();
        rig.limb(x, -.5, dark ? 1.6 : 2, j[0], j[1], 1.2, m1);
        rig.limb(j[0], j[1], 1.2, j[2], j[3], .9, m1);
        rig.poly([j[2] - 1, j[3] - .8, j[2] + 1.4, j[3] - .8, j[2] + 2.2, j[3] + .7, j[2] - 1.2, j[3] + .7], m1, {v:.4});
    };

    paw(-4.6, 1.2, M.blood, 1);
    paw(4, 3.9, M.blood, 1);

    rig.next();
    rig.limb(-5, -.6, 2.9, 3.6, -1.4, 3.8, M.red);
    rig.next();
    for(let i = 0; i < 5; i++)rig.poly([-4 + i * 2, -3.4, -2.6 + i * 2, -3.4 - (i % 2 ? 1.4 : 2.4) - w * 1.6, -1.8 + i * 2, -3.2], M.blood, {v:.7});

    paw(-3.6, 0, M.red);
    paw(4.8, 2.7, M.red);

    /* шея и голова */
    rig.push(6, -3.4, p.neck);
    rig.next();
    rig.limb(-1.6, 1.4, 2.6, 1.6, -1, 2.2, M.red);
    rig.next();
    rig.poly([1.6, 1, 6.6, .8 + p.jaw * 2.2, 6.2, 2 + p.jaw * 2.6, 1, 2.2 + p.jaw], M.blood, {v:.4});
    rig.next();
    rig.poly([-1.6, -3.8, 2, -4.4, 4, -2.6, 7.8, -1.6, 7.8, .4, 1.4, 1.2, -1.6, .8], M.red, {v:.56, cyl:[1, 6]});
    rig.poly([-1.4, -3.4, -2.8, -7, .8, -4], M.blood, {v:.5});
    rig.next();
    rig.poly([.4, -3.6, .2, -7.4, 2.6, -4], M.red, {v:.8});
    for(let i = 0; i < 3; i++)rig.dot(3.4 + i * 1.6, .8, M.bone, .95);
    eyes(rig, [2], L.yellow, -2.8, {h:1.4, hurt:m.ouch < .25});
    rig.pop();
    rig.pop();

    if(rush && m.strike < .2)crescent(rig, 5, -7, 11, -1.1, .9, 2.4, L.red, .5);
}};

/* ---------- Пустотный фантом: висит в воздухе, балахон тает книзу ---------- */
KIND.phantom = {h:25, r:7, float:true, draw(m, rig, s, dt){
    const w = ease.out(m.wind), h = m.strike < .34 ? ease.bump(m.strike / .34) : 0, t = m.t;
    const p = m.to({
        y:-3.4 + Math.sin(t * 2.7) * 1.4 - w * 2.4 + h * 2, x:-w * 2.4 + h * 4 - (m.ouch < .25 ? 2 : 0),
        lean:clamp(m.vx / 90, -1, 1) * .34 - w * .3 + h * .6,
        nx:mix(6, 3, w) + h * 8, ny:mix(-9, -18, w) + h * 9, fx:mix(5, -5, w) + h * 6, fy:mix(-7, -18, w) + h * 8
    }, h > 0 ? 34 : 14, dt);

    m.tail = m.tail || new Cloth(4, 6, (q, r) => [(q - 1.5) * (2.6 - r * .1), r * 2.1], {stiff:.08, damp:.86, wind:.1, speed:3});

    const c = Math.cos(p.lean), n = Math.sin(p.lean);
    const at = (x, y) => [p.x + c * x - n * (y + 8), p.y - 8 + n * x + c * (y + 8)];
    const g = m.tail.step(dt, [...at(-4, -9), ...at(-1.6, -9.6), ...at(1.6, -9.6), ...at(4, -9)], clamp(-m.vx * .008, -.9, .9), -.12, t);

    rig.next();
    rig.mesh(g, 4, 6, M.ghost, (u, v) => .6 - v * .4 + Math.sin(u * 8 + t * 3 - v * 4) * .14, (u, v) => v > .55 && Math.sin(u * 19 + v * 5 + t * 5) > 1.5 - v);

    rig.push(p.x, p.y - 8, p.lean);
    rig.push(0, 8);
    arm(rig, -2.6, -10, p.fx, p.fy, M.violet, {hand:M.ghost, thick:1.5, bend:-1});
    rig.push(0, -11, -w * .15);
    rig.next();
    rig.stamp(HEAD.hood, palette(M.ghost), 5, 9.4);
    eyes(rig, [-1, 2.4], w > .3 ? L.white : L.violet, -4.6 + (w > .3 ? -.4 : 0), {hurt:m.ouch < .25, h:w > .3 ? 3 : 2});
    rig.pop();
    arm(rig, 2.6, -10, p.nx, p.ny, M.ghost, {hand:M.ghost, thick:1.6, bend:1});
    rig.next();
    for(let i = -1; i < 2; i++)rig.limb(p.nx + i, p.ny, .5, p.nx + i * 1.4 + 1.6, p.ny + 2.6, .3, L.violet);
    rig.pop();
    rig.pop();

    for(let i = 0; i < 4; i++){
        const q = (t * .7 + i * .25) % 1;

        rig.dot(Math.sin(i * 9 + t) * 7, -2 - q * 18, L.violet, 1 - q);
    }
    if(m.strike < .15)crescent(rig, 4, -9, 14, -1.6, 1.1, 4, L.violet, .5);
}};

/* ---------- скелеты: общий торс ---------- */

function ribs(rig, dark){
    rig.poly([-3, -11, 3, -11, 3.6, -8, 2.4, -4.6, -2.4, -4.6, -3.6, -8], M.dark, {v:.6});
    rig.next(R.F_FLAT);
    for(let i = 0; i < 3; i++)rig.line(-3, -10 + i * 2, 3, -10 + i * 2, M.bone, dark ? .45 : .75 - i * .1);
    rig.line(.4, -11, .4, -4.6, M.bone, .9);
    box(rig, -2.6, -5.4, 5.2, 1.5, M.bone, .5);
}

function skullFace(rig, m, col, jaw){
    rig.poly([-2.8, -.4, 3.4, -.4, 3, 1 + jaw * 1.8, -1.8, 1 + jaw * 1.4], M.bone, {v:.35});
    rig.next();
    rig.stamp(HEAD.skull, palette(M.bone), 4.4, 8.6);
    rig.next(R.F_FLAT);

    /* огоньки в глазницах: разгораются на замахе, гаснут от удара */
    const lit = m.ouch < .25 ? .1 : m.wind > .2 ? .95 : .3;
    const size = m.wind > .2 ? 2 : 1.2;

    box(rig, -2.4, -4.9, size, size, col, lit);
    box(rig, 2.6, -4.9, size, size, col, lit);
}

/* ---------- Костяной страж: щит и короткий меч ---------- */
KIND.guardian = {h:23, r:9, draw(m, rig, s, dt){
    const shield = s.shield > 0;

    if(m.shield && !shield)m.broke = .5;
    m.shield = shield;
    m.broke = Math.max(0, (m.broke || 0) - dt);

    const p = m.to(m.biped(dt, s, {}), 17, dt);
    const w = p.wk, h = p.hitK, t = m.t;
    const a = m.strike < .34 ? mix(-2.2, .7, ease.out3(clamp(m.strike / .11, 0, 1))) : mix(-.9, -2.4, w);

    m.frame(rig, p, {
        leg:M.bone, shoe:shoe(M.steel, .5), shoeFar:shoe(M.steel, .25), thick:1,
        farArm:() => {
            arm(rig, -3, -9.6, p.nx - 1 - w * 6 + h * 5, -8 - w * 6 + h * 2, M.bone, {hand:M.bone, thick:.9, palm:1.4});
            rig.push(p.nx - 1 - w * 6 + h * 5, -8 - w * 6 + h * 2, a - p.lean);
            rig.next();
            rig.poly([1.6, -1.2, 11, -1, 13, .2, 11, 1.2, 1.6, 1.2], M.steel, {v:.6, bevel:1});
            rig.next();
            box(rig, .8, -2.8, 1.5, 5.6, M.gold, .6);
            rig.pop();
        },
        torso:() => ribs(rig),
        head:() => {
            skullFace(rig, m, L.yellow, Math.max(w * .6, h));
            rig.next();
            rig.poly([-5, -5.4, -4.2, -8.4, 0, -10.2, 4, -8.8, 5.2, -5.6, 2, -6, -2, -5.8], M.steel, {v:.55, bevel:1});
            rig.line(-4.6, -5.8, 5, -5.8, M.gold, .7);
            rig.next();
            rig.poly([-1.4, -9.8, .6, -13, 1.8, -9.6], M.gold, {v:.7});
        },
        nearArm:() => {
            const sx = 4.6 + (m.ouch < .22 && shield ? -1.6 : 0) - w * 1 + h * -2, sy = -7 + Math.sin(t * 3) * .2;

            arm(rig, 3, -9.6, sx, sy, M.bone, {thick:.9});

            if(shield){
                rig.next();
                rig.poly([sx - 3.4, sy - 6, sx + 3, sy - 6.4, sx + 3.4, sy + 2, sx, sy + 6, sx - 3.4, sy + 2.4], M.steel, {v:.5, bevel:1.3});
                rig.next();
                box(rig, sx - .8, sy - 5, 1.7, 9, M.gold, .75);
                box(rig, sx - 2.6, sy - 2.6, 5.2, 1.7, M.gold, .85);
            }else{
                /* обломок щита */
                rig.next();
                rig.poly([sx - 2.6, sy - 3, sx + .4, sy - 2, sx + 2.4, sy - 3.4, sx + 1.6, sy + 1.6, sx - 1, sy + 2.6, sx - 2.6, sy + 1], M.wood, {v:.45});
            }
        }
    });

    if(m.broke > 0)for(let i = 0; i < 7; i++){
        const q = 1 - m.broke / .5, b = i * .9 - .8;

        rig.limb(6 + Math.cos(b) * q * 14, -8 + Math.sin(b) * q * 10 + q * q * 10, 1.4, 7 + Math.cos(b) * q * 14, -7 + Math.sin(b) * q * 10 + q * q * 10, .8, i % 2 ? M.steel : M.gold);
    }
    if(m.strike < .13)crescent(rig, 3, -9, 15, -1.8, .8, 4, L.white, .5);
}};

/* ---------- стрелки: лук натягивается всерьёз ---------- */

function bowman(m, rig, s, dt, o){
    const p = m.to(m.biped(dt, s, {}), 17, dt);
    const shot = m.strike < .4 ? m.strike : 9;
    const aim = clamp(s.aim, -1.1, 1.1) * (m.wind > 0 || shot < .4 ? 1 : 0);

    m.aim = (m.aim || 0) + (aim - (m.aim || 0)) * (1 - Math.exp(-dt * 16));

    const pull = m.wind > 0 ? ease.out(part(m.wind, .1, .85)) : 0;
    const kick = shot < .4 ? Math.exp(-shot * 9) : 0;
    const ready = clamp(m.wind * 5, 0, 1);

    m.raise = (m.raise || 0) + ((ready || shot < .3 ? 1 : 0) - (m.raise || 0)) * (1 - Math.exp(-dt * 18));

    const a = m.aim * m.raise + (1 - m.raise) * .5 - kick * .16;
    const cx = 2.4, cy = -9.6;
    const bx = mix(5, cx + Math.cos(a) * 7.2, m.raise) - kick * 1.4, by = mix(-6.4, cy + Math.sin(a) * 7.2, m.raise);
    const draw = pull * 5.4;

    p.lean += ((-.12 * pull + kick * .16) - 0) * .5;

    m.frame(rig, p, Object.assign({
        farArm:() => arm(rig, -2.8, -9.6, bx, by, o.arm, {hand:o.hand, thick:o.thick, palm:1.4, bend:1})
    }, o.parts(p), {
        nearArm:() => {
            /* лук */
            rig.push(bx, by, a);

            const f = pull * 1.3, tip = 7.2 - pull * .9;

            rig.next();
            rig.tube([-1.6 - f * .8, -tip, .8, -tip * .55, 1.6, 0, .8, tip * .55, -1.6 - f * .8, tip], 1.05, .9, o.bow);

            const tw = kick > .1 ? Math.sin(m.t * 90) * kick * 1.4 : 0;

            rig.next(R.F_FLAT);
            rig.line(-1.6 - f * .8, -tip, -1.6 - draw + tw, 0, M.bone, .95);
            rig.line(-1.6 - f * .8, tip, -1.6 - draw + tw, 0, M.bone, .95);

            if(m.wind > .04){
                rig.next();
                rig.line(-1.6 - draw, 0, 6 - draw * .5, 0, M.wood, .8);
                rig.poly([5.4 - draw * .5, -1.4, 8.6 - draw * .5, 0, 5.4 - draw * .5, 1.4], o.tip, {v:.8});
                if(m.wind > .75){
                    rig.next(R.F_FLAT);
                    const z = 1 + Math.sin(m.t * 40) * .8;

                    rig.line(8.6 - draw * .5 - z, 0, 8.6 - draw * .5 + z, 0, o.spark, 1);
                    rig.line(8.6 - draw * .5, -z, 8.6 - draw * .5, z, o.spark, 1);
                }
            }

            rig.pop();

            /* тетива тянет руку к щеке, после выстрела рука улетает назад */
            const hx = bx + Math.cos(a) * (-1.8 - draw) - kick * 5, hy = by + Math.sin(a) * (-1.8 - draw) - kick * 1.5;

            arm(rig, 2.8, -9.6, mix(p.nx, hx, m.raise), mix(p.ny, hy, m.raise), o.arm, {hand:o.hand, thick:o.thick, palm:1.4, bend:-1});
        }
    }));
}

KIND.archer = {h:23, r:8, draw(m, rig, s, dt){
    bowman(m, rig, s, dt, {
        arm:M.bone, hand:M.bone, thick:.9, bow:M.wood, tip:M.steel, spark:L.yellow,
        parts:p => ({
            leg:M.bone, shoe:shoe(M.moss, .5), shoeFar:shoe(M.moss, .25), thick:1,
            behind:() => {
                /* колчан */
                rig.push(p.hx - 3.4, p.hy - 4, p.lean - .35);
                rig.next();
                box(rig, -1.5, -3, 3, 7, M.leather, .5);
                for(let i = 0; i < 3; i++)rig.line(-1 + i, -5.4, -1 + i, -3, i % 2 ? M.bone : M.crimson, .8);
                rig.pop();
            },
            torso:() => {
                ribs(rig);
                rig.next();
                rig.poly([-4, -11.4, 3.6, -11.4, 4.2, -9.4, -1, -8.6, -4.4, -8.6], M.moss, {v:.5});
            },
            head:() => {
                rig.next();
                rig.ball(-1, -4.6, 5.4, 5.6, M.moss);
                skullFace(rig, m, L.red, p.wk * .3 + p.hitK);
                rig.next();
                rig.poly([-5.6, -1, -5.4, -6.4, -2.6, -10.4, 1.4, -11, 4.8, -8, 4.6, -6.8, 0, -8.2, -2.6, -6, -3.2, -1], M.moss, {v:.58, bevel:1.2});
            }
        })
    });
}};

KIND.hunter = {h:25, r:8, draw(m, rig, s, dt){
    m.cape = m.cape || new Cloth(3, 5, (q, r) => [(q - 1) * 2 - r * .5, r * 2], {stiff:.06, damp:.86, wind:.06, speed:2.4});

    bowman(m, rig, s, dt, {
        arm:M.night, hand:M.fur, thick:1.3, bow:M.frost, tip:M.frost, spark:L.cyan,
        parts:p => {
            const g = m.cape.step(dt, [p.hx - 3.4, p.hy - 3.6, p.hx - 1, p.hy - 4.8, p.hx + 1.6, p.hy - 4.6], clamp(-m.vx * .008, -.8, .8), 0, m.t);

            return {
                leg:M.night, shoe:shoe(M.fur, .5), shoeFar:shoe(M.fur, .25),
                behind:() => {
                    rig.next();
                    rig.mesh(g, 3, 5, M.night, (u, v) => .62 - v * .3 + Math.sin(u * 6 + v * 4) * .1);
                },
                torso:() => {
                    rig.poly([-3.6, -11, 3.6, -11, 4.2, -8, 3.4, -4.6, -3.4, -4.6, -4.2, -8], M.night, {v:.5, cyl:[0, 4.4]});
                    rig.next();
                    rig.ball(0, -10.6, 5, 1.8, M.fur);
                    box(rig, -3.4, -6, 6.8, 1.3, M.frost, .5);
                },
                head:() => {
                    rig.ball(-.4, -4.6, 5.6, 5.4, M.fur);
                    rig.next();
                    rig.poly([-2.4, -7, 5, -7, 5.4, -2.4, 3.6, -.6, -1.4, -.8, -2.8, -3], M.dark, {v:.5});
                    eyes(rig, [-1, 2.8], L.cyan, -5, {hurt:m.ouch < .25, h:1.8});
                    /* ледяная корона */
                    for(const [x, h, r] of [[-3.6, 4, -.35], [-1, 5.8, -.12], [1.8, 5.2, .1], [4, 3.6, .34]]){
                        rig.push(x, -8.6, r);
                        rig.next();
                        rig.poly([-1.2, 0, 0, -h, 1.2, 0], M.frost, {v:.7});
                        rig.pop();
                    }
                }
            };
        }
    });
}};

/* ---------- Болотный плевун: жаба на двух лапах, щёки раздуваются ---------- */
KIND.spitter = {h:21, r:9, draw(m, rig, s, dt){
    const w = m.wind, shot = m.strike < .3 ? m.strike / .3 : 1, t = m.t;
    const hop = Math.abs(Math.sin(m.phase * .5)) * m.move;
    const puff = ease.io(w), spit = shot < 1 ? ease.bump(clamp(shot * 1.4, 0, 1)) : 0;
    const croak = Math.max(0, Math.sin(t * 1.7) - .8) * 5 * (1 - m.move);
    const p = m.to({
        y:-hop * 4, sq:m.jelly.x + (hop > .2 ? .08 : -.05 * m.move), lean:-puff * .2 + spit * .4 + (m.ouch < .25 ? -.35 : 0),
        x:-puff * 1.6 + spit * 2.6
    }, spit ? 40 : 18, dt);
    const kx = 1 - p.sq * .5 + puff * .12, ky = 1 + p.sq * .6;

    for(const [x, v] of [[-3.6, .25], [3.4, .5]]){
        const fy = -hop * 4 * (x > 0 ? 1 : .8);
        const j = R.ik(x * .8 + p.x, p.y - 5, x + hop * 1.5, fy - 1, 3, 3.6, x > 0 ? 1 : -1);

        rig.next();
        rig.limb(x * .8 + p.x, p.y - 5, 2.4, j[0], j[1], 1.8, M.toad);
        rig.limb(j[0], j[1], 1.6, j[2], j[3], 1, M.toad);
        rig.next();
        rig.poly([x - 2 + hop, fy - 1.6, x + 1.4 + hop, fy - 1.6, x + 3.4 + hop, fy, x - 2.2 + hop, fy], M.toad, {v});
    }

    rig.push(p.x, p.y, p.lean, kx, ky);
    rig.next();
    rig.ball(0, -7.6, 6.4 + puff, 6.4, M.toad);
    rig.next();
    rig.ball(1.6, -6.4, 4.8 + puff * .8, 5, M.belly);

    /* горловой мешок */
    const sac = 2.4 + puff * 4.4 + croak;

    rig.next();
    rig.ball(3.6 + puff * 1.4, -8.6, sac, sac * .85, puff > .5 ? M.slime : M.belly);
    if(puff > .5)rig.dot(2.6 + puff, -11, L.green, .9);

    /* голова */
    rig.push(0, -13, -puff * .22 + spit * .2);
    rig.next();
    rig.poly([-5.4, 1, -4.8, -3, 0, -4.4, 5, -3.2, 7.2, -.4, 6.4, 1.4 - spit, 0, 2 - spit], M.toad, {v:.56, cyl:[1, 7]});
    rig.next(R.F_FLAT);
    if(spit > .05){
        rig.ball(6, 1.4, 2.4, 2.2 * spit + .4, M.dark);
        rig.ball(7.4 + shot * 4, 1.4, 1.6, 1.4, L.green);
    }else rig.line(-1, 1, 7, .4, M.dark, .5);
    rig.next();
    rig.ball(-1.8, -4.4, 2.3, 2.3, M.toad);
    rig.next();
    rig.ball(3, -4.6, 2.5, 2.4, M.toad);
    eyes(rig, [-2.4, 2.6], L.yellow, -5.6, {blink:t % 3.3 < .12, hurt:m.ouch < .25, h:2});
    rig.next(R.F_FLAT);
    if(m.ouch >= .25){
        box(rig, -1.6, -5.6, .9, 2, M.dark, .3);
        box(rig, 3.4, -5.6, .9, 2, M.dark, .3);
    }
    rig.pop();
    for(const [a, b] of [[-4, -9], [-5, -6], [-2.4, -12]])rig.dot(a, b, M.moss, .3, 2);
    rig.pop();
}};

/* ---------- слизни ---------- */

function slime(m, rig, s, dt, k){
    const w = ease.out(m.wind), t = m.t;
    const cyc = (m.phase * .32) % 1;
    const hop = m.move > .15 && !s.air ? ease.bump(part(cyc, .18, .8)) * m.move : 0;
    const land = m.move > .15 ? ease.bump(part((cyc + .2) % 1, 0, .34)) * m.move : 0;
    const lunge = s.rush > 0 || m.strike < .22 ? 1 : 0;
    const wob = m.jelly.x + Math.sin(t * 3.4) * .035;
    const p = m.to({
        y:-hop * 6 * k, sy:1 + hop * .24 - land * .28 - w * .36 + lunge * -.12 + wob, x:-w * 2 + lunge * 3 - (m.ouch < .2 ? 1.5 : 0),
        lean:clamp(m.vx / 90, -1, 1) * .2 + lunge * .4 - w * .16
    }, lunge ? 40 : 22, dt);
    const sy = clamp(p.sy, .5, 1.5), sx = 1 / Math.sqrt(sy);

    rig.push(p.x, p.y, 0, sx * k, sy * k);

    /* контур капли дышит */
    const pts = [], n = 18;

    for(let i = 0; i < n; i++){
        const a = PI + i / (n - 1) * PI;
        const r = 1 + Math.sin(a * 3 + t * 5) * .035 + Math.sin(a * 5 - t * 4) * .02;
        const y = Math.sin(a) * 13.4 * r;

        pts.push(Math.cos(a) * 9.4 * r * (1 - .13 * Math.pow(-y / 13.4, 2)) - y * p.lean * .5, y);
    }

    rig.next();
    rig.poly(pts, M.slime, {v:.56, bevel:3.2, power:.5, cyl:[-1.5, 11]});

    /* ядра: у большого два — после гибели разойдутся */
    rig.next(R.F_FLAT);
    const lx = -p.lean * -7;

    if(k > .8){
        rig.ball(-3.6 + Math.sin(t * 1.3), -4 + Math.cos(t * 1.7) * .8, 1.7, 1.5, M.moss);
        rig.ball(4 - Math.sin(t * 1.1), -3.6 + Math.sin(t * 1.9) * .7, 1.5, 1.4, M.moss);
    }

    for(let i = 0; i < 3; i++){
        const q = (t * .35 + i * .33) % 1;

        rig.dot(Math.sin(i * 5) * 5, -2 - q * 8, L.green, .5);
    }

    rig.poly([-4 + lx * .8, -10.6, -1 + lx * .8, -11.6, -1.4 + lx * .8, -10, -4.4 + lx * .8, -8.6], L.white, {v:.7});

    const ex = 1 + lx * .5, ey = -8.2;

    rig.next(R.F_FLAT);
    if(m.ouch < .25)eyes(rig, [ex - 2.4, ex + 2.8], M.dark, ey, {hurt:true});
    else{
        const blink = t % 3.1 < .11, hh = blink ? .9 : 3;

        box(rig, ex - 2.2, ey + (blink ? 1.6 : 0), 2, hh, M.dark, .3);
        box(rig, ex + 2.8, ey + (blink ? 1.6 : 0), 2, hh, M.dark, .3);
        if(!blink){
            rig.dot(ex - 2, ey + .2, L.white, 1);
            rig.dot(ex + 3, ey + .2, L.white, 1);
        }
    }

    const mouth = w * .8 + lunge * 1.6;

    if(mouth > .1){
        rig.next(R.F_FLAT);
        rig.ball(ex + 1.6, ey + 5, 2.4, .5 + mouth, M.dark);
        rig.dot(ex + .2, ey + 4.4, M.bone, .9);
        rig.dot(ex + 2.6, ey + 4.4, M.bone, .9);
    }else rig.line(ex + .4, ey + 4.6, ex + 2.8, ey + 4.6, M.dark, .4);

    rig.pop();
}

KIND.split = {h:18, r:10, draw:(m, rig, s, dt) => slime(m, rig, s, dt, 1)};
KIND.small = {h:12, r:6, draw:(m, rig, s, dt) => slime(m, rig, s, dt, .62)};

/* ---------- Пепельный носитель: бомба на ножках ---------- */
KIND.bomber = {h:21, r:8, draw(m, rig, s, dt){
    const near = clamp(1 - (s.dist - 40) / 90, 0, 1);
    const hot = Math.max(near, 1 - s.hp / s.max);
    const p = m.to(m.biped(dt, s, {}), 18, dt);
    const t = m.t, puls = Math.sin(t * mix(5, 26, hot)) * hot;
    const run = m.move;

    rig.push(0, p.y);
    leg(rig, -1.8, -5, p.ax, p.ay, p.ar, M.coal, shoe(M.leather, .3), 1.1);
    leg(rig, 1.8, -5, p.bx, p.by, p.br, M.coal, shoe(M.leather, .55), 1.1);

    /* ручки машут в панике */
    const f = Math.sin(m.phase * 1.4) * run;

    arm(rig, -5, -10, -8 - f, -11 - run * 5 + f * 3, M.coal, {thick:1, hand:M.leather, palm:1.4, bend:-1});

    rig.push(p.hx, -10 + p.hy + 6, p.lean * .6 + m.sway.x * .1, 1 + puls * .06 + hot * .05, 1 - puls * .04 + hot * .04);
    rig.next();
    rig.ball(0, 0, 7.2, 6.9, M.coal);

    /* раскалённые трещины */
    rig.next(R.F_FLAT);
    for(const [x1, y1, x2, y2, x3, y3] of [[-5, 2, -2.6, 3.4, -1.4, 5.6], [5, 3, 3.4, 4.4, 1.6, 4], [-4.6, -3.6, -2.6, -4.4, -1.6, -6]]){
        rig.line(x1, y1, x2, y2, M.ember, .3 + hot * .6);
        rig.line(x2, y2, x3, y3, M.ember, .2 + hot * .5);
    }

    /* латунное горло и фитиль */
    rig.next();
    rig.poly([-2.4, -6, 2.4, -6, 2, -8.4, -2, -8.4], M.gold, {v:.55, bevel:1});

    const sw = m.sway.x, fuse = [0, -8.4, sw * 1.4, -10.4, 1 + sw * 3.4, -12, 2.6 + sw * 5, -12.8];

    rig.next();
    rig.tube(fuse, .8, .6, M.bone);

    const z = 1.6 + Math.sin(t * 31) * .8 + hot * 1.4, fx = fuse[6], fy = fuse[7];

    rig.next(R.F_FLAT);
    rig.ball(fx, fy, z * .7, z * .7, M.ember);
    rig.line(fx - z * 1.4, fy, fx + z * 1.4, fy, L.yellow, .9);
    rig.line(fx, fy - z * 1.4, fx, fy + z * 1.4, L.yellow, .9);
    for(let i = 0; i < 3; i++){
        const q = (t * 2.2 + i * .33) % 1;

        rig.dot(fx + Math.sin(i * 7 + t * 3) * q * 5, fy - q * 6, M.ember, 1 - q * .6);
    }

    eyes(rig, [-1.6, 3], hot > .6 ? L.white : L.yellow, -2.4, {hurt:m.ouch < .25, h:hot > .6 ? 3 : 2.2, angry:hot < .6});
    if(hot > .5)rig.ball(2, 3, 1.8, 1.2 + puls * .4, M.dark);
    else rig.line(.6, 2.6, 3.8, 2.2, M.dark, .5);
    rig.pop();
    arm(rig, 5, -10, 8 - f, -11 - run * 5 - f * 3, M.coal, {thick:1, hand:M.leather, palm:1.4});
    rig.pop();
    rig.glow(fx, -14 + fy + 4, 10 + hot * 6, "#ff8a3c", .3 + hot * .3);
}};

/* ---------- Пепельный бес: крылья, хвост, уголь в лапе ---------- */
KIND.imp = {h:22, r:7, float:true, draw(m, rig, s, dt){
    const t = m.t, flap = Math.sin(t * 13), w = m.wind;
    const p = m.to({
        y:-4 + Math.sin(t * 13 + 1.2) * .8 + Math.sin(t * 2.2) * 1.2, x:m.ouch < .25 ? -2 : 0,
        lean:clamp(m.vx / 90, -1, 1) * .4, hold:s.dist < 90 ? 1 : 0
    }, 15, dt);

    rig.push(p.x, p.y - 8, p.lean);
    rig.push(0, 8);

    const wing = (k, v) => {
        const a = -.55 - flap * .62 * k;

        rig.push(-2, -9.4, a);
        rig.next();
        rig.poly([0, 0, -6, -4.6, -12, -4, -10.4, -.6, -8, .4, -6.6, 2.4, -4, 1.6, -2, 3], M.crimson, {v, bevel:.8});
        rig.line(0, 0, -6, -4.4, M.coal, .7);
        rig.line(-6, -4.4, -11.6, -3.8, M.coal, .6);
        rig.line(-6, -4.2, -7, 1.8, M.coal, .4);
        rig.pop();
    };

    wing(.8, .3);

    const tail = [];

    for(let i = 0; i < 6; i++)tail.push(-2 - i * 1.4, -4 + i * .9 + Math.sin(t * 4 - i * .8) * i * .35 + m.sway.x * i * .3);
    rig.next();
    rig.tube(tail, 1, .5, M.coal);
    rig.poly([tail[10] + .6, tail[11] - 1.8, tail[10] - 3, tail[11], tail[10] + .6, tail[11] + 1.8], M.ember, {v:.5});

    /* лапки поджаты */
    rig.next();
    rig.limb(-1, -4.6, 1.3, -2 + flap * .3, -1.6, .9, M.coal);
    rig.next();
    rig.limb(1.4, -4.6, 1.3, 1.2 + flap * .4, -1.2, .9, M.coal);

    rig.next();
    rig.poly([-3, -10.4, 3, -10.4, 3.4, -7.4, 2, -4, -2, -4, -3.4, -7.4], M.coal, {v:.5, cyl:[0, 3.8]});
    rig.line(0, -8.6, .6, -5.6, M.ember, .5);

    rig.push(.8, -11, 0);
    rig.next();
    rig.poly([-4.4, -5, -6.6, -10.6, -2, -7.4], M.bone, {v:.55});
    rig.poly([2.4, -7.4, 6, -11, 4.6, -5], M.bone, {v:.75});
    rig.next();
    rig.poly([-5, -3, -4.6, -6.4, -1, -8.2, 3, -8, 5.4, -5.6, 5.4, -2, 2.6, .8, -2, .6], M.coal, {v:.62, bevel:1.6});
    eyes(rig, [-1.4, 2.6], M.ember, -5, {hurt:m.ouch < .25, h:2.2, angry:true});
    rig.next(R.F_FLAT);
    rig.line(-1.4, -1, 4, -1.4, M.ember, .7);
    rig.dot(0, -1.6, M.bone, .9);
    rig.dot(2.6, -1.8, M.bone, .9);
    rig.pop();

    wing(1, .55);

    /* уголь: подбрасывает на ладони */
    const toss = Math.abs(Math.sin(t * 3.6)) * 3.4 * (1 - p.hold);
    const hx = 6 + p.hold, hy = -7.4 - p.hold * 7;

    arm(rig, 2.4, -9.6, hx, hy, M.coal, {thick:1, hand:M.coal, palm:1.3});
    rig.next(R.F_FLAT);
    rig.ball(hx + .4, hy - 2.4 - toss, 1.7 + p.hold * .8, 1.7 + p.hold * .8, M.ember);
    rig.dot(hx, hy - 3.6 - toss, L.yellow, 1);
    rig.pop();
    rig.pop();
    rig.glow(p.x + hx, p.y + hy - 3 - toss, 9, "#ff7a35", .4);
    void w;
}};

/* ---------- Звонарь: колокол на посохе ---------- */

function mage(m, rig, s, dt, o){
    const w = ease.out(m.wind), t = m.t;
    const h = m.strike < .5 ? ease.bump(m.strike / .5) : 0;
    const p = m.to({
        x:-w * 1.2 + h * 1.6 - (m.ouch < .25 ? 2 : 0), y:-Math.abs(Math.sin(m.phase * .5)) * m.move * 1.4 - w * 1.6,
        lean:clamp(m.vx / 90, -1, 1) * .2 - w * .18 + h * .24 + (m.ouch < .25 ? -.3 : 0),
        nx:mix(6.4, 5.4, w) + h * 1.6, ny:mix(-8, -14.4, w) + h * 5, fx:mix(-3.4, -7, w), fy:mix(-6.4, -15, w)
    }, h ? 26 : 13, dt);

    m.robe = m.robe || new Cloth(4, 5, (q, r) => [(q - 1.5) * (2.1 + r * .52), r * 2.35], {stiff:.14, damp:.8, wind:.04, speed:2.2});

    const c = Math.cos(p.lean), n = Math.sin(p.lean);
    const at = (x, y) => [p.x + c * x - n * y, p.y + n * x + c * y];
    const g = m.robe.step(dt, [...at(-3, -10), ...at(-1, -10.4), ...at(1.2, -10.4), ...at(3.2, -10)], clamp(-m.vx * .006, -.6, .6), 0, t);

    for(let i = 1; i < g.length; i += 2)if(g[i] > -.4)g[i] = -.4;

    /* дальняя рука */
    rig.push(p.x, p.y, p.lean);
    arm(rig, -2.6, -10, p.fx, p.fy, o.cloth, {hand:o.skin, thick:1.6, palm:1.4, bend:-1});
    if(w > .2){
        rig.next(R.F_FLAT);
        rig.ball(p.fx, p.fy - 2.4, 1 + w * 1.4, 1 + w * 1.4, o.light);
    }
    rig.pop();

    rig.next();
    rig.mesh(g, 4, 5, o.cloth, (u, v) => .66 - v * .22 + Math.sin(u * 10 + v * 2) * .15 - (v > .84 ? .2 : 0));
    /* расшитая полоса спереди */
    for(let r = 0; r < 4; r++){
        const i = (r * 4 + 2) * 2, j = ((r + 1) * 4 + 2) * 2;

        rig.line(g[i], g[i + 1], g[j], g[j + 1], o.trim, .8 - r * .12, true);
    }

    rig.push(p.x, p.y, p.lean);
    rig.next();
    rig.ball(0, -10.4, 4.6, 2, o.cloth);
    rig.push(.3, -11, -w * .16 + h * .12);
    o.head(w, h);
    rig.pop();
    o.staff(p, w, h);
    arm(rig, 2.8, -10, p.nx, p.ny, o.cloth, {hand:o.skin, thick:1.7, palm:1.4});
    rig.pop();

    if(w > 0){
        /* призывной круг под ногами */
        rig.next(R.F_FLAT);
        for(let i = 0; i < 14; i++){
            const a = i / 14 * TAU + t * 3, r = 13 - w * 3;

            rig.dot(Math.cos(a) * r, Math.sin(a) * 2.4 - .5, o.light, w);
        }
    }
}

KIND.summoner = {h:26, r:8, draw(m, rig, s, dt){
    m.bell = m.bell || {x:0, v:0};
    if(m.strike < .02)m.bell.v += 16;
    spring(m.bell, m.sway.x * .5 + Math.sin(m.t * 24) * m.wind * .5, dt, 80, 3.2);

    mage(m, rig, s, dt, {
        cloth:M.robe, trim:M.gold, skin:M.bone, light:L.violet,
        head:w => {
            rig.next();
            rig.stamp(HEAD.hood, palette(M.robe), 5, 9.6);
            eyes(rig, [-1, 2.6], w > .3 ? L.white : L.violet, -5, {hurt:m.ouch < .25, h:w > .3 ? 2.8 : 2});
            rig.next();
            rig.poly([-3.6, -8.8, -4, -12, -1.8, -10, 0, -13.4, 1.8, -10.2, 4, -12, 3.8, -8.4], M.gold, {v:.66, bevel:1});
        },
        staff:(p, w) => {
            rig.next();
            rig.limb(p.nx - .6, p.ny + 8 + w * 3, .9, p.nx + 1, p.ny - 9, .8, M.wood);
            rig.next();
            rig.tube([p.nx + .8, p.ny - 9, p.nx + 2.6, p.ny - 11.4, p.nx + 5.4, p.ny - 11, p.nx + 6, p.ny - 9], .9, .7, M.gold);
            rig.push(p.nx + 6, p.ny - 9, m.bell.x);
            rig.next();
            rig.poly([-1, 0, 1, 0, 2, 3.4, 3.2, 5.4, -3.2, 5.4, -2, 3.4], M.gold, {v:.6, bevel:1.2, cyl:[0, 3.2]});
            rig.next(R.F_FLAT);
            rig.ball(-m.bell.x * 2, 6, .9, .9, L.violet);
            rig.pop();
            if(m.strike < .45){
                const k = m.strike / .45;

                for(let i = 0; i < 16; i++){
                    const a = i / 16 * TAU;

                    rig.dot(p.nx + 6 + Math.cos(a) * k * 15, p.ny - 6 + Math.sin(a) * k * 12, L.violet, 1 - k);
                }
            }
            rig.glow(p.x + p.nx + 6, p.y + p.ny - 5, 10 + w * 8, "#b45cff", .25 + w * .4);
        }
    });
}};

/* ---------- Багровый культист: маска, свечи и парящая книга ---------- */
KIND.cultist = {h:26, r:8, draw(m, rig, s, dt){
    mage(m, rig, s, dt, {
        cloth:M.crimson, trim:M.bone, skin:M.bone, light:L.red,
        head:w => {
            rig.next();
            rig.ball(-1, -4, 5.2, 5.4, M.crimson);
            skullFace(rig, m, L.red, w * .8);
            /* капюшон надвинут поверх черепа */
            rig.next();
            rig.poly([-5.6, 1, -5.8, -6, -3, -10, 1.4, -10.6, 4.8, -8.4, 5, -6.6, .6, -7.6, -2.4, -6.2, -3.4, -1, -3, 1], M.crimson, {v:.62, bevel:1.4});
            for(const [x, h] of [[-3, 1.2], [.2, 2.2], [3.2, 1.2]]){
                const f = Math.sin(m.t * 15 + x) * .5;

                rig.next();
                box(rig, x - .7, -9.6 - h, 1.5, h + 1, M.bone, .9);
                rig.next(R.F_FLAT);
                rig.ball(x + m.sway.x, -10.8 - h + f * .3, .8, 1.4 + f * .5 + w, M.ember);
            }
        },
        staff:(p, w) => {
            const t = m.t, bx = p.nx + 3.4, by = p.ny - 2.4 + Math.sin(t * 2.6) * .8, open = .5 + w * .5;

            rig.next();
            rig.poly([bx, by, bx - 5 * open, by - 2.4, bx - 5 * open, by + 2.6, bx, by + 4.6], M.leather, {v:.4});
            rig.next();
            rig.poly([bx, by, bx + 5 * open, by - 2.4, bx + 5 * open, by + 2.6, bx, by + 4.6], M.leather, {v:.55});
            rig.next();
            rig.poly([bx, by - .6, bx - 4.2 * open, by - 2.6, bx - 4.2 * open, by + 1.4, bx, by + 3.4], M.bone, {v:.7});
            rig.next();
            const flip = (t * 1.4) % 1;

            rig.poly([bx, by - .6, bx + 4.2 * open, by - 2.6, bx + 4.2 * open, by + 1.4, bx, by + 3.4], M.bone, {v:.9});
            rig.line(bx + (1 - flip * 2) * 4, by - 2 - Math.sin(flip * PI) * 2, bx + (1 - flip * 2) * 4, by + 2 - Math.sin(flip * PI) * 2, M.bone, .5);
            for(let i = 0; i < 3 + w * 4; i++){
                const q = (t * .9 + i * .21) % 1;

                rig.dot(bx + Math.sin(i * 5 + t * 2) * 4, by - 2 - q * 9, L.red, 1 - q);
            }
            rig.glow(p.x + bx, p.y + by, 9 + w * 8, "#ff4a5c", .25 + w * .4);
        }
    });
}};

/* ---------- Вор: капюшон, шарф, кинжал обратным хватом ---------- */
KIND.thief = {h:22, r:7, draw(m, rig, s, dt){
    const p = m.to(m.biped(dt, s, {hunch:.24}), 18, dt), t = m.t;
    const run = m.run;

    m.scarf = m.scarf || new Cloth(1, 6, (q, r) => [-r * 1.5, r * 1], {stiff:.05, damp:.85, wind:.14, speed:4});

    const g = m.scarf.step(dt, [p.hx - 2 + p.lean * 6, p.hy - 5], clamp(-m.vx * .011, -1.1, 1.1), -.12 * m.move, t);

    m.frame(rig, p, {
        leg:M.night, shoe:shoe(M.leather, .5), shoeFar:shoe(M.leather, .25), thick:1.2, neckX:1.2, neckY:.6,
        behind:() => {
            if(s.stolen){
                /* мешок с твоим золотом */
                rig.next();
                rig.ball(p.hx - 5.4, p.hy - 4.6 + Math.abs(Math.sin(m.phase)) * m.move, 4, 4, M.leather);
                rig.dot(p.hx - 6, p.hy - 6, M.gold, .9, 2);
            }
            rig.next();
            rig.tube(Array.from(g), 1.3, .7, M.crimson);
        },
        farArm:() => arm(rig, -3, -9.6, mix(p.fx, -6.4, run), mix(p.fy, -10, run), M.night, {hand:M.leather, thick:1.2, palm:1.4, bend:-1}),
        torso:() => {
            rig.poly([-3.4, -11, 3.4, -11, 4, -8, 3, -4.6, -3, -4.6, -4, -8], M.night, {v:.5, cyl:[0, 4.2]});
            box(rig, -3.4, -6.4, 6.8, 1.4, M.leather, .5);
            rig.dot(1, -6, M.gold, .9);
            rig.next();
            rig.ball(0, -10.6, 4.6, 1.6, M.crimson);
        },
        head:() => {
            rig.next();
            rig.stamp(HEAD.hood, palette(M.night), 5, 9.8);
            rig.next(R.F_FLAT);
            rig.poly([-1.8, -3, 5, -3, 4, -.2, -1.2, -.2], M.crimson, {v:.5});
            eyes(rig, [-.6, 2.8], L.yellow, -5.2, {hurt:m.ouch < .25, h:1.5, blink:t % 2.9 < .1});
        },
        nearArm:() => {
            const near = s.dist < 60 && !s.stolen ? 1 : 0;
            const nx = mix(p.nx, 7.6, near), ny = mix(p.ny, -9.6 + Math.sin(t * 14) * near, near);

            arm(rig, 3, -9.6, nx, ny, M.night, {hand:M.leather, thick:1.3, palm:1.4});
            rig.push(nx, ny, mix(2.5, -.4, near) - p.lean);
            rig.next();
            rig.poly([1, -1, 6, -.8, 8.4, .4, 6, 1.1, 1, 1], M.steel, {v:.65, bevel:.9});
            rig.next();
            box(rig, .4, -1.8, 1.1, 3.6, M.gold, .6);
            rig.pop();
        }
    });
}};

/* ---------- Золотой гоблин: мешок больше его самого ---------- */
KIND.goblin = {h:22, r:8, draw(m, rig, s, dt){
    const p = m.to(m.biped(dt, s, {hunch:.2}), 18, dt), t = m.t;
    const bounce = Math.abs(Math.sin(m.phase)) * m.move;

    m.frame(rig, p, {
        leg:M.goblin, shoe:shoe(M.leather, .5), shoeFar:shoe(M.leather, .25), thick:1.2, neckX:1.4, neckY:1,
        behind:() => {
            rig.push(p.hx - 5.4, p.hy - 5.6 + bounce * 1.6, m.sway.x * .3, 1 + bounce * .05, 1 - bounce * .07);
            rig.next();
            rig.ball(0, 0, 6, 5.8, M.leather);
            rig.next();
            rig.poly([-1.6, -5, 1.6, -5, 2.8, -7.6, -2.8, -7.6], M.leather, {v:.65});
            for(let i = 0; i < 4; i++)rig.ball(-2.4 + i * 1.6, -7.4 - (i % 2), 1.3, 1.1, M.gold);
            rig.next(R.F_FLAT);
            rig.line(-2, -1, 2, -1, M.gold, .9);
            rig.line(0, -3, 0, 2, M.gold, .9);
            rig.pop();
            for(let i = 0; i < 2; i++){
                const q = (t * 1.3 + i * .5) % 1;

                if(m.move > .3)rig.ball(p.hx - 9 - q * 7, p.hy - 8 + q * q * 13, 1, 1, M.gold);
            }
        },
        farArm:() => arm(rig, -3, -9.6, -5, -12.4 + bounce, M.goblin, {hand:M.goblin, thick:1.1, palm:1.4, bend:-1}),
        torso:() => {
            rig.poly([-3.2, -10.6, 3.2, -10.6, 3.8, -8, 3, -4.6, -3, -4.6, -3.8, -8], M.leather, {v:.55, cyl:[0, 4]});
            box(rig, -3.2, -6.4, 6.4, 1.4, M.gold, .6);
        },
        head:() => {
            const ear = m.sway.x * .5 + Math.sin(t * 4) * .06;

            for(const [x, a, v] of [[2.4, PI - .5 - ear, .3], [-3.4, ear + .18, .55]]){
                rig.push(x, -5, a);
                rig.next();
                rig.poly([1, -1.8, -4, -3.4, -8.4, -2.6, -4.6, .8, 1, 1.6], M.goblin, {v, bevel:.8});
                rig.pop();
            }
            rig.next();
            rig.stamp(HEAD.goblin, palette(M.goblin), 5.4, 8.6);
            rig.next();
            rig.limb(4.6, -3, 1.5, 8, -2, 1, M.goblin);
            eyes(rig, [-1.4, 2.8], L.yellow, -5.6, {hurt:m.ouch < .25, h:2.4});
            rig.next(R.F_FLAT);
            if(m.ouch >= .25){
                box(rig, -.4, -5, .9, 1.6, M.dark, .3);
                box(rig, 3.8, -5, .9, 1.6, M.dark, .3);
            }
            rig.poly([-1, -2, 5, -2.4, 3.4, -.2, .4, -.2], M.dark, {v:.4});
            for(let i = 0; i < 3; i++)rig.dot(.4 + i * 1.5, -1.4, M.bone, .95);
        },
        nearArm:() => {
            arm(rig, 3, -9.6, p.nx, p.ny, M.goblin, {hand:M.goblin, thick:1.2, palm:1.4});
            rig.next();
            rig.ball(p.nx + 1.4, p.ny - 1.6, 1.7, 1.7, M.gold);
        }
    });
}};

/* ---------- Мимик: сундук, у которого отросли ноги ---------- */
KIND.mimic = {h:20, r:10, draw(m, rig, s, dt){
    m.wake = m.wake === undefined ? (s.awake ? 1 : 0) : m.wake + ((s.awake ? 1 : 0) - m.wake) * (1 - Math.exp(-dt * 9));

    const k = m.wake, w = ease.out(m.wind), t = m.t;
    const lunge = s.rush > 0 || m.strike < .22 ? 1 : 0;
    const chomp = Math.abs(Math.sin(t * 7)) * m.move * .5;
    const hop = Math.abs(Math.sin(m.phase * .5)) * m.move * k;
    const p = m.to({
        open:k * (.32 + chomp + w * .7 + lunge * .25 + (Math.sin(t * 2) * .05)), x:-w * 2 + lunge * 3.4 - (m.ouch < .22 ? 2 : 0),
        y:-k * 4 - hop * 4 + w * 1.6, lean:(-w * .16 + lunge * .22 + clamp(m.vx / 90, -1, 1) * .1) * k
    }, lunge ? 36 : 17, dt);

    if(k > .1)for(const [x, off, v] of [[-4.6, PI, .25], [4.4, 0, .5]]){
        const g = X.gait(m.phase + off, m.move, m.run, 1);
        const j = R.ik(x + p.x, p.y - 1, x + g.ax * .7, g.ay - 1, 3.2, 3.2, 1);

        rig.next();
        rig.limb(x + p.x, p.y - 1, 1.5, j[0], j[1], 1.2, M.tongue);
        rig.limb(j[0], j[1], 1.2, j[2], j[3], .9, M.tongue);
        rig.push(j[2], j[3] + 1, 0);
        rig.next();
        claw(M.tongue, v)(rig);
        rig.pop();
    }

    rig.push(p.x, p.y, p.lean);

    /* пасть и язык */
    if(k > .05){
        rig.next();
        rig.poly([-7.4, -8, 7.4, -8, 7, -11 - p.open * 5, -7, -10 - p.open * 3], M.dark, {v:.4});
        if(p.open > .25){
            const q = [];

            for(let i = 0; i < 6; i++)q.push(1 + i * (1.4 + w * .8 + lunge), -8.6 - Math.sin(i * .6) * 1.6 + Math.sin(t * 6 - i * .8) * i * .3 + i * i * .16);
            rig.next();
            rig.tube(q, 1.9, 1.1, M.tongue);
        }
        rig.next(R.F_FLAT);
        rig.ball(-2.6, -10.4 - p.open * 1.6, 1.8 * Math.min(1, p.open * 3), 1.8 * Math.min(1, p.open * 3), L.yellow);
        box(rig, -2.4, -11.4 - p.open * 1.6, .9, 2 * Math.min(1, p.open * 3), M.dark, .3);
    }

    /* короб */
    rig.next();
    rig.poly([-8, -8.6, 8, -8.6, 7.4, 0, -7.4, 0], M.wood, {v:.5, bevel:1});
    for(let i = 0; i < 3; i++)rig.line(-7.4, -6.4 + i * 2.2, 7.4, -6.4 + i * 2.2, M.wood, .28);
    rig.next();
    box(rig, -7, -8.6, 2, 8.6, M.gold, .5);
    box(rig, 5, -8.6, 2, 8.6, M.gold, .55);
    if(k > .1)for(let i = 0; i < 7; i++)rig.poly([-6.6 + i * 2, -8.4, -5.6 + i * 2, -11 * 1 + .4, -4.6 + i * 2, -8.4], M.bone, {v:.85});

    /* крышка на петле сзади */
    rig.push(-7.6, -8.8, -p.open * .85);
    rig.next();
    rig.poly([-.4, 0, 0, -3, 2.4, -5, 12.8, -5, 15.2, -3, 15.6, 0], M.wood, {v:.62, bevel:1.4});
    rig.next();
    box(rig, .8, -4.4, 2, 4.4, M.gold, .55);
    box(rig, 12.4, -4.4, 2, 4.4, M.gold, .65);
    rig.line(0, -.6, 15.2, -.6, M.gold, .7);
    if(k > .1)for(let i = 0; i < 7; i++)rig.poly([1 + i * 2, 0, 2 + i * 2, 2.6, 3 + i * 2, 0], M.bone, {v:.95});
    rig.next();
    box(rig, 6.4, -1.8, 2.8, 3.4, M.gold, .85);
    rig.dot(7.6, -.4, M.dark, .3);
    rig.pop();
    rig.pop();
}};

root.ArtsBackMobModels = {KIND, Mob, crescent};

if(typeof module === "object" && module && module.exports)module.exports = root.ArtsBackMobModels;

})(typeof window !== "undefined" ? window : globalThis);
