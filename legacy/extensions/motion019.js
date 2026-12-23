/* ============================================================
   ABYSS KNIGHT 0.19 — MOTION LAYER
   ------------------------------------------------------------------
   Эффекты прыжка: пыль на отталкивании, шлейф из силуэтов и искр в
   воздухе, ударная волна и пыль при приземлении, тряска камеры.
   Плюс звук взлёта/приземления.
   ============================================================ */
(function(){
    "use strict";

    const VERSION019_MOTION = "0.19-motion";

    if(window.__abyssMotion019)return;
    window.__abyssMotion019 = true;

    const OLD_UPDATE019_MOTION = typeof update === "function" ? update : null;

    const motion019 = {
        air:false,
        airTime:0,
        maxFall:0,
        trail:0,
        ghost:0,
        jumps:0,
        lands:0
    };

    window.artsMotion019 = motion019;

    function player019(){
        try{
            return player;
        }catch(error){
            return null;
        }
    }

    function dust019(x, y, n, power, col){
        try{
            if(typeof burst === "function")burst(x, y, col || "#cfd6e6", n, power);
        }catch(error){}
    }

    function ring019(x, y, r, col, life){
        try{
            if(typeof ring === "function")ring(x, y, r, col, life);
        }catch(error){}
    }

    function shake019(value){
        try{
            if(typeof shake !== "undefined"){
                shake = Math.max(shake || 0, value);
            }
        }catch(error){}
    }

    function ghost019(x, y){
        try{
            if(typeof effects !== "object")return;

            effects.push({
                type:"ghost",
                x:x,
                y:y,
                life:.2,
                max:.2
            });
        }catch(error){}
    }

    function whoosh019(up){
        try{
            if(window.artsBack019AudioWhoosh)window.artsBack019AudioWhoosh(up);
        }catch(error){}
    }

    function land019(){
        try{
            if(window.artsBack019AudioLand)window.artsBack019AudioLand();
        }catch(error){}
    }

    function trailColor019(p){
        if(p && p.transformed)return "#ffd0a0";

        return "#d8e8ff";
    }

    function tick019(dt){
        const p = player019();

        if(!p)return;

        const vy = Number(p.vy) || 0;
        const teleport = Number(p.jump) > 0;
        /* прыжок определяется адаптером (только способность), а не ходьба */
        const state = window.__airState019;
        const air = teleport || Boolean(state && state.air);

        if(air && !motion019.air){
            /* отталкивание от земли */
            motion019.jumps++;

            dust019(p.x, p.y + 2, 10, 85, "#b9c6dc");
            ring019(p.x, p.y + 2, 34, "#e6f0ff");

            shake019(2.5);
            whoosh019(true);
        }

        if(air){
            motion019.airTime += dt;

            motion019.maxFall = Math.max(motion019.maxFall, Math.abs(vy));

            motion019.trail += dt;
            motion019.ghost += dt;

            if(motion019.trail > .045){
                motion019.trail = 0;

                const col = trailColor019(p);

                dust019(
                    p.x + (Math.random() * 10 - 5),
                    p.y + 4 + Math.random() * 4,
                    2,
                    30 + Math.random() * 40,
                    col
                );
            }

            if(motion019.ghost > .11){
                motion019.ghost = 0;

                ghost019(p.x, p.y);
            }
        }else if(motion019.air){
            /* приземление */
            motion019.lands++;

            const force = Math.min(1, motion019.maxFall / 420);

            dust019(p.x, p.y + 2, 8 + Math.round(force * 8), 60 + force * 110, "#c9d4e6");
            ring019(p.x, p.y + 2, 26 + force * 26, "#fff1ca", .3);

            shake019(1.6 + force * 3.4);
            land019();

            motion019.airTime = 0;
            motion019.maxFall = 0;
            motion019.trail = 0;
            motion019.ghost = 0;
        }

        motion019.air = air;
    }

    if(OLD_UPDATE019_MOTION){
        update = function(dt){
            const result = OLD_UPDATE019_MOTION.call(this, dt);

            try{
                tick019(dt);
            }catch(error){}

            return result;
        };
    }

    console.info("%c MOTION 0.19 ","background:#0f1c2c;color:#8fd8ff", VERSION019_MOTION);
})();
