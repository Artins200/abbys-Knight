/* ============================================================
   ARTSBACK ENGINE II — VALOR
   ------------------------------------------------------------------
   Бой со стороны рыцаря.

   · Замах: урон приходит не в момент щелчка, а вместе с клинком.
   · Блок (Shift): держит удар ценой выносливости. Сильные удары
     пробивают на одно сердце, пустая выносливость — сбитая стойка.
   · Парирование: блок в последний миг. Урона нет, время замирает,
     ближайший враг теряет равновесие, снаряды летят обратно.
   · Огонь, яд, шипы под ногами и пропасть блоком не остановить.
   ============================================================ */
;(function valor025(){

"use strict";

const E = window.ArtsBackEngine2;

if(!E)return;

const LEAD = .055;               /* от щелчка до касания */
const PERFECT = .17;             /* окно парирования */
const COST = 24;                 /* выносливость за блок */
const SOFT = /пропасть|время|яд|Яд|масло|шип|Шип|земля|корни|воде|облако|Разлом/;

const V = {
    guard:0,                     /* насколько поднят блок */
    held:0,                      /* сколько держится */
    broken:0,                    /* сбитая стойка */
    lead:0,                      /* до касания клинка */
    lastParry:0,
    parries:0,
    blocks:0
};

let striking = false;

const down = () => keys.ShiftLeft === true || keys.ShiftRight === true;

const hero = () => window.ArtsBackKnightBody?.hero;

/* ---------- удар с замахом ---------- */

const swordBefore = sword;

sword = function(...args){
    if(V.guard > 0 && !striking)return;
    if(V.lead > 0 && !striking)return;

    const plain = striking || !hero() || form011 || transforming011 ||
        player.swordCD > 0 || player.dash > 0 || player.jump > 0 || Number(skyStrike07) > 0;

    if(plain)return swordBefore.apply(this, args);

    /* сил нет — пусть прежняя проверка скажет об этом сама */
    let ready = true;

    try{
        ready = training || stamina011 >= activeSword011().cost;
    }catch(error){}

    if(!ready)return swordBefore.apply(this, args);

    V.lead = LEAD;
    hero().windup();
};

function release(){
    V.lead = 0;
    striking = true;

    try{
        sword();
    }finally{
        striking = false;
    }
}

/* ---------- блок ---------- */

/* кто ударил: ближайший к рыцарю */
function rival(reach){
    let best = null, near = reach;

    for(const e of enemies){
        if(e.dead || e.type === "dummy")continue;

        const d = Math.hypot(e.x - player.x, (e.y - player.y) * .8) - (e.r || 10);

        if(d < near){
            near = d;
            best = e;
        }
    }

    return best;
}

function sparks(col, n, speed){
    const f = Math.cos(player.angle || 0) >= 0 ? 1 : -1;
    const y = player.y - (castleMode08() ? 0 : 12);

    burst(player.x + f * 12, y, col, n, speed);
}

function parry(){
    V.parries++;
    V.lastParry = visualTime;
    V.held = 0;
    player.inv = Math.max(player.inv, .32);
    perfect06 = .3;
    shake = Math.max(shake, 5);
    stamina011 = Math.min(100, stamina011 + 22);
    ring(player.x, player.y, 46, "#ffe79a");
    sparks("#fff0b4", 20, 150);
    sound(1250, .2, "triangle", .05, 420);
    sound(2100, .12, "sine", .03, 900);

    for(const s of shots){
        if(s.friendly || Math.hypot(s.x - player.x, s.y - player.y) > 74)continue;

        s.friendly = true;
        s.a += Math.PI;
        s.speed = Math.max(230, s.speed * 1.5);
        s.value = damage() * .9;
        s.col = "#ffe79a";
        s.life = Math.max(s.life, 1.2);
        s.hit = s.hit instanceof Set ? s.hit : new Set();
        s.hit.clear();
    }

    const e = rival(96);

    if(e){
        const a = Math.atan2(e.y - player.y, e.x - player.x);

        e.warn = 0;
        e.cd = Math.max(Number(e.cd) || 0, e.type === "boss" ? .75 : 1.3);
        e.weak = Math.max(Number(e.weak) || 0, e.type === "boss" ? 1.1 : 1.5);
        e.stun025 = e.type === "boss" ? .35 : .9;
        e.vx = (Number(e.vx) || 0) + Math.cos(a) * (e.type === "boss" ? 60 : 190);
    }

    hero()?.blocked(true);
}

const hurtBefore = hurt;

hurt = function(amount, reason, ...rest){
    const up = V.guard > 0 && !(V.broken > 0) && !SOFT.test(String(reason || ""));

    if(!up || player.inv > 0 || player.dash > 0 || mode !== "play" || training){
        return hurtBefore.call(this, amount, reason, ...rest);
    }

    if(V.held <= PERFECT){
        parry();
        return;
    }

    const heavy = amount >= 2;
    const price = COST * (heavy ? 1.6 : 1);

    if(stamina011 < price * .6){
        /* стойку пробили */
        stamina011 = 0;
        V.guard = V.held = 0;
        V.broken = 1.1;
        shake = Math.max(shake, 7);
        ring(player.x, player.y, 40, "#ff7a5c");
        sound(90, .3, "sawtooth", .05, 30);

        return hurtBefore.call(this, amount, reason, ...rest);
    }

    V.blocks++;
    stamina011 = Math.max(0, stamina011 - price);
    hero()?.blocked(false);
    sparks("#bfe2ff", 12, 110);
    sound(420, .12, "square", .035, 160);
    shake = Math.max(shake, heavy ? 4.5 : 2.2);

    const e = rival(140);
    const away = e ? Math.sign(player.x - e.x) || 1 : -1;

    player.vx = (Number(player.vx) || 0) + away * (heavy ? 210 : 110);

    if(heavy)return hurtBefore.call(this, 1, reason, ...rest);

    player.inv = Math.max(player.inv, .3);
};

/* ---------- такт ---------- */

const updateBefore = update;

update = function(dt){
    const live = mode === "play" && !home07 && player && player.hp > 0 && !training;
    const x = player ? player.x : 0, y = player ? player.y : 0;
    const result = updateBefore.apply(this, arguments);

    if(!live || mode !== "play" || !(dt > 0)){
        V.guard = V.held = V.lead = 0;
        if(player)player.guard025 = 0;

        return result;
    }

    if(V.lead > 0){
        V.lead -= dt;

        if(player.dash > 0 || player.jump > 0)V.lead = 0;
        else if(V.lead <= 0)release();
    }

    V.broken = Math.max(0, V.broken - dt);

    const can = down() && !(V.broken > 0) && !(player.dash > 0) && !(player.jump > 0) &&
        !(Number(skyStrike07) > 0) && !(V.lead > 0) && !(player.swing > 0) &&
        !form011 && !transforming011 && stamina011 > 4;

    if(can){
        V.held = V.guard > 0 ? V.held + dt : 0;
        V.guard = 1;
        stamina011 = Math.max(0, stamina011 - dt * 7);

        /* со щитом из клинка далеко не убежишь */
        if(!(player.jump > 0)){
            player.x = x + (player.x - x) * .42;
            if(castleMode08())player.y = y + (player.y - y) * .42;
        }
    }else{
        V.guard = V.held = 0;
    }

    player.guard025 = V.guard;

    /* оглушённый враг стоит */
    for(const e of enemies){
        if(!(e.stun025 > 0) || e.dead)continue;

        e.stun025 -= dt;
        e.cd = Math.max(Number(e.cd) || 0, .3);
        e.warn = 0;
    }

    return result;
};

/* ---------- подсказки ---------- */

let taught = 0;                  /* сколько раз уже получилось отразить */
let lesson = 0;                  /* сколько ещё держится подсказка */

/* враг вот-вот ударит рядом */
function peril(){
    for(const e of enemies){
        if(e.dead || e.type === "dummy" || e.hold025)continue;
        if(!(e.warn > 0) && !window.ArtsBackMenace?.busy(e))continue;
        if(Math.hypot(e.x - player.x, e.y - player.y) < (e.type === "boss" ? 130 : 74))return true;
    }

    return false;
}

const hudBefore = drawHUD;

drawHUD = function(){
    const result = hudBefore.apply(this, arguments);

    if(home07 || training || mode !== "play" || form011 || !player)return result;

    /* щит в ряду умений */
    const x = VW / 2 - 87, y = VH - 39, cx = x + 12, cy = y + 11;
    const col = V.broken > 0 ? "#ff7a5c" : V.guard > 0 ? "#fff0b4" : "#9fc4ee";

    hudBox(x, y, 25, 25);
    rect(cx - 6, cy - 7, 13, 8, col);
    rect(cx - 5, cy + 1, 11, 2, col);
    rect(cx - 4, cy + 3, 9, 2, col);
    rect(cx - 2, cy + 5, 5, 2, col);
    rect(cx, cy + 7, 1, 1, col);
    rect(cx - 4, cy - 5, 9, 6, "#26304e");
    rect(cx - 3, cy + 1, 7, 2, "#26304e");
    rect(cx, cy - 5, 1, 9, col);
    rect(cx - 3, cy - 2, 7, 1, col);

    if(V.broken > 0)rect(x + 2, y + 22 - 20 * V.broken / 1.1, 21, 20 * V.broken / 1.1, "#0d0c17ac");

    rect(x + 3, y + 22, 19 * clamp(stamina011 / 100, 0, 1), 1, col);
    label("SHIFT", cx, y + 33, "#b7acb2", 7, "center");

    /* первые бои: напомнить в самый нужный миг */
    taught = V.blocks + V.parries * 2;

    if(taught < 4){
        lesson = peril() ? .5 : Math.max(0, lesson - 1 / 60);

        if(lesson > 0){
            const s = project(player.x, player.y), blink = Math.floor(visualTime * 6) % 2;

            c.save();
            c.globalAlpha = Math.min(1, lesson * 4);
            label("SHIFT — БЛОК", Math.round(clamp(s.x, 50, VW - 50)), Math.round(s.y) + 16, blink ? "#ffffff" : "#ffd27a", 8, "center");
            if(taught > 0)label("в последний миг — отразить", Math.round(clamp(s.x, 70, VW - 70)), Math.round(s.y) + 26, "#bcd8ff", 7, "center");
            c.restore();
        }
    }

    return result;
};

window.ArtsBackValor = V;

console.info("[VALOR 0.25] замах, блок и парирование");

})();
