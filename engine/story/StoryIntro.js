/* ============================================================
   ВСТУПЛЕНИЕ — «КУЗНИЦА У ДОРОГИ»
   ------------------------------------------------------------------
   Рыцарь приходит в себя в чужом доме, встаёт с кровати, идёт на стук
   молота и встречает кузнеца. Говорит только кузнец: рыцарь отвечает
   глазами, шлемом и руками. Потом — дорога к замку и сама игра.

   Сцена рисуется в половинном разрешении и увеличивается ровно вдвое,
   чтобы лицо рыцаря было видно.
   ============================================================ */
;(function storyIntro024(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const mood = window.ArtsBackKnightMood;
    const Smith = window.ArtsBackBlacksmith;

    if(!T || !mood || !Smith){
        console.warn("[STORY 0.24] вступление недоступно");
        return;
    }

    const {px, layer, glow, soft, clamp} = T;
    const TAU = Math.PI * 2;
    const FLOOR = 104, ROOM = 432, SMITH = 334;

    const noise = (a, b) => {
        const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;

        return v - Math.floor(v);
    };

    let S = null;                /* состояние сцены */

    /* ============================================================
       ДЕКОРАЦИЯ: комната
       ============================================================ */

    let roomArt = null;

    function bottle(q, x, y, col, shine, tall){
        const h = tall ? 7 : 5;

        px(q, x - 1, y - h - 3, 3, 3, "#2a1a24");
        px(q, x, y - h - 4, 1, 2, "#b98455");
        px(q, x - 3, y - h, 7, h, "#150d1c");
        px(q, x - 2, y - h + 1, 5, h - 1, col);
        px(q, x - 2, y - h + 1, 1, h - 2, shine);
        px(q, x, y - h - 1, 1, 1, shine);
    }

    function plank(q, x, y, w, h, base, dark, light, seed){
        px(q, x, y, w, h, base);
        px(q, x, y, w, 1, light);
        px(q, x, y + h - 1, w, 1, dark);

        for(let i = 0; i < w / 9; i++){
            const a = x + noise(i, seed) * w, b = y + 2 + noise(i, seed + 3) * (h - 4);

            px(q, a, b, 2 + noise(i, seed + 5) * 6, 1, noise(i, seed + 7) > .5 ? dark : light);
        }
    }

    function buildRoom(){
        const q = layer(ROOM, 200), O = 56;   /* запас высоты сверху */

        q.translate(0, O);

        /* стена из горизонтальных брёвен */
        for(let y = -56, i = 0; y < FLOOR; y += 9, i++){
            for(let x = -((i * 37) % 60); x < ROOM; x += 62 + (i * 13) % 20){
                plank(q, x, y, 80, 9, i % 2 ? "#4a3340" : "#523948", "#33222f", "#64485a", i * 9 + x);
            }
        }

        /* каменный цоколь */
        for(let y = 86, i = 0; y < FLOOR; y += 9, i++)for(let x = -((i * 9) % 18); x < ROOM; x += 18){
            const v = noise(x, y);

            px(q, x, y, 18, 9, "#251c2c");
            px(q, x + 1, y + 1, 16, 7, v > .6 ? "#5a5068" : v > .3 ? "#4d445c" : "#443b52");
            px(q, x + 1, y + 1, 16, 1, "#75698a");
        }

        /* столбы и балки */
        for(const x of [0, 126, 226, 286, 384, ROOM - 8]){
            px(q, x, -56, 8, 160, "#1e131c");
            px(q, x + 1, -56, 6, 160, "#5c3a30");
            px(q, x + 1, -56, 2, 160, "#7c5240");

            for(let y = -50; y < 100; y += 7)px(q, x + 3 + noise(x, y) * 3, y, 1, 4, "#3c241f");
        }

        px(q, 0, 8, ROOM, 9, "#1e131c");
        px(q, 0, 9, ROOM, 7, "#64402f");
        px(q, 0, 9, ROOM, 2, "#8c5c42");
        px(q, 0, -20, ROOM, 28, "rgba(12,7,16,.45)");

        /* окно: рассвет за стеклом */
        const wx = 92, wy = 34;

        px(q, wx - 3, wy - 3, 34, 36, "#1e131c");
        px(q, wx - 2, wy - 2, 32, 34, "#7a4f3a");

        const sky = ["#5c4a8c", "#8a5a92", "#c2708a", "#ee9a76", "#ffcf86"];

        for(let i = 0; i < 30; i++)px(q, wx, wy + i, 28, 1, sky[Math.min(4, Math.floor(i / 6 + noise(i, 1) * .6))]);

        px(q, wx + 3, wy + 20, 6, 10, "#4a3a68");
        px(q, wx + 5, wy + 14, 2, 8, "#4a3a68");
        px(q, wx, wy + 25, 28, 5, "#57406a");
        px(q, wx + 13, wy, 2, 30, "#7a4f3a");
        px(q, wx, wy + 14, 28, 2, "#7a4f3a");
        px(q, wx - 5, wy + 31, 38, 4, "#1e131c");
        px(q, wx - 4, wy + 31, 36, 2, "#a06c4a");
        /* цветок на подоконнике */
        px(q, wx + 20, wy + 25, 6, 6, "#a04a34");
        px(q, wx + 22, wy + 19, 1, 6, "#5f9a50");
        px(q, wx + 20, wy + 17, 4, 3, "#ffd86a");
        px(q, wx + 21, wy + 18, 2, 1, "#c2662a");

        /* травы под балкой */
        for(let i = 0; i < 5; i++){
            const x = 142 + i * 11, h = 9 + noise(i, 4) * 8;

            px(q, x, 17, 1, 4, "#c9a26a");

            for(let j = 0; j < h; j++){
                const w = 1 + (j > 2 ? 2 : 0) + (j > h - 3 ? -1 : 0);

                px(q, x - w + noise(i, j) * 2, 20 + j, w * 2, 1, i % 2 ? (j % 3 ? "#5c8a52" : "#86b46a") : (j % 3 ? "#8a5a7c" : "#b985a4"));
            }
        }

        /* полки с зельями */
        for(const [x, y, n] of [[136, 60, 6], [140, 78, 5]]){
            px(q, x - 3, y, 62, 4, "#1e131c");
            px(q, x - 2, y, 60, 2, "#a06c4a");
            px(q, x + 4, y + 3, 2, 4, "#5c3a30");
            px(q, x + 48, y + 3, 2, 4, "#5c3a30");

            const cols = [["#e0475c", "#ffb0a4"], ["#4fc4a0", "#d0ffe4"], ["#5a8ae0", "#d2e6ff"], ["#c06ae0", "#f4ceff"], ["#e8a83c", "#fff0b0"], ["#7cc24a", "#e4ffb8"]];

            for(let i = 0; i < n; i++){
                const k = cols[(i * 5 + y) % 6];

                bottle(q, x + 3 + i * 10, y, k[0], k[1], (i + y) % 3 === 0);
            }
        }

        /* бочки */
        for(const [x, y] of [[206, FLOOR], [216, FLOOR + 2]]){
            px(q, x - 8, y - 20, 17, 20, "#1a1018");
            px(q, x - 7, y - 19, 15, 18, "#7a4c30");
            px(q, x - 7, y - 19, 3, 18, "#a06a42");
            px(q, x - 2, y - 19, 1, 18, "#5a3522");
            px(q, x + 3, y - 19, 1, 18, "#5a3522");
            px(q, x - 8, y - 16, 17, 2, "#8b93a8");
            px(q, x - 8, y - 6, 17, 2, "#8b93a8");
            px(q, x - 8, y - 16, 5, 1, "#dfe6f2");
            px(q, x - 7, y - 20, 15, 2, "#96603c");
        }

        /* горн */
        px(q, 234, 20, 50, 84, "#1a1018");

        for(let y = 0; y < 9; y++)for(let x = 0; x < 5; x++){
            const X = 235 + x * 10 - (y % 2) * 5, w = 9;
            const a = Math.max(235, X), b = Math.min(283, X + w);

            if(b <= a)continue;

            const v = noise(x + 3, y);

            px(q, a, 21 + y * 9.3, b - a, 8, v > .6 ? "#7a5662" : v > .3 ? "#6a4856" : "#5b3d4c");
            px(q, a, 21 + y * 9.3, b - a, 1, "#947080");
        }

        px(q, 238, 56, 42, 5, "#1a1018");
        px(q, 239, 56, 40, 3, "#a06c4a");
        px(q, 242, 66, 34, 32, "#120810");
        px(q, 244, 64, 30, 3, "#120810");
        px(q, 236, 96, 46, 8, "#1a1018");
        px(q, 237, 96, 44, 3, "#8c6472");

        /* инструменты на стене за прилавком */
        px(q, 296, 28, 84, 4, "#1e131c");
        px(q, 297, 28, 82, 2, "#a06c4a");

        for(let i = 0; i < 5; i++){
            const x = 303 + i * 16;

            if(i % 2 === 0){
                /* мечи */
                px(q, x - 1, 31, 3, 5, "#8a5530");
                px(q, x - 4, 36, 9, 2, "#d9a04a");
                px(q, x - 2, 38, 5, 24, "#141a2c");
                px(q, x - 1, 38, 3, 23, "#8ba4c4");
                px(q, x - 1, 38, 1, 23, "#e6f2ff");
                px(q, x, 61, 1, 2, "#e6f2ff");
            }else{
                /* щит */
                px(q, x - 6, 36, 13, 14, "#141018");
                px(q, x - 4, 50, 9, 4, "#141018");
                px(q, x - 5, 37, 11, 12, i === 1 ? "#a4343c" : "#3a6a94");
                px(q, x - 3, 49, 7, 4, i === 1 ? "#a4343c" : "#3a6a94");
                px(q, x - 1, 38, 3, 14, "#e8c060");
                px(q, x - 5, 42, 11, 2, "#e8c060");
            }
        }

        /* дверь */
        px(q, 392, 48, 30, 56, "#1a1018");
        px(q, 394, 50, 26, 54, "#6a402c");

        for(let i = 0; i < 4; i++){
            px(q, 394 + i * 7, 50, 1, 54, "#40241c");
            px(q, 395 + i * 7, 50, 2, 54, "#875638");
        }

        px(q, 394, 58, 26, 3, "#5d6478");
        px(q, 394, 90, 26, 3, "#5d6478");
        px(q, 415, 76, 3, 3, "#ffd36a");

        /* пол */
        for(let y = FLOOR, i = 0; y < 146; y += 7, i++){
            for(let x = -((i * 41) % 70); x < ROOM; x += 70)plank(q, x, y, 71, 7, i % 2 ? "#6e4636" : "#7a4f3c", "#472a26", "#95664c", i * 5 + x + 2);
        }

        px(q, 0, FLOOR, ROOM, 1, "#a87858");

        /* коврик */
        px(q, 136, 108, 70, 9, "#2a1024");
        px(q, 137, 109, 68, 7, "#8a2a44");
        px(q, 140, 110, 62, 5, "#b8434e");
        px(q, 146, 111, 50, 3, "#e0a050");
        for(let i = 0; i < 12; i++)px(q, 148 + i * 4, 112, 2, 1, "#8a2a44");
        for(let i = 0; i < 4; i++){
            px(q, 134, 109 + i * 2, 3, 1, "#e0a050");
            px(q, 205, 109 + i * 2, 3, 1, "#e0a050");
        }

        /* тумбочка */
        px(q, 81, 88, 14, 16, "#1a1018");
        px(q, 82, 89, 12, 15, "#7a4c30");
        px(q, 81, 87, 14, 3, "#a87448");
        px(q, 84, 95, 8, 1, "#40241c");
        px(q, 87, 97, 2, 1, "#ffd36a");
        bottle(q, 85, 87, "#e0475c", "#ffb0a4", false);
        px(q, 90, 83, 2, 4, "#f2e8d0");

        return q.canvas;
    }

    function drawBed(q, breath, sheet){
        const x = 20, y = FLOOR;

        px(q, x, y - 34, 6, 35, "#1a1018");
        px(q, x + 1, y - 33, 4, 33, "#8c5a3a");
        px(q, x + 1, y - 33, 1, 33, "#b47c50");
        px(q, x + 1, y - 36, 4, 3, "#d9a04a");
        px(q, x + 54, y - 20, 6, 21, "#1a1018");
        px(q, x + 55, y - 19, 4, 19, "#8c5a3a");
        px(q, x + 55, y - 22, 4, 3, "#d9a04a");
        px(q, x + 5, y - 13, 50, 10, "#1a1018");
        px(q, x + 5, y - 12, 50, 4, "#e6dccb");
        px(q, x + 5, y - 8, 50, 4, "#6a412c");
        px(q, x + 5, y - 8, 50, 1, "#94603f");

        /* подушка */
        px(q, x + 6, y - 18, 15, 7, "#1f1624");
        px(q, x + 7, y - 17, 13, 5, "#f6eedd");
        px(q, x + 7, y - 14, 13, 2, "#cdbfae");

        void breath;
        void sheet;
    }

    /* одеяло: на рыцаре — холмом, потом сползает к ногам */
    function drawSheet(q, breath, off){
        const x0 = 41 + off * 18, x1 = 75, y = FLOOR - 9;

        for(let x = x0; x < x1; x++){
            const k = (x - x0) / (x1 - x0);
            const hump = off > .5 ? 4 + Math.sin(k * 9) * 1.5 : 10 + Math.sin(k * Math.PI) * 2 + breath * 1.3 - k * 2;
            const h = Math.round(hump);

            px(q, x, y - h - 1, 1, h + 5, "#1f1224");
            px(q, x, y - h, 1, h + 3, (x >> 2) % 3 === 0 ? "#4a6a94" : "#38527a");
            px(q, x, y - h, 1, 1, "#86a8cc");
            if(x % 6 < 2)px(q, x, y - h + 4, 1, 2, "#d9a75c");
        }

        px(q, x0, y - 10 * (1 - off) - 1, 3, 11 * (1 - off) + 3, "#c8d6e6");
    }

    function shade(q, x, y){
        q.save();
        q.globalAlpha = .4;
        px(q, x - 8, y - 1, 16, 2, "#060512");
        px(q, x - 6, y - 2, 12, 4, "#060512");
        q.restore();
    }

    /* верстак у стены: стоит за кузнецом и ростом ему по пояс */
    function drawCounter(q){
        const x = 338, y = FLOOR - 3;

        px(q, x, y - 14, 50, 15, "#160c14");
        for(let i = 0; i < 5; i++){
            px(q, x + 1 + i * 10, y - 11, 9, 11, i % 2 ? "#5f3826" : "#69402b");
            px(q, x + 1 + i * 10, y - 11, 1, 11, "#84563a");
            px(q, x + 4 + i * 10, y - 8 + i % 3 * 2, 1, 4, "#472819");
        }

        px(q, x - 3, y - 16, 56, 5, "#160c14");
        px(q, x - 2, y - 15, 54, 3, "#a87448");
        px(q, x - 2, y - 15, 54, 1, "#dba56c");

        /* склянка, кружка и клещи */
        bottle(q, x + 40, y - 15, "#4fc4a0", "#d0ffe4", true);
        px(q, x + 26, y - 21, 6, 6, "#160c14");
        px(q, x + 27, y - 20, 4, 5, "#a06a42");
        px(q, x + 27, y - 21, 4, 1, "#fff2d8");
        px(q, x + 31, y - 19, 2, 3, "#a06a42");
        px(q, x + 8, y - 17, 9, 1, "#99a4b8");
        px(q, x + 7, y - 18, 3, 1, "#66748e");
    }

    /* наковальня на пне: между кузнецом и гостем, рабочая высота — пояс */
    function drawAnvil(q){
        const x = 309, y = FLOOR;

        px(q, x + 2, y - 7, 15, 9, "#160c14");
        px(q, x + 3, y - 6, 13, 7, "#6b4028");
        px(q, x + 3, y - 6, 3, 7, "#8f5a36");
        px(q, x + 3, y - 6, 13, 1, "#c08a54");
        px(q, x + 9, y - 4, 1, 4, "#4a2a1a");
        px(q, x + 13, y - 5, 1, 5, "#4a2a1a");

        px(q, x + 4, y - 9, 11, 4, "#0f1220");
        px(q, x + 5, y - 8, 9, 2, "#46526a");
        px(q, x - 2, y - 13, 21, 5, "#0f1220");
        px(q, x + 1, y - 12, 17, 3, "#66748e");
        px(q, x - 1, y - 12, 3, 2, "#56627c");
        px(q, x + 1, y - 12, 17, 1, "#d4e2f0");
    }

    /* кот на бочке: спит, водит хвостом, один раз открывает глаз */
    function drawCat(q, t, awake){
        const x = 210, y = FLOOR - 20;
        const b = Math.sin(t * 1.6) * .6;

        px(q, x - 7, y - 6 - b, 14, 7 + b, "#140e18");
        px(q, x - 6, y - 5 - b, 12, 5 + b, "#e08a3c");
        px(q, x - 3, y - 5 - b, 2, 2, "#b45e24");
        px(q, x + 1, y - 5 - b, 2, 2, "#b45e24");
        px(q, x - 10, y - 7, 8, 7, "#140e18");
        px(q, x - 9, y - 6, 6, 5, "#ee9c4a");
        px(q, x - 10, y - 9, 2, 3, "#140e18");
        px(q, x - 5, y - 9, 2, 3, "#140e18");
        px(q, x - 9, y - 8, 1, 2, "#ee9c4a");
        px(q, x - 5, y - 8, 1, 2, "#ee9c4a");

        if(awake){
            px(q, x - 8, y - 5, 1, 2, "#d6ff8a");
            px(q, x - 5, y - 5, 1, 2, "#d6ff8a");
        }else{
            px(q, x - 8, y - 4, 2, 1, "#7a3a18");
            px(q, x - 5, y - 4, 2, 1, "#7a3a18");
        }

        const w = Math.sin(t * 2.2);

        for(let i = 0; i < 9; i++)px(q, x + 6 + i * .5 + w * i * .28, y - 2 + i, 2, 2, i % 3 === 2 ? "#b45e24" : "#e08a3c");
    }

    function drawFire(q, x, y, t, power){
        for(let i = 0; i < 15; i++){
            const u = (i - 7) / 7;
            const h = (13 + Math.sin(t * 9 + i * 2.2) * 4 + Math.sin(t * 15 + i * 5) * 3) * (1 - u * u * .72) * (.7 + power * .5);

            px(q, x + i * 2 - 15, y - h, 2, h, "#c8321f");
            px(q, x + i * 2 - 15, y - h * .74, 2, h * .74, "#f46d1f");
            px(q, x + i * 2 - 15, y - h * .46, 2, h * .46, "#ffc248");
            if(i % 3 === 1)px(q, x + i * 2 - 15, y - h * .22, 2, h * .22, "#fff2b8");
        }

        for(let i = 0; i < 9; i++){
            const k = (t * (.5 + i * .04) + i * .37) % 1;

            q.globalAlpha = 1 - k;
            px(q, x + Math.sin(i * 7 + k * 6) * 11, y - 10 - k * 26, 1, 1, i % 2 ? "#ffcf6a" : "#ff8a3c");
        }

        q.globalAlpha = 1;
    }

    /* ============================================================
       СВЕТ
       ============================================================ */

    let dark = null;

    function light(q, cam, W, H, oy){
        if(!dark || dark.canvas.width !== W || dark.canvas.height !== H)dark = layer(W, H);

        const d = dark, t = S.time;

        d.globalCompositeOperation = "source-over";
        d.globalAlpha = 1;
        d.fillStyle = "#6c608e";
        d.fillRect(0, 0, W, H);

        const f = 1 + Math.sin(t * 11) * .05 + Math.sin(t * 7.3) * .04;
        const forge = S.smith.hit * .4;

        const lamp = (x, y, r, col, a, sx, sy) => glow(d, x - cam, y + oy, r, col, a, sx, sy);

        lamp(259, 88, 118 * f, "#ff9a4a", .8 + forge);
        lamp(259, 90, 50 * f, "#ffd08a", .9);
        lamp(338, 44, 92, "#ffce86", .9);
        lamp(108, 60, 74, "#ffc890", .8);
        lamp(70, 98, 60, "#ffbf96", .6, 1.3, .8);
        lamp(168, 66, 46, "#c8a0ff", .35);
        lamp(322, 72, 30 + forge * 40, "#fff0b8", forge * 1.6);

        if(S.door > 0)lamp(407, 78, 40 + S.door * 150, "#fff0cc", S.door);

        q.save();
        q.globalCompositeOperation = "multiply";
        q.drawImage(d.canvas, 0, 0);
        q.restore();

        /* луч из окна и пылинки в нём */
        q.save();
        q.globalCompositeOperation = "lighter";

        for(let i = 0; i < 26; i++){
            q.globalAlpha = .055 * (1 - i / 30);
            q.fillStyle = "#ffdca0";
            q.beginPath();
            q.moveTo(92 - cam, 34 + oy);
            q.lineTo(120 - cam, 34 + oy);
            q.lineTo(120 - cam - 58 * (i / 26), 34 + oy + i * 2.9 + 3);
            q.lineTo(92 - cam - 58 * (i / 26), 34 + oy + i * 2.9 + 3);
            q.fill();
        }

        for(let i = 0; i < 16; i++){
            const k = (t * .05 + i * .217) % 1;

            q.globalAlpha = Math.sin(k * Math.PI) * .7;
            px(q, 104 - k * 58 + noise(i, 2) * 24 + Math.sin(t + i) * 3 - cam, 40 + oy + k * 64, 1, 1, "#ffe9b8");
        }

        q.restore();
    }

    /* ============================================================
       КАДР В КОМНАТЕ
       ============================================================ */

    let stageArt = null;

    function stage(){
        const W = Math.ceil(VW / 2), H = Math.ceil(VH / 2);

        stageArt = T.film(stageArt, W, H);

        return [stageArt, W, H];
    }

    function drawHero(q, cam, oy){
        const h = S.hero;

        q.save();
        q.translate(Math.round(h.x - cam), Math.round(h.y + oy));

        if(S.rot){
            q.translate(0, -7 * S.rot);
            q.rotate(-Math.PI / 2 * S.rot);
        }

        h.draw(q, 0, 0);
        q.restore();
    }

    function room(q, W, H){
        const t = S.time, oy = H - 144;
        const cam = Math.round(clamp(S.cam, 0, Math.max(0, ROOM - W)) - Math.max(0, W - ROOM) / 2);

        S.view = [cam, oy];
        px(q, 0, 0, W, H, "#0d0812");

        if(!roomArt)roomArt = buildRoom();

        q.drawImage(roomArt, -cam, oy - 56);

        /* фонарь на цепи */
        const sw = Math.sin(t * 1.3) * 1.6;

        px(q, 338 - cam + sw * .3, 16 + oy, 1, 8, "#2a1c20");
        px(q, 335 - cam + sw, 23 + oy, 7, 9, "#1a1018");
        px(q, 336 - cam + sw, 24 + oy, 5, 7, "#ffcf6a");
        px(q, 337 - cam + sw, 25 + oy, 3, 4, "#fff6cc");
        px(q, 334 - cam + sw, 22 + oy, 9, 2, "#6d4a34");

        drawFire(q, 259 - cam, 97 + oy, t, 1 + S.smith.hit);
        px(q, 242 - cam, 95 + oy, 34, 3, "#2a1620");

        for(let i = 0; i < 8; i++)px(q, 243 - cam + i * 4, 94 + oy + i % 2, 3, 2, i % 3 ? "#8a3a24" : "#ff8a3c");

        q.save();
        q.translate(-cam, oy);

        if(S.door > 0){
            /* дверь распахнута, за ней утро */
            px(q, 394, 50, 26, 54, "#fff4d6");
            px(q, 396, 50, 22, 54, "#ffffff");
            px(q, 394, 50, 26 * (1 - S.door) + 3, 54, "#6a402c");
        }

        drawCat(q, t, S.catAwake);
        drawBed(q);

        if(S.swordHere){
            /* меч ждёт у кровати */
            q.save();
            q.translate(101, FLOOR - 25);
            q.rotate(.13);
            px(q, -1, -7, 3, 6, "#8a5530");
            px(q, -1, -9, 3, 2, "#ffd36a");
            px(q, -5, -1, 11, 2, "#e9b75e");
            px(q, -2, 1, 5, 23, "#141a2c");
            px(q, -1, 1, 3, 23, "#a8cbe8");
            px(q, -1, 1, 1, 23, "#f8fcff");
            q.restore();
        }

        drawCounter(q);
        drawAnvil(q);

        /* заготовка на наковальне остывает между ударами */
        if(S.smith.mode === "forge" || S.blade > 0)px(q, 311, FLOOR - 13, 15, 1, S.smith.hit > .4 ? "#fff6c8" : "#ff9a3c");

        /* одного роста с рыцарем — стоит рядом, а не возвышается над прилавком */
        shade(q, SMITH, FLOOR + 1);
        S.smith.draw(q, SMITH, FLOOR + 1);

        for(const s of S.sparks){
            q.globalAlpha = clamp(s.life * 3, 0, 1);
            px(q, s.x, s.y, 1, 1, s.life > .2 ? "#fff0b0" : "#ff8a3c");
        }

        q.globalAlpha = 1;
        q.restore();

        if(S.lie){
            drawHero(q, cam, oy);
            q.save();
            q.translate(-cam, oy);
            drawSheet(q, Math.sin(t * 1.8), S.sheet);
            q.restore();
        }else{
            q.save();
            q.translate(-cam, oy);
            drawSheet(q, 0, S.sheet);
            q.restore();
        }

        drawBill(q, cam, oy);

        for(const [x, y, s] of S.trail){
            px(q, x - cam - .5, y + oy, s + 1, 1, "#4a0a16");
            px(q, x - cam, y + oy, s, 1, "#b01c30");
        }

        drawHammer(q, cam, oy);

        if(!S.lie)drawHero(q, cam, oy);

        light(q, cam, W, H, oy);
        glow(q, 259 - cam, 86 + oy, 34, "#ff8a3c", .3 + Math.sin(t * 10) * .05);

        if(S.flare){
            const k = clamp(S.flare - 1, 0, 1);

            glow(q, 259 - cam, 80 + oy, 60 + k * 170, "#ffd060", 1);
            glow(q, 259 - cam, 80 + oy, 30 + k * 80, "#ffffff", 1);
        }

        glow(q, 338 - cam + sw, 27 + oy, 15, "#ffd890", .5);
        drawGem(q, cam, oy, t);
    }

    /* эпилог: сердце Пожирателя — тот самый ингредиент */
    function drawGem(q, cam, oy, t){
        const g = S.gem;

        if(!g)return;

        glow(q, g.x - cam, FLOOR + 3 + oy, 40, "#ff9a3c", .16);
        window.ArtsBackDuel?.heartAt(q, g.x - cam, g.y + oy + Math.sin(t * 1.9) * .4, t, g.k || 1, S.held === "chest" ? .1 : .26);
    }

    function drawHammer(q, cam, oy){
        if(!S.hammer)return;

        /* молот выпал из рук и лёг на бок */
        const k = Math.min(1, S.hammer / .3);

        q.save();
        q.translate(SMITH - 15 - cam, FLOOR - 9 * (1 - k * k) + oy);
        q.rotate(k * 1.5 - 1.5);
        px(q, -1, -3, 11, 4, "#120a14");
        px(q, 0, -2, 9, 2, "#8f5a32");
        px(q, 8, -5, 6, 8, "#120a14");
        px(q, 9, -4, 4, 6, "#8ea0b8");
        px(q, 9, -4, 4, 1, "#e0ecf6");
        q.restore();
    }

    /* счёт за лечение: разворачивается с прилавка прямо к ногам рыцаря */
    function drawBill(q, cam, oy){
        const k = S.bill;

        if(k <= 0)return;

        const x = 301 - cam, y = FLOOR - 9 + oy;
        const drop = Math.min(1, k * 2.2), roll = clamp(k * 2.2 - 1, 0, 1);
        const h = 11 * drop;

        px(q, x - 1, y - 4, 13, h + 4, "#2a1a1c");
        px(q, x, y - 4, 11, h + 3, "#f2e2ba");
        px(q, x, y - 4, 2, h + 3, "#fff6d8");

        for(let i = 0; i < h / 3 - 1; i++)px(q, x + 2, y - 1 + i * 3, 4 + noise(i, 3) * 4, 1, i % 4 === 3 ? "#b8343c" : "#7a6448");

        const len = roll * 17;

        if(roll > 0){
            px(q, x - len, y + 7, len + 11, 5, "#2a1a1c");
            px(q, x - len, y + 8, len + 11, 3, "#f2e2ba");
            for(let i = 0; i < len / 3; i++)px(q, x - len + i * 3 + 2, y + 9, 2, 1, i % 4 === 3 ? "#b8343c" : "#7a6448");
        }

        const ex = x + (roll > 0 ? -len - 1 : 5), ey = y + (roll > 0 ? 8 : h - 2);

        px(q, ex - 3, ey - 3, 7, 7, "#2a1a1c");
        px(q, ex - 2, ey - 2, 5, 5, "#fff6d8");
        px(q, ex - 1, ey - 1, 3, 3, "#c4a878");
        px(q, ex, ey, 1, 1, "#2a1a1c");
    }

    /* ============================================================
       ВОСПОМИНАНИЕ И КАРТА — поверх сцены, в полном разрешении
       ============================================================ */

    let past = null;

    function drawPast(q, k){
        if(k <= 0)return;

        const w = 236, h = 104;

        if(!past){
            past = {art:layer(118, 52), smith:new Smith()};
            past.smith.set("ask");
            past.hero = new mood.Puppet(0, 0, {sword:0, aloft:true});
            past.hero.mood.sword = "none";
            past.hero.eyes("closed");
        }

        const s = past.art, t = S.time;

        past.smith.update(1 / 60);
        past.smith.talk = 0;
        past.hero.update(1 / 60);

        for(let y = 0; y < 52; y++)px(s, 0, y, 118, 1, y < 14 ? "#10162e" : y < 26 ? "#18213f" : "#213052");
        for(let i = 0; i < 9; i++){
            const x = i * 15 - 3, H = 17 + noise(i, 8) * 16;

            px(s, x + 5, 40 - H, 2, H, "#0c1022");
            for(let j = 0; j < H - 5; j++)px(s, x + 6 - j * .32, 40 - H + j, j * .64 + 1, 1, "#121a34");
        }

        px(s, 0, 39, 118, 13, "#1a2a30");
        for(let i = 0; i < 40; i++)px(s, i * 3, 38 + noise(i, 1) * 2, 1, 3, "#2c4440");
        px(s, 24, 45, 40, 2, "#2c4a62");

        /* рыцарь без сознания, меч рядом */
        s.save();
        s.translate(56, 44);
        s.rotate(-Math.PI / 2);
        past.hero.draw(s, 0, -4);
        s.restore();
        px(s, 60, 47, 22, 1, "#b8d4ea");
        px(s, 62, 45, 1, 5, "#d9a04a");

        /* кузнец с фонарём */
        s.save();
        s.translate(92 - soft(clamp(S.pastT * .5, 0, 1)) * 8, 50);
        past.smith.draw(s, 0, 0);
        s.restore();
        glow(s, 74, 33, 26, "#ffb45a", .38);
        px(s, 73, 35, 4, 5, "#1a1018");
        px(s, 74, 36, 2, 3, "#ffe6a0");

        for(let i = 0; i < 46; i++){
            const r = (t * 1.9 + noise(i, 5)) % 1;

            s.globalAlpha = .5;
            px(s, noise(i, 6) * 130 - r * 10, r * 56 - 4, 1, 4, "#8fb0d8");
        }

        s.globalAlpha = 1;

        const x = Math.round(Math.max(12, VW / 2 - 240)), y = Math.round(14 - (1 - soft(k)) * (h + 30));

        px(q, x - 5, y - 5, w + 10, h + 10, "#05060f");
        px(q, x - 4, y - 4, w + 8, h + 8, "#d9a75c");
        px(q, x - 3, y - 3, w + 6, h + 6, "#5a3a24");
        px(q, x - 1, y - 1, w + 2, h + 2, "#05060f");
        q.drawImage(s.canvas, x, y, w, h);

        /* виньетка памяти */
        q.save();
        q.globalAlpha = .4;
        q.fillStyle = "#0a1026";

        for(let i = 0; i < 5; i++){
            q.fillRect(x, y, w, 4 - i + 1);
            q.fillRect(x, y + h - 5 + i, w, 5 - i);
            q.fillRect(x, y, 5 - i, h);
            q.fillRect(x + w - 5 + i, y, 5 - i, h);
        }

        q.restore();
    }

    const LANDS = [
        {name:"ЛАВОВОЕ", x:64, y:66, col:"#ff7a3c"},
        {name:"НАВОДНОЕ", x:118, y:38, col:"#5fc8f0"},
        {name:"КОСМИЧЕСКОЕ", x:172, y:70, col:"#c07aff"},
        {name:"КОРОЛЕВСТВО СОЛНЦА", x:232, y:44, col:"#ffd35a"}
    ];

    function landIcon(q, i, x, y, t){
        if(i === 0){
            for(let j = 0; j < 15; j++)px(q, x - 3 - j * .8, y - 8 + j, 7 + j * 1.6, 1, j % 4 ? "#5a2c2c" : "#7a3c34");
            px(q, x - 3, y - 9, 7, 2, "#ffcf5a");
            px(q, x - 1, y - 7, 2, 9, "#ff7a2c");
            px(q, x + 2, y - 7, 2, 13, "#ff5a24");
            for(let j = 0; j < 5; j++){
                const k = (t * .8 + j / 5) % 1;

                q.globalAlpha = 1 - k;
                px(q, x + Math.sin(j * 5 + k * 4) * 5, y - 10 - k * 11, 2, 2, j % 2 ? "#ffb03c" : "#8a5a54");
            }

            q.globalAlpha = 1;
        }

        if(i === 1){
            px(q, x - 5, y - 10, 10, 14, "#33688c");
            px(q, x - 5, y - 10, 3, 14, "#5c98ba");
            for(let j = 0; j < 7; j++)px(q, x - j, y - 17 + j, j * 2 + 1, 1, "#d8f4ff");
            px(q, x - 1, y - 4, 3, 4, "#ffe08a");
            for(let r = 0; r < 3; r++)for(let j = 0; j < 15; j++)px(q, x - 15 + j * 2, y + 4 + r * 3 + Math.sin(t * 3 + j * .8 + r) * 1.2, 2, 2, r ? "#3c94c4" : "#a4e8ff");
        }

        if(i === 2){
            for(let j = 0; j < 9; j++)px(q, x - 16 + noise(j, 2) * 32, y - 14 + noise(j, 3) * 26, 1, 1, Math.sin(t * 5 + j) > 0 ? "#ffffff" : "#9a6ae0");
            for(let j = -7; j <= 7; j++){
                const w = Math.sqrt(49 - j * j);

                px(q, x - w, y + j - 1, w * 2, 1, j < -2 ? "#c890ff" : j < 3 ? "#8a4ad4" : "#5a2a9c");
            }

            for(let j = 0; j < 30; j++){
                const a = j / 30 * TAU;

                if(Math.sin(a) < -.1 && Math.abs(Math.cos(a)) < .5)continue;

                px(q, x + Math.cos(a) * 14, y - 1 + Math.sin(a) * 4 - Math.cos(a) * 3, 2, 1, "#ffd9a0");
            }
        }

        if(i === 3){
            for(let j = 0; j < 16; j++){
                const a = j / 16 * TAU + t * .5, l = j % 2 ? 19 : 15;

                for(let r = 11; r < l; r++)px(q, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, j % 2 ? "#e07a24" : "#ffb43c");
            }

            for(let j = -9; j <= 9; j++){
                const w = Math.sqrt(81 - j * j);

                px(q, x - w, y + j, w * 2, 1, j < -3 ? "#fff6c0" : j < 4 ? "#ffd85a" : "#f0a030");
            }

            /* корона */
            px(q, x - 5, y, 11, 4, "#a4502a");
            for(const d of [-5, 0, 5])px(q, x + d - (d > 0 ? 1 : 0), y - 5, 2, 6, "#a4502a");
        }
    }

    function drawMap(q, k){
        if(k <= 0)return;

        const w = 274, h = 116;
        const open = soft(k), W = Math.round(w * open);
        const X = Math.round(Math.max(12, VW / 2 - 246));
        const x = X, y = 16;
        const t = S.time;

        q.save();
        px(q, x - 3, y - 2, W + 6, h + 4, "#1a0e10");
        px(q, x - 2, y - 1, W + 4, h + 2, "#7a5230");
        px(q, x, y, W, h, "#dcb67e");
        q.beginPath();
        q.rect(x, y, W, h);
        q.clip();

        for(let i = 0; i < 150; i++)px(q, X + noise(i, 1) * w, y + noise(i, 2) * h, 2 + noise(i, 3) * 7, 1, noise(i, 4) > .5 ? "#cda46c" : "#e6c592");
        for(let i = 0; i < 26; i++){
            const a = X + noise(i, 7) * w, b = y + 8 + noise(i, 8) * (h - 20);

            px(q, a, b, 5, 1, "#b8895a");
            px(q, a + 1, b - 1, 3, 1, "#b8895a");
            px(q, a + 2, b - 2, 1, 1, "#b8895a");
        }

        px(q, X, y, w, 5, "#c0925a");
        px(q, X, y + h - 5, w, 5, "#c0925a");

        /* дом кузнеца — начало пути */
        px(q, X + 18, y + 62, 14, 10, "#7a4c30");
        for(let i = 0; i < 7; i++)px(q, X + 24 - i, y + 55 + i, i * 2 + 2, 1, "#a4343c");
        px(q, X + 23, y + 66, 4, 6, "#ffd36a");

        const path = [[22, 72], [64, 66], [118, 38], [172, 70], [232, 44]];

        for(let i = 0; i < 4; i++){
            if(S.lands[i] === undefined && !(i === 3 && S.lands[3] !== undefined))continue;
            if(i === 3 && S.lands[2] === undefined)continue;

            for(let j = 0; j <= 12; j++){
                if(j % 2)continue;

                const u = j / 12;

                px(q, X + path[i][0] + (path[i + 1][0] - path[i][0]) * u, y + path[i][1] + 14 + (path[i + 1][1] - path[i][1]) * u + Math.sin(u * Math.PI) * 6, 3, 2, "#a4343c");
            }
        }

        LANDS.forEach((land, i) => {
            const at = S.lands[i];

            if(at === undefined)return;

            const p = clamp((t - at) / .32, 0, 1);
            const z = p < 1 ? 1 + Math.sin(p * Math.PI) * .45 : 1;

            glow(q, X + land.x, y + land.y, 34, land.col, .3 + (1 - p) * .6);
            q.save();
            q.translate(X + land.x, y + land.y);
            q.scale(p * z, p * z);
            landIcon(q, i, 0, 0, t);
            q.restore();
            q.font = "bold 7px monospace";
            q.textAlign = "center";
            q.textBaseline = "top";
            q.globalAlpha = p;
            q.fillStyle = "#5a2a20";
            q.fillText(land.name, X + clamp(land.x, 30, w - 44), y + land.y + 21);
            q.globalAlpha = 1;
        });

        q.restore();

        /* валики свитка */
        for(const a of [x - 5, x + W - 1]){
            px(q, a, y - 6, 7, h + 12, "#1a0e10");
            px(q, a + 1, y - 5, 5, h + 10, "#94602f");
            px(q, a + 1, y - 5, 2, h + 10, "#d09a58");
            px(q, a, y - 8, 7, 4, "#d9a04a");
            px(q, a, y + h + 4, 7, 4, "#d9a04a");
        }
    }

    /* ============================================================
       ДОРОГА К ЗАМКУ
       ============================================================ */

    let road = null;

    function silhouette(q, x, y, s, col, lit){
        const tower = (X, w, h, spire) => {
            px(q, x + X * s - w * s / 2, y - h * s, w * s, h * s, col);
            if(spire)for(let i = 0; i < w * s * 1.5; i++)px(q, x + X * s - i * .36, y - h * s - w * s * 1.5 + i, i * .72 + 1, 1, col);
            else for(let i = 0; i < w * s; i += 4)px(q, x + X * s - w * s / 2 + i, y - h * s - 2, 2, 2, col);
            for(let j = 0; j < h * s - 8; j += 7)for(let i = 2; i < w * s - 2; i += 4)if(noise(X + i, j) > .62)px(q, x + X * s - w * s / 2 + i, y - h * s + 5 + j, 1, 2, lit);
        };

        tower(-27, 10, 34, true);
        tower(27, 11, 38, true);
        tower(-15, 11, 50, true);
        tower(16, 12, 58, true);
        tower(1, 15, 78, true);
        tower(0, 48, 28, false);
    }

    function buildRoad(W){
        const q = layer(W + 120, 144);
        const bands = ["#241a4a", "#33205a", "#4a2868", "#6c3274", "#94407a", "#c25474", "#e8745e", "#fb9a58", "#ffc06a", "#ffe09a"];

        for(let y = 0; y < 100; y++){
            const v = y / 100 * 9 + (noise(y, 3) - .5) * .5;

            px(q, 0, y, W + 120, 1, bands[clamp(Math.floor(v), 0, 9)]);
        }

        for(let i = 0; i < 40; i++)px(q, noise(i, 1) * (W + 120), noise(i, 2) * 34, 1, 1, noise(i, 3) > .5 ? "#e8d8ff" : "#a890d8");

        return q.canvas;
    }

    function hills(q, W, seed, base, amp, col, top, shift){
        for(let x = 0; x < W; x++){
            const u = x + shift;
            const h = base + Math.sin(u * .021 + seed) * amp + Math.sin(u * .053 + seed * 2) * amp * .4 + Math.sin(u * .19 + seed) * 1.2;

            px(q, x, h, 1, 144 - h, col);
            px(q, x, h, 1, 1, top);
        }
    }

    function outside(q, W, H){
        const t = S.time, oy = H - 144, cam = S.cam;

        if(!road || road.width !== W + 120)road = buildRoad(W);

        px(q, 0, 0, W, H, "#241a4a");
        q.save();
        q.translate(0, oy);
        q.drawImage(road, -cam * .05, 0);

        /* солнце встаёт прямо за замком */
        const sun = S.solar === undefined ? 1 : S.solar;
        const sx = W * (S.solar === undefined ? .73 : .56) - cam * .08, sy = S.solar === undefined ? 82 - S.rise * 7 : 88 - sun * 46, sr = S.solar === undefined ? 20 : 24;

        for(let i = 0; i < 14; i++){
            const a = i / 14 * TAU + t * .05;

            q.globalAlpha = .1 * sun + (S.solar === undefined ? 0 : sun * .06);
            q.fillStyle = "#fff0b0";
            q.beginPath();
            q.moveTo(sx, sy);
            q.lineTo(sx + Math.cos(a - .07) * 170, sy + Math.sin(a - .07) * 170);
            q.lineTo(sx + Math.cos(a + .07) * 170, sy + Math.sin(a + .07) * 170);
            q.fill();
        }

        q.globalAlpha = 1;
        glow(q, sx, sy, 70 + (S.solar === undefined ? 0 : sun * 60), "#ffb45a", .6 * sun);

        for(let j = -sr; j <= sr; j++){
            const w = Math.sqrt(sr * sr - j * j);

            if(sun > .15)px(q, sx - w, sy + j, w * 2, 1, j < -6 ? "#fffbe0" : j < 6 ? "#ffeaa0" : "#ffcf6a");
            /* остывшее солнце: бурый уголь с тлеющей кромкой */
            else px(q, sx - w, sy + j, w * 2, 1, j < -16 ? "#a4503c" : j < 0 ? "#5a2a3c" : "#3c1c34");
        }

        for(let i = 0; i < 5; i++){
            const x = ((i * 71 + t * (2 + i % 2)) % (W + 80)) - 40, y = 20 + i * 11;

            px(q, x, y, 34, 2, "#f08a7a55");
            px(q, x + 6, y - 2, 20, 2, "#ffb48a66");
        }

        hills(q, W, 1.2, 84, 7, "#8a4474", "#e07a72", cam * .12);
        silhouette(q, W * .73 - cam * .08 - 4, 92, .92, "#3a1f52", "#ffd36a");
        hills(q, W, 4.4, 94, 5, "#54306a", "#a4507a", cam * .3);

        for(let i = 0; i < 17; i++){
            const x = ((i * 31 - cam * .5) % (W + 60) + W + 60) % (W + 60) - 30, h = 16 + noise(i, 5) * 15;

            px(q, x, 106 - h, 2, h, "#24163c");
            for(let j = 0; j < h - 4; j++)px(q, x + 1 - j * .3 - (j % 4) * .4, 104 - h + j, j * .6 + (j % 4) * .8 + 1, 1, "#2e1c4a");
        }

        /* дорога */
        px(q, 0, FLOOR, W, 44, "#3a2342");
        for(let x = 0; x < W; x++){
            const u = x + cam;

            px(q, x, FLOOR - 1 + Math.sin(u * .3) * .6, 1, 2, "#e88a62");
            if(noise(Math.floor(u), 3) > .6)px(q, x, FLOOR - 3 - noise(Math.floor(u), 5) * 2, 1, 4, "#7a4a5a");
        }

        for(let i = 0; i < 60; i++){
            const x = ((i * 17.3 - cam) % (W + 20) + W + 20) % (W + 20) - 10;

            px(q, x, FLOOR + 5 + noise(i, 4) * 32, 3 + noise(i, 6) * 7, 2, i % 2 ? "#543250" : "#6a3f56");
        }

        /* кузница */
        const x = 22 - cam;

        px(q, x, 60, 62, 45, "#160c1c");
        for(let i = 0; i < 5; i++)plank(q, x + 1, 61 + i * 9, 60, 9, i % 2 ? "#5c3a3c" : "#664244", "#3c2430", "#8a5a50", i);
        for(let i = 0; i < 26; i++)px(q, x - 6 + i * .5, 61 - i, 74 - i, 1, i % 4 === 3 ? "#4a1a30" : i % 2 ? "#8a2e40" : "#a03a46");
        px(q, x + 44, 22, 9, 20, "#3a2a3c");
        px(q, x + 43, 21, 11, 3, "#6a5068");

        for(let i = 0; i < 9; i++){
            const k = (t * .16 + i / 9) % 1;

            q.globalAlpha = (1 - k) * .5;

            const r = 2 + k * 8;

            px(q, x + 48 + Math.sin(k * 5 + i) * 5 + k * 22 - r / 2, 18 - k * 34 - r / 2, r, r, "#d8a8b0");
        }

        q.globalAlpha = 1;
        px(q, x + 34, 72, 20, 33, "#160c1c");
        px(q, x + 35, 73, 18, 32, "#ffc46a");
        px(q, x + 38, 73, 12, 32, "#ffe6a4");
        px(q, x + 7, 72, 18, 15, "#160c1c");
        px(q, x + 8, 73, 16, 13, "#ffb85a");
        px(q, x + 15, 73, 2, 13, "#5c3a3c");
        px(q, x + 8, 79, 16, 1, "#5c3a3c");
        glow(q, x + 44, 92, 34, "#ff9a4a", .5);

        /* вывеска качается */
        const sw = Math.sin(t * 1.7) * .12;

        px(q, x + 60, 62, 16, 2, "#160c1c");
        q.save();
        q.translate(x + 69, 64);
        q.rotate(sw);
        px(q, -7, 2, 15, 11, "#160c1c");
        px(q, -6, 3, 13, 9, "#8a5a36");
        px(q, -4, 6, 9, 2, "#d8e4f0");
        px(q, -1, 8, 3, 3, "#d8e4f0");
        q.restore();

        /* вдвоём у порога */
        if(S.pair){
            q.save();
            q.translate(S.pair - cam, FLOOR + 1);
            S.smith.draw(q, 0, 0);
            q.restore();
        }

        /* кузнец машет из дверей */
        if(S.wave){
            q.save();
            q.translate(x + 44, FLOOR + 1);
            S.smith.draw(q, 0, 0);
            q.restore();
        }

        drawHero(q, cam, 0);

        if(S.solar !== undefined && sun < 1){
            /* предрассветная мгла отступает */
            q.save();
            q.globalCompositeOperation = "multiply";
            q.globalAlpha = (1 - sun) * .8;
            q.fillStyle = "#34346e";
            q.fillRect(0, -60, W, 210);
            q.restore();
            glow(q, x + 44, 92, 44, "#ff9a4a", .6);
        }

        if(S.beam > 0){
            /* огонь уходит в небо и загибается к солнцу */
            const bx = x + 48, by = 20, n = 46;

            for(let i = Math.floor(n * S.wake); i < n * S.beam; i++){
                const u = i / n, X = bx + (sx - bx) * u * u, Y = by + (sy - by) * u - Math.sin(u * Math.PI) * 26, r = 9 - u * 4 + Math.sin(t * 22 - i) * 1.4;

                glow(q, X, Y, r * 2.4, "#ffb040", .5);
                glow(q, X, Y, r, "#fff4c8", .8);
            }
        }

        /* утренний отсвет */
        q.save();
        q.globalCompositeOperation = "soft-light";
        q.globalAlpha = .5;
        q.fillStyle = "#ffb46a";
        q.fillRect(0, 0, W, 144);
        q.restore();
        q.restore();
    }

    /* ============================================================
       СЦЕНАРИЙ
       ============================================================ */

    function fx(...a){
        try{
            sound(...a);
        }catch(error){}
    }

    const wait = T.wait, tween = T.tween, now = T.now;

    function walk(to, speed){
        return dt => {
            const h = S.hero, d = to - h.x;

            h.face = d < 0 ? -1 : 1;
            h.angle = h.face > 0 ? .12 : Math.PI - .12;

            const step = Math.min(Math.abs(d), (speed || 44) * dt);

            h.x += Math.sign(d) * step;

            const s = Math.floor(h.phase / Math.PI);

            if(s !== S.foot){
                S.foot = s;
                fx(S.place === "road" ? 150 : 190, .05, "triangle", .008, 90);
            }

            return Math.abs(d) < .6;
        };
    }

    function* script(){
        const h = S.hero, smith = S.smith;

        T.setCine(1);

        /* темнота, где-то стучит молот */
        yield wait(1.9);
        yield tween(.55, k => { S.lids = 1 - soft(k) * .34; });
        yield tween(.3, k => { S.lids = .66 + soft(k) * .34; });
        yield wait(.35);
        yield tween(1.1, k => { S.lids = 1 - soft(k); });
        yield wait(.9);
        h.eyes("sleepy");
        yield wait(.8);
        h.eyes("");
        yield wait(.7);

        /* садится, одеяло сползает */
        fx(240, .14, "triangle", .012, 180);
        yield tween(.55, k => {
            const e = soft(k);

            S.rot = 1 - e;
            S.sheet = e;
            h.x = 60 - 4 * e;
            h.y = FLOOR - 12 + (-1) * e;
        });
        S.lie = false;
        S.rot = 0;
        h.aloft = false;
        h.act("sit", {k:1});
        h.eyes("wide", "?");
        yield wait(.5);
        h.face = -1;
        yield wait(.55);
        h.face = 1;
        yield wait(.6);
        h.act("helmet", {k:1});
        h.eyes("");
        yield wait(1.4);

        /* спрыгивает на пол */
        h.act("");
        h.mood.act = "";
        yield tween(.38, k => {
            h.x = 56 + 32 * k;
            h.y = FLOOR - 13 * (1 - k) - Math.sin(k * Math.PI) * 11;
        });
        h.y = FLOOR;
        fx(130, .1, "square", .012, 70);
        yield wait(.25);
        yield walk(97);
        h.act("reach");
        yield wait(.35);
        S.swordHere = false;
        h.mood.sword = "";
        fx(900, .16, "triangle", .018, 1500);
        yield wait(.3);
        h.act("");
        yield wait(.35);

        /* на стук молота */
        S.follow = true;
        yield walk(188);
        S.catAwake = true;
        h.eyes("happy");
        yield wait(.8);
        S.catAwake = false;
        h.eyes("");
        yield walk(281);
        yield wait(.75);

        smith.set("lean");
        fx(420, .12, "triangle", .014, 300);
        yield wait(.55);

        const talk = (text, o) => T.say("КУЗНЕЦ", text, o);

        smith.set("hello");
        yield talk("О, ты уже проснулся? Ну что, голова не болит?");
        smith.set("lean");
        yield* startle(h, 18);

        smith.set("ask");
        yield talk("Полагаю, ты удивлён, да? Уверен, у тебя лишь один вопрос: что ты здесь делаешь?");
        smith.set("cross");
        h.eyes("");
        h.act("nod", {restart:true, k:1});
        yield wait(.28);
        fx(300, .06, "triangle", .01, 240);
        yield wait(.85);
        fx(300, .06, "triangle", .01, 240);
        yield wait(.55);
        h.act("");

        smith.set("proud");
        S.pastOn = true;
        S.pastT = 0;
        yield talk("Я увидел тебя лежащим на земле, без сознания. Я тебя подобрал и вылечил с помощью своих зелий…");
        S.pastOn = false;
        h.act("point");
        h.eyes("wide", "?");
        yield wait(1.25);

        smith.set("stern");
        fx(170, .16, "square", .03, 60);
        S.kick = 1;
        S.billOn = true;
        yield talk("…но не думай, что тебе их не придётся отрабатывать!", {pitch:88});
        h.act("flail", {restart:true});
        h.eyes("shock", "#");
        fx(700, .3, "square", .012, 300);
        yield wait(2);
        h.act("point");
        h.eyes("sad");
        yield wait(.8);
        h.act("");

        smith.set("point");
        S.mapOn = true;
        fx(520, .22, "triangle", .014, 760);
        yield wait(.45);
        S.lands[3] = S.time;
        fx(660, .4, "sine", .03, 1320);
        h.eyes("wide");
        yield talk("Ты должен отправиться к Королевству Солнца и раздобыть мой ингредиент…");

        const list = "…попутно попав в Лавовое королевство, Наводное и Космическое королевство.";

        S.cue = [["Лавовое", 0, 180], ["Наводное", 1, 420], ["Космическое", 2, 300]].map(([w, i, f]) => ({at:list.indexOf(w) + 3, i, f}));
        yield talk(list);
        S.cue = null;

        /* до рыцаря дошло */
        h.eyes("shock");
        S.shock = .001;
        S.mapOn = false;
        fx(95, .7, "sawtooth", .04, 40);
        yield tween(.22, k => { S.zoom = 2 + soft(k) * 2; });
        yield wait(1.5);
        yield tween(.3, k => { S.zoom = 4 - soft(k) * 2; S.shock = Math.max(0, .9 - k); });
        S.shock = 0;
        S.billOn = false;

        smith.set("laugh");
        for(let i = 0; i < 4; i++)fx(140 - i * 8, .1, "square", .012, 100);
        yield talk("Ну, чего застыл? Замок — вон там!", {speed:30});
        smith.set("point");
        h.act("slump");
        h.eyes("sad", "...");
        yield wait(1.5);
        h.act("");
        h.eyes("");
        yield wait(.3);

        /* за дверь */
        yield walk(372);
        fx(110, .3, "sawtooth", .012, 190);
        yield tween(.5, k => { S.door = soft(k); });
        yield walk(407, 34);
        yield tween(.6, k => { S.white = soft(k); });

        /* дорога */
        S.place = "road";
        S.cam = 0;
        S.follow = false;
        h.x = 66;
        h.y = FLOOR;
        smith.set("hello");
        S.wave = true;
        S.door = 0;
        S.panRoad = true;
        yield tween(.7, k => { S.white = 1 - soft(k); });
        yield walk(118, 26);
        h.eyes("wide");
        yield wait(.9);
        S.title = .001;
        h.eyes("");
        yield wait(.4);
        yield walk(214, 25);
        yield tween(1, (k, dt) => {
            S.black = soft(k);
            walk(260, 25)(dt);
        });
    }

    /* ---------- эпилог: сердце, руки, выбор ---------- */

    /* удивление: резкий отскок назад, глаза на пол-лица, «!» над головой */
    function* startle(h, back){
        const from = h.x;

        h.act("startle", {restart:true, k:1});
        h.eyes("shock", "!");
        fx(620, .16, "square", .02, 980);
        fx(1500, .1, "triangle", .016, 2300);
        S.kick = .8;
        yield tween(.42, k => { h.x = from - h.face * back * soft(k); });
        fx(120, .08, "square", .02, 60);
        yield wait(1.15);
        h.act("");
        h.eyes("wide");
        yield wait(.35);
        yield tween(.6, k => { h.x = from - h.face * back * (1 - soft(k)); });
        h.eyes("");
    }

    /* рыцарь входит в кузницу с сердцем в руке; с латной перчатки капает */
    function* homecoming(only){
        const E = window.ArtsBackEndings, h = S.hero, smith = S.smith;
        const talk = (text, o) => T.say("КУЗНЕЦ", text, o);

        T.setCine(1);

        T.music = "menu";
        S.gem = {x:h.x, y:FLOOR - 14, k:1};
        S.held = "hand";
        h.act("carry", {k:1});

        if(!only){
            yield tween(.9, k => { S.black = 1 - soft(k); });
            yield wait(1.1);
            fx(110, .3, "sawtooth", .012, 190);
            yield tween(.45, k => { S.door = soft(k); });
            S.bleed = true;
            yield walk(372, 34);
            yield tween(.4, k => { S.door = 1 - soft(k); });
            fx(120, .12, "square", .014, 70);
            smith.set("lean");
            S.follow = true;
            S.catAwake = true;
            yield walk(276, 36);
            h.face = 1;
            h.angle = .12;
            yield wait(.7);

            smith.set("ask");
            yield talk("Ты достал ингредиенты?");
            smith.set("lean");
            yield wait(.35);
            h.act("nod", {restart:true, k:1});
            yield wait(.3);
            fx(300, .06, "triangle", .01, 240);
            yield wait(.85);
            h.act("carry");
            yield wait(.4);

            smith.set("demand");
            yield talk("Отлично, отдавай.");
            yield wait(.5);

            /* потянулся отдать — и увидел собственную руку */
            h.eyes("wide");
            yield wait(.8);
            S.bleed = false;
            yield tween(1.1, k => { S.zoom = 2 + soft(k) * 2.4; });
            yield wait(.35);
            yield tween(.35, k => { S.black = soft(k); });
        }else{
            S.follow = true;
            S.cam = 306 - Math.ceil(VW / 2) / 2;
            h.x = 276;
            h.face = 1;
            h.angle = .12;
            smith.set("demand");
            h.update(1 / 60);
            yield wait(.1);
        }

        /* ---------- выбор ---------- */

        S.choosing = true;
        S.black = 0;
        S.zoom = 2;

        const pick = E ? yield* E.hands({from:stageArt, x:SMITH - 38 - S.view[0], y:FLOOR - 44 + S.view[1], w:104, only}) : -1;

        S.choosing = false;
        S.chosen = true;
        h.eyes("");

        if(pick < 0)yield* given(talk);
        else yield* refused(talk);
    }

    /* ---------- отдал: солнце снова горит ---------- */

    function* given(talk){
        const E = window.ArtsBackEndings, h = S.hero, smith = S.smith;

        S.white = 1;
        h.act("reach");
        smith.set("demand");
        yield tween(.7, k => { S.white = 1 - soft(k); });
        S.held = "";
        fx(660, .8, "sine", .04, 1320);

        const x0 = S.gem.x, y0 = S.gem.y;

        yield tween(.7, k => {
            const e = soft(k);

            S.gem.x = x0 + (SMITH - 13 - x0) * e;
            S.gem.y = y0 - Math.sin(e * Math.PI) * 10 + e * 1;
        });
        smith.set("take");
        h.act("");
        yield wait(.5);
        yield talk("Тёплое… Живое. Ты и правда его достал.");

        /* замечает руки */
        smith.set("lean");
        yield wait(.35);
        h.act("slump");
        h.eyes("sad", "...");
        yield talk("Погоди-ка. Руки покажи.");
        smith.set("ask");
        yield talk("Это отмоется. Не сразу — но отмоется.");
        h.act("");
        h.eyes("wide", "?");
        smith.set("point");
        yield talk("Солнце гаснет, парень. Давно уже. Кто-то должен был принести ему огня.");

        /* сердце — в горн */
        smith.set("hello");
        fx(420, .5, "sine", .03, 1100);

        const x1 = S.gem.x, y1 = S.gem.y;

        yield tween(1.1, k => {
            const e = soft(k);

            S.gem.x = x1 + (259 - x1) * e;
            S.gem.y = y1 + (88 - y1) * e - Math.sin(e * Math.PI) * 34;
        });
        S.gem = null;
        S.kick = 1;
        S.flare = 1;
        T.sfx("fire", {vol:1});
        T.sfx("choir", {vol:.9});
        smith.set("laugh");
        h.act("startle", {restart:true, k:1});
        h.eyes("stars");
        yield tween(1, k => { S.white = soft((k - .25) / .75); });

        /* луч из трубы поджигает солнце */
        S.place = "road";
        S.panRoad = false;
        S.follow = false;
        S.cam = 0;
        S.flare = 0;
        S.solar = .001;
        S.rise = 0;
        S.pair = 94;
        h.x = 118;
        h.y = FLOOR;
        h.face = 1;
        h.angle = .12;
        h.act("");
        h.eyes("");
        smith.set("cross");
        yield tween(.7, k => { S.white = 1 - soft(k); });
        yield wait(.5);
        T.sfx("charge", {vol:.7});
        yield tween(1.1, k => { S.beam = soft(k); });
        T.sfx("choir", {vol:1});
        h.eyes("wide");
        yield tween(3.6, k => {
            S.solar = Math.max(.001, soft(k));
            S.wake = soft((k - .12) / .4);
        });
        S.beam = 0;
        yield wait(.4);
        smith.set("hello");
        yield talk("Гляди-ка. Встало!");
        smith.set("cross");
        h.eyes("happy");
        h.act("sit");
        yield wait(2.4);
        yield tween(.7, k => { S.white = soft(k); });

        if(E)yield* E.clean({from:stageArt, x:Math.ceil(VW / 2) * .56 - 62, y:6, w:124});

        S.white = 1;
        yield tween(.9, k => { S.white = 1 - soft(k); });
        yield wait(1.1);

        if(E)yield* E.finale("ЧИСТЫЕ РУКИ", "и новое солнце над пятью королевствами", 1);
    }

    /* ---------- отказался: престол ---------- */

    function* refused(talk){
        const E = window.ArtsBackEndings, h = S.hero, smith = S.smith;

        S.black = 1;
        S.held = "chest";
        h.act("hide", {k:1});
        smith.set("demand");
        T.music = "quiet";
        yield tween(.5, k => { S.black = 1 - soft(k); });
        yield wait(.5);

        /* шаг назад */
        fx(150, .05, "triangle", .01, 90);
        yield tween(.45, k => { h.x = 276 - 10 * soft(k); });
        yield wait(.5);
        smith.set("shock");
        S.kick = 1;
        fx(620, .16, "square", .02, 980);
        yield wait(.55);
        yield talk("Что? Отдай мои ингредиенты!", {pitch:135, speed:44});
        smith.set("stern");
        yield wait(.7);

        /* клинок вверх — и в кузнице темнеет */
        T.sfx("heavy", {vol:.7, rate:.8});
        h.act("raise", {restart:true});
        S.focus = 31;
        yield tween(.7, k => { S.night = soft(k) * .62; S.zoom = 2 + soft(k); });
        T.sfx("parry", {vol:.8, rate:.7});
        S.glint = .001;
        S.kick = .6;
        yield wait(.25);
        smith.set("fear");
        T.sfx("clang", {vol:.5, rate:.7});
        S.hammer = .001;
        yield wait(1.2);
        yield talk("С-стой… Я же сам тебя выходил!", {pitch:150, speed:30});
        yield wait(.3);

        /* шаг вперёд — и кузнец всё понимает */
        fx(90, .16, "square", .02, 50);
        yield tween(.5, k => { h.x = 266 + 12 * soft(k); });
        S.kick = .4;
        yield wait(.9);
        smith.set("yield");
        yield wait(1);
        yield talk("…Бери. Мне тебя не остановить.", {pitch:84, speed:20});
        yield wait(.4);

        /* горн гаснет, остаются глаза */
        T.sfx("titan", {vol:.6, rate:.7});
        yield tween(1.3, k => { S.night = .62 + soft(k) * .38; });
        yield wait(.8);
        T.sfx("heart", {vol:1, rate:.7});
        S.crush = .001;
        yield tween(1.1, k => { S.crush = Math.max(.001, k); });
        T.sfx("shatter", {vol:.9, rate:.7});
        S.white = 1;
        yield wait(.12);
        S.white = 0;
        S.black = 1;
        S.gem = null;
        yield wait(.6);

        if(E)yield* E.throne(h.sword);
    }

    function update(dt){
        const h = S.hero, W = Math.ceil(VW / 2);

        S.time += dt;
        S.pastT += dt;
        if(window.ArtsBackEndings)window.ArtsBackEndings.update(dt);
        h.update(dt);

        if(S.held && S.gem){
            /* на вытянутой ладони или прижато к груди */
            S.gem.x = h.x + h.face * (S.held === "hand" ? 10.5 : 5);
            S.gem.y = FLOOR - (S.held === "hand" ? 14.5 : 10);
        }

        if(S.flare)S.flare += dt;
        if(S.glint)S.glint = S.glint + dt < .5 ? S.glint + dt : 0;
        if(S.hammer)S.hammer += dt;

        /* след на половицах */
        if(S.bleed && S.held && (S.owe = (S.owe || 0) + dt) > .16){
            S.owe = noise(S.time, 1) * .09;
            S.trail.push([h.x + h.face * (6 + noise(S.time, 2) * 5), FLOOR + 1 + noise(S.time, 3) * 7, noise(S.time, 4) > .6 ? 2 : 1]);
        }
        S.smith.talk = T.line ? (T.line.shown < T.line.text.length ? 1 : 0) : 0;
        /* провожает рыцаря взглядом */
        S.smith.face = S.place === "room" && h.x > SMITH + 4 ? 1 : -1;
        S.smith.update(dt);
        S.kick = Math.max(0, S.kick - dt * 3);
        S.rise = Math.min(1, S.rise + dt * (S.place === "road" ? .12 : 0));

        if(S.smith.spark){
            const near = S.place === "room" ? clamp(1.1 - Math.abs(S.hero.x - 330) / 330, .25, 1) : 0;

            fx(1180, .13, "triangle", .024 * near, 640);
            fx(2300, .06, "square", .006 * near, 1500);

            for(let i = 0; i < 11; i++)S.sparks.push({x:SMITH - 14, y:FLOOR - 13, vx:(noise(S.time, i) - .5) * 110, vy:-30 - noise(i, S.time) * 70, life:.25 + noise(i, 3) * .35});
        }

        for(const s of S.sparks){
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy += 210 * dt;
            s.life -= dt;
        }

        S.sparks = S.sparks.filter(s => s.life > 0);
        S.past = clamp(S.past + (S.pastOn ? dt * 2.4 : -dt * 3), 0, 1);
        S.map = clamp(S.map + (S.mapOn ? dt * 2.6 : -dt * 4), 0, 1);
        S.bill = clamp(S.bill + (S.billOn ? dt * 1.5 : -dt * 3), 0, 1);

        if(S.title)S.title += dt;

        if(S.cue && T.line){
            for(const q of S.cue)if(!q.done && T.line.shown >= q.at){
                q.done = true;
                S.lands[q.i] = S.time;
                S.kick = .5;
                fx(q.f, .35, q.i === 0 ? "sawtooth" : "sine", .028, q.f * 1.8);
            }
        }

        /* камера: сначала на кровати, потом за рыцарем, у прилавка — на обоих */
        if(S.place === "room"){
            const goal = !S.follow ? (S.gem || S.black ? ROOM : 0) : h.x > 230 ? 306 - W / 2 : h.x - W / 2 + 22;

            S.cam += (clamp(goal, 0, Math.max(0, ROOM - W)) - S.cam) * (1 - Math.exp(-dt * 2.6));
        }else if(S.panRoad){
            S.cam += (clamp(h.x - W * .36, 0, 200) - S.cam) * (1 - Math.exp(-dt * 1.4));
        }
    }

    function draw(q){
        const E = window.ArtsBackEndings;

        /* пока идёт «от первого лица» или престол, комната не нужна */
        if(E && E.active){
            E.draw(q);

            return;
        }

        const [s, W, H] = stage();
        const t = S.time;

        if(S.place === "room")room(s, W, H);
        else outside(s, W, H);

        /* шок: весь мир темнеет, остаётся только рыцарь */
        if(S.shock > 0 && S.view){
            s.globalAlpha = Math.min(.9, S.shock * 900);
            px(s, 0, 0, W, H, "#160a26");
            s.globalAlpha = 1;

            const hx = S.hero.x - S.view[0], hy = S.hero.y - 13 + S.view[1];

            for(let i = 0; i < 40; i++){
                const a = i / 40 * TAU + noise(i, Math.floor(t * 12)) * .15, r = 26 + noise(i, Math.floor(t * 12) + 9) * 16;

                for(let j = 0; j < 40; j += 1)px(s, hx + Math.cos(a) * (r + j), hy + Math.sin(a) * (r + j) * .8, 1, 1, i % 2 ? "#b89ae8" : "#fff2ff");
            }

            drawHero(s, S.view[0], S.view[1]);
        }

        if(S.night > 0 && S.view){
            const n = S.night, hx = S.hero.x - S.view[0], hy = S.hero.y + S.view[1], c = S.crush || 0;

            s.globalAlpha = n;
            px(s, 0, 0, W, H, "#07030f");
            s.globalAlpha = 1;

            /* из темноты видно только его: лиловый свет сердца */
            const lone = clamp((1 - n) / .3, 0, 1);

            glow(s, hx, hy - 12, 60 + c * 60, "#a03cff", .4 * lone + c * .7);

            if(lone > 0){
                s.globalAlpha = lone;
                glow(s, SMITH - S.view[0], FLOOR - 12 + S.view[1], 34, "#ff8a4a", .22);
                S.smith.draw(s, SMITH - S.view[0], FLOOR + 1 + S.view[1]);
                drawHammer(s, S.view[0], S.view[1]);
                drawHero(s, S.view[0], S.view[1]);
                s.globalAlpha = 1;
                if(S.gem)drawGem(s, S.view[0], S.view[1], t);
            }else{
                for(const [a, w1] of [[1.5, 2], [6, 2]]){
                    px(s, hx + a, hy - 17.5, w1, 4, "#ffd84a");
                    px(s, hx + a, hy - 17.5, w1, 1, "#fff6c0");
                }

                glow(s, hx + 5, hy - 16, 16, "#ffcf40", .5);

                if(c > 0 && S.gem){
                    glow(s, S.gem.x - S.view[0], S.gem.y + S.view[1], 20 + c * 90, "#ffcf70", c);
                    glow(s, S.gem.x - S.view[0], S.gem.y + S.view[1], 10 + c * 40, "#ffffff", c);
                }
            }

            if(S.glint){
                /* блик бежит по клинку */
                const k = S.glint / .5, x = hx + 11 + k * 12, y = hy - 21 - k * 21, l = Math.sin(k * Math.PI) * 14;

                glow(s, x, y, l * 2, "#ffffff", .9);
                px(s, x - l, y, l * 2, 1, "#ffffff");
                px(s, x, y - l, 1, l * 2, "#ffffff");
            }
        }

        /* рыцарь в центре крупного плана */
        const z = S.zoom, w = VW / z, hh = VH / z;
        const fx0 = z > 2.01 && S.view ? S.hero.x + S.focus - S.view[0] : W / 2;
        const fy0 = z > 2.01 && S.view ? S.hero.y - 14 + S.view[1] : H / 2;
        const u = clamp((z - 2) * 1.2, 0, 1);
        const cx = W / 2 + (fx0 - W / 2) * u, cy = H / 2 + (fy0 - H / 2) * u;
        const shakeX = S.kick > 0 ? Math.sin(t * 70) * S.kick * 3 : 0;

        px(q, 0, 0, VW, VH, "#05040a");
        T.blit(q, s, clamp(cx - w / 2, 0, W - w), clamp(cy - hh / 2, 0, H - hh), w, hh, Math.round(shakeX), 0, VW, VH);

        drawPast(q, S.past);
        drawMap(q, S.map);

        /* название */
        if(S.title){
            const k = soft((S.title - .1) / .9), o = clamp((4.6 - S.title) / .7, 0, 1);

            q.save();
            q.globalAlpha = k * o;
            q.textAlign = "center";
            q.textBaseline = "middle";
            q.font = "bold 34px Georgia,serif";

            for(const [d, col] of [[2, "#2a1030"], [1, "#a4502a"], [0, "#ffe9b0"]]){
                q.fillStyle = col;
                q.fillText("ABYSS KNIGHT", Math.round(VW / 2) + d, 52 + d - Math.round((1 - k) * 8));
            }

            px(q, VW / 2 - 90 * k, 76, 180 * k, 1, "#ffd98a");
            px(q, VW / 2 - 2, 74, 5, 5, "#ffd98a");
            q.restore();
        }

        /* веки */
        if(S.lids > 0){
            const open = (1 - S.lids) * VH * .62;

            q.fillStyle = "#050309";

            for(let x = 0; x < VW; x += 4){
                const k = 1 - ((x - VW / 2) / (VW / 2)) ** 2 * .55;
                const o = open * k;

                q.fillRect(x, 0, 4, Math.max(0, VH / 2 - o));
                q.fillRect(x, VH / 2 + o, 4, VH);
            }
        }

        for(const [k, col] of [[S.white, "#fff6e0"], [S.black, "#05060f"]]){
            if(k > 0){
                q.globalAlpha = Math.min(1, k);
                px(q, 0, 0, VW, VH, col);
                q.globalAlpha = 1;
            }
        }

        if(E)E.title(q);
    }

    function blank(hero, extra){
        return Object.assign({
            time:0, place:"room", hero, smith:new Smith(), cam:0, follow:false, zoom:2, foot:0,
            lie:true, rot:1, sheet:0, lids:1, swordHere:true, door:0, white:0, black:0,
            sparks:[], kick:0, blade:0, bill:0, billOn:false, past:0, pastOn:false, pastT:0,
            map:0, mapOn:false, lands:{}, cue:null, shock:0, catAwake:false, wave:false,
            rise:0, title:0, panRoad:false, view:null, gem:null, held:"", trail:[], bleed:false,
            focus:0, solar:undefined, beam:0, wake:0, pair:0, flare:0, night:0, glint:0, hammer:0, crush:0, choosing:false, chosen:false
        }, extra);
    }

    function epilogue(done, only){
        const E = window.ArtsBackEndings;
        let sword = 0;

        try{
            sword = Number(state011().sword) || 0;
        }catch(error){}

        const hero = new mood.Puppet(407, FLOOR, {sword, face:-1, angle:Math.PI - .12});

        S = blank(hero, {lie:false, rot:0, sheet:1, lids:0, swordHere:false, black:1, cam:ROOM});
        if(E)E.clear();

        T.start({
            /* выбор концовки вырезать нельзя, но ждать его не обязательно:
               ESC включает ускорение ×4 до самого выбора (Theatre смотрит
               interactive()), в момент выбора оно гаснет само */
            skippable:false,
            fastForward:true,
            ffSpeed:4,
            interactive(){
                const st = E && E.state;

                return Boolean(st && st.asked && !st.done);
            },
            script:() => homecoming(only), update, draw,

            key(code, down){
                if(!S)return false;

                /* Escape уходит в Theatre: там он включит/выключит ускорение.
                   Раньше клавиша глоталась здесь, и эпилог нельзя было ни
                   пропустить, ни ускорить вообще. */
                if(code === "Escape")return false;

                return E ? E.key(code, down) : false;
            },

            end(){
                S = null;
                roomArt = road = past = null;
                T.music = "";
                if(E)E.clear();
                done();
            }
        });
    }

    function play(done){
        const hero = new mood.Puppet(60, FLOOR - 12, {sword:0});

        hero.mood.sword = "none";
        hero.eyes("closed");
        S = blank(hero);

        T.start({
            skippable:true,
            script, update, draw,
            end(){
                S = null;
                roomArt = road = past = null;
                done();
            }
        });
    }

    /* ============================================================
       ВХОД В ИГРУ
       ============================================================ */

    /* рыцарь уже на дороге: загружаем мир сразу, без второго затемнения */
    function begin(seed){
        initialize07("normal", seed);

        try{
            persist07(true);
        }catch(error){}

        resume();
        areaTitle07 = {title:REGION07[0].name, time:3.4, max:3.4};
        T.drop("#05060f", 1.1);
    }

    const startBefore = start;

    start = function(type = "normal", customSeed = null){
        if(type === "normal" && !transition07 && !T.active && !campaignRead07()){
            play(() => begin(customSeed));
            return undefined;
        }

        return startBefore.apply(this, arguments);
    };

    window.newCampaign07 = function(){
        if(transition07 || T.active)return;

        play(() => begin(null));
    };

    window.ArtsBackStory = {
        version:"0.24",
        play,
        epilogue,
        skip:() => T.stop(true),
        get state(){ return S; }
    };

    console.info("[STORY 0.24] вступление готово");
})();
