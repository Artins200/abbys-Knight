/* ============================================================
   ARTSBACK ENGINE II — BOSS STAGE
   ------------------------------------------------------------------
   Связывает анимированные модели боссов с игрой.
   Читает состояние врага, ничего в бою не меняет: урон, таймеры и
   телеграфы остаются прежними.

   · у каждого врага свой BossActor (WeakMap);
   · кадр собирается в буфер и кладётся на холст 1:1, без масштабов;
   · при гибели босс уходит из enemies, поэтому его последняя анимация
     доигрывается «павшим» двойником (см. fallen()).

   При любой ошибке рисует прежняя модель из bossart019.
   ============================================================ */
;(function bossStage023(){

    "use strict";

    /* тот же рубильник, что и у прежних моделей */
    if(window.__BOSS_ART_OFF)return;

    const R = window.ArtsBackPixelRig;
    const B = window.ArtsBackBosses;

    if(!R || !B || B.MODELS.filter(Boolean).length < 5){
        console.warn("[BOSS 0.23] модели не загружены");
        return;
    }

    const W = 208, H = 168, OX = 104, OY = 134;

    const rig = new R.PixelRig(W, H, OX, OY);
    const sheet = document.createElement("canvas");

    sheet.width = W;
    sheet.height = H;

    const paint = sheet.getContext("2d");
    const frame = new ImageData(new Uint8ClampedArray(rig.out.buffer), W, H);

    /* рост (для статусов над головой), тень, пыль из-под ног */
    const BODY = [
        {h:58, shadow:19, air:0, dust:"#b9b0b8"},
        {h:52, shadow:25, air:0, dust:null},
        {h:56, shadow:22, air:0, dust:"#c2917a"},
        {h:60, shadow:20, air:1, dust:null},
        {h:66, shadow:22, air:1, dust:null}
    ];

    const fallback = drawBoss05;
    const actors = new WeakMap();
    const remote = new Map();
    const glows = new Map();

    let corpses = [];
    let failed = 0;

    /* мягкое пятно света; градиент считается один раз на цвет */
    function light(hex){
        let g = glows.get(hex);

        if(g)return g;

        g = document.createElement("canvas");
        g.width = g.height = 96;

        const q = g.getContext("2d");
        const v = q.createRadialGradient(48, 48, 0, 48, 48, 48);

        for(let i = 0; i <= 8; i++){
            const k = i / 8;
            const a = Math.round((1 - k) * (1 - k * .55) * 255);

            v.addColorStop(k, hex + a.toString(16).padStart(2, "0"));
        }

        q.fillStyle = v;
        q.fillRect(0, 0, 96, 96);
        glows.set(hex, g);

        return g;
    }

    function shine(x, y, amount){
        c.save();
        c.globalCompositeOperation = "lighter";

        for(const [gx, gy, r, hex, alpha] of rig.glows){
            c.globalAlpha = Math.min(1, alpha * amount);
            c.drawImage(light(hex), Math.round(x + gx - r), Math.round(y + gy - r), Math.round(r * 2), Math.round(r * 2));
        }

        c.restore();
    }

    /* ступенчатая тень: ряды пикселей, а не гладкий эллипс */
    function shade(x, y, r, alpha){
        const rows = Math.max(2, Math.round(r * .26));

        c.save();
        c.globalAlpha = alpha;
        c.fillStyle = "#060512";

        for(let i = -rows; i <= rows; i++){
            const w = Math.round(r * Math.sqrt(1 - (i / (rows + .6)) ** 2));

            c.fillRect(x - w, y + i, w * 2, 1);
        }

        c.restore();
    }

    function track(e){
        /* сетевой враг каждый кадр приходит новым объектом */
        const store = e.stage023 ? remote : actors;
        const key = e.stage023 || e;
        const id = R.clamp(Math.round(e.bossID06 || 0), 0, 4);

        let a = store.get(key);

        if(!a || a.id !== id || (e.stage023 && a.actor.dead && e.hp > 0)){
            a = {
                id,
                actor:new B.BossActor(id, Number(e.id) || 0),
                body:BODY[id],
                time:null,
                wall:0,
                casts:0,
                index:e.attackIndex || 0,
                cool:Number(e.specialCD06) || 0,
                stride:0,
                /* вступление — только для нетронутого босса */
                fresh:!(e.hp < e.max)
            };
            store.set(key, a);
        }

        return a;
    }

    function clockOf(a, e){
        let now, dt;

        if(e.stage023){
            now = performance.now() / 1000;
            dt = a.time === null ? 1 / 60 : now - a.time;
        }else{
            now = visualTime;
            dt = a.time === null ? 1 / 60 : now - a.time;

            /* пока экран затемнён переходом, босс ждёт выхода */
            try{
                if(transition07)dt = 0;
            }catch(error){}
        }

        a.time = now;

        /* долгая пауза между кадрами не должна «проматывать» клип */
        return R.clamp(dt, 0, .05);
    }

    function advance(a, e, dt){
        const actor = a.actor;

        /* особые атаки не имеют замаха — ловим их по счётчикам */
        if((e.attackIndex || 0) !== a.index){
            a.index = e.attackIndex || 0;
            a.casts++;
        }

        const cool = Number(e.specialCD06) || 0;

        if(cool > a.cool + .5)a.casts++;

        a.cool = cool;

        const dodge = Number(e.dodgeT018) || 0;
        const speed = Math.hypot(actor.vx, actor.vy);

        let face = actor.face || 1;

        if(e.fallen023)face = actor.face;
        else if(e.stage023)face = Math.cos(e.angle || 0) >= 0 ? 1 : -1;
        else{
            const dx = player.x - e.x;

            if(Math.abs(dx) < 320){
                if(Math.abs(dx) > 9)face = dx > 0 ? 1 : -1;
            }else if(e.direction07)face = e.direction07;
        }

        /* в сцене сторону и скорость разворота задаёт сценарий */
        if(e.face025)face = e.face025;

        actor.update(dt, {
            turnRate:e.turn025 || 0,
            x:e.x,
            y:e.y,
            face,
            phase:e.phase === 2 ? 2 : 1,
            warn:e.warn > 0 ? R.clamp(1 - e.warn / (e.warnMax || .88), .01, 1) : 0,
            weak:Number(e.weak) || 0,
            hit:Number(e.hit) || 0,
            freeze:Number(e.freeze) || 0,
            dodge,
            channel:Math.max(Number(e.gravity06) || 0, Number(e.spiral06) || 0),
            rush:Number(e.rush) > 0 || (speed > 175 && dodge <= 0) ? 1 : 0,
            special:a.casts,
            finale:e.finale024 || "",
            dead:Boolean(e.fallen023 || (e.stage023 && e.hp <= 0)),
            skipIntro:!a.fresh
        });

        /* пыль точно в момент, когда стопа касается пола */
        if(a.body.dust && actor.mode === "walk"){
            const s = Math.floor(actor.walk / Math.PI);

            if(s !== a.stride && !e.stage023){
                a.stride = s;

                try{
                    burst(e.x + actor.face * 6, e.y, a.body.dust, 3, 24);
                }catch(error){}
            }
        }
    }

    function render(a, e, x, y){
        const actor = a.actor;
        const look = actor.draw(rig);

        if(e.freeze > 0){
            look.tint = "#8fe4ff";
            look.tintK = .38;
        }

        rig.finish(look);
        paint.putImageData(frame, 0, 0);

        const px = Math.round(x), up = Math.round(Number(e.z025) || 0);
        let py = Math.round(y);
        const fade = 1 - (look.melt || 0) * .95;

        if(fade > .05){
            const lift = up ? R.clamp(up / 90, 0, 1) : a.body.air ? R.clamp(-(actor.pose.y || 0) / 24, 0, .5) : 0;

            shade(px, py + 1, Math.round(a.body.shadow * (1 - lift * .4)), (.46 - lift * .3) * fade);
        }

        /* прыжок: тело летит, тень остаётся на полу */
        py -= up;

        const aura = window.ArtsBackBossAura;

        if(aura)aura.under(a, e, px, py, rig, sheet);

        shine(px, py, .5);

        c.save();
        c.imageSmoothingEnabled = false;

        /* рывок и уворот оставляют силуэты */
        if(actor.mode === "dodge" || actor.mode === "rush"){
            const v = Math.max(1, Math.hypot(actor.vx, actor.vy));
            const k = Math.min(1, v / 160);

            for(const [d, alpha] of [[26, .16], [13, .3]]){
                c.globalAlpha = alpha * k;
                c.drawImage(sheet, px - OX - Math.round(actor.vx / v * d), py - OY - Math.round(actor.vy / v * d));
            }

            c.globalAlpha = 1;
        }

        c.drawImage(sheet, px - OX, py - OY);
        c.restore();

        shine(px, py, .32);

        if(aura)aura.over(a, e, px, py, rig);
    }

    /* щит адаптации: босс сопротивляется самому частому типу урона */
    function ward(a, e, x, y){
        if(!(e.resistant >= 0) || e.weak > 0 || e.fallen023)return;

        const col = BOSSES06[a.id].color;
        const t = a.actor.t;

        c.save();
        c.globalCompositeOperation = "lighter";

        for(let i = 0; i < 20; i++){
            const g = i / 20 * TAU + t * .8;
            const z = Math.sin(g);

            c.globalAlpha = (.3 + z * .25) * (i % 5 ? .7 : 1.4);
            c.fillStyle = col;
            c.fillRect(
                Math.round(x + Math.cos(g) * (a.body.shadow + 12)),
                Math.round(y + z * 7 - 2 - (i % 5 ? 0 : 1)),
                2, i % 5 ? 1 : 3
            );
        }

        c.restore();
    }

    function drawBoss023(e, x, y){
        if(failed > 3)return fallback(e, x, y);

        try{
            const a = track(e);

            advance(a, e, clockOf(a, e));
            render(a, e, x, y);
            ward(a, e, x, y);

            if(!e.fallen023 && !e.stage023)enemyStatus05(e, x, y, a.body.h);
        }catch(error){
            failed++;
            console.warn("[BOSS 0.23]", error);
            fallback(e, x, y);
        }
    }

    drawBoss05 = drawBoss023;

    /* ---------- гибель ---------- */

    function place(){
        try{
            return region07 + ":" + (typeof hall08 === "undefined" ? 0 : hall08) + ":" + (castleMode08() ? 1 : 0);
        }catch(error){
            return "";
        }
    }

    const killBefore = kill;

    kill = function(e){
        const alive = Boolean(e && e.type === "boss" && !e.dead);
        const result = killBefore.apply(this, arguments);

        if(alive && e.dead){
            try{
                const a = track(e);

                a.fresh = false;

                const body = {
                    type:"boss", id:e.id, bossID06:e.bossID06,
                    x:e.x, y:e.y, r:e.r, phase:e.phase,
                    hp:0, max:e.max, dead:false, hit:0, warn:0, weak:0, freeze:0,
                    burn:0, poison:0, vx:0, vy:0, elite:false, resistant:-1,
                    attackIndex:e.attackIndex, specialCD06:0,
                    fallen023:true
                };

                actors.set(body, a);
                corpses.push({body, a, place:place()});
            }catch(error){
                console.warn("[BOSS 0.23] death", error);
            }
        }

        return result;
    };

    /* живёт ровно столько, сколько длится анимация, и только в своём зале */
    function fallen(){
        if(!corpses.length)return corpses;

        const here = place();

        corpses = corpses.filter(q =>
            q.place === here &&
            !(q.a.actor.clip === "death" && q.a.actor.k >= 1)
        );

        return corpses.map(q => q.body);
    }

    window.ArtsBackBossStage = {
        version:"0.23",
        draw:drawBoss023,
        fallen,
        actor:e => (actors.get(e) || {}).actor || null,
        forget(key){ remote.delete(key); },
        /* последний босс уже рассыпался в небе: в зале тела быть не должно */
        forgetFallen(){ corpses = []; },
        report:() => ({corpses:corpses.length, failed})
    };

    console.info("%c BOSS STAGE 0.23 ", "background:#140d26;color:#ffcf7a", "animated bosses");
})();
