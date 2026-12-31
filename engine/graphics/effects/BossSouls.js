/* ============================================================
   SERDSHCA BOSSES — сердца и души боссов
   ------------------------------------------------------------------
   Одна форма сердца для всех сцен: в груди босса, в руке рыцаря и
   в тронном зале. У каждого босса своя палитра и собственный знак;
   Omega — отдельная радужная версия. Спрайты собираются один раз.
   ============================================================ */
;(function bossSouls028(root){

    "use strict";

    const cache = new Map();
    const TAU = Math.PI * 2;

    /* Явный силуэт сердца, а не круг или ромб. 16×12 пикселей,
       каждый из которых потом увеличивается без сглаживания. */
    const MASK = [
        "..###....###....",
        ".#####..#####...",
        "################",
        "################",
        ".##############.",
        "..############..",
        "...##########...",
        "....########....",
        ".....######.....",
        "......####......",
        ".......##.......",
        "........#......."
    ];

    const RAINBOW = ["#7428d8", "#3538e8", "#168ce8", "#20c878", "#d8e83c", "#ff9a28", "#f03848"];
    const PALETTE = {
        0:["#5a2410", "#c98a30", "#ff4d5c", "#ffb45a", "#fff0a8"],
        1:["#173a18", "#3d7a24", "#72c832", "#b8f06a", "#e8ffb0"],
        2:["#3a0808", "#8a1808", "#e43b12", "#ff9a28", "#fff0a0"],
        3:["#102a58", "#2468a8", "#39bdf0", "#a8f0ff", "#ffffff"],
        4:["#4a1038", "#a02a3c", "#e0484e", "#ff9a3c", "#fffbd0"]
    };

    function surface(w, h){
        const cv = document.createElement("canvas");

        cv.width = w;
        cv.height = h;
        const q = cv.getContext("2d");

        q.imageSmoothingEnabled = false;

        return q;
    }

    function on(x, y){
        return y >= 0 && y < MASK.length && x >= 0 && x < MASK[0].length && MASK[y][x] === "#";
    }

    function diamond(q, x, y, r, col){
        q.fillStyle = col;
        q.beginPath();
        q.moveTo(x, y - r);
        q.lineTo(x + r, y);
        q.lineTo(x, y + r);
        q.lineTo(x - r, y);
        q.closePath();
        q.fill();
    }

    function mixColor(a, b, k){
        const av = parseInt(a.slice(1), 16), bv = parseInt(b.slice(1), 16);
        const ar = av >> 16, ag = av >> 8 & 255, ab = av & 255;
        const br = bv >> 16, bg = bv >> 8 & 255, bb = bv & 255;
        const channel = (x, y) => Math.round(x + (y - x) * k).toString(16).padStart(2, "0");

        return "#" + channel(ar, br) + channel(ag, bg) + channel(ab, bb);
    }

    function rainbowAt(u){
        const band = Math.max(0, Math.min(RAINBOW.length - 1, u * (RAINBOW.length - 1)));
        const i = Math.min(RAINBOW.length - 2, Math.floor(band));

        return mixColor(RAINBOW[i], RAINBOW[i + 1], band - i);
    }

    /* Мягкое свечение живёт здесь же, чтобы сердце не зависело от
       конкретной сцены. Оно не меняет силуэт самого спрайта. */
    function glow(q, x, y, r, col, alpha){
        if(!(r > 0) || alpha <= 0)return;

        q.save();
        q.globalCompositeOperation = "lighter";
        q.globalAlpha *= Math.max(0, Math.min(1, alpha));

        const g = q.createRadialGradient(x, y, 0, x, y, r);

        g.addColorStop(0, col);
        g.addColorStop(.28, col);
        g.addColorStop(1, "rgba(0,0,0,0)");
        q.fillStyle = g;
        q.fillRect(x - r, y - r, r * 2, r * 2);
        q.restore();
    }

    function makeHeart(id){
        const omega = id === "omega";
        const key = omega ? "omega" : String(id | 0);

        if(cache.has(key))return cache.get(key);

        const z = 4, w = MASK[0].length * z, h = MASK.length * z;
        const q = surface(w + z * 2, h + z * 2);
        const colors = omega ? RAINBOW : PALETTE[key] || PALETTE[4];
        const ox = z, oy = z;

        /* Тёмный контур делается dilatation маски, поэтому контур повторяет
           два верхних выступа и острый низ, а не прямоугольник спрайта. */
        q.fillStyle = omega ? "#10051c" : "#100812";

        for(let y = -1; y <= MASK.length; y++)for(let x = -1; x <= MASK[0].length; x++){
            if(on(x, y))continue;

            let edge = false;

            for(const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]])if(on(x + dx, y + dy))edge = true;

            if(edge)q.fillRect(ox + x * z, oy + y * z, z, z);
        }

        for(let y = 0; y < MASK.length; y++)for(let x = 0; x < MASK[0].length; x++){
            if(!on(x, y))continue;

            const u = x / (MASK[0].length - 1), v = y / (MASK.length - 1);
            let col;

            if(omega){
                col = rainbowAt(u);
                /* Небольшой блик только на верхней дуге: радуга остаётся
                   непрерывной, а не превращается в вертикальные полосы. */
                if(y < 3 && x > 3 && x < 12)col = mixColor(col, "#fff4ff", .28);
                if(v > .82 && x > 4 && x < 11)col = mixColor(col, "#ffcf70", .18);
            }else{
                const n = colors.length;
                const k = Math.min(n - 1, Math.floor((.12 + u * .58 + (1 - v) * .2) * n));

                col = colors[k];
                if(x < 3 || x > 12)col = colors[0];
                if(y < 3 && x > 3 && x < 12)col = colors[Math.min(2, n - 1)];
            }

            q.fillStyle = col;
            q.fillRect(ox + x * z, oy + y * z, z, z);
        }

        /* Маленькие собственные знаки сердец: самоцвет, гриб, топка,
           ледяная снежинка и украденное солнце. */
        if(!omega){
            const cx = ox + 8 * z, cy = oy + 5 * z;

            if(key === "0"){
                diamond(q, cx, cy, 2.2 * z, "#fff0a0");
                diamond(q, cx, cy, 1.1 * z, "#ff4d5c");
            }else if(key === "1"){
                q.fillStyle = "#e8ffb0";
                q.fillRect(cx - 2 * z, cy - z, 4 * z, z);
                q.fillRect(cx - z, cy - 2 * z, 2 * z, z);
                q.fillStyle = "#315a18";
                q.fillRect(cx - z, cy, 2 * z, 2 * z);
                for(const [dx, dy] of [[-3, 2], [3, 1], [2, 3]]){
                    q.fillStyle = "#e8ffb0";
                    q.fillRect(cx + dx * z, cy + dy * z, z, z);
                }
            }else if(key === "2"){
                q.fillStyle = "#2a0808";
                for(const dx of [-2, 0, 2])q.fillRect(cx + dx * z, cy - z, z, 3 * z);
                q.fillStyle = "#fff0a0";
                q.fillRect(cx - z, cy - 2 * z, z, 2 * z);
            }else if(key === "3"){
                q.strokeStyle = "#ffffff";
                q.lineWidth = z;
                q.beginPath();
                q.moveTo(cx - 2 * z, cy); q.lineTo(cx + 2 * z, cy);
                q.moveTo(cx, cy - 2 * z); q.lineTo(cx, cy + 2 * z);
                q.moveTo(cx - 1.5 * z, cy - 1.5 * z); q.lineTo(cx + 1.5 * z, cy + 1.5 * z);
                q.moveTo(cx + 1.5 * z, cy - 1.5 * z); q.lineTo(cx - 1.5 * z, cy + 1.5 * z);
                q.stroke();
            }else if(key === "4"){
                q.fillStyle = "#fffbd0";
                q.fillRect(cx - z, cy - z, 2 * z, 2 * z);
                q.fillStyle = "#ff9a3c";
                for(let i = 0; i < 8; i++){
                    const a = i / 8 * TAU;

                    q.fillRect(cx + Math.cos(a) * 3 * z, cy + Math.sin(a) * 3 * z, z, z);
                }
            }
        }

        cache.set(key, q.canvas);

        return q.canvas;
    }

    function draw(q, id, x, y, scale, alpha, time, withGlow, stretchY){
        const sprite = makeHeart(id), beat = Math.pow(Math.max(0, Math.sin((time || 0) * 4.6)), 8);
        const z = Math.max(.01, scale || 1) * (1 + beat * .055);
        const a = alpha === undefined ? 1 : Math.max(0, Math.min(1, alpha));

        if(a <= .005)return;

        if(withGlow){
            const omega = id === "omega";
            const col = omega ? "#ff6ab0" : id === 1 ? "#8dff46" : id === 3 ? "#8df0ff" : id === 2 ? "#ff7a22" : "#ffb84a";

            glow(q, x, y, 34 * z + beat * 12, col, (.34 + beat * .25) * a);
            glow(q, x, y, 17 * z, omega ? "#fff0ff" : "#fff0b0", (.42 + beat * .25) * a);
        }

        q.save();
        q.imageSmoothingEnabled = false;
        q.globalAlpha *= a;
        q.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
        q.scale(z, z * (stretchY || 1));
        q.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
        q.restore();
    }

    root.ArtsBackBossSouls = {
        version:"0.28",
        heart:makeHeart,
        draw,
        drawHeart:draw,
        mask:MASK
    };

})(typeof window !== "undefined" ? window : globalThis);
