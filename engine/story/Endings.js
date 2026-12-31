/* ============================================================
   ДВЕ КОНЦОВКИ
   ------------------------------------------------------------------
   · hands()  — глазами рыцаря: ладони в крови, внутренний спор и выбор;
   · clean()  — те же ладони, отмытые, в свете нового солнца («Чистые руки»);
   · throne() — престол в тронном зале замка: души всех убитых, всё его
     золото, мечи и реликвии — и ничто больше не может его ранить («Бог Бездны»).

   Каждая часть — генератор для Theatre. Пока она идёт, кадр рисует она
   (E.active), а комнату и диалог с кузнецом ведёт StoryIntro.
   ============================================================ */
;(function endings027(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const F = window.ArtsBackFallenCastle;
    const R = window.ArtsBackPixelRig;
    const H = window.ArtsBackHands;
    const Bosses = window.ArtsBackBosses;
    const Mobs = window.ArtsBackMobModels;
    const X = window.ArtsBackChibi;
    const Smith = window.ArtsBackBlacksmith;
    const mood = window.ArtsBackKnightMood;
    const Col = window.ArtsBackOmegaColossus;
    const Hall = window.ArtsBackThroneHall;
    const Souls = window.ArtsBackBossSouls;

    if(!T || !F || !R || !H || !Bosses || !Mobs || !X || !Smith || !mood || !Hall)return;

    const {px, layer, glow, soft, clamp} = T;
    const {hash, mix, TAU, material} = R;
    const wait = T.wait, tween = T.tween;
    const snd = (name, o) => { try{ window.ArtsBackSound.play(name, o); }catch(error){} };

    let A = null;                /* текущая часть */

    /* ============================================================
       ОБЩЕЕ: призраки боссов и разъедающийся низ
       ============================================================ */

    class Ghost{

        constructor(id, tint, k){
            this.id = id;
            this.a = new Bosses.BossActor(id, id + 1);
            this.rig = new R.PixelRig(208, 168, 104, 134);
            this.g = layer(208, 168);
            this.img = new ImageData(new Uint8ClampedArray(this.rig.out.buffer), 208, 168);
            this.tint = tint;
            this.k = k;
            this.core = null;
            this.owe = 0;
            this.face = 1;
            for(let i = 0; i < 30; i++)this.feed(1 / 60);
            this.shoot();
        }

        feed(dt){
            this.a.update(dt, {x:0, y:0, face:this.face, phase:2, skipIntro:true, finale:this.clip || ""});
        }

        /* снимок позы: призраку хватает 12 кадров в секунду */
        shoot(){
            const tone = this.a.draw(this.rig);

            /* Точка сердца уже находится в локальных координатах
               текущей позы и с учётом разворота модели. rig.at
               переводит её в координаты спрайта, включая зеркало. */
            if(this.a.model.core){
                const core = this.a.model.core(this.a);

                this.core = core ? this.rig.at(core[0], core[1]) : null;
            }else this.core = null;

            tone.tint = this.tint;
            tone.tintK = this.k;
            this.rig.finish(tone);
            this.g.putImageData(this.img, 0, 0);
            this.g.save();
            this.g.globalCompositeOperation = "destination-out";

            /* низ тает рваными зубцами */
            for(let i = 0; i < 208; i += 2){
                const h = 8 + hash(i, this.id) * 20 + Math.sin(this.a.t * 2 + i * .2) * 4;

                this.g.fillRect(i, 140 - h, 2, 60);
            }

            this.g.globalAlpha = .4;
            this.g.fillRect(0, 108, 208, 60);
            this.g.restore();
        }

        step(dt){
            this.owe += dt;
            if(this.owe < 1 / 12)return;

            for(let i = 0; i < 5; i++)this.feed(this.owe / 5);
            this.owe = 0;
            this.shoot();
        }

        draw(q, x, y, scale, alpha){
            if(alpha <= .01)return;

            q.save();
            q.imageSmoothingEnabled = false;
            q.translate(x, y);
            q.scale(scale, scale);
            q.globalAlpha *= alpha;
            q.drawImage(this.g.canvas, -104, -134);
            q.globalCompositeOperation = "lighter";
            q.globalAlpha *= .4;
            q.drawImage(this.g.canvas, -104, -134);
            q.restore();
        }
    }

    /* ============================================================
       РУКИ
       ============================================================ */

    let hands = null;
    const blur = {far:null, on:null};

    /* расфокус: кусок комнаты сжат в горсть точек и растянут обратно */
    function defocus(from, x, y, w){
        const g = blur.far || (blur.far = layer(48, 27)), h = w * VH / VW;

        g.imageSmoothingEnabled = true;
        g.drawImage(from.canvas, x * HD, y * HD, w * HD, h * HD, 0, 0, 48, 27);

        const o = blur.on && blur.on.canvas.width === VW ? blur.on : blur.on = layer(VW, VH);

        o.imageSmoothingEnabled = true;
        o.imageSmoothingQuality = "high";
        o.drawImage(g.canvas, 0, 0, VW, VH);

        return o.canvas;
    }

    function blank(kind, extra){
        return Object.assign({
            kind, t:0, back:null, dark:1, rise:0, blood:.62, l:.06, r:.06, lt:.06, rt:.06, shake:0,
            pick:0, ask:0, asked:false, done:0, th:null, press:false, drops:[], heart:0, hx:0, hy:0, ghost:null, ghostK:0, ghostT:0,
            white:0, black:0, warm:0, beat:0, no:0, mx:null
        }, extra);
    }

    /* внутренний голос: "" — сам себе, "gold" — отдать, "dark" — оставить */
    function think(text, voice, o){
        let mine = null;

        return dt => {
            if(!mine){
                mine = A.th = Object.assign({text, voice:voice || "", t:0, n:0, out:0, tick:0}, o);
                A.press = false;
            }

            const all = text.length;

            mine.t += dt;

            const was = Math.floor(mine.n);

            mine.n = Math.min(all, mine.n + dt * (mine.speed || 26));

            if(Math.floor(mine.n) > was && ++mine.tick % 2 === 0){
                try{ sound(voice === "gold" ? 330 : voice === "dark" ? 92 : 180, .09, "sine", .012, voice === "gold" ? 300 : 78); }catch(error){}
            }

            if(A.press){
                A.press = false;
                if(mine.n < all)mine.n = all;
                else mine.over = true;
            }

            if(mine.n >= all){
                mine.rest = (mine.rest || 0) + dt;
                if(mine.rest > (mine.hold || 1.1) + all * .034)mine.over = true;
            }

            if(!mine.over)return false;

            mine.out += dt;

            return mine.out > .22;
        };
    }

    const VOICE = {
        "":["#f0e6ff", "#2a1238"],
        gold:["#ffe08a", "#5a2a10"],
        dark:["#e08cff", "#2e0838"]
    };

    function wrap(q, text, width){
        const rows = [];
        let row = "";

        for(const word of text.split(" ")){
            const next = row ? row + " " + word : word;

            if(row && q.measureText(next).width > width){
                rows.push(row);
                row = word;
            }else row = next;
        }

        rows.push(row);

        return rows;
    }

    function drawThought(q){
        const m = A.th;

        if(!m)return;

        const [col, deep] = VOICE[m.voice], big = m.big ? 21 : 15, k = 1 - clamp(m.out / .2, 0, 1);

        q.save();
        q.font = `italic ${m.big ? "bold " : ""}${big}px Georgia,serif`;
        q.textBaseline = "middle";
        q.textAlign = "left";
        m.rows = m.rows || wrap(q, m.text, VW * .72);

        const step = big + 6, top = 46 - (m.rows.length - 1) * step / 2;
        let left = Math.floor(m.n);

        /* тень под строкой, чтобы текст читался на любом фоне */
        for(let i = 0; i < 9; i++){
            q.globalAlpha = (A.kind === "clean" ? .025 : .1) * k;
            q.fillStyle = "#06030c";
            q.fillRect(0, top - step * .5 - 14 + i * 2, VW, step * m.rows.length + 28 - i * 4);
        }

        m.rows.forEach((row, i) => {
            const part = row.slice(0, Math.max(0, left));

            left -= row.length + 1;
            if(!part)return;

            const jx = m.voice === "dark" ? Math.sin(m.t * 27 + i) * .6 : 0;
            const x = Math.round(VW / 2 - q.measureText(row).width / 2 + jx), y = Math.round(top + i * step);

            q.globalAlpha = k;
            q.fillStyle = "#05030a";
            for(const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2]])q.fillText(part, x + a, y + b);
            q.fillStyle = deep;
            q.fillText(part, x, y + 1);
            q.fillStyle = col;
            q.fillText(part, x, y);
        });

        q.restore();
    }

    /* где лежит ладонь: [x, y] в кадре */
    function palmAt(side){
        const s = side < 0 ? A.lp : A.rp;

        return s || [VW / 2 + side * 110, VH * .55];
    }

    function drawHands(q){
        const t = A.t, w = VW, h = VH;

        px(q, 0, 0, w, h, "#07040c");

        if(A.back){
            const sway = Math.sin(t * .7) * 5;

            q.save();
            q.globalAlpha = 1 - A.dark * .94;
            q.drawImage(A.back, -12 + sway, -8 + Math.sin(t * .9) * 3, w + 24, h + 16);
            q.restore();
        }

        if(A.kind === "hands"){
            /* кровавый туман */
            glow(q, w / 2, h * .62, 250, "#7a1024", .34 * A.dark + A.beat * .16);
        }else{
            glow(q, w / 2, h * .1, 330, "#ffcf70", .5 * A.warm);
            glow(q, w / 2, h * .3, 190, "#fff2c0", .4 * A.warm);
        }

        /* тот, о ком он думает */
        if(A.ghost && A.ghostK > .01){
            const g = A.ghost, k = A.ghostK;

            glow(q, w / 2, h * .46, 120, "#c0203a", .4 * k);
            g.draw(q, w / 2, h * .93 - 16 * soft(k), 1.7, k * .8);
        }

        /* руки поднимаются, дышат и дрожат */
        const up = soft(A.rise), breath = Math.sin(t * 1.6) * 2.4, j = A.shake;
        const tr = n => (Math.sin(t * 37 + n) + Math.sin(t * 23.3 + n * 2)) * .55 * j;
        const lift = s => clamp(A.pick * s, -1, 1);
        const pl = A.plk = mix(A.plk || 0, A.asked ? lift(-1) : 0, .14), pr = A.prk = mix(A.prk || 0, A.asked ? lift(1) : 0, .14);
        const base = h * .985 + (1 - up) * 190;
        const L = {x:-112 + tr(1) - pl * 7, y:base - 100 - breath - pl * 15 + tr(4), a:.13 + Math.sin(t * .8) * .012, c:A.l, s:1.34 + pl * .06};
        const Rr = {x:112 + tr(2) + pr * 7, y:base - 100 - breath * .8 - pr * 15 + tr(5), a:-.13 - Math.sin(t * .8 + 1) * .012, c:A.r, s:1.34 + pr * .06};

        if(!hands)hands = new H.Hands();

        const Y0 = h - 4;

        A.lp = [w / 2 + L.x + 4, L.y - 42];
        A.rp = [w / 2 + Rr.x - 4, Rr.y - 42];
        L.y -= Y0;
        Rr.y -= Y0;

        const warm = A.kind === "clean";

        if(A.asked && pl > .02)glow(q, A.lp[0], A.lp[1] + 6, 130, "#ffb84a", pl * .75);
        if(A.asked && pr > .02)glow(q, A.rp[0], A.rp[1] + 6, 130, "#9a2cff", pr * .8);

        hands.draw(q, w / 2, Y0, {l:L, r:Rr, blood:A.blood, look:warm
            ? {rim:"#fff6d0", rimK:.5, back:"#ffd070", backK:.5, tint:"#ffc868", tintK:.1 * A.warm}
            : {rim:"#ffb0a0", rimK:.2, back:"#8a2cff", backK:.22, tint:"#2a0a26", tintK:.1 + A.dark * .08}});

        /* сердце между ладонями: ждёт, куда его потянут */
        if(A.heart > 0){
            const gx = w / 2, gy = h * .44, to = A.pick < 0 ? A.lp : A.pick > 0 ? A.rp : [gx, gy];

            A.hx = mix(A.hx || gx, A.pick ? to[0] : gx, .11);
            A.hy = mix(A.hy || gy, A.pick ? to[1] - (A.pick > 0 ? 8 : 16) : gy, .11);

            const y = A.hy + Math.sin(t * 1.8) * 3;

            if(A.asked && A.pick > 0 && A.r > .5){
                /* свет бьёт сквозь пальцы */
                for(let i = 0; i < 9; i++){
                    const a = i / 9 * TAU + t * .6, l = 60 + Math.sin(t * 6 + i * 2) * 20;

                    q.save();
                    q.globalCompositeOperation = "lighter";
                    q.fillStyle = i % 2 ? "#c060ff" : "#ffb84a";

                    for(let n = 0; n < 5; n++){
                        const m = l * (.3 + n * .17);

                        q.globalAlpha = .1 * (A.r - .4);
                        q.beginPath();
                        q.moveTo(A.hx, y);
                        q.lineTo(A.hx + Math.cos(a - .07) * m, y + Math.sin(a - .07) * m);
                        q.lineTo(A.hx + Math.cos(a + .07) * m, y + Math.sin(a + .07) * m);
                        q.fill();
                    }

                    q.restore();
                }

                glow(q, A.hx, y, 50, "#ffcf70", .8);
            }else{
                q.save();
                q.globalAlpha = A.heart;
                window.ArtsBackDuel.heartAt(q, A.hx, y, t, 6.4 * soft(A.heart), .8);
                glow(q, A.hx, y, 96, "#ff9a3c", .4 * A.heart);
                q.restore();
            }
        }

        /* капли */
        for(const d of A.drops){
            const c0 = warm ? "#c8f2ff" : "#8a1226", c1 = warm ? "#ffffff" : "#ff5a6a";

            px(q, d.x - 1, d.y - d.l, 3, d.l + 2, "#0a0410");
            px(q, d.x, d.y - d.l + 1, 1, d.l, c0);
            px(q, d.x, d.y, 1, 1, c1);
        }

        /* тьма по краям */
        q.save();
        q.fillStyle = "#050208";

        for(let i = 0; i < 9; i++){
            q.globalAlpha = (warm ? .025 : .1) * (.5 + A.dark * .5);
            q.fillRect(0, 0, 46 - i * 5, h);
            q.fillRect(w - 46 + i * 5, 0, 46 - i * 5, h);
            q.fillRect(0, 0, w, 26 - i * 3);
        }

        q.restore();

        if(A.asked)drawChoice(q);
        drawThought(q);
    }

    function plate(q, x, y, text, sub, on, tone){
        const k = soft(A.ask), w = 150, h = 34, X = Math.round(x - w / 2), Y = Math.round(y - h / 2 + (1 - k) * 24 - on * 3);

        q.save();
        q.globalAlpha = k * (.72 + on * .28);
        px(q, X - 2, Y - 2, w + 4, h + 4, "#05030a");
        px(q, X, Y, w, h, mixHex("#4a3a58", tone[0], on));
        px(q, X + 1, Y + 1, w - 2, h - 2, mixHex("#241830", tone[1], on));
        px(q, X + 2, Y + 2, w - 4, h - 4, "#0e0818");
        if(on > .1)px(q, X + 2, Y + 2, w - 4, Math.round((h - 4) * .5), tone[2]);

        for(const [a, b] of [[X - 1, Y - 1], [X + w - 3, Y - 1], [X - 1, Y + h - 3], [X + w - 3, Y + h - 3]]){
            px(q, a, b, 4, 4, "#05030a");
            px(q, a + 1, b + 1, 2, 2, mixHex("#8a7a98", tone[0], on));
        }

        q.textAlign = "center";
        q.textBaseline = "middle";
        q.font = "bold 13px monospace";
        q.fillStyle = "#05030a";
        q.fillText(text, x + 1, Y + 13);
        q.fillStyle = on > .5 ? "#ffffff" : "#c8bcd8";
        q.fillText(text, x, Y + 12);
        q.font = "bold 8px monospace";
        q.fillStyle = on > .5 ? tone[0] : "#8c7ea0";
        q.fillText(sub, x, Y + 25);

        /* стрелка выбора */
        if(on > .5){
            const b = Math.round(Math.sin(A.t * 7) * 1.5);

            for(let i = 0; i < 4; i++)px(q, x - 4 + i, Y - 13 + i + b, 8 - i * 2, 1, tone[0]);
        }

        q.restore();
    }

    function mixHex(a, b, k){
        const v = n => Math.round(mix(parseInt(a.slice(n, n + 2), 16), parseInt(b.slice(n, n + 2), 16), clamp(k, 0, 1))).toString(16).padStart(2, "0");

        return "#" + v(1) + v(3) + v(5);
    }

    function drawChoice(q){
        const k = soft(A.ask), w = VW, h = VH;
        const nudge = A.no > 0 ? Math.sin(A.no * 40) * 4 * A.no : 0;

        plate(q, w / 2 - 122 + nudge, h - 30, "ОТДАТЬ", "он спас тебе жизнь", clamp(A.plk || 0, 0, 1), ["#ffd070", "#6a3a14", "#2e1a10"]);
        plate(q, w / 2 + 122 + nudge, h - 30, "ОТКАЗАТЬСЯ", "ты вырвал его сам", clamp(A.prk || 0, 0, 1), ["#d08cff", "#4a1470", "#200c34"]);

        q.save();
        q.globalAlpha = k;
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.font = "bold 22px Georgia,serif";

        for(const [d, col] of [[2, "#05030a"], [1, "#5a1020"], [0, "#ffe9c8"]]){
            q.fillStyle = col;
            q.fillText("ОТДАТЬ СЕРДЦЕ?", w / 2 + d, 34 + d);
        }

        q.globalAlpha = k * .8;
        q.font = "bold 8px monospace";

        ["A / D — выбрать", "ПРОБЕЛ — решить"].forEach((row, i) => {
            q.fillStyle = "#05030a";
            q.fillText(row, w / 2 + 1, h - 35 + i * 12);
            q.fillStyle = A.no > 0 && !i ? "#ffffff" : "#cdbde0";
            q.fillText(row, w / 2, h - 36 + i * 12);
        });
        q.restore();
    }

    function stepHands(dt){
        const go = (v, to, rate) => v + (to - v) * (1 - Math.exp(-dt * rate));

        A.l = go(A.l, A.lt, 9);
        A.r = go(A.r, A.rt, 9);
        A.no = Math.max(0, A.no - dt * 2.4);
        A.ghostK = go(A.ghostK, A.ghostT, A.ghostT ? 5 : 8);
        if(A.ghost)A.ghost.step(dt);

        const heart = Math.pow(Math.max(0, Math.sin(A.t * 3.6)), 8);

        if(heart > .8 && !A.thud && A.dark > .4 && A.kind === "hands"){
            A.thud = true;
            snd("heart", {vol:.34 + A.shake * .3, gap:0, rate:.9});
        }else if(heart < .2)A.thud = false;

        A.beat = heart;

        /* с пальцев капает */
        if(A.rise > .7 && Math.random() < dt * (A.kind === "clean" ? 1.6 : 3.4 + A.shake * 4)){
            const s = Math.random() < .5 ? A.lp : A.rp;

            if(s)A.drops.push({x:Math.round(s[0] + (Math.random() - .5) * 78), y:s[1] + 34 + Math.random() * 14, v:0, l:2, hang:.3 + Math.random() * .4});
        }

        for(const d of A.drops){
            d.hang -= dt;

            if(d.hang > 0){ d.y += dt * 9; d.l = Math.min(5, d.l + dt * 5); continue; }

            d.v += 620 * dt;
            d.y += d.v * dt;
            d.l = 3 + d.v * .02;
        }

        A.drops = A.drops.filter(d => d.y < VH + 20);

        if(!A.asked)return;

        /* мышь: наведённая сторона */
        try{
            if(A.mx !== null && Math.abs(mouse.x - A.mx) > 1.5 && !A.done)choose(mouse.x < VW / 2 ? -1 : 1);
            A.mx = mouse.x;
        }catch(error){}

        if(A.done)return;

        A.lt = A.pick < 0 ? .0 : A.pick > 0 ? .3 : .12;
        A.rt = A.pick > 0 ? .7 : A.pick < 0 ? .3 : .12;
        A.shake = A.pick > 0 ? .5 : .22;
    }

    function choose(side){
        if(A.pick === side)return;

        A.pick = side;
        snd("choice", {vol:.5, rate:side < 0 ? 1.12 : .74, gap:0});
    }

    function key(code, down){
        if(!down)return false;

        if(plate0){
            if(["Space", "Enter", "NumpadEnter", "KeyF", "KeyE", "Mouse0"].includes(code))plate0.press = true;

            return code !== "Escape";
        }

        if(!A)return false;

        if(A.asked && !A.done){
            const go = ["Space", "Enter", "NumpadEnter", "KeyF", "KeyE"].includes(code);

            if(["KeyA", "ArrowLeft", "Digit1"].includes(code))choose(-1);
            else if(["KeyD", "ArrowRight", "Digit2"].includes(code))choose(1);
            else if(code === "Mouse0"){
                try{ choose(mouse.x < VW / 2 ? -1 : 1); }catch(error){}
                A.done = 1;
            }else if(go && A.pick)A.done = 1;
            else if(go)A.no = 1;

            return true;
        }

        if(["Space", "Enter", "NumpadEnter", "KeyF", "KeyE", "Mouse0"].includes(code)){
            A.press = true;

            return true;
        }

        return false;
    }

    /* o: {from — холст комнаты, x, y, w — кусок для расфокуса, only — сразу выбор} → −1 отдать, 1 отказаться */
    function* handsScene(o){
        const w = VW;

        A = blank("hands");
        A.back = o.from ? defocus(o.from, o.x, o.y, o.w) : null;
        T.music = "quiet";

        if(!o.only){
            A.dark = 0;
            snd("clothes", {vol:.3});
            yield tween(1.2, k => { A.rise = k; A.dark = soft(k) * .45; });
            yield wait(.5);
            yield think("Мои руки…");
            A.shake = .25;
            yield tween(.7, k => { A.dark = .45 + soft(k) * .5; });
            yield think("Чья это кровь? Я уже не помню, где чья.");

            const who = [
                [0, "Слепой Регент. Он даже не увидел, кто его убил.", 0],
                [1, "Матерь Гнили. Она всего лишь берегла свой лес.", 0],
                [2, "Палач. Королева. Они стояли на своей земле. Пришёл — я.", 3]
            ];

            for(const [id, text, next] of who){
                A.ghost = new Ghost(id, "#c4142e", .5);
                A.ghostT = 1;
                A.ghostK = 0;
                snd("growl" + id, {vol:.4, rate:.72, gap:0});
                A.shake = .3 + id * .14;

                if(next){
                    const talk = think(text);
                    let t = 0;

                    yield dt => {
                        t += dt;

                        if(t > 1.5 && A.ghost.id !== next){
                            A.ghost = new Ghost(next, "#c4142e", .5);
                            A.ghostK = 0;
                            snd("growl" + next, {vol:.4, rate:.72, gap:0});
                        }

                        return talk(dt);
                    };
                }else yield think(text);

                A.ghostT = 0;
                yield wait(.25);
            }

            A.shake = .8;
            A.lt = A.rt = .55;
            yield think("Пять королевств. Ради одного ингредиента.");
            A.lt = A.rt = .16;
            yield wait(.2);
            snd("heart", {vol:.9, gap:0, rate:.8});
            yield think("Стоило ли оно того?", "", {big:true, speed:15, hold:1.7});
            A.th = null;
            A.shake = .2;
            yield tween(.9, k => { A.heart = k; });
            yield think("Он подобрал тебя, когда ты умирал. Отдай — и всё закончится.", "gold");
            yield think("Ты убил богов. И снова пойдёшь к кому-то в слуги?", "dark");
            A.th = null;
        }else{
            A.dark = .92;
            yield tween(.6, k => { A.rise = k; A.heart = k; A.black = 1 - k; });
        }

        A.asked = true;
        A.press = false;
        snd("choir", {vol:.35});
        yield tween(.45, k => { A.ask = k; });
        yield () => A.done > 0;

        const pick = A.pick;

        if(pick < 0){
            snd("heart", {vol:1, gap:0});
            A.lt = 0;
            yield tween(1.1, k => { A.ask = 1 - k; A.white = soft((k - .35) / .65); });
        }else{
            A.rt = 1;
            A.shake = 1;
            snd("crunch", {vol:.8, gap:0});
            snd("titan", {vol:.5, rate:.7});
            yield tween(1.1, k => { A.ask = 1 - k; A.black = soft((k - .35) / .65); });
        }

        A = null;

        return pick;
    }

    /* ============================================================
       КОНЦОВКА 1: ЧИСТЫЕ РУКИ
       ============================================================ */

    function* cleanScene(o){
        A = blank("clean", {blood:0, dark:0, warm:1, white:1, back:defocus(o.from, o.x, o.y, o.w), l:.3, r:.3, lt:.12, rt:.12});
        yield tween(1.3, k => { A.white = 1 - soft(k); A.rise = Math.min(1, k * 1.2); });
        yield wait(.5);
        yield think("Тёплые.", "gold", {hold:1.6, big:true});
        A.lt = A.rt = .62;
        yield wait(.7);
        A.lt = A.rt = .04;
        yield think("Вот теперь — отмылись.", "gold", {hold:1.5, big:true});
        A.th = null;
        yield tween(1.2, k => { A.white = soft(k); A.warm = 1 + k; });
        A = null;
    }

    /* ============================================================
       КОНЦОВКА 2: ПРЕСТОЛ
       ============================================================ */

    const STONE = material(["#07050f", "#120d22", "#1f1838", "#32274f", "#4d3d6c", "#75609a"]);
    const BONE = material(["#2a2036", "#54465e", "#8b7c8c", "#bfb2b4", "#e8dfd2", "#fffaf0"]);
    const GOLD = material(["#3a1c12", "#7c4618", "#c4862e", "#f6c65a", "#fff2b0"], {metal:true});
    const CLOTH = material(["#24040e", "#4c0a1c", "#7e142a", "#ae2438", "#d84a50"]);
    const HOLE = material(["#08040e", "#120818"]);
    const VIOLET = material(["#7a2cff", "#c07aff", "#f4dcff"], {glow:true});

    const SKULL = [
        "...bbBBBb...",
        "..bBBBBBBb..",
        ".bBBBBBBBBb.",
        ".bBBBBBBBBb.",
        ".bhhBBBBhhb.",
        ".bhvhBBhvhb.",
        ".bhhBhhBhhb.",
        "..bBBhhBBb..",
        "...bBBBBb...",
        "...btbtbt...",
        "....bBBb...."
    ];
    const INK = {b:[BONE, .42], B:[BONE, .74], h:[HOLE, .3], v:[VIOLET, .9], t:[HOLE, .6]};

    const TW = 256, TH = 344, SEAT = 128;     /* мир престола в точках сцены */
    let set = null;

    function buildSeat(){
        const s = new X.Sheet(190, 170, 95, 150), rig = s.rig;

        rig.begin(1, 1);

        /* рёбра Колосса веером за спинкой */
        for(let i = 0; i < 6; i++)for(const f of [-1, 1]){
            const y = -16 - i * 13, r = 52 - Math.abs(i - 2) * 6 - (i > 3 ? 6 : 0);

            rig.next();
            rig.tube([f * 14, y, f * r * .55, y - 12, f * r * .9, y - 13, f * r, y - 27, f * r * .92, y - 42], 3.5 - i * .15, .9, BONE);
        }

        /* рога */
        for(const f of [-1, 1]){
            rig.next();
            rig.tube([f * 8, -92, f * 21, -99, f * 32, -105, f * 38, -113, f * 35, -121, f * 28, -125], 5.2, .8, STONE);
            for(let i = 0; i < 3; i++){
                rig.next();
                rig.limb(f * (16 + i * 7), -97.5 - i * 4, 4.9 - i * .7, f * (18 + i * 7), -98.6 - i * 4, 4.9 - i * .7, GOLD);
            }
        }

        /* спинка: чёрный камень, золотая кромка, багровая обивка */
        rig.next();
        rig.poly([-20, 0, -24, -46, -19, -80, -8, -96, 0, -104, 8, -96, 19, -80, 24, -46, 20, 0], STONE, {v:.5, bevel:3.4, power:.5, grad:[0, -104, 0, 0, .12, -.18]});
        rig.next();
        rig.poly([-16, -6, -19.4, -46, -15, -77, 0, -94, 15, -77, 19.4, -46, 16, -6], GOLD, {v:.44, bevel:1.6, power:.5});
        rig.next();
        rig.poly([-14, -6, -17, -46, -13, -75, 0, -90, 13, -75, 17, -46, 14, -6], CLOTH, {v:.5, cyl:[0, 18], grad:[0, -90, 0, 0, .16, -.2]});

        for(let j = 0; j < 6; j++)for(let i = -1; i <= 1; i++){
            const x = i * 8.4 + (j % 2 ? 4.2 : 0), y = -18 - j * 11;

            if(Math.abs(x) > 13)continue;

            for(let a = 0; a < 4; a++)rig.hair(x, y, x + (a % 2 ? 4 : -4), y + (a < 2 ? 5 : -5), CLOTH, .2);
            rig.dot(x - .5, y - .5, GOLD, .8);
        }

        /* череп-навершие */
        rig.push(0, -100, 0, 1.5);
        rig.next();
        rig.stamp(SKULL, INK, 6, 6);
        rig.pop();

        /* сиденье и подлокотники */
        rig.next();
        rig.poly([-19, -8, 19, -8, 24, 3, -24, 3], STONE, {v:.5, bevel:2});
        rig.next();
        rig.poly([-16, -9.5, 16, -9.5, 19, -5.5, -19, -5.5], CLOTH, {v:.62, bevel:1.4});

        for(const f of [-1, 1]){
            rig.next();
            rig.poly([f * 17, -15, f * 27, -15, f * 29, 3, f * 18, 3], STONE, {v:.46, bevel:2});
            rig.next();
            rig.poly([f * 15.6, -17.6, f * 28, -17.6, f * 28.6, -14, f * 16, -14], GOLD, {v:.5, bevel:1});
            rig.push(f * 22.5, -9, 0, .95);
            rig.next();
            rig.stamp(SKULL, INK, 6, 6);
            rig.pop();
        }

        s.bake({outline:"#05030a", rim:"#d8b0ff", rimK:.3, back:"#ff9a4a", backK:.34});

        return s.canvas;
    }

    const FEET = 124;            /* пол престола */
    const WIDE = 1.42;           /* во сколько раз последний кадр шире обычного */

    function buildSteps(){
        const q = T.film(null, TW, TH), G = FEET;

        let y = G - 1;

        for(let i = 0; i < 15; i++){
            const h = 5 + i * 1.25, top = 3 + i * .8, w = 44 + i * 9 + i * i * .4, x = SEAT - w;

            /* ступень: плоскость, кромка, подступёнок */
            px(q, x - 1, y - 1, w * 2 + 2, h + top + 2, "#04020a");

            for(let j = 0; j < top; j += .5){
                q.fillStyle = mixHex("#4a3868", "#2c2046", j / top);
                q.fillRect(x + (top - j) * .6, y + j, (w - (top - j) * .6) * 2, .5);
            }

            q.fillStyle = "#a07ad0";
            q.fillRect(x, y + top, w * 2, .5);

            for(let j = 0; j < h; j += .5){
                q.fillStyle = mixHex("#221838", "#0c0818", j / h);
                q.fillRect(x, y + top + .5 + j, w * 2, .5);
            }

            /* швы камня и вмурованные черепа */
            for(let k = 0; k < w / 8; k++){
                const X0 = x + hash(i, k) * w * 2;

                if(Math.abs(X0 - SEAT) < 14 + i * 1.6)continue;

                q.fillStyle = "#070410";
                q.fillRect(X0, y + top + 1, .5, h - 1);

                if(hash(k, i + 20) > .72 && h > 7){
                    const z = Math.min(3, h * .28);

                    q.fillStyle = "#6e607a";
                    q.fillRect(X0 + 3, y + top + 1.5, z * 1.6, z * 1.3);
                    q.fillStyle = "#0a0612";
                    q.fillRect(X0 + 3 + z * .25, y + top + 2.2, z * .4, z * .4);
                    q.fillRect(X0 + 3 + z * .95, y + top + 2.2, z * .4, z * .4);
                }
            }

            /* ковёр */
            const c0 = 9 + i * 1.7;

            q.fillStyle = "#c08a34";
            q.fillRect(SEAT - c0 - 1, y, c0 * 2 + 2, top + h);
            q.fillStyle = "#7c1228";
            q.fillRect(SEAT - c0, y, c0 * 2, top);
            q.fillStyle = "#4a0a1c";
            q.fillRect(SEAT - c0, y + top, c0 * 2, h);
            q.fillStyle = "#b02a3c";
            q.fillRect(SEAT - c0, y + top - .5, c0 * 2, .5);

            y += h + top;
        }

        return q.canvas;
    }

    /* душа обычного врага: снимок модели, перекрашенный в призрака */
    function buildSoul(name, seed, tint){
        const s = new X.Sheet(104, 88, 52, 64), k = Mobs.KIND[name], m = new Mobs.Mob(k);
        const st = {face:1, vx:0, vy:0, air:false, warn:0, warnMax:.5, rush:0, hit:0, hp:1, max:1, shield:0, awake:true, stolen:0, dist:200, aim:.4};

        m.t = seed;
        for(let i = 0; i < 24; i++)m.step(1 / 60, st);
        s.rig.begin(1, 1);
        /* поклон */
        s.rig.push(0, 0, .3, 1, .92);
        k.draw(m, s.rig, st, 1 / 60);
        s.rig.pop();
        s.bake({outline:"#1a0a34", rim:"#ffffff", rimK:.5, back:"#ffffff", backK:.3, tint, tintK:.66});
        s.paint.save();
        s.paint.globalCompositeOperation = "destination-out";

        for(let i = 0; i < s.rig.w; i += 2){
            const h = 6 + hash(i, seed) * 14;

            s.paint.fillRect(i, 128 - h, 2, 40);
        }

        s.paint.restore();

        return s.canvas;
    }

    const HUE = ["#8ae0ff", "#b48aff", "#ff8ac8", "#8affc8", "#ffd08a"];
    /* Душа босса — не огонёк и не уменьшенная модель: виден именно
       его сердечный знак. Координаты берутся из локальной модели. */
    function bossHeart(q, id, x, y, scale, alpha, t, stretchY){
        if(Souls){
            Souls.draw(q, id, x, y, scale, alpha, t, true, stretchY);
            return;
        }

        /* Старая сборка без общего модуля всё ещё показывает сердце.
           Omega берёт свой спрайт из Colossus; остальным палитрам
           достаточно маленького цветного знака. */
        const art = id === "omega" && Col ? Col.build().heart : null;

        if(art){
            q.save();
            q.imageSmoothingEnabled = false;
            q.globalAlpha *= Math.max(0, Math.min(1, alpha));
            q.translate(x, y);
            q.scale(scale, scale * (stretchY || 1));
            q.drawImage(art.img, -art.ox, -art.oy);
            q.restore();
            return;
        }

        const colors = HUE[id | 0] || HUE[4];

        q.save();
        q.globalAlpha *= Math.max(0, Math.min(1, alpha));
        q.fillStyle = colors;
        q.fillRect(Math.round(x - 4 * scale), Math.round(y - 3 * scale), Math.max(1, 8 * scale), Math.max(1, 6 * scale));
        q.fillRect(Math.round(x - 2 * scale), Math.round(y + 3 * scale), Math.max(1, 4 * scale), Math.max(1, 2 * scale));
        q.restore();
    }

    function buildThrone(){
        if(set)return set;

        const kinds = ["crawler", "archer", "guardian", "hound", "cultist", "phantom", "spitter", "summoner", "goblin", "thief", "imp", "hunter"];
        const souls = [];

        kinds.forEach((name, i) => {
            if(!Mobs.KIND[name])return;

            const row = Math.floor(i / 2), s = i % 2 ? 1 : -1;

            souls.push({img:buildSoul(name, i * 3.1, HUE[i % 5]), x:SEAT + s * (44 + row * 13 + hash(i, 5) * 8), y:FEET + 26 + row * 30 + row * row * 1.6, s, k:1 + row * .12, i});
        });

        set = {seat:buildSeat(), steps:buildSteps(), souls};

        return set;
    }

    function drawThrone(q0){
        if(A.out >= 0){
            Hall.outside(q0, A.t, A.out);
            return;
        }

        /* плёнка шире экрана: в конце камера отъезжает и показывает всё */
        const t = A.t, W = Math.ceil(VW / 2 * WIDE), h = Math.ceil(VH / 2 * WIDE), pad = (h - VH / 2) / 2;
        const q = A.film = T.film(A.film, W, h);
        const ox = Math.round((W - TW) / 2 * 2) / 2, cam = Math.round((A.cam - pad) * 2) / 2, p = A.power;

        px(q, 0, 0, W, h, "#07040f");
        q.drawImage(F.sky("void", W, 320), 0, Math.round(-(cam + pad) * .35 - 12));
        q.save();
        q.translate(ox, -cam);

        /* чёрное солнце */
        const sx = SEAT, sy = mix(58, -18, soft(A.titan)) + Math.sin(t * .4);

        glow(q, sx, sy, 150, "#b03cff", .5 * p);
        glow(q, sx, sy, 92, "#ff8a3c", .55 * p);

        for(let i = 0; i < 26; i++){
            const a = i / 26 * TAU + t * .045 * (i % 2 ? 1 : -1.3), l = (68 + Math.sin(t * 1.4 + i * 1.7) * 12) * p, w0 = .03 + hash(i, 4) * .035;

            q.globalAlpha = .34 * p;
            q.fillStyle = i % 3 ? "#ffb84a" : "#ff6a8a";
            q.beginPath();
            q.moveTo(sx + Math.cos(a - w0 * 2) * 40, sy + Math.sin(a - w0 * 2) * 40);
            q.lineTo(sx + Math.cos(a) * (40 + l), sy + Math.sin(a) * (40 + l));
            q.lineTo(sx + Math.cos(a + w0 * 2) * 40, sy + Math.sin(a + w0 * 2) * 40);
            q.fill();
        }

        q.globalAlpha = 1;
        F.disc(q, sx, sy, 47 * soft(p * 1.3), "#ffcf70");
        F.disc(q, sx, sy, 45.4 * soft(p * 1.3), "#ff7a4a");
        F.disc(q, sx, sy, 44 * soft(p * 1.3), "#0a0412");

        /* кольцо осколков */
        for(let i = 0; i < 48; i++){
            const a = i / 48 * TAU - t * .12, r = 60 + (i % 3) * 1.5;

            q.globalAlpha = .8 * p;
            q.fillStyle = i % 4 ? "#c8902e" : "#fff0b0";
            q.fillRect(sx + Math.cos(a) * r, sy + Math.sin(a) * r, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
        }

        q.globalAlpha = 1;

        /* всё, что выше, — за окном; дальше начинается зал */
        Hall.back(q, t, p);
        if(A.titan > 0)drawTitan(q, sx, sy, t);
        Hall.fire(q, t, p + A.blaze);

        /* души боссов встают за троном */
        const spot = [[24, 118, .5], [232, 118, .5], [58, 88, .52], [198, 88, .52]];

        for(const i of [2, 3, 0, 1]){
            const g = A.ghosts[i], k = clamp(A.court * 4 - (3 - i) * .8, 0, 1);

            if(!g || k <= 0)continue;

            const [x, y, z] = spot[i], b = Math.sin(t * 1.1 + i * 1.9) * 2;

            glow(q, x, y - 22, 34, HUE[i], .3 * k);
            q.save();
            const flip = x > SEAT ? -1 : 1;

            q.translate(x, y + b + (1 - soft(k)) * 26);
            q.scale(flip, 1);
            g.draw(q, 0, 0, z, soft(k) * .8);

            const core = g.core || [0, -12];

            bossHeart(q, i, core[0] * z, core[1] * z, .22 * z, soft(k) * .9, t);
            q.restore();
        }

        /* круговорот душ: дальняя половина */
        const show = A.show ?? 1;

        q.globalAlpha = show;
        Hall.fan(q, t, A.goods);
        q.globalAlpha = 1;
        orbs(q, t, false);
        if(show > .02)Hall.orbit(q, t, A.goods * show, false);

        q.drawImage(A.set.steps, 0, 0, TW, TH);
        Hall.gold(q, t);
        glow(q, SEAT, FEET + 4, 80, "#9a4cff", .3 * p);
        q.drawImage(A.set.seat, SEAT - 95, FEET - 150, 190, 170);

        /* Сердце душа Пожирателя светится сквозь трон: спинка зала
           не должна скрывать главный знак этой концовки. */
        if(A.titan > 0)drawTitanHeart(q);

        /* синий лоскут на подлокотнике: единственное, что ему дорого здесь по-настоящему */
        if(window.ArtsBackFarewell && window.ArtsBackFarewell.lost)for(const [d, col] of [[.5, "#0c1430"], [0, "#4a8ce0"]])for(let i = 0; i < 20; i++){
            const u = i / 20, x = SEAT - 25 + Math.sin(t * 1.6 - u * 3) * 1.4 * u, w = i < 3 ? 5 : 3 - u;

            q.fillStyle = d || i % 6 ? col : "#a8dcff";
            q.fillRect(x - w / 2 - d, FEET - 17.5 + i * .75 - d, w + d * 2, .75 + d * 2);
        }

        /* глаза черепов на троне */
        for(const [x, y, r] of [[-2.5, -101, 7], [2.5, -101, 7], [-22.5, -10, 5], [22.5, -10, 5]])glow(q, SEAT + x, FEET + y, r, "#c07aff", .5 + Math.sin(t * 3 + x) * .2);

        if(A.crown > 0)nimbus(q, SEAT + 2, FEET - 17, t, soft(A.crown));

        /* рыцарь */
        X.shadow(q, SEAT + 2, FEET + .5, 9, .5);
        q.save();
        q.translate(SEAT, FEET);
        A.hero.draw(q, 0, 0);
        q.restore();

        /* взгляд */
        if(A.gaze > 0){
            const [ex, ey] = [SEAT + 3, FEET - 17.5];

            glow(q, ex, ey, 26 * A.gaze, "#ffd84a", .8 * A.gaze);
            q.save();
            q.globalCompositeOperation = "lighter";
            q.globalAlpha = .6 * A.gaze;
            q.fillStyle = "#fff0a0";
            q.fillRect(ex - 34 * A.gaze, ey - .25, 68 * A.gaze, .5);
            q.fillRect(ex - 16 * A.gaze, ey - .75, 32 * A.gaze, 1.5);
            q.restore();
        }

        orbs(q, t, true);
        A.foe.draw(q);
        if(show > .02)Hall.orbit(q, t, A.goods * show, true);

        /* души на ступенях кланяются */
        for(const s of A.set.souls){
            const b = Math.sin(t * 1.5 + s.i * 1.3) * 1.6, a = .5 + Math.sin(t * 2.1 + s.i) * .1;

            glow(q, s.x, s.y - 12, 20 * s.k, HUE[s.i % 5], .26);
            q.save();
            q.translate(Math.round(s.x * 2) / 2, Math.round((s.y + b) * 2) / 2);
            q.scale(-s.s * s.k, s.k);
            q.globalAlpha = a + .25;
            q.drawImage(s.img, -52, -64, 104, 88);
            q.globalCompositeOperation = "lighter";
            q.globalAlpha = .3;
            q.drawImage(s.img, -52, -64, 104, 88);
            q.restore();
        }

        /* кузнец у подножия: ему больше некому приказывать */
        X.shadow(q, SEAT - 14, TH - 17, 8, .5);
        A.smith.draw(q, SEAT - 14, TH - 18);

        /* молот рядом */
        q.fillStyle = "#05030a";
        q.fillRect(SEAT + 9, TH - 20.5, 12, 3);
        q.fillStyle = "#7a4a2c";
        q.fillRect(SEAT + 9.5, TH - 19.5, 8, 1);
        q.fillStyle = "#05030a";
        q.fillRect(SEAT + 17, TH - 23, 5.5, 7);
        q.fillStyle = "#8ea0b8";
        q.fillRect(SEAT + 17.5, TH - 22.5, 4.5, 6);
        q.fillStyle = "#e0ecf6";
        q.fillRect(SEAT + 17.5, TH - 22.5, 4.5, 1);

        q.restore();

        /* кадр с наездом */
        const z = 2 * A.zoom, w1 = VW / z, h1 = VH / z;
        const fx = mix(W / 2, ox + SEAT + 1, A.near), fy = mix(h / 2, FEET - 20 - cam, A.near);
        const j = A.shake > 0 ? Math.sin(t * 71) * A.shake * 3 : 0;

        T.blit(q0, q, clamp(fx - w1 / 2, 0, W - w1), clamp(fy - h1 / 2, 0, h - h1), w1, h1, Math.round(j), 0, VW, VH);
    }

    /* душа Пожирателя в его последнем облике: склонилась над престолом */
    function drawTitan(q, x, y, t){
        if(!Col)return;

        const w = 512, h = 288;

        if(!A.col){
            A.col = {c:new Col.Colossus(w, h), g:layer(w, h), t:9};
            /* Сердце рисуется отдельно поверх призрачного силуэта.
               Внутренний спрайт отключаем, иначе радуга будет дважды. */
            Object.assign(A.col.c, {damage:1, eyes:1, heart:0});
        }

        const m = A.col;

        m.t += 1;

        /* раз в четыре кадра: призрак движется медленно */
        if(m.t > 3){
            m.t = 0;
            m.c.update(1 / 15);
            m.g.clearRect(0, 0, w, h);
            m.g.save();
            m.c.draw(m.g, () => {});
            m.g.globalCompositeOperation = "source-atop";
            m.g.globalAlpha = .56;
            m.g.fillStyle = "#8a5cff";
            m.g.fillRect(0, 0, w, h);
            m.g.globalAlpha = 1;
            m.g.globalCompositeOperation = "destination-out";

            for(let i = 0; i < 40; i++){
                m.g.globalAlpha = .06 + i / 40 * .1;
                m.g.fillRect(0, 150 + i * 3.4, w, h);
            }

            m.g.restore();
        }

        const k = soft(A.titan), z = .66;

        q.save();
        q.translate(x, y + (1 - k) * 40);
        q.scale(z, z);
        q.globalAlpha = k * .62;
        q.drawImage(m.g.canvas, -m.c.x, -m.c.y);
        q.globalCompositeOperation = "lighter";
        q.globalAlpha = k * .22;
        q.drawImage(m.g.canvas, -m.c.x, -m.c.y);
        q.restore();

        const core = m.c.core;

        /* Координаты сердца сохраняются в мировом пространстве зала.
           Оно рисуется отдельно после спинки трона. */
        A.titanHeart = {
            x:x + (core[0] - m.c.x) * z,
            y:y + (core[1] - m.c.y) * z + (1 - k) * 40,
            scale:1.03 * m.c.omegaScale * z,
            alpha:k * .85,
            time:m.c.t
        };

        for(const s of [-1, 1])glow(q, x + s * 14, y + (1 - k) * 40 - 1, 16, "#ff9a5a", k * (.7 + Math.sin(t * 3) * .15));
    }

    function drawTitanHeart(q){
        const h = A.titanHeart;

        if(!h || h.alpha <= .01)return;

        bossHeart(q, "omega", h.x, h.y, h.scale, h.alpha, h.time, 1.3);
    }

    /* нимб: кольцо и лучи за шлемом */
    function nimbus(q, x, y, t, k){
        glow(q, x, y, 34, "#ffb84a", .6 * k);
        q.save();
        q.globalAlpha = k;

        for(const [d, col] of [[.5, "#5a240c"], [0, "#ffd66a"]]){
            q.fillStyle = col;

            for(let i = 0; i < 120; i++){
                const a = i / 120 * TAU, r = 15.5 * (1.6 - .6 * k);

                q.fillRect(Math.round((x + Math.cos(a) * r) * 2) / 2 - d, Math.round((y + Math.sin(a) * r) * 2) / 2 - d, 1 + d * 2, 1 + d * 2);
            }

            for(let i = 0; i < 16; i++){
                const a = i / 16 * TAU + t * .12, l = (i % 2 ? 4 : 8.5 + Math.sin(t * 2 + i) * .8) * k;

                for(let j = 0; j < l; j += .5){
                    const w = (1 - j / l) * 2 + d * 2 + .5, r = 17.5 * (1.6 - .6 * k) + j;

                    q.fillRect(Math.round((x + Math.cos(a) * r - w / 2) * 2) / 2, Math.round((y + Math.sin(a) * r - w / 2) * 2) / 2, w, w);
                }
            }
        }

        q.restore();
    }

    /* души-огоньки: летят по кругу и уходят в ладонь */
    function orbs(q, t, front){
        const n = Math.round(110 * A.swarm);

        for(let i = 0; i < n; i++){
            const v = .28 + hash(i, 2) * .5, a = hash(i, 1) * TAU + t * v, s = Math.sin(a);

            if(s > 0 !== front)continue;

            const pull = Math.pow((t * .11 + hash(i, 7)) % 1, 3) * A.feed;
            const rx = (34 + hash(i, 3) * 96) * (1 - pull), ry = (8 + hash(i, 4) * 20) * (1 - pull);
            const cy = mix(FEET - 14 - hash(i, 5) * 92 + (hash(i, 9) > .6 ? 70 : 0), FEET - 14, pull);
            const x = SEAT + Math.cos(a) * rx, y = cy + s * ry, c0 = HUE[i % 5];

            /* хвост тянется назад по дуге */
            for(let j = 5; j > 0; j--){
                const b = a - j * .035 * (1 + 40 / (rx + 20));

                q.globalAlpha = (1 - j / 6) * .5;
                q.fillStyle = c0;
                q.fillRect(Math.round((SEAT + Math.cos(b) * rx) * 2) / 2, Math.round((cy + Math.sin(b) * ry) * 2) / 2, j < 3 ? 1.5 : 1, j < 3 ? 1.5 : 1);
            }

            const X0 = Math.round(x * 2) / 2, Y0 = Math.round(y * 2) / 2;

            if(i % 11 === 0){
                /* Каждая одиннадцатая душа — душа одного из боссов.
                   Пять палитр соответствуют пяти сердечным знакам. */
                q.globalAlpha = 1;
                bossHeart(q, Math.floor(i / 11) % 5, x, y, .18, front ? .95 : .7, t);
            }else{
                q.globalAlpha = front ? .95 : .7;
                q.fillStyle = c0;
                q.fillRect(X0 - 1, Y0 - 1.5, 3, 3);
                q.fillRect(X0 - .5, Y0 - 2, 2, 4);
                q.fillStyle = "#ffffff";
                q.fillRect(X0 - .5, Y0 - 1.5, 1.5, 1);
                q.fillStyle = "#1a0a34";
                q.fillRect(X0 - .5, Y0 - .5, .5, 1);
                q.fillRect(X0 + 1, Y0 - .5, .5, 1);
                if(i % 4 === 0)glow(q, x, y, 9, c0, .5);
            }
        }

        q.globalAlpha = 1;
    }

    function* throneScene(sword){
        const hero = new mood.Puppet(0, 0, {sword, face:1, angle:.12});
        const smith = new Smith();

        smith.set("bow");
        smith.face = smith.turn = 1;
        hero.act("throne", {k:1});

        A = blank("throne", {
            set:buildThrone(), hero, smith, cam:TH - VH / 2, titan:0, power:0, court:0, goods:0, blaze:0, out:0, foe:new Hall.Assault(), swarm:.25, feed:0, crown:0, gaze:0, zoom:1, near:0, black:1, dark:0,
            ghosts:[0, 1, 2, 3].map(id => new Ghost(id, HUE[id], .62))
        });
        for(let i = 0; i < 90; i++)hero.update(1 / 60);
        T.music = "final";
        Hall.ready();

        /* снаружи: чёрное солнце над замком, и души всех земель тянутся в его окна */
        yield wait(.2);
        snd("choir", {vol:.8});
        yield tween(3.1, k => {
            A.black = Math.max(1 - k * 3.2, (k - .8) * 5);
            A.out = k;
        });
        A.out = -1;
        yield tween(.7, k => { A.black = 1 - soft(k); });
        yield wait(.5);

        /* вверх по ступеням, мимо всех, кого он убил */
        const from = A.cam;

        snd("wing", {vol:.4, rate:.5});
        yield tween(5.8, k => {
            const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;

            A.cam = from * (1 - e);
            A.swarm = .25 + e * .6;
            A.power = soft((k - .45) / .5);
        });
        snd("titan", {vol:.7, rate:.8});

        /* души боссов — одна за другой */
        let last = -1;

        yield tween(3.2, k => {
            const n = Math.min(3, Math.floor(k * 4));

            if(n !== last){
                last = n;
                snd("roar" + (3 - n), {vol:.34, rate:.6, gap:0});
                A.shake = .7;
            }

            A.court = k;
            A.swarm = .85 + k * .15;
        });
        yield wait(.3);

        /* он получил всё: мечи встают за троном, реликвии ложатся на круг */
        let took = -1;

        snd("choice", {vol:.6, rate:.8});
        yield tween(2.5, k => {
            const n = Math.min(5, Math.floor(k * 6 + .1));

            if(n !== took){
                took = n;
                snd("parry", {vol:.4, rate:.7 + n * .09, gap:0});
            }

            A.goods = k;
        });
        yield wait(.8);

        /* ---------- и его нечем убить ---------- */
        const foe = A.foe;

        hero.act("lounge").eyes("sleepy");
        yield tween(.9, k => { A.near = soft(k) * .92; A.zoom = 1 + soft(k) * .5; });
        foe.volley(54, 1.3);
        snd("shot", {vol:.7, gap:0});
        snd("shot", {vol:.6, wait:.35, rate:.9, gap:0});
        snd("shot", {vol:.6, wait:.8, rate:1.1, gap:0});
        yield wait(2.1);

        /* клинок размером с башню — туда же */
        snd("heavy", {vol:1, rate:.6});

        /* клинок должен поместиться в кадр целиком: камера отступает от трона */
        const low = A.cam;

        yield tween(.5, k => {
            const e = soft(k);

            A.near = .92 * (1 - e);
            A.zoom = mix(1.5, .86, e);
            A.cam = mix(low, low - 22, e);
        });
        foe.cleave();
        yield () => foe.fall && foe.fall.stop > 0;
        A.shake = 1.6;
        hero.eyes("");
        snd("clang", {vol:1, rate:.7});
        snd("quake", {vol:.7});
        yield wait(.72);
        snd("shatter", {vol:1});
        foe.shatter();
        A.shake = .8;
        yield tween(1, k => {
            const e = soft(k);

            A.near = .92 * e;
            A.zoom = mix(.86, 1.5, e);
            A.cam = mix(low - 22, low, e);
        });
        hero.act("flick");
        yield wait(.16);
        foe.burst();
        A.blaze = 1.5;
        A.shake = 1.2;
        snd("boom", {vol:.8});
        snd("choice", {vol:.7, rate:.7});
        yield tween(1.3, k => { A.blaze = 1.5 * (1 - k * .6); });
        hero.act("throne");
        yield wait(.3);

        /* души входят в него */
        snd("charge", {vol:.6, rate:.7});
        yield tween(2.6, k => {
            A.feed = soft(k * 2);
            A.near = mix(.92, 1, soft(k));
            A.zoom = 1.5 + soft(k);
            A.crown = soft((k - .45) / .55);
        });
        snd("choice", {vol:.9, rate:.6});
        snd("heart", {vol:1, gap:0, rate:.7});
        A.shake = 1.4;
        yield tween(.16, k => { A.gaze = k; });
        yield tween(1.3, k => { A.gaze = 1 - soft(k) * .7; });

        /* камера уходит назад — и над престолом встаёт душа самого Пожирателя */
        const up = A.cam;

        snd("titan", {vol:1, rate:.62});
        snd("roar4", {vol:.7, rate:.55, gap:0});
        yield tween(4.2, k => {
            const e = soft(k);

            A.near = 1 - soft(k * 1.4);
            A.zoom = mix(2.5, 1 / WIDE, e);
            A.cam = mix(up, -28, e);
            A.titan = clamp(k * 1.25 - .15, 0, 1);
            A.goods = 1;
            A.shake = Math.max(A.shake, k < .8 ? .35 : 0);
        });
        yield wait(1.4);
        /* под титром гаснет всё, что мешает его прочесть */
        yield tween(.7, k => { A.goods = 1; A.show = 1 - soft(k); });
        yield* finale("БОГ БЕЗДНЫ", "он получил всё — и убить его больше нечем", 2);
        A = null;
    }

    function stepThrone(dt){
        A.hero.update(dt);
        A.smith.update(dt);
        A.shake = Math.max(0, A.shake - dt * 1.6);
        A.foe.update(dt);

        if(A.foe.struck){
            A.foe.struck = false;
            snd("parry", {vol:.22, rate:1.2 + Math.random() * .7, gap:.05});
        }

        if(A.court > 0){
            /* по одному призраку за кадр */
            A.turn = ((A.turn || 0) + 1) % 4;
            A.ghosts.forEach((g, i) => {
                g.owe += dt;

                if(i === A.turn && g.owe > 1 / 14){
                    for(let j = 0; j < 4; j++)g.feed(g.owe / 4);
                    g.owe = 0;
                    g.shoot();
                }
            });
        }
    }

    /* ============================================================
       ИМЯ КОНЦОВКИ
       ============================================================ */

    let plate0 = null;

    function* finale(name, sub, n){
        plate0 = {name, sub, n, t:0};

        let t = 0;

        yield dt => {
            t += dt;
            plate0.t += dt;

            return t > 6.5 || t > 1.6 && plate0.press;
        };
        yield tween(1, k => { plate0.black = soft(k); });
        plate0 = null;
    }

    function drawTitle(q){
        if(!plate0)return;

        const {name, sub, n, t} = plate0, k = soft(t / .9), gold = n === 1;
        const y = Math.round(VH * .4);

        q.save();
        q.globalAlpha = k * .44;
        q.fillStyle = "#07030d";
        q.fillRect(0, 0, VW, VH);
        q.globalAlpha = k;
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.font = "bold 9px monospace";
        q.fillStyle = gold ? "#ffcf80" : "#c08cff";
        q.fillText("КОНЕЦ", VW / 2, y - 38);
        q.font = "bold 42px Georgia,serif";

        for(const [d, col] of [[3, "#05030a"], [2, gold ? "#5a2414" : "#2a0840"], [1, gold ? "#c0682a" : "#8a2ce0"], [0, gold ? "#fff0c0" : "#f6e6ff"]]){
            q.fillStyle = col;
            q.fillText(name, Math.round(VW / 2) + d, y + d - Math.round((1 - k) * 6));
        }

        const w = 120 * soft((t - .4) / .8);

        q.fillStyle = gold ? "#ffd98a" : "#b070ff";
        q.fillRect(Math.round(VW / 2 - w), y + 30, Math.round(w * 2), 1);
        q.fillRect(Math.round(VW / 2) - 2, y + 28, 5, 5);
        q.globalAlpha = soft((t - .9) / .7);
        q.font = "italic 13px Georgia,serif";
        q.fillStyle = "#05030a";
        q.fillText(sub, VW / 2 + 1, y + 50);
        q.fillStyle = "#eadcf6";
        q.fillText(sub, VW / 2, y + 49);
        q.globalAlpha = soft((t - 1.8) / .7) * .7;
        q.font = "bold 8px monospace";
        q.fillStyle = "#b8a8cc";
        q.fillText(`концовка ${n} из 2`, VW / 2, y + 72);
        q.restore();

        if(plate0.black){
            q.globalAlpha = plate0.black;
            px(q, 0, 0, VW, VH, "#05060f");
            q.globalAlpha = 1;
        }
    }

    /* ============================================================ */

    function update(dt){
        if(!A)return;

        A.t += dt;
        if(A.kind === "throne")stepThrone(dt);
        else stepHands(dt);
    }

    function draw(q){
        if(!A)return;

        if(A.kind === "throne")drawThrone(q);
        else drawHands(q);

        for(const [k, col] of [[A.white, "#fff4d8"], [A.black, "#05030a"]])if(k > 0){
            q.globalAlpha = Math.min(1, k);
            px(q, 0, 0, VW, VH, col);
            q.globalAlpha = 1;
        }

        drawTitle(q);
    }

    window.ArtsBackEndings = {
        version:"0.28",
        hands:handsScene, clean:cleanScene, throne:throneScene, finale,
        update, draw, title:drawTitle, key,
        clear(){ A = null; plate0 = null; set = null; Hall.clear(); },
        get active(){ return Boolean(A); },
        get state(){ return A; }
    };

    console.info("[ENDINGS 0.28] две концовки готовы");
})();
