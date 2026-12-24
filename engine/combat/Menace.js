/* ============================================================
   ARTSBACK ENGINE II — MENACE
   ------------------------------------------------------------------
   Сторона врага.

   · Живучесть: больше здоровья и брони, особенно у боссов. Один удар
     не снимает врагу всю полоску, а босса нельзя сжечь за пару секунд:
     урон сверх темпа гасится, пока он не открылся после атаки.
   · Приёмы: у каждой породы свой набор — двойные когти, прыжок,
     рывок щитом, залпы, гейзеры, кинжал. Мобы бьют по очереди (жетоны).
   · Боссы дерутся связками: выпады, взмахи, прыжки, лучи, кольца
     с проходом, ударные волны. На трёх порогах здоровья — быстрее.
   · Любой удар виден заранее, и на каждый есть ответ:
     уклонение, прыжок, блок или парирование.
   ============================================================ */
;(function menace025(){

"use strict";

const C = {
    tough:[1.6, 1.8, 2.05, 2.3, 2.6],          /* множитель здоровья мобов по регионам */
    boss:[.95, 1.1, 1.25, 1.35, 1.4],         /* и боссов */
    armor:[.1, .13, .16, .19, .22],
    bossArmor:[.08, .1, .12, .13, .14],
    pace:[.03, .028, .026, .024, .021],       /* доля здоровья босса в секунду без сопротивления */
    blows:[70, 78, 88, 98, 105],              /* босс рассчитан не больше чем на столько ударов меча рыцаря */
    burst:.07,
    leak:.016                                  /* запас и прирост для урона сверх темпа: сильная сборка всегда быстрее слабой */
};

const run = new WeakMap();                     /* сценарии приёмов: на самом враге их хранить нельзя (сохранение) */
const fx = [];
const rings = [];

const region = () => clamp(Math.round(Number(region07) || 0), 0, 4);
const top = () => castleMode08();
const chance = p => Math.random() < p;
const pick = list => list[Math.floor(Math.random() * list.length)];
const foe = e => e.type === "boss" ? BOSSES06[e.bossID06 || 0].name : e.variant06 ? VARIANTS06[e.variant06].name : ENEMY[e.type][0];
const bossCol = e => ["#ffb45a", "#8bff69", "#ff6233", "#88eaff", "#ce79ff"][e.bossID06 || 0];

/* ---------- живучесть ---------- */

function toughen(e){
    if(e.tough025 || e.dead || e.type === "dummy")return;

    const r = region(), boss = e.type === "boss";
    let k = boss ? C.boss[r] : C.tough[r];

    if(e.type === "small" || e.type === "bomber")k = 1 + (k - 1) * .5;

    e.tough025 = true;
    e.max = Math.max(1, Math.round(e.max * k));
    e.hp = Math.max(1, Math.round(e.hp * k));
    e.armor025 = (boss ? C.bossArmor : C.armor)[r] + (e.elite ? .12 : 0) + (e.variant06 === "guardian" ? .08 : 0);
    e.r025 = e.r;

    if(boss){
        /* пришёл со слабым мечом — бой длиннее, но не бесконечный */
        let blow = 0;

        try{ blow = Number(damage()) || 0; }catch(error){}

        const cap = Math.round(blow * C.blows[r]);

        if(blow > 0 && e.max > cap){
            e.hp = Math.max(1, Math.round(e.hp * cap / e.max));
            e.max = cap;
        }

        e.pool025 = C.burst;
    }else e.speed *= 1.1 + r * .02;
}

/* пока босс не открылся, лишний темп уходит в броню. Сюда приходит уже
   весь урон — меч, руны, реликвии, — поэтому лучшая сборка не сжигает
   босса за три секунды, но всё равно заметно быстрее слабой */
function limit(e, value){
    if(value <= 0 || e.dead)return value;

    toughen(e);

    const pool = Math.max(0, e.pool025 === undefined ? C.burst : e.pool025), leak = Math.max(0, e.leak025 === undefined ? C.leak : e.leak025);
    const pass = Math.min(value, pool * e.max), over = Math.min((value - pass) * .3, leak * e.max);

    e.pool025 = pool - pass / e.max;
    e.leak025 = leak - over / e.max;

    if(value > pass && !(e.clink025 > visualTime)){
        e.clink025 = visualTime + .28;
        burst(e.x, e.y - 14, "#dfe9ff", 7, 90);
        sound(1500, .06, "square", .015, 700);
    }

    return Math.max(1, Math.round(pass + over));
}

const hitBefore = hit;

hit = function(e, value, ...rest){
    if(!e || e.dead || e.type === "dummy" || mode !== "play")return hitBefore.call(this, e, value, ...rest);

    toughen(e);

    let v = (Number(value) || 0) * (1 - (e.armor025 || 0));

    if(e.type === "boss"){
        /* вторая фаза привыкает к любимому удару — но не до неуязвимости */
        if(e.resistant === (rest[0] || 0) && !(e.weak > 0))v *= 1.5;
    }else if(e.type !== "small" && e.type !== "bomber"){
        v = Math.min(v, e.max * (e.elite ? .34 : .5));
    }

    return hitBefore.call(this, e, Math.max(1, v), ...rest);
};

/* ---------- честный бой ---------- */

/* касание тела: само по себе одно сердце, с разгона — два */
const touch = e => e.rush > 0 ? 2 : 1;

/* солнечный щит обновлялся быстрее, чем начальный меч его снимал:
   теперь он тоньше и после пробоя долго не возвращается */
function shieldRule(e, dt){
    const now = Number(e.shield) || 0, had = Number(e.sun025) || 0;

    e.sunCD025 = Math.max(0, (e.sunCD025 || 0) - dt);

    if(now > had + .5 && e.sun025 !== undefined){
        if(e.sunCD025 > 0)e.shield = had;
        else{
            e.shield = Math.max(had, Math.min(now, Math.ceil(e.max * .028)));
            e.sunCD025 = 15;
        }
    }

    e.sun025 = Number(e.shield) || 0;
}

/* сквозь босса не пройти: он расталкивает плечом. Рывок проносит */
function shoulder(e, dt){
    if(!top() || e.z025 > 3 || player.dash > 0 || player.jump > 0)return;

    const dx = player.x - e.x, dy = player.y - e.y, d = Math.hypot(dx, dy) || 1, r = (e.r025 || e.r || 20) + 9;

    if(d >= r)return;

    const s = Math.min(r - d, 230 * dt);

    player.x = clamp(player.x + dx / d * s, 14, worldW - 14);
    player.y = clamp(player.y + dy / d * s, 14, worldH - 14);
}

const hurtBefore = hurt;

/* после удара есть миг, чтобы выйти из-под следующего */
hurt = function(){
    const before = player.hp, result = hurtBefore.apply(this, arguments);

    if(player.hp < before && player.hp > 0)player.inv = Math.max(player.inv, .95);

    return result;
};

/* ---------- сценарии ---------- */

/* script(e, [[через сколько, что сделать], ...]) — и пока он идёт, новых приёмов нет */
function script(e, steps, tick){
    run.set(e, {t:0, steps:steps.slice().sort((a, b) => a[0] - b[0]), tick:tick || null});
}

function busy(e){
    return run.has(e);
}

function stop(e){
    run.delete(e);
    e.z025 = 0;
    if(e.r025)e.r = e.r025;
}

function advance(e, dt){
    const s = run.get(e);

    if(!s)return;

    if(e.stun025 > 0 || e.freeze > 0){
        if(e.stun025 > 0)stop(e);
        return;
    }

    s.t += dt;
    if(s.tick)s.tick(s.t, dt);

    while(s.steps.length && s.steps[0][0] <= s.t){
        const next = s.steps.shift();

        next[1](s);
        if(run.get(e) !== s)return;
    }

    if(!s.steps.length && !(s.t < s.until))run.delete(e);
}

/* ---------- удары ---------- */

const aimAt = (e, lead) => Math.atan2(player.y + (player.vy || 0) * (lead || 0) - e.y, player.x + (player.vx || 0) * (lead || 0) - e.x);

const angleGap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

const airborne = () => player.jump > 0 || player.dash > 0;

function smash(e, amount){
    hurt(amount, foe(e));
}

/* взмах в конусе; reach меряется от центра врага */
function cone(e, a, reach, half, amount, col){
    fx.push({kind:"sweep", x:e.x, y:e.y, a, r:reach, half, col, t:0, life:.2});
    shake = Math.max(shake, e.type === "boss" ? 5 : 1.5);

    if(Math.hypot(player.x - e.x, player.y - e.y) < reach + 6 && angleGap(aimAt(e), a) < half + .12 && !(player.jump > 0))smash(e, amount);
}

/* волна по полу: перепрыгнуть, проскочить рывком или принять на блок */
function quake(e, max, v, col, delay){
    rings.push({x:e.x, y:e.y, r:14 - (delay || 0) * v, v, max, col, name:foe(e), hit:false});
}

/* кольцо снарядов с проходами */
function nova(e, n, speed, holes, a0, col){
    const base = a0 === undefined ? Math.random() * TAU : a0;

    for(let i = 0; i < n; i++){
        const a = i / n * TAU;
        let gap = false;

        for(let h = 0; h < holes; h++)if(angleGap(a, base + h / holes * TAU) < .3)gap = true;
        if(!gap)fireShot(e.x, e.y, a, speed, false, 1, col);
    }

    ring(e.x, e.y, 34, col, .3);
}

function beam(e, a, len, half, amount, col){
    fx.push({kind:"beam", x:e.x, y:e.y, a, r:len, half, col, t:0, life:.26});
    shake = Math.max(shake, 6);

    const dx = player.x - e.x, dy = player.y - e.y;
    const along = dx * Math.cos(a) + dy * Math.sin(a), off = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));

    if(along > 0 && along < len && off < half + 4 && !airborne())smash(e, amount);
}

