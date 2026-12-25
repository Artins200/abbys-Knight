/* ============================================================
   ARTSBACK ENGINE II — FOLEY
   ------------------------------------------------------------------
   Кто и когда шумит: удары, раны, гибель, снаряды, взрывы под ногами.
   Боссы озвучены отдельно, по кадрам анимации (BossAura): замах —
   рык, удар — земля, рёв — голос. Здесь только события боя.
   ============================================================ */
;(function foley027(){

"use strict";

const SB = window.ArtsBackSound;

if(!SB)return;

const S = (n, o) => SB.play(n, o);
const pan = x => { try{ return Math.max(-.7, Math.min(.7, (project(x, player.y).x / VW - .5) * 1.3)); }catch(error){ return 0; } };
const V = () => window.ArtsBackValor || {};

/* ---------- рыцарь ---------- */

const hurtBefore = hurt;

hurt = function(){
    const v = V(), hp = player.hp, blocks = v.blocks || 0, parries = v.parries || 0;
    const result = hurtBefore.apply(this, arguments);

    if((v.parries || 0) > parries)S("parry", {vol:.9});
    else if((v.blocks || 0) > blocks)S("clang", {vol:.75});
    if(player.hp < hp)S("hurt", {vol:.85});

    return result;
};

const swordBefore = sword;

sword = function(){
    const was = player.swing || 0;
    const result = swordBefore.apply(this, arguments);

    if((player.swing || 0) > was + .02)S(player.combo % 3 === 2 ? "heavy" : "slash", {vol:.5, rate:1 + (player.combo % 3) * .09});

    return result;
};

/* ---------- враги ---------- */

const hitBefore = hit;

hit = function(e, value){
    const hp = e && e.hp, shield = e && e.shield || 0, dead = !e || e.dead;
    const result = hitBefore.apply(this, arguments);

    if(!dead && e.type !== "dummy"){
        const boss = e.type === "boss";

        if((e.shield || 0) < shield)S("clang", {vol:.4, rate:1.15, gap:.09, pan:pan(e.x)});
        else if(e.hp < hp){
            S("crunch", {vol:boss ? .55 : .45, rate:boss ? .8 : 1.1, gap:.07, pan:pan(e.x)});
            if(boss && !e.dead)S("pain" + (e.bossID06 || 0) % 5, {vol:.42, gap:.85, spread:.2});
        }
    }

    return result;
};

const killBefore = kill;

kill = function(e){
    const was = e && e.dead;
    const result = killBefore.apply(this, arguments);

    if(e && !was && e.dead){
        if(e.type === "boss"){
            S("death", {vol:1.1});
            S("roar" + (e.bossID06 || 0) % 5, {vol:.7, rate:.72});
            S("quake", {vol:.9, wait:.55, gap:0});
        }else S("pop", {vol:.6, rate:e.elite ? .75 : 1, pan:pan(e.x)});
    }

    return result;
};

const shotBefore = fireShot;

fireShot = function(x, y, a, speed, friendly){
    if(!friendly)S("shot", {vol:.3, gap:.06, pan:pan(x)});
    else S("slash", {vol:.22, rate:1.5, gap:.08});

    return shotBefore.apply(this, arguments);
};

/* ---------- земля под ногами и рывки врагов ---------- */

const EL = ["slam", "goo", "fire", "ice", "cast"];
const rushing = new WeakSet();
let zones0 = new Set();

const updateBefore = update;

update = function(){
    const result = updateBefore.apply(this, arguments);

    try{
        const now = new Set();

        for(const h of bossHazards06)if(!h.used)now.add(h);

        let blown = 0;

        for(const h of zones0)if(!now.has(h) && blown++ < 2){
            const id = Math.max(0, Math.min(4, region07 | 0));

            S("slam", {vol:.55, rate:1.25, gap:.12, pan:pan(h.x)});
            if(id)S(EL[id], {vol:.5, gap:.12, pan:pan(h.x)});
        }

        zones0 = now;

        for(const e of enemies){
            if(e.rush > 0 && !rushing.has(e)){
                rushing.add(e);
                S("heavy", {vol:e.type === "boss" ? .7 : .34, rate:e.type === "boss" ? .8 : 1.2, pan:pan(e.x)});
            }else if(!(e.rush > 0))rushing.delete(e);
        }
    }catch(error){}

    return result;
};

/* рывок и приземление рыцаря */
const dashBefore = dash;

dash = function(){
    const was = player.dash || 0;
    const result = dashBefore.apply(this, arguments);

    if((player.dash || 0) > was)S("wing", {vol:.7, rate:1.35});

    return result;
};

console.info("[FOLEY 0.27] озвучено событий: " + SB.names.length);

})();
