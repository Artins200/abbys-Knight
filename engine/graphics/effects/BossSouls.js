/* ============================================================
   SERDSHCA BOSSES — anatomically realistic hearts and boss souls
   ------------------------------------------------------------------
   One cached sprite is shared by combat, the knight's hands and the
   endings. The organ has asymmetrical muscle, great vessels, coronary
   branches and soft light instead of a flat valentine icon.
   ============================================================ */
;(function bossSouls029(root){

    "use strict";

    const cache = new Map();
    const TAU = Math.PI * 2;
    const SIZE = 192;

    /* Kept only for compatibility with older extensions. */
    const MASK = [
        "..###....###....", ".#####..#####...", "################",
        "################", ".##############.", "..############..",
        "...##########...", "....########....", ".....######.....",
        "......####......", ".......##.......", "........#......."
    ];

    const PALETTE = {
        0:{dark:"#3b0b16", mid:"#a92836", light:"#f06a62", hi:"#ffd0a0", vessel:"#7d1728", glow:"#ffb84a"},
        1:{dark:"#10251a", mid:"#47713a", light:"#9ac46a", hi:"#e4f2b0", vessel:"#294d2c", glow:"#8dff46"},
        2:{dark:"#310812", mid:"#a52b25", light:"#ed7545", hi:"#ffd090", vessel:"#651522", glow:"#ff7a22"},
        3:{dark:"#101b38", mid:"#355b8c", light:"#78b8d0", hi:"#d8f4ff", vessel:"#203d66", glow:"#8df0ff"},
        4:{dark:"#3b0914", mid:"#b52e3c", light:"#f07768", hi:"#ffe0b0", vessel:"#7d1728", glow:"#ffb84a"},
        omega:{dark:"#28102f", mid:"#9b3c68", light:"#ef8a9a", hi:"#fff0d0", vessel:"#542044", glow:"#ff6ab0"}
    };

    function surface(w, h){
        const cv = document.createElement("canvas");

        cv.width = w;
        cv.height = h;
        const q = cv.getContext("2d");

        q.imageSmoothingEnabled = true;
        return q;
    }

    function bodyPath(q){
        q.beginPath();
        q.moveTo(43, 57);
        q.bezierCurveTo(50, 39, 70, 31, 91, 43);
        q.bezierCurveTo(105, 31, 132, 34, 145, 51);
        q.bezierCurveTo(160, 70, 153, 96, 137, 116);
        q.bezierCurveTo(121, 137, 99, 151, 79, 169);
        q.bezierCurveTo(68, 179, 53, 174, 50, 158);
        q.bezierCurveTo(47, 141, 39, 126, 31, 108);
        q.bezierCurveTo(22, 88, 25, 69, 43, 57);
        q.closePath();
    }

    function strokePath(q, commands, width, color, alpha){
        q.save();
        q.globalAlpha *= alpha === undefined ? 1 : alpha;
        q.lineCap = "round";
        q.lineJoin = "round";
        q.beginPath();

        for(const c of commands){
            if(c[0] === "M")q.moveTo(c[1], c[2]);
            else if(c[0] === "L")q.lineTo(c[1], c[2]);
            else if(c[0] === "C")q.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
        }

        q.strokeStyle = color;
        q.lineWidth = width;
        q.stroke();
        q.restore();
    }

    function tube(q, commands, width, color, hi){
        strokePath(q, commands, width + 5, "#250811", .92);
        strokePath(q, commands, width, color, 1);
        strokePath(q, commands, Math.max(1.2, width * .18), hi, .48);
    }

    function randomSource(seed){
        let n = seed >>> 0;

        return () => {
            n = (n * 1664525 + 1013904223) >>> 0;
            return n / 4294967296;
        };
    }

    function makeHeart(id){
        const omega = id === "omega";
        const key = omega ? "omega" : String(id | 0);

        if(cache.has(key))return cache.get(key);

        const p = PALETTE[key] || PALETTE[4];
        const q = surface(SIZE, SIZE);
        const seed = key.split("").reduce((n, c) => n + c.charCodeAt(0), 0) || 7;
        const rnd = randomSource(seed * 7919);
        const body = q.createLinearGradient(28, 30, 158, 174);

        body.addColorStop(0, p.dark);
        body.addColorStop(.22, p.mid);
        body.addColorStop(.48, p.light);
        body.addColorStop(.72, p.mid);
        body.addColorStop(1, p.dark);

        const aorta = [["M",91,67],["C",86,48,78,30,88,18],["C",99,5,127,8,139,23],["C",148,35,139,49,126,53]];
        const pulmonary = [["M",72,69],["C",60,52,54,35,65,23],["C",75,12,94,13,105,24]];
        const vena = [["M",43,67],["C",38,48,37,28,43,10]];
        const pulmonaryVein = [["M",139,61],["C",153,48,163,34,158,17]];

        tube(q, vena, 13, p.dark, p.hi);
        tube(q, pulmonaryVein, 10, p.mid, p.hi);
        tube(q, pulmonary, 15, p.mid, p.hi);
        tube(q, aorta, 17, p.light, p.hi);

        bodyPath(q);
        q.fillStyle = body;
        q.fill();
        q.save();
        bodyPath(q);
        q.clip();

        const light = q.createRadialGradient(61, 53, 3, 75, 75, 112);

        light.addColorStop(0, p.hi);
        light.addColorStop(.18, p.light);
        light.addColorStop(.58, "rgba(0,0,0,0)");
        light.addColorStop(1, "rgba(0,0,0,.42)");
        q.globalAlpha = .62;
        q.fillStyle = light;
        q.fillRect(18, 25, 150, 160);
        q.globalAlpha = 1;

        for(let i = 0; i < 54; i++){
            const y = 42 + i * 2.25, bend = (rnd() - .5) * 24;

            q.beginPath();
            q.moveTo(20, y);
            q.bezierCurveTo(54, y - 18 + bend, 105, y + 18 - bend, 166, y - 8);
            q.strokeStyle = i % 3 ? p.dark : p.hi;
            q.globalAlpha = i % 3 ? .13 : .09;
            q.lineWidth = .65 + rnd() * 1.25;
            q.stroke();
        }

        for(let i = 0; i < 620; i++){
            const x = 25 + rnd() * 135, y = 35 + rnd() * 140, r = .35 + rnd() * 1.25;

            q.globalAlpha = .025 + rnd() * .055;
            q.fillStyle = rnd() > .48 ? p.hi : p.dark;
            q.beginPath();
            q.ellipse(x, y, r * 1.8, r, rnd() * TAU, 0, TAU);
            q.fill();
        }
        q.globalAlpha = 1;

        if(omega){
            const sheen = q.createLinearGradient(35, 35, 150, 155);

            sheen.addColorStop(0, "rgba(105,210,255,.22)");
            sheen.addColorStop(.35, "rgba(255,130,210,.10)");
            sheen.addColorStop(.67, "rgba(255,220,120,.16)");
            sheen.addColorStop(1, "rgba(130,255,190,.08)");
            q.fillStyle = sheen;
            q.fillRect(20, 25, 150, 160);
        }
        q.restore();

        const descending = [["M",105,48],["C",101,72,91,91,86,116],["C",82,135,76,151,70,163]];
        const rightCoronary = [["M",137,61],["C",132,82,121,101,111,124],["C",105,139,96,148,88,154]];
        const branchA = [["M",98,76],["C",82,76,65,86,49,105]];
        const branchB = [["M",91,99],["C",72,105,57,119,48,137]];
        const branchC = [["M",119,91],["C",137,91,145,103,148,119]];
        const branchD = [["M",84,124],["C",67,128,58,143,57,157]];
        const branchE = [["M",128,105],["C",139,119,134,137,123,148]];

        for(const [path, width] of [[descending,5],[rightCoronary,4],[branchA,2.8],[branchB,2.5],[branchC,2.4],[branchD,2.1],[branchE,2.1]])tube(q, path, width + 1, p.vessel, p.hi);

        for(let i = 0; i < 15; i++){
            const x = 48 + rnd() * 88, y = 60 + i * 6.5 + rnd() * 45;
            const path = [["M",x,y],["C",x - 8 + rnd() * 16,y + 5,x - 12 + rnd() * 24,y + 13,x - 16 + rnd() * 32,y + 22]];

            strokePath(q, path, 1.1 + rnd(), p.vessel, .48);
            strokePath(q, path, .45, p.hi, .28);
        }

        q.save();
        bodyPath(q);
        q.clip();
        const shine = q.createRadialGradient(58, 48, 0, 58, 48, 34);

        shine.addColorStop(0, "rgba(255,255,240,.58)");
        shine.addColorStop(.28, "rgba(255,230,210,.18)");
        shine.addColorStop(1, "rgba(255,255,255,0)");
        q.fillStyle = shine;
        q.fillRect(25, 25, 75, 70);
        q.restore();

        bodyPath(q);
        q.strokeStyle = "#250811";
        q.lineWidth = 3.2;
        q.stroke();
        bodyPath(q);
        q.strokeStyle = p.hi;
        q.globalAlpha = .22;
        q.lineWidth = 1;
        q.stroke();
        q.globalAlpha = 1;

        cache.set(key, q.canvas);
        return q.canvas;
    }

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

    function draw(q, id, x, y, scale, alpha, time, withGlow, stretchY){
        const sprite = makeHeart(id), beat = Math.pow(Math.max(0, Math.sin((time || 0) * 4.6)), 8);
        const z = Math.max(.01, scale || 1) * (1 + beat * .035);
        const a = alpha === undefined ? 1 : Math.max(0, Math.min(1, alpha));

        if(a <= .005)return;

        if(withGlow){
            const p = PALETTE[id === "omega" ? "omega" : String(id | 0)] || PALETTE[4];

            glow(q, x, y, 34 * z + beat * 8, p.glow, (.22 + beat * .16) * a);
            glow(q, x, y, 17 * z, p.hi, (.25 + beat * .18) * a);
        }

        q.save();
        q.imageSmoothingEnabled = true;
        q.globalAlpha *= a;
        q.translate(x, y);
        q.scale(z * .5, z * .5 * (stretchY || 1));
        q.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
        q.restore();
    }

    root.ArtsBackBossSouls = {
        version:"0.29",
        heart:makeHeart,
        draw,
        drawHeart:draw,
        mask:MASK
    };

})(typeof window !== "undefined" ? window : globalThis);