/* предупреждение на полу; живёт life секунд, follow — цель ещё не закреплена */
function mark(o){
    fx.push(Object.assign({t:0, mark:true}, o));

    return o;
}

/* ---------- боссы: приёмы ---------- */

const B = {

    sweep(e, q){
        const w = .46 * q.k, a = {v:aimAt(e, .1)}, n = q.phase > 1 ? 3 : 2;
        const steps = [];

        e.warn = e.warnMax = w;

        for(let i = 0; i < n; i++){
            const t = i * (.34 * q.k + .14);
            const m = {};

            steps.push([t, () => {
                m.a = i ? aimAt(e, .12) : a.v;
                e.aim = m.a;
                if(i){
                    e.warn = e.warnMax = .34 * q.k;
                    e.vx += Math.cos(m.a) * 260;
                    e.vy += Math.sin(m.a) * 260;
                }
                mark({kind:"cone", e, a:m.a, r:78, half:.95, col:q.col, life:i ? .34 * q.k : w});
            }]);
            steps.push([t + (i ? .34 * q.k : w), () => cone(e, m.a, 78, .95, 2, q.col)]);
        }

        script(e, steps);

        return 1;
    },

    lunge(e, q){
        const n = 1 + q.phase, steps = [], w = .4 * q.k;

        for(let i = 0; i < n; i++){
            const t = i * (w + .36);

            steps.push([t, () => {
                e.aim = aimAt(e, .16);
                e.warn = e.warnMax = w;
                mark({kind:"lane", e, a:e.aim, r:132, half:15, col:q.col, life:w});
            }]);
            steps.push([t + w, () => {
                e.rush = .36;
                shake = Math.max(shake, 3);
                sound(190, .18, "sawtooth", .03, 60);
            }]);
        }

        steps.push([n * (w + .36), () => {}]);
        script(e, steps);

        return .9;
    },

    leap(e, q){
        const n = q.phase, steps = [], up = .5, fly = .56 * q.k + .12, one = up * q.k + fly + .34;
        const s = {on:false, x0:0, y0:0, x:0, y:0, t0:0};

        for(let i = 0; i < n; i++){
            const t = i * one;

            steps.push([t, () => { e.warn = e.warnMax = up * q.k; e.aim = aimAt(e); }]);
            steps.push([t + up * q.k, () => {
                s.on = true;
                s.x0 = e.x;
                s.y0 = e.y;
                s.t0 = t + up * q.k;
                s.lock = false;
                e.r = -60;
                burst(e.x, e.y, "#cfc4c8", 16, 110);
                sound(120, .3, "triangle", .04, 330);
                s.mark = mark({kind:"disc", x:player.x, y:player.y, r:50, col:q.col, life:fly});
            }]);
            steps.push([t + up * q.k + fly, () => {
                s.on = false;
                e.x = s.x;
                e.y = s.y;
                e.z025 = 0;
                e.r = e.r025;
                blast(e.x, e.y, 58, q.col);
                shake = Math.max(shake, 10);
                sound(60, .5, "sawtooth", .06, 26);
                burst(e.x, e.y, q.col, 26, 170);
                if(Math.hypot(player.x - e.x, player.y - e.y) < 50)smash(e, 2);
                quake(e, 175, 150, q.col);
                if(q.phase > 1)nova(e, 14, 128, 2, undefined, q.col);
            }]);
        }

        steps.push([n * one, () => {}]);
        script(e, steps, t => {
            if(!s.on)return;

            const k = clamp((t - s.t0) / fly, 0, 1);

            if(k < .62){
                s.x = clamp(player.x + (player.vx || 0) * .1, 26, worldW - 26);
                s.y = clamp(player.y + (player.vy || 0) * .1, 34, worldH - 26);
                s.mark.x = s.x;
                s.mark.y = s.y;
            }

            const m = k * k * (3 - 2 * k);

            e.x = s.x0 + (s.x - s.x0) * m;
            e.y = s.y0 + (s.y - s.y0) * m;
            e.vx = e.vy = 0;
            e.z025 = Math.sin(Math.PI * Math.pow(k, .8)) * 92;
        });

        return 1.2;
    },

    nova(e, q){
        const n = q.phase + 1, steps = [], w = .55 * q.k;
        let a = aimAt(e);

        e.warn = e.warnMax = w;

        for(let i = 0; i < n; i++)steps.push([w + i * .42, () => {
            nova(e, 26, q.phase > 1 ? 142 : 122, q.phase > 2 ? 1 : 2, a, q.col);
            a += .85 * (chance(.5) ? 1 : -1);
            e.attackIndex++;
        }]);

        steps.push([w + n * .42, () => {}]);
        script(e, steps);

        return .8;
    },

    rain(e, q){
        const n = 4 + q.phase * 2, steps = [], w = .4 * q.k;

        e.warn = e.warnMax = w;
        for(let i = 0; i < n; i++)steps.push([w + i * .24, () => {
            const lead = i % 3 === 2 ? .55 : .12;

            danger06(player.x + (player.vx || 0) * lead, player.y + (player.vy || 0) * lead, 27, .62, q.col, ["regent", "poison", "fire", "ice", "void"][q.id], 1);
        }]);
        steps.push([w + n * .24 + .3, () => {}]);
        script(e, steps);

        return .5;
    },

    lances(e, q){
        const n = 3 + q.phase * 2, steps = [], w = .5 * q.k;

        e.aim = aimAt(e);
        e.warn = e.warnMax = w;
        mark({kind:"lane", e, a:e.aim, r:260, half:3, col:q.col, life:w});
        for(let i = 0; i < n; i++)steps.push([w + i * .15, () => {
            const a = aimAt(e, i % 2 ? .28 : 0);

            fireShot(e.x, e.y - 6, a, 232, false, 1, q.col);
            if(q.phase > 1 && i % 3 === 0)for(const d of [-.3, .3])fireShot(e.x, e.y - 6, a + d, 190, false, 1, q.col);
            sound(900, .05, "triangle", .02, 500);
        }]);
        steps.push([w + n * .15 + .1, () => {}]);
        script(e, steps);

        return .7;
    },

    beams(e, q){
        const arms = q.phase > 1 ? 6 : 4, sets = q.phase + 1, steps = [], w = .72 * q.k;
        const a0 = aimAt(e);

        for(let s = 0; s < sets; s++){
            const t = s * (w + .12), turn = a0 + s * Math.PI / arms;

            steps.push([t, () => {
                e.warn = e.warnMax = w;
                e.aim = turn;
                for(let i = 0; i < arms; i++)mark({kind:"lane", e, a:turn + i / arms * TAU, r:340, half:10, col:q.col, life:w});
            }]);
            steps.push([t + w, () => {
                sound(240, .3, "sawtooth", .05, 900);
                for(let i = 0; i < arms; i++)beam(e, turn + i / arms * TAU, 340, 10, 1, q.col);
            }]);
        }

        steps.push([sets * (w + .12), () => {}]);
        script(e, steps);

        return 1.1;
    },

    quake(e, q){
        const n = 1 + q.phase, steps = [], w = .5 * q.k;

        for(let i = 0; i < n; i++){
            const t = i * (w + .16);

            steps.push([t, () => { e.warn = e.warnMax = w; e.aim = aimAt(e); }]);
            steps.push([t + w, () => {
                shake = Math.max(shake, 8);
                blast(e.x, e.y, 34, q.col);
                sound(70, .4, "sawtooth", .05, 30);
                if(Math.hypot(player.x - e.x, player.y - e.y) < 34)smash(e, 2);
                quake(e, 260, 165, q.col);
            }]);
        }

        steps.push([n * (w + .16) + .1, () => {}]);
        script(e, steps);

        return 1;
    },

    /* исчезнуть и ударить со спины */
    blink(e, q){
        const w = .36 * q.k, n = q.phase, steps = [], one = w + .34;

        for(let i = 0; i < n; i++){
            const t = i * one, m = {};

            steps.push([t, () => {
                burst(e.x, e.y - 12, q.col, 22, 130);
                ring(e.x, e.y, 40, q.col, .3);

                const f = Math.cos(player.angle || 0) >= 0 ? 1 : -1;

                e.x = clamp(player.x - f * 46, 24, worldW - 24);
                e.y = clamp(player.y + (chance(.5) ? 12 : -12), 30, worldH - 24);
                burst(e.x, e.y - 12, q.col, 22, 130);
                sound(700, .18, "sine", .035, 180);
                m.a = aimAt(e);
                e.aim = m.a;
                e.warn = e.warnMax = w;
                mark({kind:"cone", e, a:m.a, r:70, half:1.05, col:q.col, life:w});
            }]);
            steps.push([t + w, () => cone(e, m.a, 70, 1.05, 2, q.col)]);
        }

        steps.push([n * one, () => {}]);
        script(e, steps);

        return .9;
    },

    brood(e, q){
        const w = .6 * q.k;

        e.warn = e.warnMax = w;
        script(e, [[w, () => {
            const have = enemies.filter(z => z.type === "small" && !z.dead).length;

            for(let i = 0; i < Math.min(2 + q.phase, 6 - have); i++){
                const a = i * 2.1, m = spawnEnemy("small", clamp(e.x + Math.cos(a) * 34, 20, worldW - 20), clamp(e.y + Math.sin(a) * 26, 30, worldH - 20));

                if(m)m.cd = .8;
            }
            nova(e, 12, 96, 2, undefined, q.col);
        }], [w + .2, () => {}]]);

        return .7;
    },

    pull(e, q){
        const w = .5 * q.k;

        e.warn = e.warnMax = w;
        script(e, [[w, () => {
            e.gravity06 = 1.5;
            ring(e.x, e.y, 150, q.col, .7);
        }], [w + .7, () => { e.warn = e.warnMax = .7; mark({kind:"disc", x:e.x, y:e.y, r:74, col:q.col, life:.7}); }], [w + 1.4, () => {
            blast(e.x, e.y, 78, q.col);
            shake = Math.max(shake, 10);
            if(Math.hypot(player.x - e.x, player.y - e.y) < 74)smash(e, 2);
            quake(e, 280, 190, q.col);
        }], [w + 1.6, () => {}]]);

        return 1.1;
    }
};

