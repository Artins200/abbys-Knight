/* ============================================================
   АУРА БОССОВ — всё, что происходит вокруг тела
   ------------------------------------------------------------------
   · стихия зала: лучи, споры, пепел, метель, звёздная пыль;
   · замах стягивает силу в точку, удар раскалывает пол;
   · вторая фаза: силуэт горит своей стихией, рёв накрывает весь экран;
   · гибель: из тела рвутся лучи.

   На бой не влияет. BossStage зовёт under() до тела и over() после.
   ============================================================ */
;(function bossAura024(){

    "use strict";

    if(window.__BOSS_ART_OFF)return;

    const T = window.ArtsBackTheatre;
    const R = window.ArtsBackPixelRig;

    if(!T || !R)return;

    const {px, glow, soft, clamp} = T;
    const {hash, noise, mix} = R;
    const PI2 = Math.PI * 2;

    /* тёмный, основной, светлый, блик */
    const THEME = [
        {c:["#8a3a14", "#e8942c", "#ffd36a", "#fffbe0"], shard:"blade"},
        {c:["#1c3a24", "#4a8a3a", "#9ae06a", "#e8ffb0"], shard:"thorn"},
        {c:["#5a1014", "#d8401c", "#ff9a3c", "#fff0b0"], shard:"flame"},
        {c:["#1c3a78", "#4a9ae0", "#a8e8ff", "#ffffff"], shard:"ice"},
        {c:["#2a0f4e", "#8a3ae0", "#d08aff", "#ffffff"], shard:"star"}
    ];

    const states = new WeakMap();
    const tint = document.createElement("canvas");
    const tq = tint.getContext("2d");
    let extra = null;               /* рёв второй фазы — на весь экран */

    function state(a){
        let s = states.get(a);

        if(!s){
            s = {time:null, clip:"", parts:[], marks:[], hit:false, rage:0};
            states.set(a, s);
        }

        return s;
    }

    const place = (e, x, y, wx, wy) => {
        if(e.stage023)return [x + wx - e.x, y + wy - e.y];

        const p = project(wx, wy, 0);

        return [p.x, p.y];
    };

    /* ---------- раскол пола ---------- */

    function crack(s, e, dir, power, n){
        const lines = [];

        for(let i = 0; i < n; i++){
            const g = i / n * PI2 + Math.random() * .5, l = (24 + Math.random() * 22) * power, p = [[0, 0]];

            for(let j = 1; j <= 5; j++){
                const u = j / 5, w = (Math.random() - .5) * 11;

                p.push([Math.cos(g) * l * u - Math.sin(g) * w, (Math.sin(g) * l * u + Math.cos(g) * w) * .52]);
            }

            lines.push(p);
        }

        const shards = [];

        for(let i = 0; i < 9 * power; i++){
            const g = Math.random() * PI2, l = (12 + Math.random() * 30) * power;

            shards.push({x:Math.cos(g) * l, y:Math.sin(g) * l * .5, h:9 + Math.random() * 15 * power, d:l / 260, a:(Math.random() - .5) * .8 + Math.cos(g) * .35});
        }

        shards.sort((a, b) => a.y - b.y);
        s.marks.push({x:e.x + dir * 30, y:e.y + 2, t:0, max:1.7, power, lines, shards});
    }

    function drawShard(q, kind, C, x, y, h, a, t){
        if(h < 1)return;

        if(kind === "flame"){
            for(let j = 0; j < h; j += 2){
                const w = (1 - j / h) * 7, X = x + Math.sin(t * 13 + j * .3) * j * .12;

                px(q, X - w / 2, y - j, w, 2, C[1]);
                if(w > 2.6)px(q, X - w / 4, y - j, w / 2, 2, j < h * .5 ? C[3] : C[2]);
            }

            return;
        }

        if(kind === "star"){
            const Y = y - h * .8 - Math.sin(t * 4 + x) * 2, r = Math.min(5, h * .3);

            for(let j = -r; j <= r; j++){
                const w = r - Math.abs(j);

                px(q, x - w, Y + j, w * 2 + 1, 1, C[0]);
                if(w > 1)px(q, x - w + 1, Y + j, w * 2 - 1, 1, j < 0 ? C[3] : C[2]);
            }

            return;
        }

        const w0 = kind === "ice" ? 6 : kind === "thorn" ? 4 : 3;

        for(let j = 0; j < h; j++){
            const u = j / h, w = (1 - u) * w0 + 1;
            const X = x + Math.sin(a) * j + (kind === "thorn" ? Math.sin(u * 3) * 4 * Math.sign(a || 1) : 0);

            px(q, X - w / 2 - 1, y - j, w + 2, 1, C[0]);
            px(q, X - w / 2, y - j, w, 1, kind === "thorn" ? C[1] : C[2]);
            px(q, X - w / 2, y - j, Math.max(1, w * .4), 1, C[3]);
        }
    }

    function drawMark(q, m, C, kind, x, y){
        const k = m.t / m.max, grow = soft(m.t / .16), fade = 1 - soft((k - .45) / .55);

        q.save();
        q.globalAlpha = fade;

        for(const p of m.lines){
            const n = (p.length - 1) * grow;

            for(let i = 0; i < n; i++){
                const a = p[i], b = p[i + 1], u = Math.min(1, n - i), steps = 7;

                for(let j = 0; j <= steps * u; j++){
                    const X = x + mix(a[0], b[0], j / steps), Y = y + mix(a[1], b[1], j / steps), w = i < 2 ? 3 : 2;

                    px(q, X - 1, Y, w + 1, 2, "#0a0612");
                    if(k < .72)px(q, X, Y, w - 1, 1, k < .2 ? C[3] : k < .45 ? C[2] : C[1]);
                }
            }
        }

        q.globalAlpha = 1;
        glow(q, x, y, 58 * m.power, C[2], (1 - soft(k * 2.2)) * .8, 1, .5);

        /* волна по полу */
        const w = m.t / .42;

        if(w < 1){
            const r = (1 - (1 - w) ** 2) * 66 * m.power;

            q.globalAlpha = 1 - w;

            for(let i = 0; i < r * 1.7; i++){
                const g = i / (r * 1.7) * PI2;

                px(q, x + Math.cos(g) * r, y + Math.sin(g) * r * .5, 3, 2, w < .4 ? C[3] : C[2]);
            }
        }

        q.globalAlpha = 1;

        for(const o of m.shards){
            const t = m.t - o.d;

            if(t <= 0)continue;

            const h = o.h * soft(t / .1) * (1 - soft((t - .45) / .5));

            drawShard(q, kind, C, x + o.x, y + o.y, h, o.a, m.t);
        }

        q.restore();
    }

    /* ---------- голос и вес босса ---------- */

    const SB = (n, o) => { if(window.ArtsBackSound)window.ArtsBackSound.play(n, o); };
    /* чем бьёт каждый: металл, гниль, огонь, лёд, звёзды */
    const VOICE = [["clang", .9, .5], ["goo", .8, .8], ["fire", .8, .9], ["ice", .8, .6], ["cast", .7, .6]];

    function speak(s, a, e){
        const actor = a.actor, id = a.id, V = VOICE[id];

        if(actor.warn > 0 && !(s.warn > 0)){
            SB("growl" + id, {vol:.62, gap:.7, spread:.2});
            SB("charge", {vol:.28, rate:1.35, gap:.5});
        }

        s.warn = actor.warn;

        if(actor.clip !== s.clip){
            if(actor.clip === "strike")SB("heavy", {vol:.72, rate:.8 + id * .04});
            else if(actor.clip === "cast"){ SB("cast", {vol:.45, rate:.8}); SB(V[0], {vol:.4 * V[1]}); }
            else if(actor.clip === "roar"){ SB("roar" + id, {vol:1.2, gap:.4, spread:.03}); SB("charge", {vol:.4}); }
            else if(actor.clip === "dodge")SB("wing", {vol:.6});
        }

        /* тяжёлые шаги */
        if(actor.mode === "walk" || actor.mode === "rush"){
            const n = Math.floor(actor.walk / Math.PI);

            if(n !== s.steps){
                s.steps = n;
                SB("step", {vol:.4, gap:.16, rate:id === 3 ? 1.3 : 1});
            }
        }
    }

    /* ---------- ход времени ---------- */

    function tick(s, a, e, dt, rig){
        const actor = a.actor, TH = THEME[a.id], C = TH.c;

        if(!e.stage023 && dt > 0)speak(s, a, e);

        /* начало клипа — событие */
        if(actor.clip !== s.clip){
            s.clip = actor.clip;
            s.hit = false;

            if(actor.clip === "roar"){
                extra = {t:0, max:1.5, C, e};
                s.rage = .001;
            }
        }

        if(!s.hit && (actor.clip === "strike" && actor.clipT > .1 || actor.clip === "roar" && actor.clipT > .34 || actor.clip === "cast" && actor.clipT > .2)){
            s.hit = true;

            if(!e.stage023){
                SB(actor.clip === "roar" ? "quake" : "slam", {vol:actor.clip === "cast" ? .55 : .95, gap:.1});
                SB(VOICE[a.id][0], {vol:VOICE[a.id][2], rate:VOICE[a.id][1], gap:.1});
            }

            const big = actor.clip === "roar" ? 1.8 : (actor.clip === "strike" ? 1 : .72) * (e.phase === 2 ? 1.2 : 1);

            crack(s, e, actor.clip === "strike" ? actor.face : 0, big, actor.clip === "roar" ? 11 : 7);

            if(!e.stage023){
                try{
                    shake = Math.max(shake || 0, actor.clip === "roar" ? 9 : 4);
                    if(actor.clip === "roar")sound(74, .9, "sawtooth", .06, 30);
                }catch(error){}
            }
        }

        if(e.phase === 2)s.rage = Math.min(1, (s.rage || .5) + dt * .8);
        if(actor.dead)s.rage = Math.max(0, s.rage - dt);

        for(const m of s.marks)m.t += dt;

        s.marks = s.marks.filter(m => m.t < m.max);

        /* силуэт горит: искры рождаются прямо на его пикселях */
        const n = (s.rage > 0 ? 5 : 0) + (actor.dead ? 9 : 0);

        for(let i = 0; i < n && dt > 0; i++){
            const X = 30 + Math.random() * (rig.w - 60) | 0, Y = 14 + Math.random() * (rig.h - 40) | 0;

            if(!(rig.out[Y * rig.w + X] >>> 24))continue;

            s.parts.push({
                x:X - rig.ox, y:Y - rig.oy,
                vx:(Math.random() - .5) * 14, vy:-22 - Math.random() * 44,
                t:0, max:.35 + Math.random() * .5, s:Math.random() < .35 ? 3 : 2, w:Math.random() * 6
            });
        }

        /* замах: сила стекается к боссу */
        const warn = e.warn > 0 ? 1 - e.warn / (e.warnMax || .88) : 0;

        if(warn > 0 && dt > 0)for(let i = 0; i < 2 + warn * 3; i++){
            const g = Math.random() * PI2, r = 46 + Math.random() * 34;

            s.parts.push({pull:true, g, r, t:0, max:.42, s:1, x:0, y:0});
        }

        for(const p of s.parts){
            p.t += dt;

            if(!p.pull){
                p.x += (p.vx + Math.sin(p.t * 9 + p.w) * 16) * dt;
                p.y += p.vy * dt;
            }
        }

        s.parts = s.parts.filter(p => p.t < p.max);
        if(s.parts.length > 170)s.parts.splice(0, s.parts.length - 170);
    }

    function under(a, e, x, y, rig, sheet){
        const s = state(a), C = THEME[a.id].c, actor = a.actor;
        const dt = s.time === null ? 0 : clamp(actor.t - s.time, 0, .05);

        s.time = actor.t;
        tick(s, a, e, dt, rig);

        /* сцена финала рисует свой свет сама */
        if(e.finale024)return;

        /* рёв: мир гаснет, сам босс остаётся ярким */
        if(extra && extra.e === e){
            c.save();
            c.globalAlpha = Math.sin(Math.min(1, extra.t / extra.max * 1.3) * Math.PI) * .62;
            px(c, 0, 0, VW, VH, "#07040f");
            c.restore();
        }

        for(const m of s.marks){
            const p = place(e, x, y, m.x, m.y);

            drawMark(c, m, C, THEME[a.id].shard, p[0], p[1]);
        }

        if(s.rage <= 0)return;

        /* пылающий контур: силуэт, залитый стихией, дышит за спиной */
        if(tint.width !== sheet.width || tint.height !== sheet.height){
            tint.width = sheet.width;
            tint.height = sheet.height;
        }

        tq.globalCompositeOperation = "copy";
        tq.drawImage(sheet, 0, 0);
        tq.globalCompositeOperation = "source-in";
        tq.fillStyle = C[1];
        tq.fillRect(0, 0, tint.width, tint.height);

        c.save();
        c.imageSmoothingEnabled = false;
        glow(c, x, y - 34, 74, C[1], s.rage * (.34 + Math.sin(actor.t * 5) * .08));

        for(let i = 0; i < 4; i++){
            const u = (actor.t * 1.7 + i / 4) % 1;

            c.globalAlpha = s.rage * (1 - u) * .34;
            c.drawImage(tint, Math.round(x - rig.ox + Math.sin(actor.t * 6 + i * 2) * u * 3), Math.round(y - rig.oy - u * 11));
        }

        c.globalAlpha = s.rage * .6;

        for(const [i, j] of [[-1, 0], [1, 0], [0, -1]])c.drawImage(tint, x - rig.ox + i, y - rig.oy + j);

        c.restore();
    }

    function over(a, e, x, y, rig){
        if(e.finale024)return;

        const s = state(a), C = THEME[a.id].c, actor = a.actor;
        const core = rig.glows[0] ? [rig.glows[0][0], rig.glows[0][1]] : [0, -36];

        c.save();

        for(const p of s.parts){
            const k = p.t / p.max;

            if(p.pull){
                const r = p.r * (1 - k * k), X = x + core[0] + Math.cos(p.g + k * 1.3) * r, Y = y + core[1] + Math.sin(p.g + k * 1.3) * r * .8;

                c.globalAlpha = k;
                px(c, X, Y, 2, 2, k > .6 ? C[3] : C[2]);
                continue;
            }

            c.globalAlpha = 1 - k * k;
            px(c, x + p.x, y + p.y, p.s * (1 - k * .5), p.s * (1 - k * .3) + 1, k < .25 ? C[3] : k < .6 ? C[2] : C[1]);
        }

        /* гибель: свет рвётся наружу */
        if(actor.clip === "death"){
            const k = clamp(actor.clipT / 2.6, 0, 1), n = 11;

            c.globalCompositeOperation = "lighter";
            c.fillStyle = C[2];

            for(let i = 0; i < n; i++){
                const on = soft((k - i / n * .62) / .16) * (1 - soft((k - .82) / .18));

                if(on <= 0)continue;

                const g = i * 2.4 + actor.t * .16, l = (60 + hash(i, 4) * 90) * on, w = .05 + hash(i, 5) * .07;

                c.globalAlpha = .3 * on;
                c.beginPath();
                c.moveTo(x, y - 30);
                c.lineTo(x + Math.cos(g - w) * l, y - 30 + Math.sin(g - w) * l);
                c.lineTo(x + Math.cos(g + w) * l, y - 30 + Math.sin(g + w) * l);
                c.fill();
            }

            c.globalCompositeOperation = "source-over";
            glow(c, x, y - 30, 30 + k * 60, C[2], Math.sin(Math.min(1, k * 1.15) * Math.PI) * .9);

            const z = (k - .8) / .2;

            if(z > 0){
                c.globalAlpha = 1 - z;

                for(let i = 0; i < 90; i++){
                    const g = i / 90 * PI2;

                    px(c, x + Math.cos(g) * z * 110, y - 26 + Math.sin(g) * z * 66, 3, 3, C[3]);
                }
            }
        }

        c.restore();
    }

    /* ============================================================
       СТИХИЯ ЗАЛА
       ============================================================ */

    function weather(id, C, k, rage){
        const t = visualTime, w = VW, h = VH, n = Math.round((30 + rage * 26) * k);

        c.save();

        if(id === 0){
            /* лучи сквозь витражи */
            c.globalCompositeOperation = "lighter";
            c.fillStyle = C[2];

            for(let i = 0; i < 5; i++){
                const x = w * (i + .5) / 5 + Math.sin(t * .2 + i) * 22;

                c.globalAlpha = (.035 + Math.sin(t * .7 + i * 2) * .018) * k * (1 + rage);
                c.beginPath();
                c.moveTo(x, 0);
                c.lineTo(x + 26, 0);
                c.lineTo(x - 44, h);
                c.lineTo(x - 108, h);
                c.fill();
            }

            c.globalCompositeOperation = "source-over";
        }

        for(let i = 0; i < n; i++){
            const a = hash(i, 31), b = hash(i, 32), d = hash(i, 33), near = d > .75 ? 2 : 1;
            let x, y, col = C[2], ww = near, hh = near, al = .75;

            if(id === 3){
                /* метель */
                x = (a * w + t * (26 + d * 46) * (1 + rage) + Math.sin(t * 1.4 + i) * 9) % (w + 20) - 10;
                y = (b * h + t * (22 + d * 44)) % (h + 10) - 5;
                col = d > .5 ? C[3] : C[2];
            }else if(id === 2){
                /* угли вверх, пепел вниз */
                if(i % 3){
                    x = a * w + Math.sin(t * 1.6 + i * 2) * 13;
                    y = h - (b * h + t * (20 + d * 52)) % (h + 10);
                    col = noise(i, t * 6) > .5 ? C[3] : C[1];
                }else{
                    x = (a * w + t * 8 + Math.sin(t + i) * 10) % w;
                    y = (b * h + t * (11 + d * 13)) % h;
                    col = "#7a6a70";
                    al = .5;
                }
            }else if(id === 1){
                x = a * w + Math.sin(t * .7 + i * 1.7) * 24;
                y = h - (b * h + t * (7 + d * 15)) % (h + 10);
                al = .35 + Math.max(0, Math.sin(t * 2 + i)) * .6;
                col = d > .6 ? C[3] : C[2];
            }else if(id === 4){
                /* пыль летит по спирали */
                const g = a * PI2 + t * (.12 + d * .16), r = (1 - (b + t * .06) % 1) * w * .62;

                x = w / 2 + Math.cos(g) * r;
                y = h / 2 + Math.sin(g) * r * .62;
                col = d > .7 ? C[3] : d > .35 ? C[2] : C[1];
            }else{
                x = a * w + Math.sin(t * .5 + i) * 16;
                y = (b * h + t * (4 + d * 9)) % h;
                al = .3 + Math.max(0, Math.sin(t * 1.7 + i * 3)) * .7;
                col = d > .5 ? C[3] : C[2];
            }

            c.globalAlpha = al * k;
            px(c, x, y, ww, hh, col);
        }

        /* края экрана темнеют и наливаются стихией */
        if(rage > 0){
            const p = .5 + Math.sin(t * 3) * .14;

            for(let i = 0; i < 9; i++){
                c.globalAlpha = rage * p * .3 * (1 - i / 9);
                px(c, 0, i * 3, w, 3, C[0]);
                px(c, 0, h - 3 - i * 3, w, 3, C[0]);
                px(c, i * 3, 0, 3, h, C[0]);
                px(c, w - 3 - i * 3, 0, 3, h, C[0]);
            }
        }

        c.restore();
    }

    /* рёв: круги и рывок линий от босса на весь экран */
    function shout(dt){
        const o = extra;

        o.t += dt;

        /* босса уже нет или началась сцена — рёв обрывается вместе с ним */
        if(o.t >= o.max || o.e.dead || o.e.finale024 || !enemies.includes(o.e) && !o.e.stage023){
            extra = null;
            return;
        }

        const p = project(o.e.x, o.e.y, 0), k = o.t / o.max, C = o.C;

        c.save();

        const a = soft(o.t / .3) * (1 - soft((k - .6) / .4));

        for(let i = 0; i < 44; i++){
            const g = i / 44 * PI2 + noise(i, Math.floor(o.t * 16)) * .16, r = 78 + noise(i, Math.floor(o.t * 16) + 7) * 46;

            c.globalAlpha = a * .8;

            for(let j = 0; j < 210; j += 3){
                const X = p.x + Math.cos(g) * (r + j), Y = p.y - 34 + Math.sin(g) * (r + j) * .8;

                if(X < 0 || Y < 0 || X > VW || Y > VH)break;

                px(c, X, Y, 2, 2, i % 3 ? C[2] : C[3]);
            }
        }

        for(let i = 0; i < 3; i++){
            const u = (o.t - .3 - i * .2) / .6;

            if(u <= 0 || u >= 1)continue;

            c.globalAlpha = 1 - u;

            const r = 30 + u * 210;

            for(let j = 0; j < r; j++){
                const g = j / r * PI2;

                px(c, p.x + Math.cos(g) * r, p.y - 30 + Math.sin(g) * r * .7, 4, 3, C[2]);
            }
        }

        c.restore();
    }

    let power = 0, fury = 0, shown = 0, last = null;

    const drawBefore = drawWorld;

    drawWorld = function(){
        const result = drawBefore.apply(this, arguments);

        try{
            const dt = last === null ? 0 : clamp(visualTime - last, 0, .05);

            last = visualTime;

            if(home07 || mode === "story" && !window.ArtsBackFinale)return result;

            const e = castleMode08() ? enemies.find(v => v.type === "boss" && !v.dead) : null;

            power = clamp(power + (e ? dt : -dt) * .9, 0, 1);
            fury = clamp(fury + (e && e.phase === 2 ? dt : -dt) * .8, 0, 1);

            if(e)shown = clamp(Math.round(e.bossID06 || 0), 0, 4);
            if(power > 0)weather(shown, THEME[shown].c, power, fury);
            if(extra)shout(dt);
        }catch(error){
            extra = null;
        }

        return result;
    };

    window.ArtsBackBossAura = {version:"0.24", under, over, THEME};

    console.info("[BOSS 0.24] стихии боссов подключены");
})();
