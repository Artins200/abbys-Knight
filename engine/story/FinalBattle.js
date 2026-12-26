/* ============================================================
   ФИНАЛ, часть 4 — «ПОСЛЕДНЯЯ ДУША»
   ------------------------------------------------------------------
   Большая интерактивная катсцена вместо прежней схватки на одном экране.
   Мир шире холста: рыцарь отбивает Колосса влево, камера следует за
   ним, а последняя крепость разрушается от удара. После apparent victory
   идёт кликтайм, затем блокированный удар, фиолетовый ультимейт и
   поглощение душ всех пяти боссов.

   ArtsBackFinalBattle.begin(next, {sword})
   ============================================================ */
;(function finalBattle029(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const F = window.ArtsBackFallenCastle;
    const Sky = window.ArtsBackSkyBattle;
    const Col = window.ArtsBackColossus;
    const Wings = window.ArtsBackWings;
    const mood = window.ArtsBackKnightMood;
    const Skel = window.ArtsBackBones;
    const Bye = window.ArtsBackFarewell;
    const R = window.ArtsBackPixelRig;

    if(!T || !F || !Sky || !Col || !mood || !R){
        console.warn("[FINAL BATTLE 0.29] необходимые системы финала недоступны");
        return;
    }

    const {px, glow, soft, clamp, layer} = T;
    const {mix, TAU, hash} = R;
    const W = () => VW, H = () => VH;
    const WORLD = 1600;
    const ground = () => H() - 42;
    const out3 = k => 1 - (1 - k) ** 3;
    const in2 = k => k * k;
    const unit = v => clamp(v, 0, 1);

    let S = null;
    let film = null;

    const snd = (name, o) => {
        try{ window.ArtsBackSound.play(name, o); }catch(error){}
    };

    const LOCATION = [
        {stone:["#151a35", "#28334f", "#46557a", "#7789aa"], glow:"#ffd27a", cloth:"#a83c58"},
        {stone:["#14291f", "#25462f", "#3e7047", "#75a66a"], glow:"#b8ff9a", cloth:"#367a4a"},
        {stone:["#2b1720", "#4b2528", "#78403a", "#b06a50"], glow:"#ff9a4a", cloth:"#b43b2c"},
        {stone:["#172b4b", "#28527a", "#4b86b4", "#a4dcf0"], glow:"#b8f4ff", cloth:"#3c78b8"},
        {stone:["#1b1033", "#352052", "#62408a", "#a478c4"], glow:"#e0a0ff", cloth:"#8c3eb0"}
    ];

    const SOULS = [
        ["#ffd27a", "Слепой Регент"],
        ["#8aff9a", "Матерь Гнили"],
        ["#ff7a4a", "Палач Пепла"],
        ["#8ae8ff", "Королева Инея"],
        ["#d58aff", "Пожиратель Звёзд"]
    ];

    const DURATION = {
        arrival:8, push:28, chase:30, building:16, aftermath:10,
        victory:10, strike:16, souls:28, cameo:14, curtain:4
    };

    const NEXT = {
        arrival:"push", push:"chase", chase:"building", building:"aftermath",
        aftermath:"qte", victory:"strike", strike:"souls", souls:"cameo",
        cameo:"curtain"
    };

    const QTE_KEYS = new Set([
        "Space", "Enter", "NumpadEnter", "KeyF", "KeyE",
        "ArrowLeft", "ArrowRight", "Mouse0"
    ]);

    const KEY_NAME = {
        Space:"SPACE", Enter:"ENTER", NumpadEnter:"ENTER",
        KeyF:"F", KeyE:"E", ArrowLeft:"←", ArrowRight:"→", Mouse0:"ЛКМ"
    };

    /* ============================================================
       Небольшие инструменты кадра
       ============================================================ */

    function label(q, text, x, y, size, color, align, font){
        q.save();
        q.font = `bold ${size}px ${font || "monospace"}`;
        q.textAlign = align || "center";
        q.textBaseline = "middle";
        q.fillStyle = "#05030b";
        q.fillText(text, Math.round(x) + 1, Math.round(y) + 1);
        q.fillStyle = color || "#fff0c0";
        q.fillText(text, Math.round(x), Math.round(y));
        q.restore();
    }

    function bar(q, x, y, w, h, k, color, back){
        px(q, x - 1, y - 1, w + 2, h + 2, "#05030b");
        px(q, x, y, w, h, back || "#251536");
        px(q, x, y, Math.max(0, w * unit(k)), h, color || "#ffd27a");
        px(q, x, y, Math.max(0, w * unit(k)), 1, "#fff4d0");
    }

    function speak(who, text, duration){
        if(!S)return;
        S.speech = {who, text, duration:duration || 4, t:0};
    }

    /* заморозка кадра на ударах: время встаёт, потом возвращается */
    function freeze(sec){
        if(S)S.freezeT = Math.max(S.freezeT || 0, sec);
    }

    /* толчок камеры в зум на событии (гаснет в updateFX) */
    function kick(v){
        if(S)S.zoomKick = Math.max(S.zoomKick || 0, v);
    }

    function spark(x, y, n, color, power){
        if(!S)return;
        power = power || 1;

        for(let i = 0; i < n; i++){
            const a = Math.random() * TAU, v = (25 + Math.random() * 105) * power;

            S.parts.push({
                x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 18 * power,
                life:.25 + Math.random() * .55, max:.8, color,
                size:Math.random() < .25 ? 2 : 1, gravity:70
            });
        }

        if(S.parts.length > 360)S.parts.splice(0, S.parts.length - 360);
    }

    function ring(x, y, r, color, life){
        if(!S)return;
        S.rings.push({x, y, r, color, life:life || .45, t:0});
    }

    function bolt(fromX, fromY, toX, toY, color){
        if(!S)return;
        S.bolts.push({fromX, fromY, toX, toY, color:color || "#c06aff", t:0, life:.72});
    }

    function debris(x, y, n, power){
        if(!S)return;
        power = power || 1;

        for(let i = 0; i < n; i++){
            const a = -Math.PI * Math.random(), v = (45 + Math.random() * 170) * power;

            S.debris.push({
                x:x + (Math.random() - .5) * 50, y:y + (Math.random() - .5) * 35,
                vx:Math.cos(a) * v, vy:Math.sin(a) * v - 35,
                r:Math.random() * 7, vr:(Math.random() - .5) * 15,
                size:2 + Math.random() * 5, life:1.8 + Math.random() * 2,
                max:3.8, color:i % 3 ? "#59416f" : "#8a6aa0"
            });
        }

        if(S.debris.length > 180)S.debris.splice(0, S.debris.length - 180);
    }

    /* ============================================================
       Детализированные замки: кэш статичной архитектуры
       ============================================================ */

    const locationArt = new Map();

    function locationArtFor(region){
        region = clamp(region | 0, 0, 4);
        if(locationArt.has(region))return locationArt.get(region);

        const p = LOCATION[region], g = layer(250, 184);
        const rect = (x, y, w, h, col) => px(g, x, y, w, h, col);
        const rng = (i, j) => hash(i + region * 41, j + 7);

        /* дальний холм и стена */
        for(let x = 0; x < 250; x += 2){
            const y = 164 - Math.sin(x * .045 + region) * 7 - rng(x, 2) * 5;
            rect(x, y, 2, 184 - y, p.stone[0]);
        }

        rect(12, 151, 226, 33, p.stone[0]);
        rect(15, 148, 220, 5, p.stone[2]);

        function tower(x, h, w, spire, seed){
            const y = 158 - h;

            rect(x - w / 2 - 2, y - 2, w + 4, h + 4, "#090714");
            rect(x - w / 2, y, w, h, p.stone[1]);
            rect(x - w / 2 + 2, y + 2, Math.max(2, w * .28), h - 2, p.stone[2]);

            for(let row = 0; row < h - 8; row += 8){
                for(let col = 0; col < Math.max(1, w / 9); col++){
                    const bx = x - w / 2 + 3 + col * 8 + (row % 16 ? 3 : 0);
                    const by = y + 5 + row;

                    if(bx > x + w / 2 - 3)continue;
                    rect(bx, by, 5, 5, rng(seed + col, row) > .5 ? p.stone[2] : p.stone[1]);
                    rect(bx, by, 5, 1, p.stone[3]);
                }
            }

            for(let j = 12; j < h - 12; j += 22){
                const wx = x - 3, wy = y + j;
                rect(wx - 1, wy - 1, 7, 11, "#090714");
                rect(wx, wy, 5, 9, "#100b20");
                rect(wx + 1, wy + 1, 3, 7, p.glow);
                rect(wx + 2, wy + 1, 1, 6, "#fff4d0");
            }

            if(spire){
                const cap = Math.round(w * 1.25);

                for(let j = 0; j < cap; j++){
                    const ww = (j / cap) * w * .58 + .5;
                    rect(x - ww - 1, y - cap + j, ww * 2 + 2, 1, "#090714");
                    rect(x - ww, y - cap + j, ww * 2, 1, j % 5 ? p.stone[2] : p.stone[3]);
                }

                rect(x, y - cap - 7, 1, 9, p.stone[3]);
                rect(x + 1, y - cap - 6, 10, 4, p.cloth);
                rect(x + 1, y - cap - 6, 8, 1, p.glow);
            }else{
                for(let i = -w / 2; i < w / 2; i += 6)rect(x + i, y - 5, 4, 6, p.stone[2]);
            }
        }

        tower(43,  (58 + region * 3), 25, true, 1);
        tower(78, 92 + region * 5, 31, true, 2);
        tower(119, 137 + region * 4, 40, true, 3);
        tower(163, 105 + region * 3, 31, true, 4);
        tower(207,  (72 + region * 3), 25, true, 5);
        tower(94, 58, 22, false, 6);
        tower(151, 62, 23, false, 7);

        /* ворота, арка и золотой обод */
        rect(103, 126, 32, 32, "#090714");
        rect(107, 130, 24, 28, "#100b20");
        g.beginPath();
        g.arc(119, 130, 13, Math.PI, TAU);
        g.fillStyle = p.stone[2];
        g.fill();
        rect(110, 133, 18, 25, "#090714");
        rect(113, 136, 12, 22, p.glow);
        rect(116, 137, 6, 21, "#17102a");

        /* региональные детали: не просто перекрашенные башни */
        if(region === 0){
            for(const x of [63, 176]){
                rect(x, 91, 12,  40, p.cloth);
                rect(x + 2, 93, 8, 34, p.glow);
                rect(x + 4, 98, 4, 4, "#fff0c0");
            }
        }else if(region === 1){
            for(let i = 0; i < 24; i++){
                const x = 24 + rng(i, 8) * 202, y = 65 + rng(i, 9) * 88;
                rect(x, y, 2, 15 + rng(i, 10) * 25, "#3f8a50");
                rect(x + 2, y + 5, 3, 2, "#8aff9a");
            }
        }else if(region === 2){
            for(let i = 0; i < 18; i++){
                const x = 25 + rng(i, 11) * 200, y = 75 + rng(i, 12) * 75;
                rect(x, y, 2, 8 + rng(i, 13) * 20, "#ff7a3c");
                rect(x, y, 1, 5, "#ffe08a");
            }
        }else if(region === 3){
            for(let i = 0; i < 20; i++){
                const x = 24 + rng(i, 14) * 202, y = 60 + rng(i, 15) * 90;
                g.beginPath();
                g.moveTo(x, y);
                g.lineTo(x + 4, y + 13 + rng(i, 16) * 12);
                g.lineTo(x + 8, y);
                g.fillStyle = i % 2 ? "#b8f4ff" : "#6fc8ef";
                g.fill();
            }
        }else{
            for(let i = 0; i < 22; i++){
                const x = 25 + rng(i, 17) * 200, y = 48 + rng(i, 18) * 105;
                rect(x, y, 1, 1, i % 3 ? "#e0a0ff" : "#ffffff");
                if(i % 5 === 0)rect(x - 2, y + 2, 5, 1, "#8a3eb0");
            }
        }

        locationArt.set(region, g.canvas);
        return g.canvas;
    }


    function drawLocation(q, worldX, region, scale, alpha, parallax){
        const x = worldX - S.cam * (parallax === undefined ? 1 : parallax);
        const y = ground() + 2;

        if(x < -300 * scale || x > W() + 300 * scale)return;

        const art = locationArtFor(region), p = LOCATION[region];

        q.save();
        q.globalAlpha = alpha === undefined ? 1 : alpha;
        q.translate(Math.round(x), Math.round(y));
        q.scale(scale, scale);
        q.drawImage(art, -125, -184);
        q.restore();

        glow(q, x, y - 92 * scale, 42 * scale, p.glow, .1 * (alpha === undefined ? 1 : alpha));
    }

    /* ============================================================
       Разрушаемое здание
       ============================================================ */

    const buildingArt = new Map();

    function buildingArtFor(state){
        if(buildingArt.has(state))return buildingArt.get(state);

        const g = layer(220, 190), rect = (x, y, w, h, col) => px(g, x, y, w, h, col);
        const p = LOCATION[4];

        if(state >= 3){
            /* только ruined стены и обломки */
            rect(18, 151, 184, 25, "#100a20");
            for(let i = 0; i < 34; i++){
                const x = 15 + hash(i, 81) * 190, y = 151 + hash(i, 82) * 25;
                rect(x, y, 5 + hash(i, 83) * 13, 3 + hash(i, 84) * 8, i % 2 ? p.stone[1] : p.stone[2]);
            }
            rect(28, 131, 22, 27, p.stone[0]);
            rect(174, 139, 18, 19, p.stone[0]);
            buildingArt.set(state, g.canvas);
            return g.canvas;
        }

        const cut = state === 0 ? 0 : state === 1 ? 35 : 75;

        /* центральный донjon и боковые башни */
        function tower(x, w, h, spire){
            const y = 174 - h;
            rect(x - w / 2 - 2, y - 2, w + 4, h + cut + 2, "#090714");
            rect(x - w / 2, y, w, h + cut, p.stone[1]);
            rect(x - w / 2 + 2, y + 2, w * .25, h + cut - 2, p.stone[2]);

            for(let row = 0; row < h + cut; row += 9){
                for(let col = 0; col < Math.max(1, w / 10); col++){
                    const bx = x - w / 2 + 3 + col * 9 + (row % 18 ? 3 : 0), by = y + row;
                    if(bx > x + w / 2 - 3 || by > 174)continue;
                    rect(bx, by, 6, 6, hash(row + x, col) > .5 ? p.stone[2] : p.stone[1]);
                    rect(bx, by, 6, 1, p.stone[3]);
                }
            }

            for(let j = 15; j < h - 10; j += 25){
                rect(x - 4, y + j, 8, 12, "#090714");
                rect(x - 2, y + j + 2, 4, 8, p.glow);
                rect(x - 1, y + j + 2, 1, 7, "#fff0d0");
            }

            if(spire && state < 2){
                for(let j = 0; j < w; j++){
                    const ww = (j / w) * w * .6;
                    rect(x - ww, y - w + j, ww * 2, 1, j % 4 ? p.stone[2] : p.stone[3]);
                }
            }else{
                for(let i = -w / 2; i < w / 2; i += 7)rect(x + i, y - 5, 5, 6, p.stone[2]);
            }

            if(state > 0){
                /* трещины, а не просто затемнение */
                for(let i = 0; i < 7; i++){
                    const cx = x - w * .35 + hash(i, x) * w * .7, cy = y + 12 + i * 13;
                    rect(cx, cy, 2, 12, "#090714");
                    rect(cx + 2, cy + 8, 7, 2, "#090714");
                    if(state === 1)rect(cx + 1, cy + 2, 1, 8, p.glow);
                }
            }
        }

        tower( 48,  30, 105, true);
        tower(170, 30,  92, true);
        tower(110, 47, 145 - cut * .35, true);
        tower( 70, 28,  68, false);

        rect(84, 137, 52, 37, "#090714");
        rect(89, 142, 42, 32, "#100b20");
        g.beginPath();
        g.arc(110, 142, 21, Math.PI, TAU);
        g.fillStyle = p.stone[2];
        g.fill();
        rect(94, 146, 32, 28, "#090714");
        rect(99, 150, 22, 24, state > 1 ? "#4a1c68" : p.glow);
        rect(105, 151, 10, 23, "#17102a");

        /* знамёна и городская стена */
        rect(15, 153, 190, 21, p.stone[0]);
        rect(18, 149, 184, 5, p.stone[2]);
        for(const x of [ 35, 180]){
            rect(x, 91, 13, 43, p.cloth);
            rect(x + 2, 94, 9, 34, p.glow);
            rect(x + 5, 101, 4, 5, "#fff0d0");
        }

        buildingArt.set(state, g.canvas);
        return g.canvas;
    }


    function drawBuilding(q){
        const x = 120 - S.cam, y = ground() + 2;
        const state = S.buildingBreak > .75 ? 3 : S.buildingBreak > .25 ? 2 : S.buildingDamage > 0 ? 1 : 0;

        if(x < -250 || x > W() + 250)return;
        q.drawImage(buildingArtFor(state), Math.round(x) - 110, Math.round(y) - 190);

        if(state < 3)glow(q, x, y - 100, 48, "#d58aff", .12 + S.buildingDamage * .15);
    }

    /* ============================================================
       Состояние сцены
       ============================================================ */

    function enter(name){
        if(!S)return;

        S.stage = name;
        S.stageT = 0;
        S.lastBeat = -1;
        S.buildBeat = -1;
        S.hackBeat = -1;
        S.qte = null;
        S.qteRetry = 0;
        S.buildingHit = false;
        S.blocked = false;
        S.laserCharged = false;
        S.spoke = false;
        S.soulsSpoke = false;
        S.hero.act("");
        S.hero.eyes("");

        if(name === "arrival"){
            S.chapter = "I · ПОСЛЕДНЯЯ ГРАНИЦА";
            S.foe.damage = 0;
            S.foe.heart = 1;
            S.foe.cage = .3;
            S.foe.eyes = 1;
            S.foe.fire = 0;
            S.hero.aloft = true;
            S.white = 1;
        }else if(name === "push"){
            S.chapter = "II · ОТБРОСИТЬ ВЛЕВО";
            S.hero.aloft = true;
        }else if(name === "chase"){
            S.chapter = "III · ПОГОНЯ СКВОЗЬ ЗАМКИ";
            S.hero.aloft = true;
        }else if(name === "building"){
            S.chapter = "IV · РУИНЫ";
            S.hero.aloft = true;
            S.buildingDamage = 0;
            S.buildingBreak = 0;
        }else if(name === "aftermath"){
            kick(.3);
            S.chapter = "V · ПОБЕДА?";
            S.hero.aloft = false;
            S.hero.act("triumph", {restart:true});
            S.foe.damage = 2;
            S.foe.heart = .45;
            S.foe.cage = .8;
            S.foe.eyes = .5;
            S.foe.fire = 0;
        }else if(name === "qte"){
            S.chapter = "VI · КЛИКТАЙМ · ФИНАЛЬНЫЙ УДАР";
            S.hero.aloft = false;
            S.hero.act("");
            S.foe.damage = 2;
            S.foe.heart = .45;
            S.qteFails = 0;
            beginQteMode(0);
        }else if(name === "victory"){
            kick(.45);
            S.chapter = "VII · СОЛНЦЕ РАЗБИТО";
            S.hero.aloft = false;
            S.hero.act("triumph", {restart:true});
            S.hero.eyes("stars");
            S.foe.damage = 2;
            S.foe.heart = .2;
            S.foe.eyes = .2;
            S.white = .7;
            snd("choice", {vol:1, gap:0});
            snd("heart", {vol:1, gap:0});
        }else if(name === "strike"){
            kick(.3);
            S.chapter = "VIII · ПОСЛЕДНИЙ УДАР";
            S.hero.aloft = false;
            S.hero.act("");
            S.hero.eyes("");
            S.foe.damage = 0;
            S.foe.heart = 1;
            S.foe.cage = .2;
            S.foe.eyes = 1;
            S.foe.fire = 0;
            S.dark = 0;
            S.block = 0;
            S.laser = 0;
            S.laserCharge = 0;
        }else if(name === "souls"){
            kick(.4);
            S.chapter = "IX · ДУШИ ПЯТИ БОССОВ";
            S.hero.aloft = false;
            S.hero.act("slump", {restart:true});
            S.hero.eyes("shock", "!");
            S.foe.damage = 0;
            S.foe.heart = 1;
            S.foe.cage = .2;
            S.foe.eyes = 1;
            S.foe.fire = 1;
            S.transform = 0;
            S.soulCount = 0;
            S.souls = SOULS.map(([color, name], i) => ({
                color, name, delay:i * 1.35, t:0, done:false,
                sx:i % 2 ? W() + 30 : -30, sy:35 + i * 37
            }));
            speak("ПОЖИРАТЕЛЬ ЗВЁЗД", "С меня достаточно.", 5);
            snd("roar4", {vol:1.1, gap:0});
        }else if(name === "cameo"){
            S.chapter = "X · ПОСЛЕДНИЙ СВИДЕТЕЛЬ";
            S.hero.aloft = false;
            S.hero.act("");
            S.hero.eyes("wide");
            if(S.mate){
                S.mate.act("fall");
                S.mate.look = "wide";
            }
        }else if(name === "curtain"){
            S.chapter = "ПОСЛЕДНЯЯ ДУША";
            S.black = 0;
        }
    }

    function beginQteMode(index){
        if(!S)return;

        const fails = S.qteFails || 0, mode = ["tap", "sequence", "hold"][index];
        S.qteModeIndex = index;
        S.qteRetry = 0;

        if(mode === "tap"){
            const duration = 6 + Math.min(2, fails * .5);
            S.qte = {mode, index, duration, time:duration, hits:0, need:Math.max(12, 18 - fails * 2), flash:0};
        }else if(mode === "sequence"){
            S.qte = {
                mode, index, duration:1.65 + Math.min(.8, fails * .15), time:1.65 + Math.min(.8, fails * .15),
                seq:["Space", "KeyF", "ArrowLeft", "KeyE", "Mouse0"], at:0, flash:0
            };
        }else{
            S.qte = {mode, index, duration:3.2 + Math.min(1, fails * .25), time:3.2 + Math.min(1, fails * .25), hold:0, flash:0};
        }
    }

    function qteFail(){
        if(!S || !S.qte)return;

        const index = S.qteModeIndex;
        S.qteFails = (S.qteFails || 0) + 1;
        S.qte = null;
        S.qteRetry = 1.25;
        S.qteRetryMode = index;
        S.shake = 1.2;
        S.red = .45;
        snd("hurt", {vol:.8, gap:0});
        spark(S.heroX, S.heroY - 18, 18, "#ff6a8a", 1.2);
    }

    function qteAdvance(){
        if(!S || !S.qte)return;

        const next = S.qteModeIndex + 1;

        freeze(.06);
        kick(.2);
        snd("choice", {vol:.7, gap:0});
        spark(S.foeX, S.foeY + 50, 24, "#ffe09a", 1.4);

        if(next >= 3){
            S.qte = null;
            enter("victory");
        }else beginQteMode(next);
    }

    function qtePress(code){
        const q = S && S.qte;
        if(!q || S.qteRetry > 0 || !QTE_KEYS.has(code))return;

        if(q.mode === "tap"){
            q.hits++;
            q.time = Math.min(q.duration, q.time + .07);
            q.flash = 1;
            S.hero.slash();
            S.hero.angle = Math.PI;
            spark(S.foeX - 18, S.foeY + 48, 4, "#ffe09a", .8);
            snd("shot", {vol:.35, gap:.045, rate:1 + q.hits * .025});
            if(q.hits >= q.need)qteAdvance();
            return;
        }

        if(q.mode === "sequence"){
            const wanted = q.seq[q.at], ok = code === wanted || wanted === "Enter" && code === "NumpadEnter";

            if(ok){
                q.at++;
                q.time = q.duration;
                q.flash = 1;
                S.hero.slash();
                spark(S.foeX - 18, S.foeY + 48, 7, "#fff0b0", 1);
                snd("parry", {vol:.45, gap:.04, rate:1 + q.at * .08});
                if(q.at >= q.seq.length)qteAdvance();
            }else{
                q.time = Math.max(.3, q.time - .35);
                q.flash = -1;
                S.shake = .5;
                snd("clang", {vol:.35, gap:.04, rate:.7});
            }
        }
    }

    function updateQte(dt){
        if(!S || S.stage !== "qte")return;

        if(S.qteRetry > 0){
            S.qteRetry -= dt;
            if(S.qteRetry <= 0)beginQteMode(S.qteRetryMode || 0);
            return;
        }

        const q = S.qte;
        if(!q)return;

        q.flash = q.flash > 0 ? Math.max(0, q.flash - dt * 4) : Math.min(0, q.flash + dt * 4);
        q.time -= dt;

        if(q.mode === "hold"){
            const held = T.held.has("Space") || T.held.has("Mouse0");

            if(held)q.hold += dt;
            else q.hold = Math.max(0, q.hold - dt * 2.5);

            if(q.hold >= 1.25){ qteAdvance(); return; }
        }

        if(S.qte === q && q.time <= 0)qteFail();
    }

    /* ============================================================
       Хореография и камера
       ============================================================ */

    function pose(dt){
        if(!S)return;

        const p = S.stageT, g = ground(), stage = S.stage;
        let foeX = 1250, foeY = 62, heroX = 1370, heroY = g - 25;
        let foeScale = 1.08, heroAloft = true, wings = 1;

        if(stage === "arrival"){
            const k = soft(unit(p / 8));
            foeX = 1250;
            heroX = 1435 - 115 * k;
            heroY = g - 28 - Math.sin(k * Math.PI) * 55;
            foeScale = 1.08 + Math.sin(p * 1.4) * .025;
        }else if(stage === "push"){
            const k = unit(p / DURATION.push), e = soft(k);
            foeX = 1250 - 900 * e;
            foeY = 62 + Math.sin(p * 1.5) * 5;
            heroX = foeX + 76 + Math.sin(p * 2.3) * 8;
            heroY = g - 18 - Math.abs(Math.sin(p * 2.1)) * 25;
            foeScale = 1.08;
        }else if(stage === "chase"){
            const k = unit(p / DURATION.chase), e = soft(k);
            foeX = 350 - 170 * e;
            foeY = 58 + Math.sin(p * 1.2) * 8;
            heroX = foeX + 96 + Math.sin(p * 1.8) * 25;
            heroY = g - 70 - Math.sin(p * .8) * 35;
            foeScale = 1.08 + Math.sin(p * 2) * .03;
        }else if(stage === "building"){
            const k = unit(p / 10), e = soft(k);
            foeX = mix(180, 112, e);
            foeY = mix(58, g - 92, unit((p - 9) / 4));
            heroX = foeX + 120;
            heroY = g - 24 - Math.sin(unit(p / 10) * Math.PI) * 35;
            foeScale = 1.08;
            if(p > 10){ foeX = 112; heroX = 232; heroY = g; heroAloft = false; }
        }else if(stage === "aftermath" || stage === "qte" || stage === "victory"){
            foeX = 120;
            foeY = g - 105;
            heroX = stage === "aftermath" ? mix(245, 205, soft(unit(p / 6))) : 205;
            heroY = g;
            foeScale = .96;
            heroAloft = false;
            wings = 0;
        }else if(stage === "strike"){
            foeX = 120;
            foeY = g - 105;
            heroX = p < 4 ? mix(205, 178, soft(unit(p / 2))) : mix(178, 300, soft(unit((p - 4) / 3)));
            heroY = g - (p > 4 ? Math.sin(unit((p - 4) / 3) * Math.PI) * 20 : 0);
            foeScale = 1.04;
            heroAloft = false;
            wings = 0;
        }else if(stage === "souls" || stage === "cameo" || stage === "curtain"){
            foeX = 125;
            /* Рост формы идёт вниз от черепа: сердце остаётся у земли,
               а увеличенная голова не обрезается верхним краем. */
            foeY = 66 + S.transform * 50;
            heroX = stage === "souls" ? 325 : 335;
            heroY = g;
            foeScale = 1.04 + S.transform * .34;
            heroAloft = false;
            wings = 0;
        }

        S.foeX = clamp(foeX, 20, WORLD - 20);
        S.foeY = foeY;
        S.heroX = clamp(heroX, 20, WORLD - 20);
        S.heroY = heroY;
        S.foeScale += (foeScale - S.foeScale) * Math.min(1, dt * 5);
        S.wings += (wings - S.wings) * Math.min(1, dt * 5);
        S.hero.face = -1;
        S.hero.aloft = heroAloft;
        S.hero.angle = Math.atan2((S.foeY + 42) - S.heroY, S.foeX - S.heroX);

        const f = S.foe;
        f.x = S.foeX;
        f.y = S.foeY;
        f.look = [clamp((S.heroX - S.foeX) / 180, -1, 1), clamp((S.heroY - S.foeY) / 160, -1, 1)];
        f.hands[0].x = S.foeX - f.w * .32;
        f.hands[1].x = S.foeX + f.w * .32;
        f.hands[0].y = S.foeY + f.h * .46;
        f.hands[1].y = S.foeY + f.h * .46;

        if(stage === "push" || stage === "chase"){
            f.hands[1].x = S.heroX + 18;
            f.hands[1].y = S.heroY - 20;
            f.hands[1].pose = "fist";
            f.hands[0].pose = "claw";
            /* свободная лапа то и дело бьёт по рыцарю — он уходит в последний миг */
            const lunge = Math.pow(.5 + .5 * Math.sin(p * 2.7 - 1.1), 7);
            f.hands[0].x += (S.heroX - 34 - f.hands[0].x) * lunge;
            f.hands[0].y += (S.heroY - 12 - f.hands[0].y) * lunge;
        }else if(stage === "strike" || stage === "souls" || stage === "cameo"){
            f.hands[0].pose = "claw";
            f.hands[1].pose = "claw";
            f.hands[0].y -= 24;
            f.hands[1].y -= 24;
        }else{
            f.hands[0].pose = "open";
            f.hands[1].pose = "open";
        }

        if(stage === "push" || stage === "chase" || stage === "building")f.jaw = .35 + Math.sin(p * 3) * .2;
        if(stage === "push" || stage === "chase")f.jaw = Math.min(1, f.jaw + Math.pow(.5 + .5 * Math.sin(p * 2.7 - 1.1), 7) * .55);
        if(stage === "strike" || stage === "souls" || stage === "cameo")f.jaw = 1;
    }

    function updateCamera(dt){
        if(!S)return;

        const final = ["aftermath", "qte", "victory", "strike", "souls", "cameo", "curtain"].includes(S.stage);
        let targetCam, focusX, focusY, zoom;

        if(final){
            targetCam = 0;
            zoom = S.stage === "victory" ? 1.2 : S.stage === "strike" ? 1.25 : S.stage === "souls" ? 1 : 1.1;
            /* focus — координата внутри film, поэтому вычитаем камеру.
               Нижняя граница кадра держит землю и рыцаря в закрытии. */
            focusX = (S.foeX + S.heroX) / 2;
            focusY = H() - H() / (2 * zoom);
        }else{
            targetCam = clamp(S.foeX - W() * .62, 0, WORLD - W());
            focusX = (S.foeX + S.heroX) / 2 - targetCam;
            focusY = (S.foeY + S.heroY) / 2 - 18;
            zoom = S.stage === "building" ? 1.12 : S.stage === "arrival" ? 1.04 + soft(unit(S.stageT / 8)) * .12 : 1.06;
        }

        const k = 1 - Math.exp(-dt * (final ? 3.2 : 4.5));
        S.cam += (targetCam - S.cam) * k;
        S.zoom += (zoom - S.zoom) * k;
        S.focusX = (S.foeX + S.heroX) / 2 - S.cam;
        S.focusY = focusY;
    }

    function updateActors(dt){
        if(!S)return;

        S.hero.update(dt);
        S.foe.update(dt);

        if(S.mate && (S.stage === "cameo" || S.stage === "curtain")){
            const p = S.stageT, u = soft(unit(p / 3));
            S.mate.x = mix(W() + 35, S.heroX - S.cam - 28, u);
            S.mate.y = mix(35, S.heroY - 24, u) - Math.sin(u * Math.PI) * 30;
            S.mate.rot = (1 - u) * 2;
            S.mate.act(p < 3 ? "fall" : "wave");
            S.mate.update(dt, {vx:-80 * (1 - u), vy:20});
        }
    }

    /* ============================================================
       События этапов
       ============================================================ */

    function updateStage(dt){
        if(!S)return;

        const p = S.stageT, stage = S.stage;

        if(stage === "push"){
            /* рубка без передышки: удар каждые ~0.9 с, клинок гуляет по груди */
            const beat = Math.floor(p / .9);
            if(beat !== S.lastBeat){
                S.lastBeat = beat;
                S.hero.slash();
                S.hero.angle = Math.PI + (beat % 2 ? .38 : -.38);
                S.foe.flash = .8;
                S.shake = Math.max(S.shake, .55);
                spark(S.foeX - 18 + (beat % 2 ? -10 : 12), S.foeY + 48 + (beat % 3 - 1) * 10, 10, beat % 2 ? "#ffe09a" : "#ffd0ff", 1.1);
                ring(S.foeX - 18, S.foeY + 48, 38, "#ffd27a", .3);
                snd("clang", {vol:.75, gap:.06});
                snd("slash", {vol:.5, gap:.09});
            }
        }else if(stage === "chase"){
            /* молнии из обоих глаз по очереди, чуть ли не каждую секунду */
            const beat = Math.floor(p / 1.15);
            if(beat !== S.lastBeat){
                S.lastBeat = beat;
                bolt(S.foeX + (beat % 2 ? -26 : 26), S.foeY + 40, S.heroX, S.heroY - 15, beat % 2 ? "#c06aff" : "#ff8a9a");
                S.foe.jaw = 1;
                S.shake = Math.max(S.shake, .7);
                spark(S.heroX + 10, S.heroY - 10, 6, "#ffffff", .8);
                snd("charge", {vol:.4, rate:1.5, gap:.25});
                snd("shot", {vol:.5, gap:.2});
            }
        }else if(stage === "building"){
            /* пока Колосс падает на замок, рыцарь продолжает рубить его на лету */
            const bb = Math.floor(p / 1.8);
            if(p < 9.4 && bb !== S.buildBeat){
                S.buildBeat = bb;
                S.hero.slash();
                S.hero.angle = Math.PI + (bb % 2 ? .3 : -.3);
                S.foe.flash = .55;
                spark(S.foeX - 12, S.foeY + 52, 9, "#ffe09a", 1);
                snd("clang", {vol:.55, gap:.1});
            }
            S.buildingDamage = unit((p - 6) / 4);
            if(p >= 10 && !S.buildingHit){
                S.buildingHit = true;
                S.buildingBreak = .001;
                S.buildingDamage = 1;
                S.shake = 3.2;
                S.white = .85;
                freeze(.16);
                kick(.6);
                S.hero.slash();
                S.hero.angle = Math.PI;
                S.foe.flash = 1.4;
                debris(120, ground() - 75, 95, 1.5);
                spark(120, ground() - 70, 65, "#ffe09a", 2);
                ring(120, ground() - 70, 150, "#fff0b0", .8);
                snd("slam", {vol:1.2, gap:0});
                snd("boom", {vol:1, gap:0});
                snd("shatter", {vol:1, gap:0});
            }
            if(S.buildingHit)S.buildingBreak += dt;
        }else if(stage === "strike"){
            S.dark = soft(unit(p / 2));

            if(p > 1.2 && p < 4){
                S.hero.act("chop", {restart:true});
                /* заблокированный клинок не ждёт: рыцарь рубит снова и снова */
                const hb = Math.floor(p * 2.4);
                if(hb !== S.hackBeat){
                    S.hackBeat = hb;
                    S.hero.slash();
                    spark((S.heroX + S.foeX) / 2 + (hb % 2 ? -8 : 8), S.heroY - 30, 7, "#ffffff", 1);
                    S.foe.flash = .6;
                    snd("clang", {vol:.45, gap:.07});
                }
            }
            if(p >= 2 && !S.blocked){
                S.blocked = true;
                S.block = 1;
                S.shake = 2.2;
                S.white = .55;
                freeze(.2);
                kick(.5);
                S.hero.hurt = .35;
                S.foe.flash = 1;
                spark((S.heroX + S.foeX) / 2, S.heroY - 28, 30, "#ffffff", 1.8);
                ring((S.heroX + S.foeX) / 2, S.heroY - 28, 70, "#d8a0ff", .55);
                snd("clang", {vol:1.2, gap:0});
                snd("parry", {vol:1, gap:0});
            }
            if(p >= 3 && !S.laserCharged){
                S.laserCharged = true;
                S.laserCharge = 1;
                snd("charge", {vol:1, rate:.65, gap:0});
            }
            if(p >= 4){
                S.laserCharge = Math.max(0, 1 - (p - 4) * 2);
                S.laser = p < 12 ? unit((p - 4) / .25) : 1 - unit((p - 12) / 2);

                const sb = Math.floor(p * 1.8);

                if(sb !== S.strikeBeat){
                    S.strikeBeat = sb;
                    S.shake = Math.max(S.shake, .6);
                    spark(S.heroX + (Math.random() - .5) * 80, ground() - 2, 7, "#c06aff", .7);
                }
                if(!S.spoke){
                    S.spoke = true;
                    S.hero.hurt = .7;
                    S.hero.eyes("shock", "!");
                    S.shake = 2.8;
                    spark(S.heroX, S.heroY - 16, 45, "#c06aff", 2);
                    snd("beam", {vol:1.2, gap:0});
                    snd("hurt", {vol:1, gap:0});
                    speak("ПОЖИРАТЕЛЬ ЗВЁЗД", "С меня достаточно.", 5);
                }
            }
        }else if(stage === "souls"){
            const targetX = S.foeX - S.cam, targetY = S.foeY + 88 * S.foeScale;

            for(const soul of S.souls){
                soul.t = unit((p - soul.delay) / 3.2);

                if(soul.t > .05 && soul.t < .95 && Math.random() < dt * 5){
                    const e = soft(soul.t);
                    const ty = S.foeY + 88 * S.foeScale;

                    bolt(mix(soul.sx, S.foeX, e), mix(soul.sy, ty, e) - Math.sin(soul.t * Math.PI) * 42, S.foeX, ty, soul.color);
                }

                if(soul.t >= 1 && !soul.done){
                    soul.done = true;
                    S.soulCount++;
                    freeze(.1);
                    kick(.3);
                    spark(S.foeX, targetY, 18, soul.color, 1.4);
                    ring(S.foeX, targetY, 55, soul.color, .45);
                    snd("choice", {vol:.55, rate:.7 + S.soulCount * .08, gap:.05});
                }
            }

            S.transform = soft(unit((p - 9) / 13));
            S.foe.fire = .5 + S.transform * .5;
            S.foe.spread = 1 + S.transform * .45;
            S.foe.eyes = 1 + S.transform * .35;
            S.shake = Math.max(S.shake, S.transform * .35);

            if(p > 4 && !S.soulsSpoke){
                S.soulsSpoke = true;
                speak("ПОЖИРАТЕЛЬ ЗВЁЗД", "Я поглощу все души.", 4);
            }
            if(p > 17 && !S.finalSpoke){
                S.finalSpoke = true;
                speak("ПОЖИРАТЕЛЬ ЗВЁЗД", "Теперь я слишком силён.", 5);
                snd("roar4", {vol:1.2, rate:.55, gap:0});
                S.shake = 2.5;
            }
        }else if(stage === "cameo"){
            if(S.mate && p > 5 && !S.mateCast){
                S.mateCast = true;
                S.mate.act("cast");
                spark(S.heroX - 28, S.heroY - 30, 24, "#8ae8ff", 1.2);
                snd("wing", {vol:.7, rate:1.5});
            }
        }else if(stage === "curtain"){
            S.black = soft(unit(p / DURATION.curtain));
            if(p >= DURATION.curtain)S.done = true;
        }

        if(stage !== "qte" && stage !== "curtain" && p >= DURATION[stage])enter(NEXT[stage]);
    }

    function updateFX(dt){
        if(!S)return;

        /* воздух полон тлеющего пепла; в тёмных этапах он фиолетовый и гуще */
        const darkStage = ["strike", "souls", "cameo", "curtain"].includes(S.stage);

        if(Math.random() < dt * (darkStage ? 16 : 7)){
            S.parts.push({
                x:S.cam + Math.random() * W(), y:ground() - Math.random() * 36,
                vx:(Math.random() - .5) * 16, vy:-12 - Math.random() * 26,
                life:1 + Math.random() * 1.4, max:2.4,
                color:darkStage && Math.random() < .6 ? "#c06aff" : (Math.random() < .5 ? "#ffb84a" : "#d58aff"),
                size:Math.random() < .3 ? 2 : 1, gravity:-14
            });
        }

        for(const p of S.parts){
            p.life -= dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += (p.gravity || 0) * dt;
            p.vx *= 1 - dt * .8;
        }
        S.parts = S.parts.filter(p => p.life > 0);

        for(const d of S.debris){
            d.life -= dt;
            d.x += d.vx * dt;
            d.y += d.vy * dt;
            d.vy += 260 * dt;
            d.r += d.vr * dt;
            if(d.y > ground() && d.vy > 0){ d.y = ground(); d.vy *= -.25; d.vx *= .55; }
        }
        S.debris = S.debris.filter(d => d.life > 0);

        for(const r of S.rings)r.t += dt;
        S.rings = S.rings.filter(r => r.t < r.life);
        for(const b of S.bolts)b.t += dt;
        S.bolts = S.bolts.filter(b => b.t < b.life);

        S.shake = Math.max(0, S.shake - dt * 2.5);
        S.zoomKick = Math.max(0, (S.zoomKick || 0) - dt * 1.8);
        S.white = Math.max(0, S.white - dt * 1.8);
        S.red = Math.max(0, S.red - dt * 2);
        S.block = Math.max(0, S.block - dt * .65);
        if(S.speech){
            S.speech.t += dt;
            if(S.speech.t > S.speech.duration)S.speech = null;
        }
    }

    function update(dt){
        if(!S || S.paused)return;
        dt = clamp(dt, 0, .05);

        if(S.freezeT > 0){
            S.freezeT -= dt;
            return;
        }
        S.t += dt;
        S.stageT += dt;

        pose(dt);
        if(S.stage === "qte")updateQte(dt);
        else updateStage(dt);
        updateFX(dt);
        updateCamera(dt);
        updateActors(dt);
    }

    /* ============================================================
       Фон, актёры и эффекты
       ============================================================ */

    function drawBackground(q){
        const w = W(), h = H(), t = S.t;
        const dark = ["strike", "souls", "cameo", "curtain"].includes(S.stage);
        q.drawImage(F.sky(dark ? "void" : "blood", w, h), 0, 0);

        const sunX = w * .77 - S.cam * .018, sunY =  72;
        glow(q, sunX, sunY, 150, dark ? "#8a3ae0" : "#ff7a4a", .25 + S.transform * .2);
        glow(q, sunX, sunY, 72, dark ? "#d58aff" : "#ffd27a", .35);
        F.disc(q, sunX, sunY, 48, dark ? "#160a2c" : "#ffcf70");
        F.disc(q, sunX, sunY, 43, dark ? "#080512" : "#ff7a4a");
        F.disc(q, sunX - 4, sunY - 5, 37, dark ? "#0a0618" : "#5a1a34");

        for(let i = 0; i < 28; i++){
            const a = i / 28 * TAU + t * .025, len = 70 + hash(i, 4) * 90;
            q.globalAlpha = .12 + hash(i, 5) * .16;
            q.strokeStyle = dark ? "#b45aff" : "#ffb06a";
            q.lineWidth = 1;
            q.beginPath();
            q.moveTo(sunX + Math.cos(a) * 54, sunY + Math.sin(a) * 54);
            q.lineTo(sunX + Math.cos(a) * (54 + len), sunY + Math.sin(a) * (54 + len));
            q.stroke();
        }
        q.globalAlpha = 1;

        F.clouds(q, -S.cam * .08 + t * 4, h - 105, w, dark ? ["#2a1648", "#1a1038", "#4a2a6c"] : ["#5a1a34", "#40122c", "#7a2a3c"], 3, 110);

        /* дальние силэты всех пяти замков */
        for(let i = 0; i < 5; i++)drawLocation(q, 150 + i * 180, i, .62, .22, .28);
    }


    function drawGround(q){
        const w = W(), h = H(), g = ground();
        px(q, 0, g, w, h - g + 4, "#100a20");
        px(q, 0, g, w, 2, "#6a4a82");

        for(let x = 0; x < w; x += 16){
            const y = g + 5 + hash(x, 2) * 8;
            px(q, x, y, 14, 2, hash(x, 3) > .5 ? "#2a1b3c" : "#21152f");
            px(q, x + 2, y, 9, 1, "#4a3260");
            if(hash(x, 4) > .7)px(q, x + 5, g + 1, 1, 5, "#8a5aa0");
        }

        for(let i = 0; i < 12; i++){
            const x = (i * 83 - S.cam * .4) % (w + 40), y = g + 18 + hash(i, 8) * 18;
            px(q, x, y, 3, 1, "#5a3a70");
        }
    }

    function drawDebris(q){
        for(const d of S.debris){
            q.save();
            q.globalAlpha = clamp(d.life / d.max, 0, 1);
            q.translate(Math.round(d.x - S.cam), Math.round(d.y));
            q.rotate(d.r);
            px(q, -d.size / 2 - 1, -d.size / 2 - 1, d.size + 2, d.size + 2, "#090714");
            px(q, -d.size / 2, -d.size / 2, d.size, d.size, d.color);
            px(q, -d.size / 2, -d.size / 2, d.size, 1, "#b49ac8");
            q.restore();
        }
    }

    function drawMadTentacles(q, x, y, scale){
        const k = S.transform;
        if(k <= 0)return;

        q.save();
        q.globalCompositeOperation = "lighter";
        q.lineCap = "round";

        for(let i = 0; i < 9; i++){
            const side = i % 2 ? 1 : -1, a = i / 9 * TAU + S.t * .35;
            const ex = x + Math.cos(a) * (85 + i * 5) * scale * side,
                ey = y + 35 * scale + Math.sin(a) * 65 * scale;

            q.globalAlpha = .12 + k * .22;
            q.strokeStyle = i % 3 ? "#7a2ac0" : "#d06aff";
            q.lineWidth = (2 + i % 3) * scale;
            q.beginPath();
            q.moveTo(x + side * 25 * scale, y + 35 * scale);
            q.quadraticCurveTo(x + side * 95 * scale, y - 30 * scale + Math.sin(S.t * 2 + i) * 20, ex, ey);
            q.stroke();
        }
        q.restore();
    }

    function drawMadForm(q, x, y, scale){
        const k = S.transform;
        if(k <= 0)return;

        glow(q, x, y + 40 * scale, 115 * scale, "#8a2cff", .18 + k * .22);
        glow(q, x, y + 88 * scale, 48 * scale, "#d58aff", .25 + k * .35);

        q.save();
        q.translate(x, y);
        q.scale(scale, scale);
        q.globalAlpha = k;

        /* рога и корона из обломков душ */
        for(const side of [-1, 1]){
            q.fillStyle = "#090512";
            q.beginPath();
            q.moveTo(side * 24, - 30);
            q.lineTo(side * 57, - 70);
            q.lineTo(side *  40, - 30 + 8);
            q.lineTo(side * 18, - 12);
            q.fill();
            q.fillStyle = "#8a3eb0";
            q.beginPath();
            q.moveTo(side * 29, - 30 + 2);
            q.lineTo(side * 51, - 60);
            q.lineTo(side * 36, - 30 + 10);
            q.fill();
        }

        /* дополнительные глаза — признак безумной формы */
        for(let i = 0; i < 7; i++){
            const a = i / 7 * TAU + S.t * .22, ex = Math.cos(a) * ( 30 + i * 2), ey = 12 + Math.sin(a) * 27;
            glow(q, ex, ey, 10, i % 2 ? "#ff8ae8" : "#c06aff", .65 * k);
            px(q, ex - 2, ey - 1, 4, 3, "#fff0ff");
            px(q, ex - 1, ey, 2, 2, "#2a083c");
        }

        /* орбита пяти душ */
        for(let i = 0; i < 5; i++){
            const a = S.t * (.45 + i * .03) + i / 5 * TAU, ex = Math.cos(a) *  70, ey = 35 + Math.sin(a) *  30;
            glow(q, ex, ey, 13, SOULS[i][0], .65 * k);
            px(q, ex - 2, ey - 2, 4, 4, SOULS[i][0]);
            px(q, ex - 1, ey - 1, 2, 2, "#ffffff");
        }
        q.restore();
    }


    function drawBoss(q){
        const f = S.foe, x = f.x - S.cam, y = f.y, scale = S.foeScale;
        drawMadTentacles(q, x, y, scale);

        q.save();
        q.translate(Math.round(x), Math.round(y));
        q.scale(scale, scale);
        q.translate(-f.x, -f.y);
        f.draw(q, glow);
        q.restore();

        drawMadForm(q, x, y, scale);
    }

    function drawSlash(q, x, y){
        const h = S.hero;
        if(h.swing <= 0)return;

        const progress = 1 - h.swing / .235, a = h.angle, r = 27 + progress * 15;
        q.save();
        q.globalCompositeOperation = "lighter";

        for(let i = 0; i < 15; i++){
            const u = i / 14, aa = a - .8 + u * 1.6, rr = r + Math.sin(u * Math.PI) * 8;
            q.globalAlpha = Math.sin(u * Math.PI) * .75;
            px(q, x + Math.cos(aa) * rr - 1, y + Math.sin(aa) * rr - 1, 3, 3, i % 3 ? "#ffd27a" : "#ffffff");
        }
        q.restore();
    }

    function drawHero(q){
        const h = S.hero, x = S.heroX - S.cam, y = S.heroY;

        q.save();
        q.translate(Math.round(x), Math.round(y - 12));
        if(S.wings > .02 && Wings){
            glow(q, 0, -10, 48 * S.wings, "#ffb84a", .35 * S.wings);
            Wings.draw(q, "sun", 0, -2, {open:S.wings, flap:S.t * 14});
        }
        h.draw(q, 0, 12);
        q.restore();
        drawSlash(q, x, y - 12);
    }

    function drawMate(q){
        if(!S.mate || !["cameo", "curtain"].includes(S.stage))return;

        const m = S.mate;
        glow(q, m.x, m.y - 15, 28, "#5cc8ff", .35);
        m.draw(q, m.x, m.y, {face:-1, k:.95, rot:m.rot || 0, alpha:1});
    }

    function drawBolts(q){
        for(const b of S.bolts){
            const k = b.t / b.life, x1 = b.fromX - S.cam, y1 = b.fromY, x2 = b.toX - S.cam, y2 = b.toY;
            q.save();
            q.globalAlpha = Math.sin(k * Math.PI) * .75;
            q.strokeStyle = b.color;
            q.lineWidth = k < .45 ? 1 : 3;
            q.beginPath();
            q.moveTo(x1, y1);
            q.lineTo(x2, y2);
            q.stroke();
            if(k > .45)glow(q, x2, y2, 30, b.color, .7);
            q.restore();
        }
    }

    function drawSouls(q){
        if(!S.souls || !S.souls.length)return;

        const tx = S.foeX - S.cam, ty = S.foeY + 88 * S.foeScale;

        for(const soul of S.souls){
            const u = soul.t, e = soft(u);
            let x = mix(soul.sx, tx, e), y = mix(soul.sy, ty, e) - Math.sin(u * Math.PI) * 42;

            if(soul.done){
                const a = S.t * .8 + SOULS.indexOf(SOULS.find(v => v[0] === soul.color)) / 5 * TAU;
                x = tx + Math.cos(a) *  60; y = ty + Math.sin(a) * 30;
            }

            q.save();
            q.globalAlpha = soul.done ? .65 : Math.sin(u * Math.PI) * .9 + .1;
            glow(q, x, y, 22, soul.color, .75);
            px(q, x - 3, y - 3, 6, 6, soul.color);
            px(q, x - 1, y - 2, 2, 3, "#ffffff");
            px(q, x - 5, y, 10, 1, soul.color);
            q.restore();
        }
    }


    function drawLaser(q){
        if(S.laserCharge <= 0 && S.laser <= 0)return;

        const x1 = S.foeX - S.cam, y1 = S.foeY + 88 * S.foeScale;
        const x2 = S.heroX - S.cam, y2 = S.heroY - 15;
        const power = Math.max(S.laserCharge * .35, S.laser);

        q.save();
        q.globalCompositeOperation = "lighter";

        for(const [width, color, alpha] of [[22, "#5a1aa0", .22], [13, "#a43aff", .42], [7, "#e08aff", .75], [2, "#ffffff", .95]]){
            q.globalAlpha = alpha * power;
            q.strokeStyle = color;
            q.lineWidth = width * power;
            q.beginPath();
            q.moveTo(x1, y1);
            q.lineTo(x2 + Math.sin(S.t * 70) * power * 2, y2);
            q.stroke();
        }

        glow(q, x1, y1, 45 * power, "#c06aff", .8 * power);
        glow(q, x2, y2, 65 * power, "#a43aff", .85 * power);
        glow(q, x2, y2, 28 * power, "#ffffff", .8 * power);
        q.restore();
    }

    function drawBlock(q){
        if(S.block <= 0)return;

        const x = (S.heroX + S.foeX) / 2 - S.cam, y = S.heroY - 28, k = S.block;
        q.save();
        q.globalCompositeOperation = "lighter";
        glow(q, x, y, 65 * k, "#d8a0ff", .85 * k);
        q.strokeStyle = "#ffffff";
        q.lineWidth = 2;
        q.globalAlpha = k;
        q.beginPath();
        q.arc(x, y, 22 + (1 - k) * 25, -1.2, 1.2);
        q.stroke();

        for(let i = 0; i < 8; i++){
            const a = i / 8 * TAU, len = (18 + i % 3 * 9) * k;
            px(q, x + Math.cos(a) * 12, y + Math.sin(a) * 12, Math.cos(a) * len, 2, i % 2 ? "#ffffff" : "#d58aff");
        }
        q.restore();
    }

    function drawEffects(q){
        for(const r of S.rings){
            const k = r.t / r.life;
            q.save();
            q.globalAlpha = (1 - k) * .75;
            q.strokeStyle = r.color;
            q.lineWidth = 2 * (1 - k) + 1;
            q.beginPath();
            q.arc(r.x - S.cam, r.y, r.r * (.25 + k), 0, TAU);
            q.stroke();
            q.restore();
        }

        for(const p of S.parts){
            q.globalAlpha = clamp(p.life / p.max, 0, 1);
            px(q, p.x - S.cam, p.y, p.size, p.size, p.color);
        }
        q.globalAlpha = 1;

        drawBolts(q);
        drawLaser(q);
        drawBlock(q);
    }

    function drawWorld(q){
        drawBackground(q);

        /* близкие локации проезжают мимо по мере движения камеры */
        for(let i = 0; i < 5; i++)drawLocation(q, 1320 - i * 285, i, .92, .72, 1);
        drawGround(q);
        if(!S.buildingHit || S.buildingBreak <= .75)drawBuilding(q);

        /* в темноте фон гаснет, а анимация удара и луч остаются видимыми */
        if(S.dark > 0){
            q.globalAlpha = S.dark * .78;
            px(q, 0, 0, W(), H(), "#070312");
            q.globalAlpha = 1;
        }

        drawDebris(q);
        drawBoss(q);
        /* После попадания низ ruin стены рисуется поверх колосса:
           видно, что здание разрушено, а не просто перекрыто боссом. */
        if(S.buildingHit && S.buildingBreak > .75)drawBuilding(q);
        drawHero(q);
        drawMate(q);
        drawSouls(q);
        drawEffects(q);

        /* лёгкий foreground fog, не закрывающий интерфейс */
        q.globalAlpha = .08 + S.transform * .06;
        F.clouds(q, -S.cam * .2 + S.t * 9, H() - 56, W(), ["#2a1648", "#1a1038", "#4a2a6c"], 8, 55);
        q.globalAlpha = 1;
    }

    /* ============================================================
       Интерфейс катсцены и QTE
       ============================================================ */

    function present(q){
        const w = W(), h = H(), z = Math.max(1, S.zoom + (S.zoomKick || 0)), vw = w / z, vh = h / z;
        const shakeX = Math.sin(S.t * 71) * S.shake * 3, shakeY = Math.sin(S.t * 57) * S.shake * 2;
        const cx = clamp(S.focusX - vw / 2 + shakeX, 0, w - vw);
        const cy = clamp(S.focusY - vh / 2 + shakeY, 0, h - vh);

        q.imageSmoothingEnabled = false;
        T.blit(q, film, cx, cy, vw, vh, 0, 0, w, h);
    }

    const BIG_TITLES = {
        arrival:["ПОЖИРАТЕЛЬ ЗВЁЗД", "хранитель последнего Солнца", 3.4],
        aftermath:["ПОБЕДА?", "", 2.6],
        victory:["СОЛНЦЕ РАЗБИТО", "", 2.4],
        souls:["ДУШИ ПЯТИ БОССОВ", "он поглотит их все", 3.2]
    };

    function drawBigTitle(q){
        const spec = BIG_TITLES[S.stage];

        if(!spec)return;

        const [main, sub, dur] = spec, t = S.stageT;

        if(t < .15 || t > dur)return;

        const k = soft((t - .15) / .5) * clamp((dur - t) / .6, 0, 1);

        if(k <= 0)return;

        const y = Math.round(H() * .34), w = W();

        q.save();
        q.globalAlpha = k * .5;
        px(q, 0, y - 34, w, 68, "#07040f");
        q.globalAlpha = k;
        label(q, main, w / 2, y - 12, 25, "#ffe9b0", "center", "Georgia,serif");
        px(q, w / 2 - 90 * k, y + 2, 180 * k, 1, "#c06aff");
        if(sub)label(q, sub, w / 2, y + 18, 9, "#d8a0ff");
        q.restore();
    }

    function drawChapter(q){
        if(!S.chapter)return;
        label(q, S.chapter, 12, 10, 8, "#d8b0ff", "left");
        label(q, `${Math.floor(S.t / 60)}:${String(Math.floor(S.t % 60)).padStart(2, "0")}`, W() - 12, 10, 8, "#a88ac8", "right");
    }

    function drawSpeech(q){
        const s = S.speech;
        if(!s || S.stage === "qte")return;

        /* Субтитры сверху не закрывают рыцаря, сердце и луч. */
        const w = Math.min(W() - 28, 410), x = (W() - w) / 2, y = 30, h = 40;
        const alpha = clamp(Math.min(s.t * 5, (s.duration - s.t) * 3), 0, 1);

        q.save();
        q.globalAlpha = alpha;
        px(q, x - 2, y - 2, w + 4, h + 4, "#05030b");
        px(q, x, y, w, h, "#5a2a78");
        px(q, x + 1, y + 1, w - 2, h - 2, "#160b28");
        px(q, x + 3, y + 3, w - 6, 1, "#b45aff");
        label(q, s.who, x + 10, y - 7, 8, "#e0a0ff", "left");

        q.font = "bold 10px monospace";
        q.textAlign = "left";
        q.textBaseline = "top";
        const words = s.text.split(" "), rows = [];
        let row = "";
        for(const word of words){
            const next = row ? row + " " + word : word;
            if(row && q.measureText(next).width > w - 24){ rows.push(row); row = word; }
            else row = next;
        }
        if(row)rows.push(row);

        const shown = Math.floor(s.t *  30);
        let left = shown;
        rows.forEach((line, i) => {
            const part = line.slice(0, Math.max(0, left));
            left -= line.length + 1;
            if(!part)return;
            q.fillStyle = "#05030b";
            q.fillText(part, x + 11, y + 12 + i * 13 + 1);
            q.fillStyle = "#f4e8ff";
            q.fillText(part, x + 10, y + 12 + i * 13);
        });
        q.restore();
    }


    function drawQte(q){
        if(S.stage !== "qte")return;

        const w = 300, x = (W() - w) / 2, y = 48, h = 112;
        px(q, x - 3, y - 3, w + 6, h + 6, "#05030b");
        px(q, x, y, w, h, "#6a3a9a");
        px(q, x + 2, y + 2, w - 4, h - 4, "#100a20");
        px(q, x + 4, y + 4, w - 8, 2, "#d58aff");
        label(q, "КЛИКТАЙМ · УПРАВЛЯЙ ФИНАЛОМ", W() / 2, y + 15, 9, "#ffe09a");

        if(S.qteRetry > 0){
            label(q, "ОШИБКА · ЕЩЁ РАЗ", W() / 2, y + 43, 17, "#ff9ab0");
            label(q, `ПОПЫТКА ${S.qteFails + 1}`, W() / 2, y + 66, 10, "#d8b0ff");
            bar(q, x + 24, y + 87, w - 48, 6, 1 - S.qteRetry / 1.25, "#ff8aa8");
            return;
        }

        const qt = S.qte;
        if(!qt)return;

        if(qt.mode === "tap"){
            label(q, "ТЫКАЙ! SPACE / ЛКМ", W() / 2, y + 36, 13, "#fff0c0");
            label(q, `${qt.hits} / ${qt.need}`, W() / 2, y + 57, 22, qt.flash > 0 ? "#ffffff" : "#ffd27a");
            bar(q, x + 24, y + 76, w - 48, 7, qt.hits / qt.need, "#ffd27a");
            bar(q, x + 24, y + 93, w - 48, 5, qt.time / qt.duration, "#d58aff");
        }else if(qt.mode === "sequence"){
            const wanted = qt.seq[qt.at] || "Space";
            label(q, "ПОВТОРИ ПОСЛЕДОВАТЕЛЬНОСТЬ", W() / 2, y + 34, 9, "#d8b0ff");
            label(q, KEY_NAME[wanted] || wanted, W() / 2, y + 57, 25, qt.flash < 0 ? "#ff8aa8" : "#ffffff");
            const start = x + 25, gap = (w - 50) / qt.seq.length;
            qt.seq.forEach((key, i) => {
                const col = i < qt.at ? "#8aff9a" : i === qt.at ? "#ffd27a" : "#5a4070";
                px(q, start + i * gap, y + 78, gap - 5, 17, col);
                label(q, KEY_NAME[key] || key, start + i * gap + (gap - 5) / 2, y + 86, 7, i === qt.at ? "#160b28" : "#ffffff");
            });
            bar(q, x + 24, y + 101, w - 48, 4, qt.time / qt.duration, "#d58aff");
        }else{
            label(q, "УДЕРЖИВАЙ SPACE ИЛИ ЛКМ", W() / 2, y + 36, 11, "#fff0c0");
            label(q, "СОЛНЕЧНЫЙ РАЗРЫВ", W() / 2, y + 56, 13, "#ffd27a");
            bar(q, x + 24, y + 76, w - 48, 9, qt.hold / 1.25, "#8ae8ff");
            bar(q, x + 24, y + 94, w - 48, 5, qt.time / qt.duration, "#d58aff");
        }
    }

    function drawBars(q){
        px(q, 0, 0, W(), 20, "#05030b");
        px(q, 0, H() - 20, W(), 20, "#05030b");
        px(q, 0, 19, W(), 1, "#4a2a68");
        px(q, 0, H() - 20, W(), 1, "#4a2a68");
    }

    function drawFade(q){
        if(S.red > 0){
            q.globalAlpha = S.red * .35;
            px(q, 0, 0, W(), H(), "#ff2c5a");
            q.globalAlpha = 1;
        }
        if(S.white > 0){
            q.globalAlpha = Math.min(1, S.white);
            px(q, 0, 0, W(), H(), "#fff4e0");
            q.globalAlpha = 1;
        }
        if(S.black > 0){
            q.globalAlpha = Math.min(1, S.black);
            px(q, 0, 0, W(), H(), "#05030b");
            q.globalAlpha = 1;
        }
    }

    function draw(q){
        if(!S)return;
        film = T.film(film, W(), H());
        drawWorld(film);
        present(q);
        drawChapter(q);
        drawBigTitle(q);
        drawSpeech(q);
        drawQte(q);
        drawBars(q);
        drawFade(q);
    }

    function key(code, down, repeat){
        if(!S)return false;
        S.paused = false;

        if(down && !repeat && S.stage === "qte")qtePress(code);

        /* Escape возвращаем неперехваченным: Theatre сам пропустит сцену
           (skippable:true) и вызовет end() → road(). Остальные клавиши
           остаются внутри сцены, включая QTE. */
        if(code === "Escape")return false;

        return true;
    }

    /* ============================================================
       Вход и выход
       ============================================================ */

    function begin(next, o){
        if(S)return;
        o = o || {};

        if(Sky.end)Sky.end();

        const hero = new mood.Puppet(W() * .7, ground() - 25, {sword:o.sword || 0});
        hero.aloft = true;
        hero.face = -1;

        const foe = new Col.Colossus(W(), H());
        foe.x = 1250;
        foe.y = 62;
        foe.damage = 0;
        foe.cage = .3;

        /* Farewell забирает реликвию, но obtained сохраняет факт
           acquisitions в текущем финале. Без него cameo не появится. */
        const mate = Bye && Skel && (Bye.due() || Bye.obtained) ? new Skel.Bones() : null;

        S = {
            next, hero, foe, mate,
            stage:"arrival", stageT:0, t:0, done:false, paused:false,
            chapter:"", speech:null, parts:[], debris:[], rings:[], bolts:[], souls:[],
            cam:WORLD - W(), zoom:1, focusX:W() / 2, focusY:H() / 2,
            foeX:1250, foeY:62, heroX:1370, heroY:ground() - 25,
            foeScale:1.08, wings:1, transform:0, soulCount:0,
            shake:0, white:1, black:0, red:0, dark:0, block:0, laser:0, laserCharge:0,
            buildingDamage:0, buildingBreak:0, buildingHit:false,
            qte:null, qteRetry:0, qteFails:0, qteModeIndex:0, qteRetryMode:0,
            lastBeat:-1, blocked:false, laserCharged:false, spoke:false,
            freezeT:0, zoomKick:0, strikeBeat:-1,
            soulsSpoke:false, finalSpoke:false, mateCast:false
        };

        enter("arrival");
        T.battle = true;
        T.music = "final";

        T.start({
            /* после победы в небесном бою это уже катсцена: ESC пропускает её к дороге домой */
            skippable:true,
            script:function*(){ yield T.until(() => S && S.done); },
            update, draw, key,
            blur(){ if(S)S.paused = true; },
            end(){
                const done = S && S.next;
                S = null;
                film = null;
                T.battle = false;
                T.music = "";
                if(done)done();
            }
        });
    }

    window.ArtsBackFinalBattle = {
        version:"0.29", begin,
        get state(){ return S; }
    };

    console.info("[FINAL BATTLE 0.29] интерактивная трёхминутная катсцена готова");
})();