/* колода приёмов: [ближний бой, издали, со второй фазы] */
const DECK = [
    {near:["sweep", "quake"], far:["lunge", "beams", "rain"], late:["leap", "nova"]},
    {near:["sweep", "brood"], far:["rain", "nova", "leap"], late:["quake", "lunge"]},
    {near:["sweep", "quake"], far:["leap", "lunge", "lances"], late:["rain", "beams"]},
    {near:["blink", "sweep"], far:["lances", "nova", "rain"], late:["beams", "blink"]},
    {near:["pull", "sweep", "quake"], far:["beams", "leap", "nova"], late:["blink", "lances", "lunge"]}
];

function direct(e){
    const id = clamp(e.bossID06 || 0, 0, 4), deck = DECK[id];
    const life = e.hp / e.max, phase = life < .28 ? 3 : life < .6 ? 2 : 1;
    const d = distance(e, player);

    let list = (d < 84 ? deck.near.concat(deck.near, deck.far) : deck.far.concat(deck.far, deck.near.slice(1)));

    if(phase > 1)list = list.concat(deck.late, deck.late);
    list = list.filter(n => n !== e.last025);

    const name = pick(list);

    e.last025 = name;
    e.action = "m025";
    e.radius = 0;
    e.tx = e.x;
    e.ty = e.y;

    const weak = B[name](e, {id, phase, col:bossCol(e), k:[1, .84, .7][phase - 1] * (1 - region() * .025)});

    /* первый правитель даёт отдышаться, последний — нет */
    e.rest025 = [1.05, .72, .5][phase - 1] * [1.35, 1.15, 1.05, 1, .95][region()];
    e.open025 = weak;
}

