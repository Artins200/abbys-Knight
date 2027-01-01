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

    /* The final transformation uses a crisp, symmetric SOUL rather than
       the realistic organ used by combat and the endings.  Keep both
       renderers: Duel and Endings still depend on heart()/draw(). */
    const soulCache = new Map();
    const spiritCache = new Map();
    const SOUL_MASK = [
        "....###..###....",
        "..#####..#####..",
        ".##############.",
        "################",
        "################",
        ".##############.",
        "..############..",
        "...##########...",
        "....########....",
        ".....######.....",
        "......####......",
        ".......##.......",
        ".......##......."
    ];

    function soulPalette(id){
        if(id === "omega")return {main:"#ff6a24", light:"#fff7a0", dark:"#28102f", glow:"#b64cff"};
        const p = PALETTE[id] || PALETTE[4];
        return {main:p.light, light:p.hi, dark:p.dark, glow:p.glow};
    }

    /* Omega's final SOUL is the reference's soft rainbow orb. It is cached
       separately from the anatomical hearts used by combat and endings. */
    function makeSoul(id){
        const omega = id === "omega";
        const key = omega ? "omega" : String(id | 0);
        if(soulCache.has(key))return soulCache.get(key);

        const cv = document.createElement("canvas");
        cv.width = cv.height = 64;
        const q = cv.getContext("2d"), p = soulPalette(id), cell = 3;
        q.imageSmoothingEnabled = false;

        const mask = (color, ox, oy) => {
            q.fillStyle = color;
            SOUL_MASK.forEach((row, y) => {
                for(let x = 0; x < row.length; x++)if(row[x] === "#")q.fillRect(8 + x * cell + ox, 9 + y * cell + oy, cell, cell);
            });
        };

        if(omega){
            const cx = 32, cy = 32, rx = 25, ry = 28;
            const spectrum = q.createConicGradient ? q.createConicGradient(0, cx, cy) : q.createLinearGradient(cx - rx, 0, cx + rx, 0);

            spectrum.addColorStop(0, "#ff8a00");
            spectrum.addColorStop(.125, "#ff1808");
            spectrum.addColorStop(.25, "#b000ff");
            spectrum.addColorStop(.375, "#7700ff");
            spectrum.addColorStop(.5, "#3000ff");
            spectrum.addColorStop(.625, "#00e83c");
            spectrum.addColorStop(.75, "#36ff18");
            spectrum.addColorStop(.875, "#e6ff00");
            spectrum.addColorStop(1, "#ff8a00");
            q.save();
            q.globalAlpha = .38;
            q.filter = "blur(4px)";
            q.fillStyle = spectrum;
            q.beginPath();
            q.ellipse(cx, cy, rx + 2, ry + 2, 0, 0, TAU);
            q.fill();
            q.restore();

            q.save();
            q.filter = "blur(1.4px)";
            q.fillStyle = spectrum;
            q.beginPath();
            q.ellipse(cx, cy, rx, ry, 0, 0, TAU);
            q.fill();
            q.restore();
            q.beginPath();
            q.ellipse(cx, cy, rx, ry, 0, 0, TAU);

            const light = q.createRadialGradient(cx + 7, cy - 9, 1, cx, cy, 31);

            light.addColorStop(0, "rgba(255,255,220,.72)");
            light.addColorStop(.28, "rgba(255,255,255,.12)");
            light.addColorStop(.72, "rgba(0,0,0,.04)");
            light.addColorStop(1, "rgba(0,0,0,.32)");
            q.fillStyle = light;
            q.fill();
        }else{
            /* A one-pixel dark contour keeps the shape readable on black,
               white, and rainbow-flashing backgrounds. */
            for(const [x, y] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])mask(p.dark, x * cell, y * cell);
            mask(p.main, 0, 0);
            q.fillStyle = p.light;
            for(const [x, y] of [[4,2],[5,2],[10,2],[11,2],[4,3],[5,3],[10,3],[11,3],[7,5],[8,5]])q.fillRect(8 + x * cell, 9 + y * cell, cell, cell);
        }

        soulCache.set(key, cv);
        return cv;
    }

    function soul(q, x, y, size, id = "omega", alpha = 1, halo = true, time = 0){
        const a = Math.max(0, Math.min(1, alpha)), p = soulPalette(id), omega = id === "omega";
        if(a <= .005 || !(size > 0))return;
        if(halo){
            if(omega){
                glow(q, x - size * .16, y, size * .72, "#7828ff", .38 * a);
                glow(q, x, y - size * .12, size * .66, "#36ff78", .34 * a);
                glow(q, x + size * .17, y + size * .06, size * .72, "#ff8a24", .40 * a);
            }else{
                glow(q, x, y, size * .72, p.glow, .34 * a);
                glow(q, x, y, size * .34, p.light, .42 * a);
            }
        }
        const img = makeSoul(id), pulse = omega ? 1 + Math.sin((time || 0) * 4) * .045 : 1, z = size / 64 * pulse;
        q.save();
        q.imageSmoothingEnabled = !omega;
        q.globalAlpha *= a;
        q.translate(Math.round(x), Math.round(y));
        q.scale(z, z);
        q.drawImage(img, -32, -32);
        q.restore();
    }

    /* Render the actual BossActor silhouette once per defeated boss.  The
       spirits therefore represent progression, not five decorative hearts. */
    function makeSpirit(id){
        id = Math.max(0, Math.min(4, id | 0));
        if(spiritCache.has(id))return spiritCache.get(id);

        const Bosses = root.ArtsBackBosses, R = root.ArtsBackPixelRig;
        if(!Bosses || !R)return null;

        try{
            const actor = new Bosses.BossActor(id, id + 1);
            const rig = new R.PixelRig(208, 168, 104, 134);
            const cv = document.createElement("canvas");
            cv.width = 208; cv.height = 168;
            const q = cv.getContext("2d");
            q.imageSmoothingEnabled = false;
            const img = new ImageData(new Uint8ClampedArray(rig.out.buffer), 208, 168);

            for(let i = 0; i < 36; i++)actor.update(1 / 60, {x:0, y:0, face:1, phase:2, skipIntro:true});
            const tone = actor.draw(rig), p = soulPalette(id);
            tone.tint = p.glow;
            tone.tintK = .68;
            tone.rim = "#ffffff";
            tone.rimK = .28;
            tone.back = p.glow;
            tone.backK = .16;
            tone.outline = "#050407";
            rig.finish(tone);
            q.putImageData(img, 0, 0);

            /* A ragged lower edge makes the figure read as a spirit. */
            q.globalCompositeOperation = "destination-out";
            for(let x = 0; x < 208; x += 2){
                const h = 5 + ((x * 17 + id * 31) % 17);
                q.fillRect(x, 151 - h, 2, 17 + h);
            }
            q.globalCompositeOperation = "source-over";

            /* BossActor draws into a fixed rig with a large transparent
               margin. Crop once so a spirit's requested size describes its
               visible body rather than the empty rig. */
            const pixels = q.getImageData(0, 0, 208, 168).data;
            let left = 208, top = 168, right = -1, bottom = -1;

            for(let y = 0; y < 168; y++)for(let x = 0; x < 208; x++)if(pixels[(y * 208 + x) * 4 + 3] > 12){
                left = Math.min(left, x); right = Math.max(right, x);
                top = Math.min(top, y); bottom = Math.max(bottom, y);
            }
            if(right >= left && bottom >= top){
                const pad = 4, sx = Math.max(0, left - pad), sy = Math.max(0, top - pad);
                const sw = Math.min(208 - sx, right - left + 1 + pad * 2), sh = Math.min(168 - sy, bottom - top + 1 + pad * 2);
                const cropped = document.createElement("canvas");

                cropped.width = sw; cropped.height = sh;
                cropped.getContext("2d").drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh);
                spiritCache.set(id, cropped);
                return cropped;
            }

            spiritCache.set(id, cv);
            return cv;
        }catch(error){
            return null;
        }
    }

    function drawSpirit(q, id, x, y, size, alpha = .5){
        id = Math.max(0, Math.min(4, id | 0));
        const a = Math.max(0, Math.min(1, alpha)), img = makeSpirit(id), p = soulPalette(id);
        if(a <= .005 || !(size > 0))return;
        glow(q, x, y, size * .62, p.glow, a * .22);
        if(!img){
            soul(q, x, y, size * .65, id, a * .55, false);
            return;
        }
        const z = size / img.height;
        q.save();
        q.imageSmoothingEnabled = false;
        q.globalAlpha *= a;
        q.translate(Math.round(x), Math.round(y));
        q.drawImage(img, -img.width * z / 2, -img.height * z / 2, img.width * z, img.height * z);
        q.restore();
    }

    root.ArtsBackBossSouls = {
        version:"0.30",
        heart:makeHeart,
        draw,
        drawHeart:draw,
        soul,
        drawSpirit,
        glow,
        mask:MASK
    };

})(typeof window !== "undefined" ? window : globalThis);
