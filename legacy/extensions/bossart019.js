/* ============================================================
   ABYSS KNIGHT 0.19 — BOSS ART LAYER
   ------------------------------------------------------------------
   Полностью новые пиксельные модели боссов: правильные пропорции
   (голова / торс / ноги), контур, трёхтоновая заливка, металл, ткани,
   оружие и анимация (дыхание, шаг, замах, свечение глаз).
   Перекрывает drawBoss05, сохраняя оригинал в OLD_DRAW_BOSS019.
   ============================================================ */
(function(){
    "use strict";

    const VERSION019_BOSS = "0.19-bossart";

    if(window.__abyssBossArt019)return;
    window.__abyssBossArt019 = true;

    if(window.__BOSS_ART_OFF)return;

    const OLD_DRAW_BOSS019 = typeof drawBoss05 === "function" ? drawBoss05 : null;

    const IN = "#0c0a12";

    /* ---------- мелкие помощники ---------- */

    function box(x, y, w, h, col){
        if(w <= 0 || h <= 0)return;

        rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h), col);
    }

    function limb(x, y, w, h, mid, light, dark){
        box(x, y, w, h, IN);
        box(x + 1, y + 1, w - 2, h - 2, mid);
        box(x + 1, y + 1, Math.max(1, Math.round(w * .32)), h - 2, light);
        box(x + w - 1 - Math.max(1, Math.round(w * .26)), y + 1, Math.max(1, Math.round(w * .26)), h - 2, dark);
    }

    function eye(x, y, w, h, col, glowCol){
        if(glowCol)G05(c, x + w * .5, y + h * .5, 12, glowCol);
        box(x, y, w, h, col);
    }

    function gem(x, y, r, mid, light, glow){
        if(glow)G05(c, x, y, r * 3.4, glow);
        P05(c, [x, y - r, x + r * .8, y, x, y + r, x - r * .8, y], IN);
        P05(c, [x, y - r + 1, x + r * .8 - 1, y, x, y + r - 1, x - r * .8 + 1, y], mid);
        P05(c, [x, y - r + 2, x + r * .3, y - 1, x, y + 1, x - r * .3, y - 1], light);
    }

    /* ---------- общий человеческий каркас ---------- */

    /* cfg: {dark,mid,light,trim,trim2,cape,capeDark,stride,breathe} */
    function humanoidLegs(cfg, stride){
        const dark = cfg.dark, mid = cfg.mid, light = cfg.light;

        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);

            const s = Math.round(stride * side * 2);

            /* бедро */
            box(3 + s, -38, 11, 12, IN);
            box(4 + s, -37, 9, 10, mid);
            box(4 + s, -37, 3, 9, light);
            box(11 + s, -36, 2, 8, dark);

            /* колено */
            box(3 + s, -28, 12, 5, IN);
            box(4 + s, -27, 10, 3, dark);
            box(4 + s, -27, 10, 1, light);

            /* голень */
            box(4 + s, -24, 10, 16, IN);
            box(5 + s, -23, 8, 14, mid);
            box(5 + s, -23, 3, 13, light);
            box(11 + s, -22, 2, 12, dark);
            box(5 + s, -16, 8, 2, cfg.trim);
            box(5 + s, -16, 8, 1, cfg.trim2 || cfg.trim);

            /* сапог */
            box(3 + s, -8, 13, 8, IN);
            box(4 + s, -7, 11, 6, dark);
            box(4 + s, -7, 11, 2, mid);
            box(5 + s, -4, 10, 1, cfg.trim);

            c.restore();
        }
    }

    function humanoidTorso(cfg){
        const {dark, mid, light, trim, trim2} = cfg;

        /* таз + юбка лат */
        box(-16, -48, 32, 12, IN);
        box(-15, -47, 30, 10, dark);
        box(-15, -47, 30, 2, mid);
        box(-13, -42, 26, 2, trim);

        /* торс: снизу узко, сверху широко */
        box(-13, -66, 26, 20, IN);
        box(-12, -65, 24, 18, mid);
        box(-12, -65, 7, 17, light);
        box(8, -64, 4, 16, dark);

        /* нагрудная пластина */
        box(-9, -62, 18, 13, dark);
        box(-8, -61, 16, 11, cfg.plate || mid);
        box(-8, -61, 16, 2, light);
        box(-7, -55, 14, 1, IN);

        /* пояс */
        box(-13, -52, 26, 4, IN);
        box(-12, -51, 24, 2, trim);
        box(-3, -52, 6, 4, trim2 || trim);

        /* ключицы */
        box(-11, -67, 22, 3, light);
    }

    function humanoidArms(cfg, swing, side){
        const {dark, mid, light, trim} = cfg;

        c.save();

        if(side < 0)c.scale(-1, 1);

        c.translate(15, -62);
        c.rotate(-swing * .7);

        box(0, 0, 10, 22, IN);
        box(1, 1, 8, 20, mid);
        box(1, 1, 3, 18, light);
        box(7, 2, 2, 17, dark);
        box(1, 12, 8, 2, trim);

        /* кисть */
        box(1, 20, 8, 7, IN);
        box(2, 21, 6, 5, dark);

        c.restore();
    }

    function humanoidPauldrons(cfg, swing){
        const {dark, mid, light, trim} = cfg;

        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);
            c.translate(0, -swing * 1.5);

            box(13, -72, 14, 14, IN);
            box(14, -71, 12, 12, mid);
            box(14, -71, 12, 3, light);
            box(14, -63, 12, 2, dark);
            box(15, -69, 10, 1, trim);

            /* шип */
            P05(c, [17, -72, 21, -82, 25, -72], IN);
            P05(c, [18, -72, 21, -80, 24, -72], mid);
            P05(c, [20, -74, 21, -79, 22, -74], light);

            c.restore();
        }
    }

    function humanoidHead(cfg, opts){
        const o = opts || {};
        const {dark, mid, light, trim, trim2} = cfg;

        /* шея */
        box(-3, -72, 6, 6, IN);
        box(-2, -71, 4, 5, dark);

        /* череп: узкий, с сужением к подбородку */
        box(-6, -84, 12, 15, IN);
        box(-5, -83, 10, 13, o.skin || mid);
        box(-5, -83, 4, 12, o.skinLight || light);
        box(3, -82, 2, 11, dark);
        box(-5, -71, 10, 2, dark);

        /* скулы и подбородок */
        box(-4, -73, 8, 2, o.jaw || dark);
        box(-2, -72, 4, 1, o.chin || mid);

        /* маска / визор */
        if(o.visor){
            box(-5, -80, 10, 5, o.visor);
            box(-5, -80, 10, 1, o.visorLight || o.visor);
            box(-1, -79, 2, 3, o.visor !== "#1b1512" ? o.visor : "#241a16");
        }

        /* глаза: тёмные глазницы + яркие зрачки */
        if(o.eyes !== false){
            box(-5, -78, 4, 3, "#141019");
            box(1, -78, 4, 3, "#141019");

            if(o.eyeGlow){
                G05(c, -3, -76.5, 9, o.eyeGlow);
                G05(c, 3, -76.5, 9, o.eyeGlow);
            }

            box(-4, -77, 2, 2, o.eye || "#ffdf8a");
            box(2, -77, 2, 2, o.eye || "#ffdf8a");
        }

        /* повязка (слепой регент) */
        if(o.blindfold){
            box(-6, -79, 12, 4, "#1b1226");
            box(-6, -79, 12, 1, "#2e2340");
            box(-4, -77, 3, 1, o.blindfoldGlow || "#ffb15c");
            box(1, -77, 3, 1, o.blindfoldGlow || "#ffb15c");
        }

        /* рот / решётка */
        if(o.mouth !== false){
            box(-3, -75, 6, 1, "#241a26");
            box(-2, -74, 4, 1, "#241a26");
        }

        /* шлем-обод */
        if(o.helm !== false){
            box(-7, -87, 14, 4, IN);
            box(-6, -86, 12, 2, trim);
            box(-6, -86, 12, 1, trim2 || trim);
            /* нащёчники */
            box(-8, -84, 2, 7, trim);
            box(6, -84, 2, 7, trim);
            box(-7, -83, 1, 5, dark);
            box(6, -83, 1, 5, dark);
        }

        /* тиара / гребень */
        if(o.tiara){
            for(let i = -2; i <= 2; i++){
                const h = i === 0 ? 11 : (i % 2 ? 6 : 8);
                P05(c, [
                    i * 2.8 - 1, -87,
                    i * 2.8 + .6, -87 - h,
                    i * 2.8 + 2, -87
                ], i === 0 ? (o.tiaraLight || "#f2ffff") : o.tiara);
            }
        }
    }

    /* ---------- 0. СЛЕПОЙ РЕГЕНТ ---------- */

    function drawBlindRegent019(e, x, y, p){
        const cfg = {
            dark:"#38214a",
            mid:"#4d2f63",
            light:"#6b4382",
            trim:"#c08a3e",
            trim2:"#f0c477",
            plate:"#5a3a72"
        };

        const phase2 = e.phase === 2;
        const energy = phase2 ? "#ff3d63" : "#ffb15c";

        /* мантия: рваный низ + подкладка */
        const sway = Math.sin(p.t * 1.9) * 2;
        for(let i = 0; i < 24; i++){
            const k = i / 24;
            const w = 15 + i * .78 + Math.sin(p.t * 2.2 + i * .32) * (1 + i * .22) + sway;
            const ragged = i > 18 && (i % 4 === 0);

            box(-w, -72 + i, w * 2, 1, ragged ? "#1b1129" : (i % 7 === 0 ? "#33204a" : "#281a3c"));
            box(-w + 2, -72 + i, 5, 1, "#3d2657");
            box(-w + 2, -72 + i, 2, 1, "#503370");
        }

        G05(c, 0, -50, 58, phase2 ? "#ff2f5330" : "#ffb15c22");

        humanoidLegs(cfg, p.step);
        humanoidTorso(cfg);
        humanoidPauldrons(cfg, p.swing);

        /* правая рука с мечом */
        c.save();
        c.translate(15, -62);
        c.rotate(-.34 - p.swing * 1.5);

        box(0, 0, 10, 22, IN);
        box(1, 1, 8, 20, cfg.mid);
        box(1, 1, 3, 18, cfg.light);
        box(7, 2, 2, 17, cfg.dark);
        box(1, 12, 8, 2, cfg.trim);
        box(1, 20, 8, 7, IN);
        box(2, 21, 6, 5, "#2b1c36");

        /* рукоять меча в кулаке */
        c.translate(5, 24);

        box(-2, -6, 5, 12, "#33241a");
        box(-1, -6, 1, 12, "#6b4a2a");
        box(-7, 5, 15, 3, cfg.trim);
        box(-7, 5, 15, 1, cfg.trim2);
        box(-1, 8, 3, 9, "#2b1c14");

        box(-2, -58, 5, 53, IN);
        box(-1, -57, 3, 51, "#cfd8ea");
        box(0, -57, 1, 51, "#eef4ff");
        box(1, -57, 1, 51, "#8e9cb8");
        P05(c, [0, -64, 2, -58, 0, -56, -2, -58], "#eef4ff");

        c.restore();

        /* левая рука: согнута к поясу */
        c.save();
        c.translate(-15, -62);
        c.rotate(.62 - p.swing * .5);

        box(-10, 0, 10, 20, IN);
        box(-9, 1, 8, 18, cfg.mid);
        box(-9, 1, 3, 16, cfg.light);
        box(-3, 2, 2, 15, cfg.dark);
        box(-9, 11, 8, 2, cfg.trim);
        box(-9, 18, 8, 7, IN);
        box(-8, 19, 6, 5, "#2b1c36");

        c.restore();

        humanoidHead(cfg, {
            blindfold:true,
            blindfoldGlow:phase2 ? "#ff5470" : "#ffcf8a",
            eyeGlow:phase2 ? "#ff2f5155" : "#ffb15c33",
            eye:phase2 ? "#ff8a9c" : "#ffd79a",
            chin:"#6b4382"
        });

        /* корона */
        box(-8, -91, 16, 4, IN);
        box(-7, -90, 14, 2, cfg.trim);
        for(let i = -2; i <= 2; i++){
            const h = i === 0 ? 11 : (i % 2 ? 6 : 9);
            P05(c, [i * 3.2 - 1, -90, i * 3.2 + .8, -90 - h, i * 3.2 + 2.4, -90], cfg.trim);
            P05(c, [i * 3.2, -90, i * 3.2 + .8, -90 - h + 2, i * 3.2 + 1.4, -90], cfg.trim2);
        }

        /* сердце-самоцвет */
        gem(0, -56, 5, phase2 ? "#ff4a63" : "#8c3a56", "#ffd2d8", phase2 ? "#ff2f5144" : null);
    }

    /* ---------- 1. МАТЕРЬ ГНИЛИ ---------- */

    function drawRotMother019(e, x, y, p){
        const phase2 = e.phase === 2;
        const dark = phase2 ? "#1d3a1b" : "#25521f";
        const mid = phase2 ? "#2f6b26" : "#3d8629";
        const light = phase2 ? "#4f9a34" : "#62b83c";
        const glow = phase2 ? "#a8ff5f55" : "#8cff4c33";

        G05(c, 0, -34, 66, glow);

        /* извивающиеся корни */
        for(let i = 0; i < 6; i++){
            const base = -20 + i * 8;
            const phase = i * 1.1;
            for(let j = 0; j < 16; j++){
                const k = j / 16;
                const wob = Math.sin(p.t * 2 + phase + k * 2.4) * (2 + k * 5);
                box(base + wob, -12 + j * 1.6, 3 - k, 2, IN);
                box(base + wob + .5, -12 + j * 1.6, 1.5, 1, j % 3 ? dark : mid);
            }
        }

        /* мешковатое тело с долями */
        const wob = Math.sin(p.t * 1.7) * 1.6;
        for(let i = 0; i < 48; i++){
            const k = i / 48;
            const y0 = -68 + i;
            const lobes = Math.sin(k * 3.05) * 15 + Math.sin(k * 7.2 + .7) * 4;
            const w = 9 + lobes + Math.sin(p.t * 1.5 + i * .2) * (1 + k * 2) + wob * k;
            box(-w, y0, w * 2, 1, IN);
            box(-w + 1, y0, w * 2 - 2, 1, i % 5 === 0 ? dark : mid);
            box(-w + 2, y0, Math.max(2, w * .45), 1, light);
            box(w - 4, y0, 3, 1, dark);
        }

        /* брюшная пасть */
        box(-11, -34, 22, 15, IN);
        box(-10, -33, 20, 13, "#101a0d");
        for(let i = 0; i < 6; i++){
            const tx = -10 + i * 3.4;
            P05(c, [tx, -33, tx + 1.6, -27, tx + 3.2, -33], "#d9ffb0");
            P05(c, [tx, -20, tx + 1.6, -26, tx + 3.2, -20], "#9fd47a");
        }
        G05(c, 0, -27, 20, phase2 ? "#c6ff5a55" : "#a4ff3f33");

        /* нарывы */
        const boils = [
            [-14, -52, 4.2], [10, -58, 3.2], [-6, -44, 3.4], [15, -40, 2.8],
            [-17, -24, 3], [13, -22, 2.6]
        ];
        boils.forEach((b, i)=>{
            const pulse = .7 + Math.sin(p.t * 3 + i) * .3;
            G05(c, b[0], b[1], b[2] * 5 * pulse, phase2 ? "#c6ff5a44" : "#a4ff3f2e");
            circle(b[0], b[1], b[2], "#5c8a2c");
            circle(b[0], b[1], b[2] - 1, phase2 ? "#d8ff86" : "#c3f56b");
            box(b[0] - 1, b[1] - 1, 1, 1, "#f4ffd0");
        });

        /* руки-ветви */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);
            c.translate(17, -54);
            c.rotate(.28 - p.swing * .8);

            for(let j = 0; j < 14; j++){
                const k = j / 14;
                const wob2 = Math.sin(p.t * 1.6 + j * .5) * (1 + k * 3);
                box(-2 + wob2, j * 1.7, 8 - k * 3, 3, IN);
                box(-1 + wob2, j * 1.7 + .5, 6 - k * 3, 1.6, j % 3 ? mid : light);
            }

            for(let i = 0; i < 3; i++){
                box(2 + i * 2, 24, 1, 5 - i, IN);
            }

            c.restore();
        }

        /* шея-складка */
        box(-5, -72, 10, 8, IN);
        box(-4, -71, 8, 6, dark);
        box(-4, -71, 3, 5, mid);

        /* голова с маской */
        box(-8, -84, 16, 15, IN);
        box(-7, -83, 14, 13, mid);
        box(-7, -83, 4, 11, light);
        box(5, -82, 2, 10, dark);
        box(-7, -76, 14, 5, "#16240f");
        eye(-6, -75, 4, 2, phase2 ? "#e2ff7a" : "#c6ff5f", phase2 ? "#d6ff6a66" : "#b6ff4f3d");
        eye(2, -75, 4, 2, phase2 ? "#e2ff7a" : "#c6ff5f", phase2 ? "#d6ff6a66" : "#b6ff4f3d");
        box(-5, -69, 10, 3, "#0f150c");
        for(let i = 0; i < 5; i++){
            box(-5 + i * 2, -69, 1, 2, "#d9ffb0");
        }

        /* грибы-рога */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);
            box(5, -88, 2, 6, IN);
            box(4, -89, 7, 3, "#8a5a2c");
            box(4, -89, 7, 1, "#c78f4d");
            c.restore();
        }
    }

    /* ---------- 2. ПАЛАЧ ПЕХЛА — рыцарь-чемпион замка ---------- */

    function drawAshLord019(e, x, y, p){
        const phase2 = e.phase === 2;

        /* сталь как у игрока, но темнее и в замковых цветах */
        const steelD = phase2 ? "#242a3a" : "#2b3244";
        const steelM = phase2 ? "#3d475e" : "#47526b";
        const steelL = phase2 ? "#5d6b88" : "#6b7896";
        const edge = phase2 ? "#8fa0bd" : "#a7b4cc";

        const clothD = phase2 ? "#6b1f2a" : "#5c1b24";
        const clothM = phase2 ? "#8f2b34" : "#7a232c";
        const clothL = phase2 ? "#b8404a" : "#a02f39";

        const gold = "#c08a3e";
        const goldL = "#f0c477";
        const ember = phase2 ? "#ff7a2f" : "#e0642a";
        const emberGlow = phase2 ? "#ff6a2655" : "#ff7a2f22";

        const sway = Math.sin(p.t * 2.1) * 1.6;

        /* рваный плащ */
        for(let i = 0; i < 26; i++){
            const k = i / 26;
            const w = 13 + i * .82 + Math.sin(p.t * 2.3 + i * .35) * (1 + i * .2) + sway * k;
            const torn = i > 19 && i % 3 === 0;
            box(-w, -74 + i, w * 2, 1, torn ? "#100e0c" : (i % 6 === 0 ? "#241d17" : "#1a1512"));
            box(-w + 2, -74 + i, 5, 1, "#2f2620");
        }

        G05(c, 0, -50, 54, emberGlow);

        /* ноги */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);

            const st = Math.round(p.step * side * 2);

            box(3 + st, -40, 12, 13, IN);      /* бедро */
            box(4 + st, -39, 10, 11, steelM);
            box(4 + st, -39, 3, 10, steelL);
            box(11 + st, -38, 2, 9, steelD);

            box(3 + st, -29, 12, 6, IN);       /* колено */
            box(4 + st, -28, 10, 4, steelD);
            box(4 + st, -28, 10, 1, edge);
            P05(c, [8 + st, -30, 10 + st, -33, 12 + st, -29], steelL);

            box(4 + st, -24, 10, 17, IN);      /* голень */
            box(5 + st, -23, 8, 15, steelM);
            box(5 + st, -23, 3, 14, steelL);
            box(11 + st, -22, 2, 13, steelD);
            box(5 + st, -17, 8, 2, clothL);
            box(5 + st, -17, 8, 1, gold);

            box(2 + st, -8, 14, 8, IN);        /* сапог */
            box(3 + st, -7, 12, 6, steelD);
            box(3 + st, -7, 12, 2, steelM);
            box(4 + st, -4, 10, 1, edge);

            c.restore();
        }

        /* торс-кираса */
        box(-14, -50, 28, 13, IN);
        box(-13, -49, 26, 11, steelM);
        box(-13, -49, 9, 10, steelL);
        box(9, -48, 4, 9, steelD);

        box(-15, -68, 30, 20, IN);
        box(-14, -67, 28, 18, steelM);
        box(-14, -67, 9, 17, steelL);
        box(10, -66, 4, 16, steelD);

        /* нагрудная пластина с гербом */
        box(-10, -64, 20, 14, metalPlate019(steelD, steelM));
        box(-9, -63, 18, 12, steelD);
        box(-9, -63, 18, 2, edge);
        box(-8, -58, 16, 1, IN);

        /* герб: башня */
        box(-3, -60, 6, 6, gold);
        box(-3, -60, 2, 2, goldL);
        box(1, -60, 2, 2, goldL);
        box(-2, -56, 4, 2, clothL);
        box(-1, -54, 2, 1, goldL);

        /* пояс */
        box(-14, -52, 28, 5, IN);
        box(-13, -51, 26, 3, clothM);
        box(-13, -51, 26, 1, gold);
        box(-4, -53, 8, 6, gold);
        box(-3, -52, 6, 4, goldL);
        box(-1, -51, 2, 2, clothL);

        /* табард */
        box(-8, -47, 16, 20, IN);
        box(-7, -46, 14, 19, clothM);
        box(-7, -46, 5, 18, clothL);
        box(4, -45, 3, 17, clothD);
        box(-7, -30, 14, 2, gold);
        for(let i = 0; i < 5; i++){
            P05(c, [-7 + i * 3.2, -28, -5.4 + i * 3.2, -23, -3.8 + i * 3.2, -28], clothM);
        }

        /* плечи */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);
            c.translate(0, -p.swing * 1.4);

            box(12, -74, 16, 15, IN);
            box(13, -73, 14, 13, steelM);
            box(13, -73, 14, 4, steelL);
            box(13, -63, 14, 3, steelD);
            box(14, -71, 12, 1, edge);
            box(13, -70, 14, 1, gold);

            /* второй слой пластин */
            box(14, -61, 12, 6, IN);
            box(15, -60, 10, 4, steelM);
            box(15, -60, 10, 1, steelL);

            /* шип */
            P05(c, [16, -74, 21, -86, 26, -74], IN);
            P05(c, [17, -74, 21, -83, 25, -74], steelM);
            P05(c, [19, -75, 21, -81, 23, -75], steelL);

            c.restore();
        }

        /* руки держат меч перед собой */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);

            box(9, -62, 9, 16, IN);
            box(10, -61, 7, 14, steelM);
            box(10, -61, 2, 13, steelL);
            box(16, -60, 2, 12, steelD);
            box(10, -54, 7, 2, gold);

            /* предплечье к центру */
            box(4, -50, 8, 12, IN);
            box(5, -49, 6, 10, steelM);
            box(5, -49, 2, 9, steelL);

            /* кулак на рукояти */
            box(2, -42, 7, 7, IN);
            box(3, -41, 5, 5, steelD);
            box(3, -41, 5, 1, steelL);

            c.restore();
        }

        /* рукоять и клинок вниз */
        box(-1, -56, 3, 16, "#2b1c14");
        box(0, -56, 1, 16, gold);
        box(-6, -41, 13, 3, IN);
        box(-5, -41, 11, 2, gold);
        box(-5, -41, 11, 1, goldL);
        box(-1, -39, 3, 4, "#3a2416");

        for(let i = 0; i < 34; i++){
            const k = i / 34;
            const w = Math.round(6 - k * 3.6);
            const yy = -35 + i;
            box(-w, yy, w * 2, 1, IN);
            box(-w + 1, yy, w * 2 - 2, 1, i % 9 === 6 ? edge : steelL);
            box(-w + 1, yy, Math.max(1, w - 2), 1, "#cdd7e8");
            box(w - 2, yy, 1, 1, steelD);
            if(i > 4 && i < 30 && i % 6 === 0){
                box(-1, yy, 2, 1, ember);
            }
        }
        box(-1, 1, 3, 3, "#eef4ff");

        /* эмблема-искры на клинке */
        G05(c, 0, -20, 22, emberGlow);

        /* шлем */
        box(-8, -86, 16, 14, IN);
        box(-7, -85, 14, 12, steelM);
        box(-7, -85, 4, 11, steelL);
        box(5, -84, 2, 10, steelD);

        /* визор */
        box(-6, -81, 12, 5, "#151118");
        box(-6, -81, 12, 1, steelD);
        box(-5, -79, 4, 2, ember);
        box(1, -79, 4, 2, ember);
        G05(c, -3, -78, 12, emberGlow);
        G05(c, 3, -78, 12, emberGlow);

        /* гребень-плюмаж: веер перьев */
        for(let i = -2; i <= 2; i++){
            const h = 14 - Math.abs(i) * 4;
            P05(c, [
                i * 2.2 - 1.4, -87,
                i * 3.4 + Math.sin(p.t * 2 + i) * 1.2, -87 - h,
                i * 2.2 + 1.4, -87
            ], i === 0 ? "#e0606b" : (Math.abs(i) === 1 ? "#b8404a" : "#7a232c"));
        }
        box(-8, -87, 16, 2, gold);

        /* рога */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);
            P05(c, [5, -86, 12, -90, 17, -102, 10, -93, 4, -89], IN);
            P05(c, [6, -87, 12, -91, 15, -99, 10, -92, 5, -89], steelM);
            L05(c, 7, -88, 12, -95, edge, 1);
            c.restore();
        }

        /* угли */
        for(let i = 0; i < 6; i++){
            const a = p.t * 1.5 + i * 1.2;
            box(Math.cos(a) * (16 + (i % 3) * 5), -56 + Math.sin(a * 1.3) * 20, 2, 2, ember);
        }
    }

    function metalPlate019(dark, mid){
        return mid;
    }

    /* ---------- 3. КОРОЛЕВА ИНЕЯ ---------- */

    function drawIceQueen019(e, x, y, p){
        const phase2 = e.phase === 2;
        const dark = phase2 ? "#1d4a63" : "#1a3f57";
        const mid = phase2 ? "#2f7ea6" : "#2a6d92";
        const light = phase2 ? "#7fd8f5" : "#69bcdd";
        const trim = phase2 ? "#d6f4ff" : "#b6e6f7";

        G05(c, 0, -46, 60, phase2 ? "#6fe4ff36" : "#6fe4ff22");

        /* платье */
        for(let i = 0; i < 52; i++){
            const y0 = -50 + i;
            const k = i / 52;
            const w = 5 + k * 20 + Math.sin(p.t * 1.6 + i * .14) * (1 + k * 2);
            box(-w, y0, w * 2, 1, IN);
            box(-w + 1, y0, w * 2 - 2, 1, i % 6 === 0 ? dark : mid);
            box(-w + 2, y0, Math.max(2, w * .45), 1, light);
            box(w - 3, y0, 3, 1, dark);
        }

        /* складки */
        for(let i = 1; i < 4; i++){
            const k = i / 4;
            const w = 4 + k * 18;
            for(let y0 = -46; y0 < -4; y0 += 2){
                box(-w + Math.sin(y0 * .12 + i) * 1.4, y0, 1, 2, dark);
            }
        }

        /* ледяная кромка */
        for(let i = 0; i < 9; i++){
            const bx = -22 + i * 5;
            P05(c, [bx, -2, bx + 2.5, -9 - (i % 3) * 4, bx + 5, -2], trim);
            P05(c, [bx + 1, -3, bx + 2.5, -8 - (i % 3) * 2, bx + 4, -3], "#ffffff");
        }

        /* корсет */
        box(-9, -70, 18, 20, IN);
        box(-8, -69, 16, 18, mid);
        box(-8, -69, 5, 16, light);
        box(6, -68, 2, 15, dark);
        box(-8, -58, 16, 2, trim);
        box(-8, -64, 16, 1, trim);
        gem(0, -62, 3.4, phase2 ? "#9df1ff" : "#7fd8f5", "#ffffff", phase2 ? "#8ff0ff55" : "#8ff0ff33");

        /* посох в правой руке */
        c.save();
        c.translate(13, -66);
        c.rotate(-.12 + p.swing * .3);

        box(-1, -6, 4, 58, IN);
        box(0, -6, 2, 56, "#bfe3f2");
        box(0, -6, 1, 56, "#f4fcff");
        P05(c, [-6, -12, 1, -26, 8, -12, 1, -2], IN);
        P05(c, [-5, -12, 1, -24, 7, -12, 1, -4], "#d6f4ff");
        P05(c, [-2, -13, 1, -21, 3, -13, 1, -8], "#ffffff");
        G05(c, 1, -13, 22, phase2 ? "#8ff0ff66" : "#8ff0ff3d");

        box(-3, 44, 8, 6, IN);
        box(-2, 45, 6, 4, "#9fd0e6");

        c.restore();

        /* левая рука */
        c.save();
        c.translate(-9, -66);
        c.rotate(.2 - p.swing * .4);

        box(-6, 0, 7, 18, IN);
        box(-5, 1, 5, 16, mid);
        box(-5, 1, 2, 14, light);
        box(-5, 15, 5, 6, IN);
        box(-4, 16, 3, 4, "#dff7ff");

        c.restore();

        /* плечи-льдинки */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);
            P05(c, [7, -72, 17, -81, 23, -72, 15, -66], IN);
            P05(c, [8, -72, 17, -80, 22, -72, 15, -67], trim);
            P05(c, [10, -72, 16, -78, 18, -72], "#ffffff");
            c.restore();
        }

        /* голова */
        humanoidHead({
            dark:"#7fb9d0",
            mid:"#d6eefb",
            light:"#f4fcff",
            trim:"#bfe9fb",
            trim2:"#eafcff"
        }, {
            eye:phase2 ? "#c8f6ff" : "#8fe6ff",
            eyeGlow:phase2 ? "#a8f0ff66" : "#8ff0ff3d",
            skin:"#cfeafa",
            skinLight:"#f2fbff",
            jaw:"#9fc7db",
            chin:"#e9f9ff",
            helm:false,
            mouth:false
        });

        /* волосы-лёд */
        box(-8, -89, 16, 5, "#bfe9fb");
        box(-8, -86, 2, 12, "#8fc8de");
        box(6, -86, 2, 12, "#8fc8de");
        box(-8, -89, 16, 1, "#eafcff");

        /* тиара */
        for(let i = -2; i <= 2; i++){
            const h = i === 0 ? 14 : (i % 2 ? 7 : 10);
            P05(c, [
                i * 3.2 - 1, -90,
                i * 3.2 + 1, -90 - h,
                i * 3.2 + 3, -90
            ], i === 0 ? "#f2ffff" : "#d6f4ff");
        }

        /* парящие осколки */
        for(let i = 0; i < 5; i++){
            const a = p.t * 1.1 + i * (TAU / 5);
            const rx = 26 + Math.sin(p.t + i) * 3;
            const px0 = Math.cos(a) * rx;
            const py0 = -44 + Math.sin(a) * 15;
            P05(c, [px0, py0 - 4, px0 + 3, py0, px0, py0 + 4, px0 - 3, py0], "#c9f0ffcc");
        }
    }

    /* ---------- 4. ПОЖИРАТЕЛЬ ЗВЁЗД ---------- */

    function drawVoidLord019(e, x, y, p){
        const phase2 = e.phase === 2;
        const dark = phase2 ? "#1b1030" : "#170e2a";
        const mid = phase2 ? "#2d1a4d" : "#241540";
        const light = phase2 ? "#5a2f8f" : "#452470";
        const star = phase2 ? "#ffd0ff" : "#c373ff";

        const float = Math.sin(p.t * 1.4) * 3;

        c.save();
        c.translate(0, float - 6);

        G05(c, 0, -34, 70, phase2 ? "#c373ff3d" : "#8b4dff26");

        /* щупальца: изогнутые */
        for(let i = 0; i < 7; i++){
            const bx = -21 + i * 7;
            const phase = i * .9;
            for(let j = 0; j < 26; j++){
                const k = j / 26;
                const sway = Math.sin(p.t * 1.9 + phase + k * 2.2) * (2 + k * 7);
                box(bx + sway, 4 + j * 1.2, 4 - k * 1.8, 2, IN);
                box(bx + sway + .5, 4 + j * 1.2, 2.5 - k * 1.2, 1, j % 4 ? dark : mid);
            }
        }

        /* тело */
        for(let i = 0; i < 52; i++){
            const k = i / 52;
            const y0 = -72 + i;
            const w = 8 + Math.sin(k * 2.6) * 16 + Math.sin(k * 6.1) * 3 + Math.sin(p.t * 1.3 + i * .18) * (1 + k * 2);
            box(-w, y0, w * 2, 1, IN);
            box(-w + 1, y0, w * 2 - 2, 1, i % 7 === 0 ? dark : mid);
            box(-w + 2, y0, Math.max(2, w * .45), 1, light);
            box(w - 4, y0, 3, 1, dark);
        }

        /* пасть */
        box(-11, -46, 22, 20, IN);
        box(-10, -45, 20, 18, "#08040f");
        for(let i = 0; i < 6; i++){
            const tx = -10 + i * 3.4;
            P05(c, [tx, -45, tx + 1.7, -38, tx + 3.4, -45], "#efe2ff");
            P05(c, [tx, -28, tx + 1.7, -35, tx + 3.4, -28], "#b9a2e0");
        }
        G05(c, 0, -36, 26, phase2 ? "#ff8ae066" : "#a45bff44");

        /* глаза над пастью */
        eye(-7, -54, 5, 3, phase2 ? "#ffd0ff" : "#e0b6ff", phase2 ? "#ff9ae077" : "#c373ff55");
        eye(2, -54, 5, 3, phase2 ? "#ffd0ff" : "#e0b6ff", phase2 ? "#ff9ae077" : "#c373ff55");

        /* звёздное ядро на лбу */
        gem(0, -64, 5, phase2 ? "#ffd8ff" : "#d79bff", "#ffffff", phase2 ? "#ffb0ff88" : "#c373ff66");

        /* рога */
        for(const side of [-1, 1]){
            c.save();
            c.scale(side, 1);
            P05(c, [5, -72, 13, -78, 18, -94, 11, -82, 4, -74], IN);
            P05(c, [6, -72, 12, -78, 16, -90, 10, -81, 5, -74], light);
            P05(c, [8, -76, 12, -82, 13, -88, 10, -82], star);
            c.restore();
        }

        /* пыль */
        for(let i = 0; i < 8; i++){
            const a = p.t * .9 + i * 1.3;
            box(Math.cos(a) * (28 + (i % 3) * 7), -50 + Math.sin(a * 1.4) * 24, 2, 2, star);
        }

        c.restore();
    }

    /* ---------- общая отрисовка ---------- */

    const DRAWERS019 = [
        drawBlindRegent019,
        drawRotMother019,
        drawAshLord019,
        drawIceQueen019,
        drawVoidLord019
    ];

    let walkDust019 = 0;

    function drawBoss019(e, x, y){
        const id = clamp(Math.round(e.bossID06 || 0), 0, 4);
        const p = bossPose05(e);

        /* анимация ходьбы: шаг от скорости, покачивание на месте */
        const speed = Math.abs(Number(e.vx) || 0);
        const move = Math.min(1, speed / 52);

        p.step = Math.sin(e.x * .06 + visualTime * (7.4 + move * 2.6)) * (move * 1.25);
        p.breathe = Math.sin(visualTime * 2.2 + ((e.id || 0) % 7)) * (move > .25 ? .7 : 1.5);

        /* пыль из-под ног при ходьбе */
        if(move > .35){
            walkDust019 += 1;
            if(walkDust019 % 7 === 0){
                try{
                    burst(e.x - Math.sign(e.vx) * 6, e.y, "#b9b6c4", 1, 26);
                }catch(error){}
            }
        }

        /* шлейф при увороте */
        if(Number(e.dodgeT018) > 0){
            try{
                for(let i = 1; i <= 2; i++){
                    burst(e.x + Math.sign(e.vx || 1) * i * 7, e.y - 10, "#9fd0ff", 1, 12);
                }
            }catch(error){}
        }

        c.save();

        try{
            c.translate(x, y);
            c.scale(.58, .58);
            c.translate(-x, -y);

            c.translate(x, y + Math.round(p.breathe * .7 - p.step * 1.4));
            c.scale(e.direction07 || 1, 1);

            if(e.hit > 0)c.filter = "brightness(1.6)";

            DRAWERS019[id](e, x, y, p);

            c.filter = "none";
        }catch(error){
            try{
                c.filter = "none";
            }catch(ignore){}
        }finally{
            c.restore();
        }

        enemyStatus05(e, x, y, 34);
    }

    drawBoss05 = drawBoss019;

    window.__OLD_DRAW_BOSS019 = OLD_DRAW_BOSS019;
    window.artsBack019BossDraw = DRAWERS019;

    console.info("%c BOSS ART 0.19 ","background:#1b1030;color:#c373ff", VERSION019_BOSS);
})();