/* ---------- мобы: приёмы ---------- */

/* сколько врагов замахиваются сразу */
const tokens = () => 2 + (region() > 1 ? 1 : 0);
const winding = () => enemies.reduce((n, e) => n + (!e.dead && e.type !== "boss" && e.warn > 0 ? 1 : 0), 0);

/* вид сбоку: чем ударить; null — подождать, undefined — прежняя логика */
function think(e, dx, dy, d, dir){
    if(e.type === "boss" || e.stun025 > 0)return null;

    if(e.chain025){
        const c = e.chain025;

        e.chain025 = null;

        return Math.abs(dx) < (c.reach || 160) ? c : null;
    }

    const ax = Math.abs(dx), ay = Math.abs(dy), v = e.variant06;
    const fast = 1 - region() * .04;
    const go = (kind, delay, cooldown, more) => {
        if(winding() >= tokens() && kind !== "boom"){
            e.cd = .18 + Math.random() * .2;

            return null;
        }

        return Object.assign({kind, delay:delay * fast, cooldown:cooldown * fast}, more);
    };

    switch(e.type){

        case "crawler":
            if(ay > 46)return null;
            if(v === "guardian")return ax < 44 ? go("slash", .44, 1.5) : ax < 120 && chance(.5) ? go("rush", .5, 2.2, {reach:85}) : null;
            if(v === "phantom")return ax < 48 ? go("swipe", .3, 1.3) : ax < 150 ? go("leap", .36, 2) : null;
            if(v === "hound")return ax < 40 ? go("swipe", .24, 1.1) : ax < 165 ? chance(.5) ? go("leap", .3, 1.6) : go("rush", .3, 1.7) : null;

            return ax < 42 ? go("swipe", .34, 1.4) : ax < 150 ? chance(.45) ? go("leap", .42, 1.9) : go("rush", .42, 1.9) : null;

        case "small":
            return ax < 110 && ay < 50 ? go("leap", .34, 1.7) : null;

        case "split":
            return ax < 130 && ay < 60 ? go("slam", .5, 2.3) : null;

        case "mimic":
            return ax < 46 ? go("swipe", .3, 1.2) : ax < 150 && ay < 50 ? go(chance(.5) ? "leap" : "rush", .36, 1.7) : null;

        case "archer":
            if(ax < 40 && ay < 30 && v !== "spitter")return go("slash", .3, 1.4);
            if(v === "spitter")return go(chance(.5) ? "lob" : "shoot", .55, 1.9);
            if(v === "hunter")return go(pick(["snipe", "burst", "spikes"]), .5, 1.8);

            return go(pick(["shoot", "snipe", "burst"]), .5, 1.9);

        case "bomber":
            if(v === "imp")return ax < 220 ? go("lob", .4, 2) : null;

            return ax < 44 && ay < 34 ? go("boom", .62, 9) : null;

        case "summoner":
            if(v === "cultist")return go(chance(.6) ? "runes" : "summon", .62, 2.6);

            return enemies.filter(z => z.type === "small" && !z.dead).length > 3 || chance(.5) ? go("orbs", .55, 2.4) : go("summon", .66, 3.2);

        case "thief":
            return v !== "goblin" && ax < 60 && ay < 30 && !(e.stolen > 0) ? go("stab", .28, 1.7) : null;
    }

    return undefined;
}

