/* ============================================================
   ARTSBACK ENGINE II — KNIGHT MOOD
   ------------------------------------------------------------------
   Характер рыцаря. Наблюдает за игрой и решает, что он сейчас
   чувствует; рисует это KnightBody.

   · долго стоит на месте      → втыкает меч в землю и садится, потом дремлет;
   · время от времени          → поправляет съехавший шлем;
   · увидел огромного босса    → отпрыгивает, дрожит, брызжет пот, «!»;
   · легендарная реликвия      → щурится от восторга, вокруг искры;
   · осталось одно сердце      → тяжело дышит, пот градом;
   · выдохся или жарко         → по шлему ползёт капля;
   · мороз                     → пар изо рта;
   · у костра                  → греет ладошки;
   · победил босса             → поднимает меч над головой.

   На бой не влияет: любое действие игрока сразу прерывает позу.
   Здесь же Puppet — тот же рыцарь, но для сцен (вступление, финал).
   ============================================================ */
;(function knightMood024(){

    "use strict";

    const E = window.ArtsBackEngine2;

    if(!E)return;

    const LEGENDARY = [11, 12];      /* rarity09 === 3 */
    const SECRET = 36;               /* секретные реликвии боссов в relics011 */

    const SIT_AFTER = 9;
    const WARM_AFTER = .7;

    const blank = () => ({
        act:"", k:0, t:0, eyes:"", et:0, pant:0, warm:0, heat:0, cold:0, icon:"", it:0, face:0
    });

    const M = blank();

    let calmT = 0;
    let helmetIn = 11;
    let shot = null;            /* разовое действие: {act, dur, wait} */
    let look = null;            /* разовое выражение: {eyes, dur, wait, icon} */
    let base = null;            /* что уже было в сумке */
    let lastHP = null;
    let seen = new WeakSet();
    let place = "";

    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

    function has(name){
        try{
            return keys[name] === true;
        }catch(error){
            return false;
        }
    }

    function busy(){
        return has("KeyA") || has("KeyD") || has("KeyW") || has("KeyS") ||
            has("Space") || has("ArrowLeft") || has("ArrowRight") ||
            mouse.left || mouse.right ||
            player.swing > 0 || player.dash > 0 || player.jump > 0 ||
            Math.abs(player.vx || 0) > 14 && !castleMode08() ||
            Math.abs(player.vy || 0) > 60 && !castleMode08();
    }

    /* ближайший живой враг */
    function threat(){
        let best = 1e9;

        for(const e of enemies){
            if(e.dead || e.type === "dummy")continue;

            best = Math.min(best, Math.hypot(e.x - player.x, (e.y - player.y) * .8));
        }

        return best;
    }

    function fire(){
        if(castleMode08())return null;

        for(const o of objects07){
            if(o.type === "camp" && Math.abs(o.x - player.x) < 60 && Math.abs(o.y - player.y) < 30)return o;
        }

        return null;
    }

    /* легендарное заметно по самой сумке — неважно, откуда оно пришло */
    function loot(){
        let relics = [], mythics = 0;

        try{
            const s = state011();

            relics = s.owned || [];
            mythics = (s.mythics || []).length;
        }catch(error){}

        const now = {
            held:held.filter(i => LEGENDARY.includes(Number(i))).length,
            secret:relics.filter(i => i >= SECRET).length,
            mythics
        };
        const got = base && (now.held > base.held || now.secret > base.secret || now.mythics > base.mythics);

        base = now;

        return got;
    }

    function stars(wait){
        look = {eyes:"stars", dur:2.8, wait:wait || 0, t:0};

        /* победный жест со звёздами в глазах — лучшее сочетание; остальное уступает */
        if(shot && shot.act !== "triumph")shot = null;
    }

    function awe(){
        look = {eyes:"shock", dur:1.45, wait:0, t:0, icon:"!"};
        shot = {act:"startle", dur:1.25, wait:0, t:0, life:0};
    }

    function triumph(){
        shot = {act:"triumph", dur:2.9, wait:1.1, t:0, life:7};
    }

    function reset(){
        Object.assign(M, blank());
        calmT = 0;
        shot = look = null;
        base = null;
        lastHP = null;
    }

    function feel(dt){
        if(home07 || !player || player.hp <= 0){
            reset();
            return;
        }

        const here = region07 + ":" + (castleMode08() ? hall08 : "out");

        if(here !== place){
            place = here;
            calmT = 0;
        }

        const danger = threat();
        const active = busy();
        const camp = fire();

        calmT = active || danger < 230 ? 0 : calmT + dt;

        /* ---------- события ---------- */

        if(loot())stars(.15);

        /* пока плашка с именем босса закрывает рыцаря, удивляться рано */
        if(!(window.ArtsBackMythic?.banner > .3))for(const e of enemies){
            if(e.type !== "boss" || e.dead || e.hold025 || seen.has(e))continue;

            if(Math.abs(e.x - player.x) < 260 && Math.abs(e.y - player.y) < 230){
                seen.add(e);
                awe();
            }
        }

        if(lastHP !== null && player.hp < lastHP && player.hp > 0)helmetIn = Math.min(helmetIn, 2.4 + Math.random() * 9);

        lastHP = player.hp;

        M.pant += ((player.hp <= 1 ? 1 : 0) - M.pant) * (1 - Math.exp(-dt * 4));

        /* долина пепла, беготня и долгий бой: пот; белые вершины: пар */
        let tired = 0;

        try{ tired = clamp((34 - stamina011) / 34, 0, 1); }catch(error){}

        const hot = region07 === 2 && !castleMode08() ? .32 + .3 * Math.sin(visualTime * .31) : 0;

        M.heat += (Math.max(tired, hot) - M.heat) * (1 - Math.exp(-dt * 1.6));
        M.cold += ((region07 === 3 ? 1 : 0) - M.cold) * (1 - Math.exp(-dt * 2));

        /* ---------- поза ---------- */

        let want = "";

        if(shot){
            if(shot.wait > 0)shot.wait -= dt;
            else if(active && !(shot.act === "triumph" && shot.t < .5) && !(shot.act === "startle" && shot.t < .6)){
                /* победный жест подождёт, пока игрок остановится */
                shot.life -= dt;

                if(shot.act === "helmet" || shot.t > .5 || shot.life <= 0)shot = null;
            }else{
                shot.t += dt;
                want = shot.act;

                if(shot.t >= shot.dur)shot = null;
            }
        }

        if(!want && !shot && !active){
            if(calmT > SIT_AFTER)want = "sit";
            else if(camp && calmT > WARM_AFTER)want = "warm";
        }

        /* шлем съезжает сам по себе — и на ходу тоже */
        helmetIn -= dt;

        if(helmetIn <= 0){
            helmetIn = 13 + Math.random() * 17;

            if(!want && !shot && danger > 190 && !(player.swing > 0) && !(player.dash > 0) && !(player.jump > 0)){
                shot = {act:"helmet", dur:1.5, wait:0, t:0, life:0};
                want = "helmet";
            }
        }

        if(want === "startle" && M.act !== want)M.k = 0;

        /* погрелся стоя — сел: одно спокойное движение, меч остаётся в земле */
        if(want === "sit" && M.act === "warm"){
            M.act = want;
            M.t = 0;
        }

        if(M.act !== want && M.k > 0){
            /* из позы выходит быстро, чтобы не мешать управлению */
            M.k = Math.max(0, M.k - dt * (active ? 9 : 4.5));
        }else if(M.act !== want){
            M.act = want;
            M.t = 0;
            M.k = want === "helmet" || want === "startle" ? 1 : 0;
            M.face = 0;

            if(want === "warm" || want === "sit")M.face = Math.cos(player.angle || 0) >= 0 ? 1 : -1;
            if(camp && (want === "warm" || want === "sit") && Math.abs(camp.x - player.x) > 6)M.face = camp.x > player.x ? 1 : -1;
        }else if(want){
            M.k = Math.min(1, M.k + dt * (want === "sit" ? 2.6 : 4.2));
        }

        M.t += dt;

        if(!M.act)M.face = 0;

        /* встал прямо в огонь — отступает на полшага; меч сразу целит за его новое место */
        M.step = 0;

        if(camp && M.act && (M.act === "warm" || M.act === "sit") && M.act === want){
            const d = camp.x - player.x;

            if(Math.abs(d) < 17){
                const x = player.x - (M.face || 1) * dt * 26;

                if(x > 30)player.x = x;
                M.step = Math.max(0, 17 - (camp.x - player.x) * (M.face || 1));
            }
        }

        /* скелетик без реликвии висит на месте: у костра уступает его рыцарю */
        if(camp && (M.act === "warm" || M.act === "sit") && !has(6) && Math.abs(companion.y - player.y) < 40){
            const back = player.x - M.face * 36, gap = (companion.x - back) * M.face;

            if(gap > 0 && gap < 90)companion.x += (back - companion.x) * (1 - Math.exp(-dt * 3));
        }

        M.warm += ((camp && (M.act === "warm" || M.act === "sit") ? 1 : 0) - M.warm) * (1 - Math.exp(-dt * 5));

        /* ---------- глаза ---------- */

        let eyes = "", icon = "";

        if(M.act === "sit" && M.k > .6)eyes = M.t > 9 ? "closed" : M.t > 4 ? "sleepy" : "";
        if(M.act === "sit" && M.t > 9.6)icon = "z";
        if(M.act === "warm" && M.k > .6 && M.t % 5 > 2.2)eyes = "happy";
        if(M.act === "triumph")eyes = "happy";
        if(M.act === "helmet" && M.t > 1.02)eyes = "happy";

        if(look){
            if(look.wait > 0)look.wait -= dt;
            else{
                look.t += dt;
                eyes = look.eyes;
                icon = look.icon || "";

                if(look.t >= look.dur)look = null;
            }
        }

        if(eyes !== M.eyes){
            M.eyes = eyes;
            M.et = 0;
        }else M.et += dt;

        if(icon !== M.icon){
            M.icon = icon;
            M.it = 0;
        }else M.it += dt;
    }

    /* ============================================================
       PUPPET — рыцарь для сцен: та же модель, но под управлением
       сценария, а не игры
       ============================================================ */

    class Puppet{

        constructor(x, y, options){
            this.x = x;
            this.y = y;
            this.face = 1;
            this.angle = .12;
            this.time = 0;
            this.phase = 0;
            this.move = 0;
            this.lean = 0;
            this.cloth = 0;
            this.swing = 0;
            this.count = 0;
            this.dash = 0;
            this.hurt = 0;
            this.inv = 0;
            this.hp = 6;
            this.max = 6;
            this.sword = 0;
            this.ghosts = [];
            this.mood = blank();
            Object.assign(this, options);
            this.lastX = x;
        }

        /* сменить позу или выражение; пустая строка — обычная стойка */
        act(name, extra){
            const m = this.mood;

            this.next = name;

            if(!name)return this;
            if(m.act !== name || extra && extra.restart){
                m.act = name;
                m.t = 0;
                m.k = extra && extra.k !== undefined ? extra.k : 0;
            }

            return this;
        }

        eyes(name, icon){
            const m = this.mood;

            if(m.eyes !== name){
                m.eyes = name;
                m.et = 0;
            }

            if(m.icon !== (icon || "")){
                m.icon = icon || "";
                m.it = 0;
            }

            return this;
        }

        slash(){
            this.swing = .235;
            this.count++;
        }

        update(dt){
            const vx = dt > 0 ? (this.x - this.lastX) / dt : 0;
            const m = this.mood;

            this.lastX = this.x;
            this.time += dt;
            this.move += (clamp(Math.abs(vx) / 60, 0, 1) - this.move) * (1 - Math.exp(-dt * 14));
            this.phase += dt * (6.5 + this.move * 7);
            this.lean += (clamp(vx / 40, -3, 3) - this.lean) * (1 - Math.exp(-dt * 12));
            this.cloth += (-this.face * 3 - clamp(vx / 14, -13, 13) + Math.sin(this.time * 2.8) * 1.2 - this.cloth) * (1 - Math.exp(-dt * 6));
            this.swing = Math.max(0, this.swing - dt);
            this.dash = Math.max(0, this.dash - dt);
            this.hurt = Math.max(0, this.hurt - dt);
            this.inv = Math.max(0, this.inv - dt);

            m.t += dt;
            m.et += dt;
            m.it += dt;

            if(m.act && m.act !== this.next)m.k = Math.max(0, m.k - dt * 5);
            else if(m.act)m.k = Math.min(1, m.k + dt * 4.5);

            if(m.k <= 0 && m.act !== this.next)m.act = this.next || "";

            for(const g of this.ghosts)g.life -= dt;

            this.ghosts = this.ghosts.filter(g => g.life > 0);
        }

        draw(ctx, x, y, project){
            const stride = Math.sin(this.phase) * this.move;
            const progress = this.swing > 0 ? 1 - this.swing / .235 : 1;
            const pose = {
                time:this.time,
                bob:-Math.abs(stride) * 2 + Math.sin(this.time * 2.9) * .78 * (1 - this.move),
                stride,
                lean:this.lean + (this.dash > 0 ? this.face * 4 : 0),
                movement:this.move,
                cloth:this.cloth,
                swing:this.swing,
                swingReturn:0,
                swingAngle:0,
                idle:0,
                swingDirection:this.count % 2 ? 1 : -1,
                attackCount:this.count,
                attackProgress:progress,
                hurt:this.hurt,
                breath:Math.sin(this.time * 2.9) * .78,
                afterImages:this.ghosts
            };
            const data = {
                x:x === undefined ? this.x : x,
                y:y === undefined ? this.y : y,
                worldX:this.x, worldY:this.y,
                hp:Math.max(.1, this.hp), max:this.max,
                angle:this.angle, facing:this.face,
                swing:this.swing, dash:this.dash, inv:this.inv,
                vx:0, vy:0, sword:this.sword, quality:3,
                jumping:false, jump:0, jumpT:0, jumpZ:0,
                airT:0, landT:0, aloft:Boolean(this.aloft),
                scene:this, air:Boolean(this.air), dashX:1,
                mood:this.mood, project
            };

            return E.invoke("KnightRenderer", "draw", ctx, data, pose) === true;
        }
    }

    /* ---------- подключение к игре ---------- */

    window.ArtsBackKnightMood = {
        version:"0.26",
        current:M,
        tick:feel,
        reset,
        stars, awe, triumph,
        /* для сцен с настоящим рыцарем: жест и выражение по команде */
        act(name, dur){ shot = name ? {act:name, dur:dur || 1.5, wait:0, t:0, life:0} : null; },
        eyes(name, dur, icon){ look = name ? {eyes:name, dur:dur || 1.5, wait:0, t:0, icon:icon || ""} : null; },
        met(e){ seen.add(e); },
        sit(){ calmT = SIT_AFTER; },
        helmet(){ helmetIn = 0; },
        Puppet
    };

    const updateBefore = update;

    update = function(dt){
        const result = updateBefore.apply(this, arguments);

        try{
            if(mode === "play")feel(dt);
        }catch(error){
            E.fail("KnightMood", error);
        }

        return result;
    };

    const killBefore = kill;

    kill = function(e){
        const boss = Boolean(e && e.type === "boss" && !e.dead);
        const result = killBefore.apply(this, arguments);

        if(boss && e.dead)triumph();

        return result;
    };

    const initializeBefore = initialize07;

    initialize07 = function(){
        reset();
        seen = new WeakSet();

        return initializeBefore.apply(this, arguments);
    };

    console.info("[KNIGHT 0.26] характер рыцаря подключён");
})();
