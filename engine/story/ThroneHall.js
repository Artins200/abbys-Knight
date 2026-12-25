/* ============================================================
   ТРОННЫЙ ЗАЛ ЗАМКА
   ------------------------------------------------------------------
   Место второй концовки («Бог Бездны»): высокий зал, знамёна павших
   земель, груды золота, все мечи и реликвии рыцаря — и всё, что в него
   летит, останавливается в воздухе, не причинив вреда.

   Мир — точки сцены престола: SEAT по x — середина трона, FEET — пол
   под ним. Рисует только обстановку; трон, души и рыцарь — в Endings.
   ============================================================ */
;(function throneHall028(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const F = window.ArtsBackFallenCastle;
    const R = window.ArtsBackPixelRig;
    const X = window.ArtsBackChibi;
    const Body = window.ArtsBackKnightBody;

    if(!T || !F || !R || !X || !Body)return;

    const {px, glow, soft, clamp} = T;
    const {hash, mix, TAU, noise} = R;

    const SEAT = 128, FEET = 124;
    const LEFT = -64, TOP = -76, WIDTH = 384, HEIGHT = 468;      /* сколько мира занимает зал */
    const LANCET = {y:16, r:66, w:58};                            /* окно за троном */
    const DOME = {x:SEAT + 2, y:FEET - 17, r:36};                 /* граница, за которую ничто не проходит */

    const STONE = ["#090612", "#140d26", "#21173a", "#352654", "#523d78", "#7a5fa6", "#a88cd2"];
    const LANDS = [
        {cloth:["#5a3410", "#a8702c", "#e0b050"], mark:"#fff0c0"},      /* Регент */
        {cloth:["#173a24", "#2f7a3c", "#7fd06a"], mark:"#e8ffc8"},      /* Матерь Гнили */
        {cloth:["#4e1410", "#a83a1c", "#ff7a3c"], mark:"#ffe6a8"},      /* Палач */
        {cloth:["#173660", "#3474b8", "#7fd8ff"], mark:"#ffffff"}       /* Королева */
    ];

    const EMBLEM = [
        ["...ggg...", ".ggggggg.", "ggg.g.ggg", "gg.....gg", "ggg.g.ggg", ".ggggggg.", "...ggg...", "....g....", "....g...."],
        ["..ggggg..", ".ggg.ggg.", "ggggggggg", "g.ggggg.g", "ggggggggg", "...ggg...", "...ggg...", "..ggggg..", "..ggggg.."],
        ["gg..g..gg", "ggg.g.ggg", "ggggggggg", "ggggggggg", "ggg.g.ggg", "gg..g..gg", "....g....", "....g....", "....g...."],
        ["....g....", ".g..g..g.", "..g.g.g..", "...ggg...", "ggggggggg", "...ggg...", "..g.g.g..", ".g..g..g.", "....g...."]
    ];

    /* половина ширины окна на высоте y */
    function lancet(y){
        if(y > FEET - 8)return 0;
        if(y >= LANCET.y)return LANCET.w;

        const d = LANCET.y - y;

        return d >= LANCET.r ? 0 : Math.max(0, Math.sqrt(LANCET.r * LANCET.r - d * d) - (LANCET.r - LANCET.w));
    }

    const lerp = (a, b, k) => {
        const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b), v = clamp(k, 0, 1);

        return `rgb(${A.map((n, i) => Math.round(n + (B[i] - n) * v)).join()})`;
    };
    const tone = v => {
        const n = clamp(v, 0, .999) * (STONE.length - 1), i = Math.floor(n);

        return lerp(STONE[i], STONE[i + 1], Math.round((n - i) * 4) / 4);
    };

    const PILLARS = [0, 1, 2, 3, 4].map(i => ({d:80 + i * 21 + i * i * 2.4, base:138 + i * 34 + i * i * 6, w:5.5 + i * 2.1, cap:-6 - i * 17}));

    /* ---------- стены, колонны, пол ---------- */
    function build(){
        const q = T.film(null, WIDTH, HEIGHT);
        const r = (x, y, w, h, col) => { q.fillStyle = col; q.fillRect(x - LEFT, y - TOP, w, h); };

        /* кладка: камни светлее у окна */
        for(let j = 0; j * 7 < HEIGHT; j++)for(let i = -1; i * 15 < WIDTH; i++){
            const x = LEFT + i * 15 + (j % 2 ? 7.5 : 0), y = TOP + j * 7;
            const d = Math.hypot((x + 7 - SEAT) / 1.25, y - 20), v = .34 - d / 560 + (hash(i, j) - .5) * .07;

            r(x, y, 15, 7, tone(v - .11));
            r(x + .5, y + .5, 14, 6, tone(v));
            r(x + .5, y + .5, 14, .5, tone(v + .1));
            if(hash(i, j + 90) > .9)r(x + 3 + hash(j, i) * 6, y + 2, 3, .5, tone(v - .14));
        }

        /* рёбра свода сходятся над окном */
        for(const f of [-1, 1])for(let i = 0; i < 4; i++){
            const x1 = SEAT + f * (84 + i * 34), y1 = -4 - i * 16;

            for(let k = 0; k <= 1; k += .004){
                const x = mix(x1, SEAT + f * 4, k), y = mix(y1, TOP - 14 + i * 3, Math.pow(k, .62)), w = 3.4 - k * 1.6;

                r(x - w / 2 - .5, y - w / 2, w + 1, w, STONE[0]);
                r(x - w / 2, y - w / 2, w, w * .5, tone(.42 - i * .05));
                r(x - w / 2, y, w, w * .5, tone(.26 - i * .05));
            }
        }

        /* окно: рама и сам проём */
        for(let y = -60; y < FEET - 6; y += .5){
            const w = lancet(y), o = y < LANCET.y ? lancet(y + 7) + 6 : w + 7;

            if(y < LANCET.y - LANCET.r - 7)continue;

            const W = Math.max(w ? o : 0, y < -49 ? Math.sqrt(Math.max(0, 73 * 73 - (16 - y) ** 2)) - 8 : 0);

            if(W <= 0)continue;

            r(SEAT - W - 1, y, W * 2 + 2, .5, STONE[0]);
            r(SEAT - W, y, W * 2, .5, tone(.56 + (Math.floor(y / 6) % 2 ? .04 : 0)));
            r(SEAT - W + 2, y, W * 2 - 4, .5, tone(.36));
            if(w){
                r(SEAT - w - 1.5, y, w * 2 + 3, .5, "#c8902e");
                r(SEAT - w - .5, y, w * 2 + 1, .5, "#5a300e");
                q.clearRect(SEAT - w - LEFT, y - TOP, w * 2, .5);
            }
        }

        /* пол боковых нефов: плиты в перспективе и блики */
        for(let y = FEET, k = 0; y < TOP + HEIGHT; k++){
            const h = 5 + k * 1.3;

            for(let i = -14; i < 14; i++){
                const w = 17 + k * 2.6, x = SEAT + i * w + (k % 2 ? w / 2 : 0), v = .2 - Math.abs(x + w / 2 - SEAT) / 900 + (hash(i + 20, k) - .5) * .05 + (k < 3 ? .05 : 0);

                r(x, y, w, h, tone(v - .1));
                r(x + .5, y + .5, w - 1, h - 1, tone(v));
                r(x + .5, y + .5, w - 1, .5, tone(v + .09));
                if(hash(i, k + 50) > .5)r(x + w * .3, y + 1, 1.5, h - 2, tone(v + .05));
            }

            y += h;
        }

        /* колонны: дальние первыми; между ними — тёмный неф с узким окном */
        PILLARS.forEach((p, i) => {
            for(const f of [-1, 1]){
                const x = SEAT + f * p.d, n = PILLARS[i + 1];

                if(n){
                    const a = p.d + p.w, b = n.d - n.w + 3, m = (a + b) / 2, z = (b - a) / 2;

                    for(let y = p.cap - 6; y < p.base + 14; y += .5){
                        const s = p.cap + z * 1.1, w = y >= s ? z : Math.sqrt(Math.max(0, 1 - ((s - y) / (z * 1.1 + 6)) ** 2)) * z;

                        if(w <= 0)continue;
                        r(SEAT + f * m - w, y, w * 2, .5, lerp("#0b0616", "#1a0f30", (y - p.cap) / 170));
                    }

                    const wy = p.cap + 26 + i * 6, wh = 34 + i * 7;

                    for(let y = 0; y < wh; y += .5){
                        const w = Math.min(2.6 + i * .5, y * .5 + .4);

                        r(SEAT + f * m - w - .5, wy + y, w * 2 + 1, .5, STONE[1]);
                        r(SEAT + f * m - w, wy + y, w * 2, .5, lerp("#c07aff", "#5a2aa8", y / wh));
                        r(SEAT + f * m - .25, wy + y, .5, .5, STONE[1]);
                    }
                }

                const top = TOP;

                r(x - p.w - 1, top, p.w * 2 + 2, p.base - top, STONE[0]);

                for(let u = -p.w; u < p.w; u += .5){
                    const k = u / p.w, lit = Math.sqrt(1 - k * k * .92), side = -f * k;
                    let v = .16 + lit * .24 + side * .2 - i * .028;

                    if(Math.floor((u + p.w) / (p.w * .4)) % 2)v -= .05;
                    q.fillStyle = tone(v);
                    q.fillRect(x + u - LEFT, 0, .5, p.base - top);
                }

                for(let y = p.cap + 30; y < p.base; y += 24 + i * 5)r(x - p.w, y, p.w * 2, .5, STONE[1]);

                /* капитель и база */
                const slab = (y, w, h, v, gold) => {
                    r(x - w - .5, y - .5, w * 2 + 1, h + 1, STONE[0]);
                    r(x - w, y, w * 2, h, gold ? "#a06a22" : tone(v));
                    r(x - w, y, w * 2, .5, gold ? "#ffdf8a" : tone(v + .2));
                    r(f > 0 ? x - w : x + w - 1, y, 1, h, gold ? "#ffe9a8" : tone(v + .16));
                };

                slab(p.cap - 9, p.w * 1.7, 4, .4 - i * .03);
                slab(p.cap - 5, p.w * 1.45, 3, .32 - i * .03);
                slab(p.cap - 2, p.w * 1.2, 1.5, 0, true);
                slab(p.base - 9 - i, p.w * 1.2, 2, 0, true);
                slab(p.base - 7 - i, p.w * 1.4, 3.5 + i * .5, .34 - i * .03);
                slab(p.base - 3.5 - i * .5, p.w * 1.75, 4 + i, .28 - i * .03);
            }
        });

        /* знамёна покорённых земель */
        for(const [i, f, id] of [[1, -1, 0], [1, 1, 1], [3, -1, 2], [3, 1, 3]]){
            const p = PILLARS[i], x = SEAT + f * p.d, w = p.w * 1.25, y0 = p.cap + 6, h = 58 + i * 16, L = LANDS[id];

            r(x - w - 3, y0 - 2, w * 2 + 6, 2.5, STONE[0]);
            r(x - w - 2.5, y0 - 1.5, w * 2 + 5, 1.5, "#e0a840");

            for(let u = -w; u < w; u += .5){
                const cut = Math.abs(u) / w, fold = Math.sin((u / w) * 5 + id) * .5 + .5, len = h - (1 - cut) * 9 + hash(Math.floor(u * 2), id) * 2;

                r(x + u, y0, .5, len, lerp(L.cloth[0], L.cloth[1], fold * .8 + .15));
                if(fold > .8)r(x + u, y0, .5, len, L.cloth[1]);
            }

            r(x - w + 1, y0, .5, h - 4, L.cloth[2]);
            r(x + w - 1.5, y0, .5, h - 4, L.cloth[2]);

            const z = w * 2 / 13, E = EMBLEM[id];

            E.forEach((row, b) => [...row].forEach((ch, a) => {
                if(ch !== "g")return;
                r(x + (a - 4.5) * z + .5, y0 + 16 + b * z + .5, z, z, L.cloth[0]);
                r(x + (a - 4.5) * z, y0 + 16 + b * z, z, z, L.mark);
            }));

            /* каждое перечёркнуто: теперь это его земля */
            for(let k = 0; k < 1; k += .02)r(x - w * .8 + k * w * 1.6, y0 + 14 + z * 11 * (1 - k), 1.5, 1.5, "#1a0420");
        }

        return q.canvas;
    }

    /* ---------- груды золота ---------- */

    const GOLD = ["#3a1c0a", "#7a4616", "#b87820", "#e8b040", "#ffe080", "#fff8d0"];

    function hoard(){
        const q = T.film(null, WIDTH, HEIGHT);
        const r = (x, y, w, h, col) => { q.fillStyle = col; q.fillRect(x - LEFT, y - TOP, w, h); };

        const pile = (cx, y, w, h, seed) => {
            const top = u => h * Math.pow(Math.max(0, 1 - u * u), .7) * (.82 + noise(u * 4 + seed, seed) * .4);

            for(let u = -1; u < 1; u += .5 / w){
                const t0 = top(u), x = cx + u * w;

                r(x, y - t0 - 1, .5, t0 + 1.5, GOLD[0]);
                for(let v = 0; v < t0; v += .5)r(x, y - v, .5, .5, GOLD[1 + (hash(Math.round(x * 2), Math.round(v * 2) + seed) > .5 ? 1 : 0)]);
            }

            /* монеты: ребро, плоскость, блик */
            for(let i = 0; i < w * h * .42; i++){
                const u = hash(i, seed + 1) * 2 - 1, t0 = top(u), v = hash(i, seed + 2), x = cx + u * w, Y = y - t0 * v, k = v * .6 + hash(i, seed + 3) * .4;

                r(x - 1.5, Y - .5, 3, 1.5, GOLD[0]);
                r(x - 1.5, Y - .5, 3, 1, GOLD[k > .55 ? 4 : 3]);
                r(x - 1, Y - .5, 1, .5, GOLD[5]);
            }

            const gem = ["#ff4a6a", "#5ad8ff", "#8cf06a", "#d88aff", "#ffffff"];

            for(let i = 0; i < w / 3; i++){
                const u = hash(i, seed + 11) * 1.7 - .85, x = cx + u * w, Y = y - top(u) * (.25 + hash(i, seed + 12) * .7), col = gem[i % 5];

                r(x - 1.5, Y - 1.5, 3, 3, "#1a0820");
                r(x - 1, Y - 1, 2, 2, col);
                r(x - 1, Y - 1, 1, .5, "#ffffff");
            }

            return u => [cx + u * w, y - top(u)];
        };

        const goblet = (x, y) => {
            r(x - 3, y - 8, 6, 5, GOLD[0]); r(x - 2.5, y - 7.5, 5, 4, GOLD[3]); r(x - 2, y - 7, 1, 3, GOLD[5]); r(x - .5, y - 3.5, 1, 2.5, GOLD[2]); r(x - 2, y - 1, 4, 1, GOLD[3]); r(x - 1.5, y - 7.5, 3.5, .5, "#8a1030");
        };
        const crown = (x, y, col) => {
            r(x - 4.5, y - 7, 9, 7, GOLD[0]); r(x - 4, y - 3, 8, 2.5, GOLD[3]);
            for(const i of [-4, -.5, 3]){ r(x + i, y - 6.5, 1, 4, GOLD[4]); r(x + i, y - 7, 1, 1, col); }
            r(x - 4, y - 3, 8, .5, GOLD[5]); r(x - .5, y - 2, 1, 1, col);
        };
        const helm = (x, y) => {
            r(x - 4, y - 8, 8, 8, "#0c1020"); r(x - 3.5, y - 7.5, 7, 7, "#5c6c90"); r(x - 3, y - 7, 2, 5, "#a8bcd8"); r(x - 1, y - 4.5, 4.5, 1.5, "#0a0814"); r(x - .5, y - 9, 1.5, 2, "#a8324a");
        };

        /* подиум слева и справа от трона, ниже — вдоль лестницы */
        for(const f of [-1, 1]){
            const a = pile(SEAT + f * 92, FEET + 22, 38, 30, f * 3 + 9), b = pile(SEAT + f * 62, FEET + 12, 24, 19, f * 5 + 21), d = pile(SEAT + f * 136, FEET + 74, 42, 36, f * 7 + 33);

            crown(...b(f * .2), LANDS[f < 0 ? 0 : 3].cloth[2]);
            goblet(...b(-f * .45));
            helm(...a(f * .25));
            goblet(...a(-f * .3));
            crown(...a(f * -.02), LANDS[f < 0 ? 1 : 2].cloth[2]);
            helm(...d(-f * .3));
            goblet(...d(-f * .5));
        }

        return q.canvas;
    }

    /* ---------- мечи и реликвии ---------- */

    function blades(){
        return Body.SWORDS.map((w, id) => {
            const s = new X.Sheet(48, 24, 12, 12);

            s.rig.begin(1, 1);
            Body.sword(s.rig, id, 0);
            s.bake({outline:"#0a0614", rim:"#ffffff", rimK:.4});

            return {canvas:s.canvas, gem:w.gem};
        });
    }

    function relics(){
        const list = [];

        for(const [type, id] of [["relic", 16], ["relic", 5], ["relic", 23], ["relic", 36], ["relic", 38], ["relic", 40], ["relic", 12], ["relic", 18], ["old", 7], ["relic", 37], ["old", 1], ["relic", 39], ["relic", 28], ["relic", 7]]){
            try{
                const c0 = getIcon012(type, id);

                if(c0 && c0.width)list.push(c0);
            }catch(error){}
        }

        return list;
    }

    let art = null;

    const ready = () => art || (art = {hall:build(), gold:hoard(), swords:blades(), relics:relics()});

    /* ============================================================
       КАДР
       ============================================================ */

    /* зал с прорезью окна; то, что за окном, нарисовано раньше */
    function back(q, t, power){
        ready();

        /* витражи по краям окна */
        for(const f of [-1, 1])for(let j = 0; j < 9; j++){
            const y = -34 + j * 17, col = ["#ff4a8a", "#8a4cff", "#ffb84a", "#4a8cff"][(j + (f > 0 ? 2 : 0)) % 4];

            q.globalAlpha = .2 + power * .14 + Math.sin(t * .8 + j * 2) * .03;
            q.fillStyle = col;

            for(let k = 0; k < 16; k++){
                const w = lancet(y + k);

                if(w > 33)q.fillRect(f > 0 ? SEAT + 32 : SEAT - w, y + k, w - 32, 1);
            }
        }

        q.globalAlpha = 1;

        /* переплёт */
        q.fillStyle = "#140a26";
        for(const x of [-32, 30.5])for(let y = -44; y < FEET; y += .5)if(lancet(y) > Math.abs(x))q.fillRect(SEAT + x, y, 1.5, .5);
        for(let j = 0; j < 9; j++){
            const y = -35 + j * 17, w = lancet(y);

            if(w > 32)for(const f of [-1, 1])q.fillRect(f > 0 ? SEAT + 32 : SEAT - w, y, w - 32, 1);
        }

        q.drawImage(art.hall, LEFT, TOP, WIDTH, HEIGHT);

        /* свет окна ложится в зал косыми столбами */
        q.save();
        q.globalCompositeOperation = "lighter";

        for(let i = -2; i <= 2; i++){
            q.globalAlpha = (.05 + .035 * Math.sin(t * .7 + i * 1.7)) * power;
            q.fillStyle = i % 2 ? "#ffb060" : "#c878ff";
            q.beginPath();
            q.moveTo(SEAT + i * 22 - 7, 0);
            q.lineTo(SEAT + i * 22 + 7, 0);
            q.lineTo(SEAT + i * 74 + 30, 330);
            q.lineTo(SEAT + i * 74 - 30, 330);
            q.fill();
        }

        q.restore();
    }

    /* огонь: чаши на колоннах */
    function fire(q, t, power){
        PILLARS.forEach((p, i) => {
            if(i % 2)return;

            for(const f of [-1, 1]){
                const x = SEAT + f * (p.d - p.w * (i ? 1.1 : 1.3)), y = p.base - 44 - i * 9, s = 1 + i * .3, h = (7 + power * 5) * s;

                glow(q, x, y - h * .5, 26 * s + power * 12, "#a04cff", .55 + Math.sin(t * 9 + i * 3 + f) * .08);
                q.fillStyle = "#07040e";
                q.fillRect(x - 4 * s, y - .5, 8 * s, 3.5 * s);
                q.fillStyle = "#c8902e";
                q.fillRect(x - 3.5 * s, y, 7 * s, 1);
                q.fillStyle = "#7a4a1a";
                q.fillRect(x - 2.5 * s, y + 1, 5 * s, 2 * s - .5);

                for(let k = 0; k < 11; k++){
                    const u = (t * (1.3 + hash(k, i) * .8) + hash(k, i + 7)) % 1, w = (1 - u) * 2.6 * s;

                    q.globalAlpha = 1 - u * .5;
                    q.fillStyle = u < .25 ? "#ffffff" : u < .5 ? "#e8b0ff" : u < .75 ? "#a04cff" : "#4a1c92";
                    q.fillRect(x + (hash(k, 3) - .5) * 5 * s + Math.sin(t * 8 + k) * u * 2 - w / 2, y - u * h - w, w, w * 1.3);
                }

                q.globalAlpha = 1;
            }
        });
    }

    function gold(q, t){
        ready();
        q.drawImage(art.gold, LEFT, TOP, WIDTH, HEIGHT);

        /* блики бегут по золоту */
        for(let i = 0; i < 26; i++){
            const k = (t * .5 + hash(i, 61)) % 1, f = i % 2 ? 1 : -1, x = SEAT + f * (44 + hash(i, 62) * 84), y = FEET + 14 - hash(i, 63) * 14 + (hash(i, 62) > .7 ? 26 : 0), z = Math.sin(k * Math.PI) ** 6;

            if(z < .08)continue;
            q.globalAlpha = z;
            q.fillStyle = "#ffffff";
            q.fillRect(x - .25, y - 2 * z, .5, 4 * z);
            q.fillRect(x - 2 * z, y - .25, 4 * z, .5);
        }

        q.globalAlpha = 1;
    }

    /* все шесть мечей встают веером за троном; k — сколько уже взлетело */
    function fan(q, t, k){
        ready();

        art.swords.forEach((s, i) => {
            const e = soft(clamp(k * 6 - i, 0, 1));

            if(e <= 0)return;

            const f = i < 3 ? -1 : 1, a = -Math.PI / 2 + (i - 2.5) * .4 + f * .42, r0 = 57 + Math.sin(t * 1.3 + i) * 1.5;
            const x = mix(SEAT + f * 80, SEAT + Math.cos(a) * r0 * 1.06, e), y = mix(FEET + 8, 58 + Math.sin(a) * r0, e) - Math.sin(e * Math.PI) * 26, z = mix(.8, 1.35, e);

            glow(q, x + Math.cos(a) * 14, y + Math.sin(a) * 14, 24, s.gem, .5 * e);
            q.save();
            q.translate(x, y);
            q.rotate(a + (1 - e) * 7 * f);
            q.scale(z, z);
            q.imageSmoothingEnabled = false;
            q.drawImage(s.canvas, -12, -12, 48, 24);
            q.restore();
        });
    }

    /* реликвии летят по кругу */
    function orbit(q, t, k, front){
        ready();

        const n = art.relics.length;

        for(let i = 0; i < n; i++){
            const a = i / n * TAU + t * .42, s = Math.sin(a), e = soft(clamp(k * 3 - i / n * 2, 0, 1));

            if(e <= 0 || s > 0 !== front)continue;

            const x = SEAT + Math.cos(a) * 84 * e, y = mix(FEET + 6, FEET - 66, e) + s * 12, z = 11 + s * 2;

            glow(q, x, y, z, "#ffd27a", .4 * e);
            q.globalAlpha = e * (s > 0 ? 1 : .8);
            q.imageSmoothingEnabled = false;
            q.drawImage(art.relics[i], x - z / 2, y - z / 2 + Math.sin(t * 2 + i) * .8, z, z);
        }

        q.globalAlpha = 1;
    }

    /* ============================================================
       «ОН НЕУЯЗВИМ»: стрелы и меч, которые не долетели
       ============================================================ */

    class Assault{

        constructor(){
            this.t = 0;
            this.arrows = [];
            this.dust = [];
            this.zeros = [];
            this.shards = [];
            this.waves = [];
            this.dome = 0;
            this.fall = null;
            this.hits = 0;
        }

        /* n стрел за time секунд */
        volley(n, time){
            for(let i = 0; i < n; i++){
                const f = i % 2 ? 1 : -1, x0 = DOME.x + f * (70 + Math.random() * 110), y0 = DOME.y + 90 + Math.random() * 60;
                const a = f > 0 ? -.15 - Math.random() * 1.15 : Math.PI + .15 + Math.random() * 1.15;       /* где воткнётся в купол */

                this.arrows.push({x0, y0, x1:DOME.x + Math.cos(a) * DOME.r, y1:DOME.y + Math.sin(a) * DOME.r * .96, bow:40 + Math.random() * 50, wait:Math.random() * time, t:0, max:.42 + Math.random() * .12, x:x0, y:y0, a:0, on:false, hot:Math.random() < .4});
            }
        }

        /* исполинский клинок сверху */
        cleave(){
            this.fall = {y:-190, v:0, stop:0, id:3};
        }

        zero(x, y){
            this.zeros.push({x, y, t:0});
        }

        /* всё, что повисло, рассыпается золотом */
        burst(){
            for(const s of this.arrows)if(s.on)for(let i = 0; i < 9; i++){
                const k = i / 9 * 13, a = Math.atan2(s.y - DOME.y, s.x - DOME.x);

                this.dust.push({x:s.x - Math.cos(s.a) * k, y:s.y - Math.sin(s.a) * k, vx:Math.cos(a) * (30 + Math.random() * 90), vy:Math.sin(a) * (30 + Math.random() * 90), t:0, max:.8 + Math.random() * .9, col:i % 3 ? "#ffc84a" : "#fff4c0"});
            }

            this.arrows = [];
            this.waves.push({t:0, max:.8, r:210, col:"#ffd070"}, {t:-.08, max:.7, r:130, col:"#ffffff"});
            this.dome = 1.6;
        }

        update(dt){
            this.t += dt;
            this.dome = Math.max(0, this.dome - dt * 1.5);

            for(const s of this.arrows){
                if(s.wait > 0){ s.wait -= dt; continue; }
                if(s.on){ s.t += dt; continue; }

                s.t += dt;

                const k = Math.min(1, s.t / s.max), px0 = s.x, py0 = s.y;

                s.x = mix(s.x0, s.x1, k);
                s.y = mix(s.y0, s.y1, k) - Math.sin(k * Math.PI) * s.bow;
                s.a = Math.atan2(s.y - py0, s.x - px0);

                if(k >= 1){
                    s.on = true;
                    s.t = 0;
                    this.hits++;
                    this.dome = Math.min(1.2, this.dome + .35);
                    if(this.hits % 3 === 1)this.zero(s.x, s.y - 3);
                    this.struck = true;
                }
            }

            const f = this.fall;

            if(f){
                const end = DOME.y - DOME.r - 1;

                if(!f.stop){
                    f.v += 900 * dt;
                    f.y += f.v * dt;

                    if(f.y >= end){
                        f.y = end;
                        f.stop = .001;
                        f.just = true;
                        this.dome = 1.7;
                        this.zero(DOME.x + 9, end - 6);
                        this.waves.push({t:0, max:.5, r:80, col:"#ff9a5a"});
                    }
                }else f.stop += dt;
            }

            for(const s of this.shards){ s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 190 * dt; s.r += s.vr * dt; }
            for(const s of this.dust){ s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 1 - dt * 1.8; s.vy = s.vy * (1 - dt * 1.8) - 12 * dt; }
            for(const s of this.zeros)s.t += dt;
            for(const s of this.waves)s.t += dt;
            this.shards = this.shards.filter(s => s.t < 1.6);
            this.dust = this.dust.filter(s => s.t < s.max);
            this.zeros = this.zeros.filter(s => s.t < 1.1);
            this.waves = this.waves.filter(s => s.t < s.max);
        }

        /* клинок не выдержал */
        shatter(){
            const f = this.fall;

            if(!f)return;

            for(let i = 0; i < 12; i++)this.shards.push({i, x:DOME.x, y:f.y - i * 9 - 4, vx:(i % 2 ? 1 : -1) * (24 + Math.random() * 90), vy:-60 - Math.random() * 70, r:0, vr:(Math.random() - .5) * 12, t:0});
            for(let i = 0; i < 40; i++)this.dust.push({x:DOME.x + (Math.random() - .5) * 18, y:f.y - Math.random() * 100, vx:(Math.random() - .5) * 190, vy:-Math.random() * 90, t:0, max:.6 + Math.random() * .7, col:i % 3 ? "#ff9a4a" : "#fff0c0"});
            this.fall = null;
            this.dome = 1.4;
        }

        draw(q){
            const t = this.t;

            /* купол: виден, только когда в него что-то попало */
            if(this.dome > 0){
                const k = Math.min(1, this.dome);

                glow(q, DOME.x, DOME.y, DOME.r * 1.5, "#ffc860", .4 * k);
                q.fillStyle = "#ffe6a0";

                for(let i = 0; i < 150; i++){
                    const a = i / 150 * TAU;

                    q.globalAlpha = k * (.45 + .4 * Math.sin(a * 6 + t * 7));
                    q.fillRect(Math.round((DOME.x + Math.cos(a) * DOME.r) * 2) / 2, Math.round((DOME.y + Math.sin(a) * DOME.r * .96) * 2) / 2, 1, 1);
                }

                /* соты */
                for(let j = -5; j <= 5; j++)for(let i = -6; i <= 6; i++){
                    const x = i * 7 + (j & 1 ? 3.5 : 0), y = j * 6, d = Math.hypot(x, y) / DOME.r;

                    if(d > .97)continue;
                    q.globalAlpha = k * d * d * .5 * (.6 + .4 * Math.sin(t * 9 + i * 2 + j));
                    q.fillRect(DOME.x + x - 1.5, DOME.y + y - 2, 3, .5);
                    q.fillRect(DOME.x + x - 3, DOME.y + y - 1, .5, 2.5);
                }

                q.globalAlpha = 1;
            }

            for(const s of this.waves)if(s.t > 0){
                const k = s.t / s.max, r = s.r * (1 - (1 - k) ** 3);

                q.globalAlpha = (1 - k) * .9;
                q.fillStyle = s.col;
                for(let i = 0; i < 260; i++){
                    const a = i / 260 * TAU, w = (1 - k) * 4 + .5;

                    q.fillRect(DOME.x + Math.cos(a) * r - w / 2, DOME.y + Math.sin(a) * r * .8 - w / 2, w, w);
                }
                q.globalAlpha = 1;
            }

            for(const s of this.arrows)if(s.wait <= 0){
                const w = s.on ? Math.sin(t * 60 + s.x0) * Math.exp(-s.t * 5) * .16 : 0;

                if(s.hot)glow(q, s.x, s.y, 8, "#ff8a3c", .7);
                q.save();
                q.translate(s.x, s.y);
                q.rotate(s.a + w);
                q.fillStyle = "#08040e";
                q.fillRect(-14, -1, 14.5, 2);
                q.fillStyle = "#c09a6a";
                q.fillRect(-13.5, -.5, 11, 1);
                q.fillStyle = "#e8f0ff";
                q.fillRect(-3, -1, 2, 2);
                q.fillRect(-1, -.5, 1.5, 1);
                q.fillStyle = s.hot ? "#ff7a3c" : "#b8324a";
                q.fillRect(-14, -1.5, 3, 1);
                q.fillRect(-14, .5, 3, 1);

                if(!s.on)for(let i = 0; i < 8; i++){
                    q.globalAlpha = (1 - i / 8) * .5;
                    q.fillStyle = s.hot ? "#ffb060" : "#ffffff";
                    q.fillRect(-15 - i * 3, -.25, 3, .5);
                }

                q.restore();
            }

            const f = this.fall, sword = ready().swords[3].canvas;

            if(f){
                const j = f.stop ? Math.sin(t * 70) * Math.exp(-f.stop * 3) * 1.4 : 0, z = 4.4;

                glow(q, DOME.x, f.y - 50, 70, "#ff5a2c", .6);
                q.save();
                q.translate(DOME.x + j, f.y);
                q.rotate(Math.PI / 2);
                q.scale(z, z);
                q.imageSmoothingEnabled = false;
                q.drawImage(sword, -23.5 - 12, -12, 48, 24);
                q.restore();

                if(!f.stop)for(let i = 0; i < 12; i++){
                    q.globalAlpha = .3;
                    q.fillStyle = "#ffb070";
                    q.fillRect(DOME.x + (hash(i, 2) - .5) * 30, f.y - 130 - hash(i, 3) * 60, .5, 50);
                }

                /* трещины бегут вверх от острия */
                if(f.stop > .25){
                    const k = clamp((f.stop - .25) / .4, 0, 1);

                    q.fillStyle = "#fff6d0";
                    for(const s of [-1, 1])for(let i = 0; i < 60 * k; i++)q.fillRect(DOME.x + j + s * (2 + (i % 9 < 5 ? i % 9 : 9 - i % 9)) + Math.sin(i * .4) * 3, f.y - i * 1.6, 1, 2);
                }

                q.globalAlpha = 1;
            }

            for(const s of this.shards){
                const h = 24 / 12;

                q.save();
                q.globalAlpha = clamp((1.6 - s.t) * 2, 0, 1);
                q.translate(s.x, s.y);
                q.rotate(Math.PI / 2 + s.r);
                q.scale(4.2, 4.2);
                q.imageSmoothingEnabled = false;
                q.drawImage(sword, (33 - s.i * h) * 2, 0, h * 2, 48, -h / 2, -12, h, 24);
                q.restore();
            }

            for(const s of this.dust){
                q.globalAlpha = clamp((1 - s.t / s.max) * 1.6, 0, 1);
                q.fillStyle = s.col;
                q.fillRect(s.x, s.y, 1, 1);
            }

            /* «0» — урона нет */
            for(const s of this.zeros){
                const k = s.t / 1.1, x = Math.round(s.x * 2) / 2, y = Math.round((s.y - soft(k * 1.6) * 11) * 2) / 2;

                q.globalAlpha = clamp((1 - k) * 2.4, 0, 1);

                for(const [d, col] of [[.5, "#0a0614"], [0, "#dcd4f0"]]){
                    q.fillStyle = col;
                    q.fillRect(x - 1.5 - d, y - 2.5 - d, 3 + d * 2, 1 + d * 2);
                    q.fillRect(x - 1.5 - d, y + 1.5 - d, 3 + d * 2, 1 + d * 2);
                    q.fillRect(x - 2 - d, y - 2 - d, 1 + d * 2, 4 + d * 2);
                    q.fillRect(x + 1 - d, y - 2 - d, 1 + d * 2, 4 + d * 2);
                }
            }

            q.globalAlpha = 1;
        }
    }

    /* ============================================================
       ЗАМОК СНАРУЖИ: первый кадр — чтобы было ясно, где мы
       ============================================================ */

    let castle = null;

    function outside(q, t, k){
        const w = VW, h = VH, G = h - 30, e = soft(k);

        castle = castle || new F.Castle();
        castle.power = .55 + Math.sin(t * 1.6) * .1;
        castle.t = t;

        const film = outside.film = T.film(outside.film, w, h), z = 1 + e * e * 2.1, cx = w / 2, cy = mix(h / 2, G - 96, e);

        film.drawImage(F.sky("void", w, h), 0, 0);
        glow(film, w / 2, 86, 190, "#b03cff", .6);
        glow(film, w / 2, 86, 110, "#ff8a3c", .55);

        for(let i = 0; i < 30; i++){
            const a = i / 30 * TAU + t * .05 * (i % 2 ? 1 : -1), l = 104 + Math.sin(t * 1.3 + i) * 14;

            film.globalAlpha = .28;
            film.fillStyle = i % 3 ? "#ffb84a" : "#ff6a8a";
            film.beginPath();
            film.moveTo(cx + Math.cos(a - .05) * 60, 86 + Math.sin(a - .05) * 60);
            film.lineTo(cx + Math.cos(a) * (60 + l), 86 + Math.sin(a) * (60 + l));
            film.lineTo(cx + Math.cos(a + .05) * 60, 86 + Math.sin(a + .05) * 60);
            film.fill();
        }

        film.globalAlpha = 1;
        F.disc(film, cx, 86, 66, "#ffcf70");
        F.disc(film, cx, 86, 64, "#ff7a4a");
        F.disc(film, cx, 86, 62, "#0a0412");
        F.clouds(film, t * 8, h - 104, w, ["#3a1f5c", "#2a1648", "#4a2a6c"], 3, 110);
        castle.draw(film, cx, G, w, h, null);

        /* души тянутся к замку со всех земель */
        for(let i = 0; i < 90; i++){
            const u = (hash(i, 71) + t * (.16 + hash(i, 72) * .14)) % 1, f = i % 2 ? 1 : -1, v = u * u;
            const x = mix(cx + f * (180 + hash(i, 73) * 120), cx + f * 4, v), y = mix(60 + hash(i, 74) * 190, G - 92, v) + Math.sin(u * 9 + i) * 9 * (1 - v), col = ["#8ae0ff", "#b48aff", "#ff8ac8", "#8affc8", "#ffd08a"][i % 5];

            film.globalAlpha = Math.sin(u * Math.PI);
            film.fillStyle = col;
            film.fillRect(x - 1, y - 1, 2.5, 2.5);
            film.globalAlpha *= .4;
            film.fillRect(x + f * 2, y - .5, 6, 1);
        }

        film.globalAlpha = 1;

        const vw = w / z, vh = h / z;

        q.imageSmoothingEnabled = false;
        T.blit(q, film, clamp(cx - vw / 2, 0, w - vw), clamp(cy - vh / 2, 0, h - vh), vw, vh, 0, 0, w, h);
    }

    window.ArtsBackThroneHall = {
        version:"0.28", SEAT, FEET, DOME, Assault,
        ready, back, fire, gold, fan, orbit, outside,
        clear(){ art = null; castle = null; outside.film = null; }
    };
})();