const near = (e, reach, high) => {
    const dx = (player.x - e.x) * (e.direction07 || 1);

    return dx > -12 && dx < reach && Math.abs(player.y - e.y) < (high || 34);
};

const S = {

    swipe(e){
        e.vx = e.direction07 * 120;
        fx.push({kind:"claw", x:e.x + e.direction07 * 18, y:e.y - 11, dir:e.direction07, col:"#ffd9a0", t:0, life:.14});
        if(near(e, 40))smash(e, 1);
        /* второй удар лапой почти сразу */
        if(!e.combo025 && chance(.65)){
            e.combo025 = 1;
            e.chain025 = {kind:"swipe", delay:.22, cooldown:1.4, reach:60};
        }else e.combo025 = 0;
    },

    slash(e){
        e.vx = e.direction07 * 150;
        fx.push({kind:"claw", x:e.x + e.direction07 * 22, y:e.y - 11, dir:e.direction07, col:"#ffffff", t:0, life:.16});
        if(near(e, 50))smash(e, e.elite ? 2 : 1);
        if(!e.combo025 && e.variant06 === "guardian"){
            e.combo025 = 1;
            e.chain025 = {kind:"slash", delay:.3, cooldown:1.5, reach:80};
        }else e.combo025 = 0;
    },

    stab(e){
        e.rush = .16;
        e.vx = e.direction07 * 330;
        if(near(e, 58))smash(e, 1);
    },

    rush(e){
        e.rush = .32;
        e.vx = e.direction07 * 325;
    },

    leap(e){
        const dx = clamp(player.x + (player.vx || 0) * .22 - e.x, -170, 170), t = .52;

        e.rush = t;
        e.vx = dx / t;
        e.vy = -GRAV07 * t / 2;
        burst(e.x, e.y, "#c9b3a4", 6, 50);
    },

    slam(e){
        S.leap(e);
        e.land025 = true;
    },

    shoot(e){
        const n = e.elite ? 5 : 3, col = e.variant06 === "spitter" ? "#a4e75f" : e.variant06 === "hunter" ? "#82eaff" : "#ff6877";

        for(let i = 0; i < n; i++)fireShot(e.x, e.y - 8, e.aim + (i - (n - 1) / 2) * .15, 172 + depth * 6, false, 1, col);
    },

    snipe(e){
        fireShot(e.x, e.y - 8, Math.atan2(player.y - e.y + (player.vy || 0) * .1, player.x - e.x + (player.vx || 0) * .3), 262 + depth * 6, false, 1, e.variant06 === "hunter" ? "#c8f6ff" : "#ffd98a");
    },

    burst(e){
        const col = e.variant06 === "hunter" ? "#82eaff" : "#ff6877";

        for(let i = 0; i < 3; i++)later(e, i * .16, () => {
            fireShot(e.x, e.y - 8, aimAt(e, .15), 205 + depth * 5, false, 1, col);
            sound(620, .05, "triangle", .015, 300);
        });
    },

    /* навесом под ноги */
    lob(e){
        const imp = e.variant06 === "imp", col = imp ? "#ff7a35" : "#a4e75f";

        for(let i = 0; i < 3; i++){
            const x = player.x + (player.vx || 0) * .35 + (i - 1) * 44;

            fx.push({kind:"lob", x:e.x, y:e.y - 14, x1:x, y1:floorAt07(x, player.y), col, t:0, life:.62 + i * .1});
            danger06(x, floorAt07(x, player.y), 20, .62 + i * .1, col, imp ? "fire" : "poison", 1);
        }
    },

    spikes(e){
        const dir = e.direction07;

        for(let i = 1; i <= 5; i++){
            const x = e.x + dir * (26 + i * 34);

            danger06(x, floorAt07(x, e.y), 17, .3 + i * .12, "#82eaff", "ice", 1);
        }
    },

    runes(e){
        for(let i = -1; i <= 1; i++){
            const x = player.x + i * 58 + (player.vx || 0) * .2;

            danger06(x, floorAt07(x, player.y), 24, .74 + Math.abs(i) * .16, "#fd6487", "void", 1);
        }
        ring(e.x, e.y, 34, "#fd6487", .4);
    },

    orbs(e){
        for(let i = 0; i < 4; i++)later(e, i * .2, () => fireShot(e.x, e.y - 20, aimAt(e) + Math.sin(i * 2.4) * .35, 128 + i * 16, false, 1, "#cb92f4"));
        ring(e.x, e.y, 26, "#cb92f4", .3);
    },

    boom(e){
        blast(e.x, e.y, 56, "#ffa15c");
        shake = Math.max(shake, 7);
        burst(e.x, e.y - 8, "#ffcf6a", 26, 160);
        if(Math.hypot(player.x - e.x, player.y - e.y) < 54)smash(e, 2);
        kill(e);
    }
};

