/* ============================================================
   ARTSBACK ENGINE II — RAGE
   ------------------------------------------------------------------
   Ярость превращает рыцаря в юлу: он вращается с вытянутым мечом,
   бежит быстрее, рубит всех вокруг и сам неуязвим.

   Включается вместе с «Формой Бездны» (полная шкала ярости, R) и с
   мификом «Демоническая ярость». Рисунок — KnightBody.paintTop.
   ============================================================ */
;(function rage027(){

"use strict";

const REACH = 58;                /* радиус клинка */
const BEAT = .1;                 /* как часто клинок задевает врага */
const BITE = 1.15;               /* доля урона за касание: рядовой враг живёт меньше секунды */
const BOSS = .42;

const R = {power:0, on:false, speed:1, beat:0, hum:0, dust:0, hits:0, version:"0.27"};
const S = (...a) => window.ArtsBackSound?.play(...a);

function active(){
    try{
        return !home07 && mode === "play" && player.hp > 0 && (player.ult > 0 || window.ArtsBackMythic?.kind === "demon" && window.ArtsBackMythic.active);
    }catch(error){
        return false;
    }
}

/* в замке пол виден сверху, снаружи — сбоку: там важна высота */
function near(o, r){
    const dx = o.x - player.x, dy = o.y - player.y;

    return castleMode08() ? Math.hypot(dx, dy) < r + (o.r || 0) : Math.abs(dx) < r + (o.r || 0) && dy > -46 && dy < 34;
}

function cut(){
    let n = 0;

    for(const e of enemies.slice()){
        if(e.dead || e.hold025 || !near(e, REACH))continue;

        const a = Math.atan2(e.y - player.y, e.x - player.x);

        /* боссу юла не должна отрезать полжизни: его держит запас прочности (Menace) */
        hit(e, damage() * (e.type === "boss" ? BOSS : BITE), 0, e.type === "boss" ? 0 : -14, a);   /* вихрь подтягивает к клинку */
        burst(e.x - Math.cos(a) * 8, e.y - 10, n % 2 ? "#ffd27a" : "#ff6a3c", 1, 90);
        n++;
        if(n > 7)break;
    }

    if(n){
        R.hits += n;
        S("slash", {vol:.34, rate:1.25, gap:.07});
        S("crunch", {vol:.3, gap:.11});
    }

    /* клинок отбивает снаряды */
    let shot = false;

    for(const s of shots)if(!s.friendly && Math.hypot(s.x - player.x, s.y - player.y) < REACH - 8){
        s.life = 0;
        shot = true;
        burst(s.x, s.y, "#ffe9b0", 5, 110);
    }

    if(shot)S("clang", {vol:.4, rate:1.3, gap:.08});
}

const updateBefore = update;

update = function(dt){
    const on = active();

    if(on && !R.on){
        S("rage", {vol:.95});
        shake = Math.max(shake || 0, 7);
        R.beat = 0;
    }

    R.on = on;
    R.power = on ? Math.min(1, R.power + dt * 5) : Math.max(0, R.power - dt * 4);
    R.speed = 1 + .8 * R.power;

    if(on){
        player.inv = Math.max(player.inv || 0, .14);
        R.beat -= dt;
        R.hum -= dt;
        R.dust -= dt;

        if(R.beat <= 0){
            R.beat = BEAT;
            cut();
        }

        if(R.hum <= 0){
            R.hum = .15;
            S("spin", {vol:.4, rate:1.1, gap:.1});
        }

        if(R.dust <= 0){
            R.dust = .06;
            burst(player.x + (Math.random() - .5) * 26, player.y + 1, "#c9b3a4", 2, 60);
        }
    }

    return updateBefore.apply(this, arguments);
};

/* удар и блок юле не нужны: она и так режет без остановки */
const swordBefore = sword;

sword = function(){
    if(R.on)return undefined;

    return swordBefore.apply(this, arguments);
};

const hurtBefore = hurt;

hurt = function(){
    if(R.on){
        S("parry", {vol:.3, rate:1.2, gap:.16});

        return undefined;
    }

    return hurtBefore.apply(this, arguments);
};

R.active = active;
window.ArtsBackRage = R;

console.info("[RAGE 0.27] рыцарь-юла");

})();
