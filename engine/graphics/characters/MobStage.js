/* ============================================================
   ARTSBACK ENGINE II — MOB STAGE
   ------------------------------------------------------------------
   Связывает живые модели обычных врагов (Mobs) с игрой.

   · у каждого врага свой Mob: поза, ткань и инерция живут между кадрами;
   · кадр собирается в буфер и кладётся 1:1, без дробных масштабов;
   · погибший враг доигрывает отлёт и распад «павшим» двойником;
   · замах виден на самом враге, а полоса на земле лишь подсказывает.

   Манекен и боссов рисуют их прежние модели.
   ============================================================ */
;(function mobStage025(){

    "use strict";

    const X = window.ArtsBackChibi;
    const Z = window.ArtsBackMobModels;
    const R = window.ArtsBackPixelRig;

    if(!X || !Z || !R || window.__MOB_ART_OFF)return;

    const {KIND, Mob} = Z;
    const {clamp} = R;

    const sheet = new X.Sheet(104, 88, 52, 64);
    const actors = new WeakMap();

    const DEATH = .62;

    /* чем рассыпается */
    const ASH = {
        crawler:"#ff9a58", hound:"#ff7a4a", phantom:"#c79aff", guardian:"#ffe39a", archer:"#d8f0a0",
        hunter:"#a8f2ff", spitter:"#c8f070", split:"#a6f07a", small:"#a6f07a", bomber:"#ffb04a",
        imp:"#ff8a3c", summoner:"#c890ff", cultist:"#ff6a70", thief:"#a8b0e0", goblin:"#ffdf6a", mimic:"#ffd27a"
    };

    let corpses = [];
    let failed = 0;

    const kindOf = e => e.variant06 && KIND[e.variant06] ? e.variant06 : e.type;

    function castle(){
        try{ return Boolean(castleMode08()); }catch(error){ return false; }
    }

    function track(e){
        const name = kindOf(e);
        let a = actors.get(e);

        if(!a || a.name !== name){
            a = {name, kind:KIND[name], mob:new Mob(KIND[name]), time:null, face:0, x:e.x, y:e.y, vx:0, vy:0, puff:0, born:0};
            actors.set(e, a);
        }

        return a;
    }

    function read(a, e, dt){
        const top = castle();
        const dx = player.x - e.x, dy = player.y - e.y;

        /* скорость берём из пройденного пути: поля vx/vy хранят и отбрасывание */
        if(dt > 0){
            const vx = clamp((e.x - a.x) / dt, -320, 320), vy = clamp((e.y - a.y) / dt, -320, 320);
            const k = 1 - Math.exp(-dt * 22);

            a.vx += (vx - a.vx) * k;
            a.vy += (vy - a.vy) * k;
        }

        a.x = e.x;
        a.y = e.y;

        let face = a.face || (dx > 0 ? 1 : -1);
        const locked = e.warn > 0 || e.rush > 0;

        if(!top && e.direction07)face = e.direction07;
        else if(e.stolen > 0 || Math.abs(dx) > 420)face = Math.abs(a.vx) > 8 ? Math.sign(a.vx) : face;
        else if(locked && Number.isFinite(e.aim) && Math.abs(Math.cos(e.aim)) > .15)face = Math.sign(Math.cos(e.aim));
        else if(Math.abs(dx) > 6)face = dx > 0 ? 1 : -1;

        if(e.type === "mimic" && !e.awake)face = a.face || 1;

        a.face = face;

        const aim = Number.isFinite(e.aim) ? e.aim : Math.atan2(dy, dx);

        return {
            face, vx:a.vx, vy:a.vy,
            air:!top && e.ground07 === false && Math.abs(a.vy) > 20,
            warn:Math.max(0, e.warn || 0), warnMax:e.warnMax || .5,
            rush:e.rush || 0, hit:e.hit || 0, hp:e.hp, max:e.max || 1,
            shield:e.shield || 0, awake:e.awake !== false, stolen:e.stolen || 0,
            dist:Math.hypot(dx, dy), aim:Math.atan2(Math.sin(aim), Math.cos(aim) * face)
        };
    }

    const lights = new Map();

    function light(hex){
        let g = lights.get(hex);

        if(g)return g;

        g = document.createElement("canvas");
        g.width = g.height = 48;

        const q = g.getContext("2d"), v = q.createRadialGradient(24, 24, 0, 24, 24, 24);

        for(let i = 0; i <= 6; i++){
            const k = i / 6;

            v.addColorStop(k, hex + Math.round((1 - k) * (1 - k * .5) * 255).toString(16).padStart(2, "0"));
        }

        q.fillStyle = v;
        q.fillRect(0, 0, 48, 48);
        lights.set(hex, g);

        return g;
    }

    /* звёзды оглушения */
    function stars(x, y, t){
        for(let i = 0; i < 3; i++){
            const a = t * 5 + i * TAU / 3, z = Math.sin(a);
            const px = Math.round(x + Math.cos(a) * 9), py = Math.round(y + z * 2.6);

            c.fillStyle = z > 0 ? "#fff3a0" : "#c99a3c";
            c.fillRect(px - 1, py, 3, 1);
            c.fillRect(px, py - 1, 1, 3);
        }
    }

    function paint(e, x, y){
        const a = track(e), m = a.mob;
        const now = visualTime;
        let dt = a.time === null ? 1 / 60 : clamp(now - a.time, 0, .05);

        a.time = now;

        const dead = e.fallen025 ? clamp((now - e.fallen025) / DEATH, 0, 1) : 0;
        const s = read(a, e, dt);

        if(e.fallen025)s.face = e.face025;
        if(e.freeze > 0 && !dead)dt = 0;

        const stun = e.stun025 > 0;

        if(stun){
            s.warn = 0;
            s.vx *= .3;
        }

        a.born = Math.min(1, a.born + dt * 5);
        m.step(dt, s);

        const rig = sheet.rig;

        /* разворот не мгновенный: силуэт сжимается и раскрывается */
        const turn = Math.abs(m.turn) < .34 ? (m.turn < 0 ? -.34 : .34) : m.turn;

        rig.begin(turn < 0 ? -1 : 1, 1);
        rig.push(0, 0, 0, Math.abs(turn), 1);

        if(dead){
            const k = 1 - Math.pow(1 - dead, 2.2);

            m.ouch = .05;
            rig.push(-k * 15, -Math.sin(Math.min(1, dead * 1.5) * Math.PI) * 9, -k * 1.35);
        }else if(stun)rig.push(Math.sin(m.t * 22) * .7, 0, Math.sin(m.t * 7) * .1);
        else rig.push(0, 0, 0);

        a.kind.draw(m, rig, s, Math.max(dt, .0001));
        rig.pop();
        rig.pop();

        const elite = e.elite;

        const look = {
            outline:"#0b0912",
            rim:elite ? "#ffe9a0" : "#ffffff", rimK:elite ? .3 : .12,
            back:elite ? "#ffc857" : "#8fb6e8", backK:elite ? .5 : .12,
            flash:dead ? Math.max(0, .85 - dead * 5) : m.ouch < .08 ? .75 : 0,
            melt:dead > .22 ? (dead - .22) / .78 * .92 : 0,
            meltCol:ASH[a.name] || "#ffcf6a"
        };

        if(e.freeze > 0){
            look.tint = "#8fe4ff";
            look.tintK = .45;
        }else if(e.poison > 0){
            look.tint = "#8ed84e";
            look.tintK = .14;
        }else if(m.wind > .72 && !dead){
            /* последний миг замаха: враг вспыхивает — пора уклоняться */
            look.tint = "#ff5a48";
            look.tintK = .2 + Math.sin(m.t * 46) * .16;
        }

        sheet.bake(look);

        const px = Math.round(x), py = Math.round(y);

        X.shadow(c, px, py, Math.round((a.kind.r + 1) * (a.kind.float || s.air ? .72 : 1)), .44 * (1 - dead));

        c.save();
        c.imageSmoothingEnabled = false;

        /* рывок оставляет силуэты */
        if(s.rush > 0){
            for(const [d, alpha] of [[16, .18], [8, .32]]){
                const v = Math.max(1, Math.hypot(a.vx, a.vy));

                c.globalAlpha = alpha;
                c.drawImage(sheet.canvas, px - sheet.ox - Math.round(a.vx / v * d), py - sheet.oy - Math.round(a.vy / v * d * (castle() ? 1 : 0)));
            }

            c.globalAlpha = 1;
        }

        c.drawImage(sheet.canvas, px - sheet.ox, py - sheet.oy);

        if(rig.glows.length && dead < .4){
            c.globalCompositeOperation = "lighter";

            for(const [gx, gy, r, hex, alpha] of rig.glows){
                c.globalAlpha = Math.min(1, alpha * .55);
                c.drawImage(light(hex), Math.round(px + gx - r), Math.round(py + gy - r), Math.round(r * 2), Math.round(r * 2));
            }
        }

        c.restore();

        /* пыль из-под ног на рывке */
        if(s.rush > 0 && !e.fallen025){
            a.puff -= dt;

            if(a.puff <= 0){
                a.puff = .05;
                try{ burst(e.x - s.face * 8, e.y, "#c9b3a4", 2, 26); }catch(error){}
            }
        }

        if(dead)return;

        if(stun)stars(px, py - a.kind.h - 5, m.t);

        /* щит держит удар: золотая дуга впереди */
        if(e.shield > 0 && a.name !== "guardian" && e.type !== "boss")arc(px, py - 10, 14, 0, TAU, "#ffdc799a", 1);

        if(e.buff06 > 0){
            const f = Math.round(Math.sin(m.t * 6));

            for(const q of [-1, 1]){
                rect(px + q * 3 - 1, py - a.kind.h - 8 + f, 2, 2, "#ff527d");
                rect(px + q * 5 - 1, py - a.kind.h - 6 + f, 2, 2, "#ff527d");
            }
        }

        enemyStatus05(e, px, py, a.kind.h);
    }

    /* true — нарисовано; false — пусть рисует прежний код */
    function draw(e){
        if(failed > 6 || !e || e.type === "boss" || e.type === "dummy")return false;
        if(!KIND[kindOf(e)])return false;

        try{
            const s = project(e.x, e.y);

            paint(e, s.x, s.y);

            return true;
        }catch(error){
            failed++;
            console.warn("[MOBS 0.25]", error);

            return false;
        }
    }

    /* ---------- подсказки на земле ---------- */

    function lane(x, y, dir, len, p){
        /* бегущие шевроны вместо сплошной полосы */
        for(let i = 0; i < len; i += 11){
            const on = i / len < p;

            c.globalAlpha = on ? .95 : .34;
            c.fillStyle = on ? "#ffb07c" : "#ff4a5c";

            const px = Math.round(x + dir * (i + 8));

            c.fillRect(px, y - 3, 2, 1);
            c.fillRect(px + dir, y - 2, 2, 1);
            c.fillRect(px + dir * 2, y - 1, 2, 1);
            c.fillRect(px + dir, y, 2, 1);
            c.fillRect(px, y + 1, 2, 1);
        }
    }

    function telegraph(e, s){
        if(!(e.warn > 0) || e.type === "boss" || failed > 6)return false;

        const p = clamp(1 - e.warn / (e.warnMax || .5), 0, 1);
        const x = Math.round(s.x), y = Math.round(s.y);

        c.save();

        const kind = e.attackKind07, dir = e.direction07 < 0 ? -1 : 1;

        if(kind === "rush")lane(x, y, dir, 96, p);
        if(kind === "stab")lane(x, y, dir, 52, p);
        if(kind === "swipe" || kind === "slash")lane(x, y, dir, kind === "slash" ? 46 : 36, p);

        /* куда приземлится прыжок */
        if(kind === "leap" || kind === "slam"){
            const q = project(clamp(player.x + (player.vx || 0) * .22, e.x - 170, e.x + 170), e.y);

            c.fillStyle = "#ff7a5c";
            for(let i = 0; i < 18; i++){
                const a = i / 18 * TAU + visualTime * 2, r = (kind === "slam" ? 34 : 17) * (1.5 - p * .5);

                c.globalAlpha = .3 + p * .6;
                c.fillRect(Math.round(q.x + Math.cos(a) * r), Math.round(q.y + Math.sin(a) * r * .22), 2, 1);
            }
        }

        if(kind === "boom"){
            c.fillStyle = "#ffa15c";
            for(let i = 0; i < 30; i++){
                const a = i / 30 * TAU;

                c.globalAlpha = Math.sin(visualTime * 40) > 0 ? .9 : .4;
                c.fillRect(Math.round(x + Math.cos(a) * 54 * p), Math.round(y - 6 + Math.sin(a) * 40 * p), 2, 2);
            }
        }

        if(kind === "shoot" || kind === "snipe" || kind === "burst"){
            const n = 13;

            for(const add of e.fan025 || [0])for(let i = 2; i < n; i++){
                const d = i * 8 + (p * 24) % 8;

                c.globalAlpha = (1 - i / n) * (.35 + p * .6);
                c.fillStyle = "#ff9a80";
                c.fillRect(Math.round(x + Math.cos(e.aim + add) * d), Math.round(y - 11 + Math.sin(e.aim + add) * d), 2, 1);
            }
        }

        c.restore();

        return true;
    }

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
        const alive = Boolean(e && !e.dead && e.type !== "boss" && e.type !== "dummy" && KIND[kindOf(e)]);
        const result = killBefore.apply(this, arguments);

        if(alive && e.dead){
            try{
                const a = track(e);
                const body = {
                    type:e.type, variant06:e.variant06, id:e.id, x:e.x, y:e.y, r:e.r,
                    hp:0, max:e.max, dead:false, hit:0, warn:0, rush:0, freeze:0, burn:0, poison:0,
                    weak:0, elite:false, awake:true, resistant:-1, stolen:0, shield:0,
                    aim:0, ground07:true, direction07:a.face,
                    face025:player.x > e.x ? 1 : -1, fallen025:visualTime || .001
                };

                actors.set(body, a);
                corpses.push({body, place:place()});
                if(corpses.length > 24)corpses.shift();
            }catch(error){
                console.warn("[MOBS 0.25] death", error);
            }
        }

        return result;
    };

    /* павшие мобы идут в ту же очередь, что и павший босс */
    const stage = window.ArtsBackBossStage;

    if(stage){
        const before = stage.fallen;

        stage.fallen = function(){
            const list = before();

            if(!corpses.length)return list;

            const here = place(), now = visualTime;

            corpses = corpses.filter(q => q.place === here && now - q.body.fallen025 < DEATH && now >= q.body.fallen025);

            return corpses.length ? list.concat(corpses.map(q => q.body)) : list;
        };
    }

    window.ArtsBackMobStage = {
        version:"0.25",
        draw,
        telegraph,
        height:e => (KIND[kindOf(e)] || {h:21}).h,
        report:() => ({corpses:corpses.length, failed})
    };

    console.info("%c MOB STAGE 0.25 ", "background:#1a2036;color:#ffb27c", Object.keys(KIND).length + " living enemies");
})();