/* отложенные выстрелы моба */
const queue = [];

function later(e, t, fn){
    if(t <= 0)return fn();
    queue.push({e, t, fn});
}

const attackBefore = enemyAttack07;

enemyAttack07 = function(e){
    const fn = e && e.attackKind07 !== "boss" && S[e.attackKind07];

    if(!fn)return attackBefore.apply(this, arguments);
    if(e.stun025 > 0)return;

    fn(e);
};

/* ---------- замок, вид сверху: мобы и боссы ---------- */

const T = {
    swipe:{w:.32, far:46, cool:1.3, cone:[46, .9, 1]},
    slash:{w:.42, far:58, cool:1.6, cone:[56, 1, 1]},
    boom:{w:.62, far:42, cool:9},
    burst:{w:.45, far:300, cool:2},
    snipe:{w:.55, far:300, cool:2},
    orbs:{w:.55, far:300, cool:2.6},
    lob:{w:.45, far:260, cool:2.2},
    pounce:{w:.4, far:150, cool:2},
    fan:{w:.4, far:300, cool:2}
};

function scheme(e, d){
    const v = e.variant06;

    switch(e.type){
        case "crawler":
            if(d < 44)return v === "guardian" ? "slash" : "swipe";
            return d > 60 && d < 150 && (v === "hound" || v === "phantom" || chance(.4)) ? "pounce" : null;
        case "mimic": return d < 46 ? "swipe" : d < 150 ? "pounce" : null;
        case "small":
        case "split": return d < 120 && d > 24 ? "pounce" : null;
        case "archer": return v === "spitter" ? pick(["lob", "fan"]) : pick(["burst", "snipe", "fan"]);
        case "bomber": return v === "imp" ? "lob" : d < 42 ? "boom" : null;
        case "summoner": return chance(.55) ? v === "cultist" ? "lob" : "orbs" : null;
    }

    return null;
}

function plan(e){
    const d = distance(e, player), name = scheme(e, d);

    if(!name)return;

    if(winding() >= tokens() + 1){
        e.cd = .2 + Math.random() * .2;

        return;
    }

    const m = T[name], fast = 1 - region() * .04;

    e.action = "m025";
    e.move025 = name;
    e.aim = aimAt(e, .16);
    e.warn = e.warnMax = m.w * fast;
    e.cd = m.cool * fast;
    e.radius = 0;
    e.tx = e.x;
    e.ty = e.y;
    e.attackKind07 = "";

    if(m.cone)mark({kind:"cone", e, a:e.aim, r:m.cone[0], half:m.cone[1], col:"#ff6a5c", life:e.warn});
    if(name === "pounce")mark({kind:"lane", e, a:e.aim, r:Math.min(120, d + 24), half:9, col:"#ff6a5c", life:e.warn});
    if(name === "snipe" || name === "burst")mark({kind:"lane", e, a:e.aim, r:190, half:2, col:"#ff9a80", life:e.warn});
    if(name === "boom")mark({kind:"disc", x:e.x, y:e.y, e, r:52, col:"#ffa15c", life:e.warn});
}

function perform(e){
    const name = e.move025, m = T[name], shot = e.variant06 === "hunter" ? "#82eaff" : e.variant06 === "spitter" ? "#a4e75f" : "#ff6877";

    e.move025 = null;
    e.action = "";

    if(m.cone)return cone(e, e.aim, m.cone[0], m.cone[1], m.cone[2] + (e.elite ? 1 : 0), "#ffd9a0");
    if(name === "boom")return S.boom(e);
    if(name === "pounce"){ e.rush = e.type === "crawler" ? .42 : .34; return; }
    if(name === "snipe")return fireShot(e.x, e.y, aimAt(e, .3), 250 + depth * 5, false, 1, "#ffd98a");

    if(name === "fan"){
        const n = e.elite ? 5 : 3;

        for(let i = 0; i < n; i++)fireShot(e.x, e.y, e.aim + (i - (n - 1) / 2) * .2, 160 + depth * 5, false, 1, shot);
        return;
    }

    if(name === "burst")for(let i = 0; i < 3; i++)later(e, i * .15, () => fireShot(e.x, e.y, aimAt(e, .15), 195 + depth * 5, false, 1, shot));
    if(name === "orbs")for(let i = 0; i < 4; i++)later(e, i * .18, () => fireShot(e.x, e.y, aimAt(e) + Math.sin(i * 2.4) * .4, 122 + i * 16, false, 1, "#cb92f4"));

    if(name === "lob"){
        const col = e.type === "summoner" ? "#fd6487" : e.variant06 === "imp" ? "#ff7a35" : "#a4e75f", kind = e.type === "summoner" ? "void" : e.variant06 === "imp" ? "fire" : "poison";

        for(let i = 0; i < 3; i++){
            const a = i * TAU / 3 + gameTime, r = i ? 46 : 0;

            danger06(player.x + (player.vx || 0) * .25 + Math.cos(a) * r, player.y + (player.vy || 0) * .25 + Math.sin(a) * r, 22, .66 + i * .12, col, kind, 1);
        }
    }
}

const enemiesBefore = updateEnemies;

updateEnemies = function(dt){
    const calm = !training && !home07;

    if(calm)for(const e of enemies){
        if(e.dead || e.freeze > 0 || e.type === "dummy" || e.awake === false)continue;

        toughen(e);

        if(e.stun025 > 0)continue;

        if(e.type === "boss"){
            if(e.finale024 || e.hold025)continue;

            if(busy(e)){
                e.cd = Math.max(e.cd, dt + .05);
                e.specialCD06 = Math.max(e.specialCD06 || 0, dt + .4);
            }else if(e.open025 !== undefined && e.rest025){
                /* связка кончилась: окно для ответа */
                e.weak = Math.max(e.weak || 0, e.open025);
                e.cd = e.rest025;
                e.rest025 = 0;
            }else if(e.cd <= dt && !(e.warn > 0) && !(e.rush > 0) && chance(.86)){
                direct(e);
                e.cd = Math.max(e.cd, dt + .05);
            }
        }else if(e.cd <= dt && !(e.warn > 0) && !(e.rush > 0))plan(e);
    }

    const result = enemiesBefore.apply(this, arguments);

    if(!calm || mode !== "play")return result;

    for(const e of enemies){
        if(e.dead)continue;

        if(e.move025 && !(e.warn > 0)){
            if(e.stun025 > 0)e.move025 = null;
            else perform(e);
        }

        if(mode !== "play")return result;
    }

    return result;
};

/* ---------- такт ---------- */

const updateBefore = update;

update = function(dt){
    const live = mode === "play" && !home07 && !training && player && player.hp > 0;

    if(live)for(const e of enemies)toughen(e);

    const result = updateBefore.apply(this, arguments);

    if(!live || mode !== "play" || !(dt > 0)){
        if(!live){
            fx.length = rings.length = queue.length = 0;
        }

        return result;
    }

    const step = perfect06 > 0 ? dt * .36 : dt;

    for(const e of enemies){
        if(e.dead)continue;

        if(e.type === "boss"){
            const open = e.weak > 0;

            e.pool025 = Math.min(C.burst * (open ? 1.7 : 1), (e.pool025 || 0) + C.pace[region()] * (open ? 2.1 : 1) * step);
            e.leak025 = Math.min(C.leak, (e.leak025 === undefined ? C.leak : e.leak025) + C.leak * (open ? 1.6 : 1) * step);
            shieldRule(e, step);
            shoulder(e, step);
            advance(e, step);
            if(!busy(e) && e.r025 && e.r !== e.r025)stop(e);
        }

        /* прыжок слизня кончается шлепком о землю */
        if(e.land025 && !top() && e.ground07 && !(e.rush > .42)){
            e.land025 = false;
            e.rush = 0;
            e.vx = 0;
            ring(e.x, e.y, 34, "#a6f07a", .3);
            burst(e.x, e.y, "#a6f07a", 12, 90);
            shake = Math.max(shake, 2.5);
            if(Math.abs(player.x - e.x) < 38 && Math.abs(player.y - e.y) < 14)smash(e, 1);
        }

        if(e.chain025 && e.recovery07 > .06){
            e.recovery07 = .06;
            e.cd = 0;
        }

        if(mode !== "play")return result;
    }

    /* не толпиться в одной точке */
    if(!top())for(let i = 0; i < enemies.length; i++)for(let j = i + 1; j < enemies.length; j++){
        const a = enemies[i], b = enemies[j], dx = a.x - b.x;

        if(a.dead || b.dead || a.type === "dummy" || b.type === "dummy" || Math.abs(dx) > 17 || Math.abs(a.y - b.y) > 10 || a.rush > 0 || b.rush > 0)continue;

        const push = (dx || (i % 2 ? 1 : -1)) > 0 ? 1 : -1;

        if(a.ground07)a.vx = (a.vx || 0) + push * step * 420;
        if(b.ground07)b.vx = (b.vx || 0) - push * step * 420;
    }

    for(let i = queue.length - 1; i >= 0; i--){
        const q = queue[i];

        q.t -= step;
        if(q.e.dead || q.e.stun025 > 0 || q.e.freeze > 0 || !enemies.includes(q.e))queue.splice(i, 1);
        else if(q.t <= 0){
            queue.splice(i, 1);
            q.fn();
        }
    }

    for(let i = rings.length - 1; i >= 0; i--){
        const q = rings[i];

        q.r += q.v * step;

        if(!q.hit && q.r > 0){
            const d = Math.hypot(player.x - q.x, player.y - q.y);

            if(Math.abs(d - q.r) < 7){
                q.hit = true;
                if(!airborne())hurt(1, q.name);
                if(mode !== "play")return result;
            }
        }

        if(q.r > q.max)rings.splice(i, 1);
    }

    for(let i = fx.length - 1; i >= 0; i--){
        fx[i].t += step;
        if(fx[i].t >= fx[i].life || fx[i].e && fx[i].e.dead || fx[i].mark && fx[i].e && fx[i].e.stun025 > 0)fx.splice(i, 1);
    }

    return result;
};

/* ---------- рисунок на полу ---------- */

const flat = (x, y) => project(x, y);

function shape(pts, col, alpha){
    c.globalAlpha = alpha;
    c.fillStyle = col;
    c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(Math.round(p.x), Math.round(p.y)) : c.moveTo(Math.round(p.x), Math.round(p.y)));
    c.closePath();
    c.fill();
}

/* пунктир из пикселей вдоль контура */
function dots(pts, col, alpha, shift){
    c.globalAlpha = alpha;
    c.fillStyle = col;

    let run = shift || 0;

    for(let i = 0; i < pts.length - 1; i++){
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y)));

        for(let k = 0; k < n; k++, run++)if(run % 7 < 4)c.fillRect(Math.round(a.x + (b.x - a.x) * k / n), Math.round(a.y + (b.y - a.y) * k / n), 1, 1);
    }
}

function sector(x, y, r0, r1, a, half, n){
    const pts = [];

    for(let i = 0; i <= n; i++){
        const q = a - half + i / n * half * 2;

        pts.push(flat(x + Math.cos(q) * r1, y + Math.sin(q) * r1));
    }

    if(r0 > 0)for(let i = n; i >= 0; i--){
        const q = a - half + i / n * half * 2;

        pts.push(flat(x + Math.cos(q) * r0, y + Math.sin(q) * r0));
    }else pts.push(flat(x, y));

    return pts;
}

function strip(x, y, a, r0, r1, half){
    const ca = Math.cos(a), sa = Math.sin(a);

    return [
        flat(x + ca * r0 - sa * half, y + sa * r0 + ca * half),
        flat(x + ca * r1 - sa * half, y + sa * r1 + ca * half),
        flat(x + ca * r1 + sa * half, y + sa * r1 - ca * half),
        flat(x + ca * r0 + sa * half, y + sa * r0 - ca * half)
    ];
}

const loop = pts => pts.concat([pts[0]]);

function paintFloor(){
    if(!fx.length && !rings.length)return;

    c.save();

    for(const q of fx){
        const p = clamp(q.t / q.life, 0, 1), shift = Math.floor(visualTime * 22);
        const x = q.e ? q.e.x : q.x, y = q.e ? q.e.y : q.y;
        const hot = p > .78 ? .3 : 0;

        if(q.kind === "cone"){
            const all = sector(x, y, 0, q.r, q.a, q.half, 12);

            shape(all, q.col, .14 + hot);
            shape(sector(x, y, 0, q.r * p, q.a, q.half, 12), q.col, .24);
            dots(loop(all), "#fff0c8", .8, shift);
        }else if(q.kind === "lane"){
            const all = strip(x, y, q.a, 12, q.r, q.half);

            shape(all, q.col, .13 + hot);
            shape(strip(x, y, q.a, 12, 12 + (q.r - 12) * p, q.half), q.col, .22);
            if(q.half > 4)dots(loop(all), "#fff0c8", .7, shift);
        }else if(q.kind === "disc"){
            const all = sector(x, y, 0, q.r, 0, Math.PI, 26).slice(0, -1);

            shape(all, q.col, .16 + hot);
            shape(sector(x, y, 0, q.r * p, 0, Math.PI, 26).slice(0, -1), q.col, .26);
            dots(loop(all), "#fff0c8", .9, shift);
        }else if(q.kind === "beam"){
            const k = 1 - p;

            shape(strip(x, y, q.a, 8, q.r, q.half * k), q.col, .85);
            shape(strip(x, y, q.a, 8, q.r, q.half * .45 * k), "#ffffff", .95);
        }else if(q.kind === "sweep"){
            const head = q.a - q.half + q.half * 2 * Math.min(1, p * 2.2), tail = q.a - q.half + q.half * 2 * Math.max(0, p * 1.8 - .8);

            if(head > tail){
                const mid = (head + tail) / 2, h = (head - tail) / 2;

                shape(sector(x, y, q.r * .62, q.r, mid, h, 9), q.col, .7 * (1 - p * .5));
                shape(sector(x, y, q.r * .86, q.r, mid, h, 9), "#ffffff", .9 * (1 - p * .6));
            }
        }
    }

    for(const q of rings){
        if(q.r <= 2)continue;

        const n = Math.max(20, Math.round(q.r * .9)), fade = 1 - q.r / q.max;

        for(let i = 0; i < n; i++){
            const a = i / n * TAU, s = flat(q.x + Math.cos(a) * q.r, q.y + Math.sin(a) * q.r);
            const h = 3 + Math.round((Math.sin(i * 5.1) + 1) * 3 * (.4 + fade));

            c.globalAlpha = .35 + fade * .55;
            c.fillStyle = q.col;
            c.fillRect(Math.round(s.x) - 1, Math.round(s.y) - h, 3, h);
            c.fillStyle = "#ffffff";
            c.fillRect(Math.round(s.x), Math.round(s.y) - h, 1, 2);
        }
    }

    c.restore();
}

/* приёмы вида сбоку — поверх врагов */
function paintSide(){
    c.save();

    for(const q of fx){
        const p = clamp(q.t / q.life, 0, 1);

        if(q.kind === "claw"){
            const s = flat(q.x, q.y);

            c.fillStyle = q.col;
            for(let k = 0; k < 3; k++)for(let i = 0; i < 9; i++){
                const f = i / 8, a = -1.2 + f * 2.2;

                if(f > p * 2.4 || f < p * 1.6 - .7)continue;
                c.globalAlpha = 1 - p * .5;
                c.fillRect(Math.round(s.x + q.dir * (Math.cos(a) * 15 - 8 + k * 4)), Math.round(s.y + Math.sin(a) * 13), 2, 2);
            }
        }else if(q.kind === "lob"){
            const x = q.x + (q.x1 - q.x) * p, y = q.y + (q.y1 - q.y) * p - Math.sin(Math.PI * p) * 58, s = flat(x, y);

            c.globalAlpha = 1;
            c.fillStyle = "#0b0912";
            c.fillRect(Math.round(s.x) - 4, Math.round(s.y) - 3, 8, 6);
            c.fillRect(Math.round(s.x) - 3, Math.round(s.y) - 4, 6, 8);
            c.fillStyle = q.col;
            c.fillRect(Math.round(s.x) - 3, Math.round(s.y) - 3, 6, 6);
            c.fillStyle = "#ffffff";
            c.fillRect(Math.round(s.x) - 2, Math.round(s.y) - 2, 2, 2);
        }
    }

    c.restore();
}

const warningsBefore = drawWarnings;

drawWarnings = function(){
    const result = warningsBefore.apply(this, arguments);

    try{ paintFloor(); }catch(error){ fx.length = 0; }

    return result;
};

const heroBefore = drawHero07;

drawHero07 = function(){
    const result = heroBefore.apply(this, arguments);

    if(!top() && fx.length)try{ paintSide(); }catch(error){ fx.length = 0; }

    return result;
};

window.ArtsBackMenace = {
    foe,
    touch,
    limit,
    version:"0.28",
    think,
    config:C,
    busy,
    stop,
    moves:B,
    cast(name, phase){
        const e = enemies.find(q => q.type === "boss" && !q.dead);

        if(!e || !B[name])return false;

        stop(e);
        e.action = "m025";
        e.radius = 0;
        e.open025 = B[name](e, {id:e.bossID06 || 0, phase:phase || 1, col:bossCol(e), k:1});
        e.rest025 = 1;

        return true;
    },
    report:() => ({fx:fx.length, rings:rings.length, queue:queue.length})
};

console.info("[MENACE 0.25] враги крепче, быстрее и хитрее");

})();
