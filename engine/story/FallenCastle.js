/* ============================================================
   ФИНАЛ, часть 1 — «ЗАМОК РАЗРЫВАЕТ ИЗНУТРИ»
   ------------------------------------------------------------------
   Вид снаружи. Замок собран из отдельных башен, поэтому каждая может
   треснуть, накрениться и рухнуть сама. Из окон лезут щупальца, над
   стенами поднимаются костяные руки, крепость раскалывается, и в небо
   встаёт Колосс.

   ArtsBackFallenCastle: Castle — сцена, tentacle/disc/sky — детали,
   которые берёт и воздушный бой.
   ============================================================ */
;(function fallenCastle024(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const R = window.ArtsBackPixelRig;

    if(!T || !R)return;

    const {px, layer, glow, soft, clamp} = T;
    const {hash, noise, mix, TAU} = R;

    /* ---------- круглая кисть ---------- */

    const discs = new Map();

    function disc(q, x, y, r, col){
        r = Math.max(1, Math.round(r));

        const key = col + r;
        let s = discs.get(key);

        if(!s){
            const g = layer(r * 2 + 1, r * 2 + 1);

            for(let j = -r; j <= r; j++){
                const w = Math.floor(Math.sqrt(r * r + r * .6 - j * j));

                px(g, r - w, r + j, w * 2 + 1, 1, col);
            }

            s = g.canvas;
            discs.set(key, s);
        }

        q.drawImage(s, Math.round(x) - r, Math.round(y) - r);
    }

    /* ---------- щупальце ----------
       идёт из (x,y) под углом a; grow 0..1 — сколько уже вылезло;
       curl — завиток к концу, сам кончик вьётся */

    const SKIN = {
        void:["#0a0518", "#2a1450", "#4a2484", "#7a44bc", "#c88af0"],
        far:["#120a26", "#24123f", "#38205c", "#533278", "#7a4c9c"],
        hot:["#1a0514", "#5a1230", "#96283c", "#d8603c", "#ffc46a"]
    };

    function tentacle(q, o){
        const grow = clamp(o.grow, 0, 1);

        if(grow <= 0)return null;

        const skin = SKIN[o.skin || "void"];
        const n = Math.max(6, Math.round(o.length / (o.width * .34)));
        const step = o.length / n;
        const pts = [];
        let x = o.x, y = o.y, a = o.a;
        const last = Math.ceil(n * grow);

        for(let i = 0; i <= last; i++){
            const u = i / n;
            const r = Math.max(1, o.width * (1 - Math.pow(u / Math.max(.05, grow), 1.35)) * mix(.55, 1, grow) + .8);

            pts.push([x, y, r, a]);
            a += (o.curl || 0) * u * .16 + Math.sin(o.t * (o.speed || 2.2) - u * 7 + (o.seed || 0)) * (o.wave === undefined ? .1 : o.wave) * (.3 + u);
            x += Math.cos(a) * step;
            y += Math.sin(a) * step;
        }

        for(const p of pts)disc(q, p[0], p[1], p[2] + 1, skin[0]);
        for(const p of pts)disc(q, p[0], p[1], p[2], skin[1]);
        for(const p of pts)if(p[2] > 1.6)disc(q, p[0] - p[2] * .22, p[1] - p[2] * .24, p[2] * .68, skin[2]);
        for(const p of pts)if(p[2] > 2.8)disc(q, p[0] - p[2] * .36, p[1] - p[2] * .4, p[2] * .3, skin[3]);

        /* присоски по внутренней стороне */
        const s = (o.curl || 0) >= 0 ? 1 : -1;

        for(let i = 3; i < pts.length - 2; i += 3){
            const p = pts[i], r = p[2];

            if(r < 2.4)continue;

            const X = p[0] + Math.cos(p[3] + s * 1.57) * r * .62, Y = p[1] + Math.sin(p[3] + s * 1.57) * r * .62;

            disc(q, X, Y, r * .26 + .6, skin[0]);
            disc(q, X, Y, r * .26, skin[4]);
        }

        return pts[pts.length - 1];
    }

    /* ---------- небо ---------- */

    const SKIES = {
        void:["#0a0720", "#120b30", "#1e1044", "#321658", "#4c1f6a", "#6d2c78", "#94407e"],
        blood:["#14051a", "#260822", "#420c2a", "#68142e", "#962430", "#c84234", "#f07a40"],
        dawn:["#2c2a66", "#4c3c86", "#7a4f96", "#b4648f", "#ea8a7a", "#ffba74", "#ffe6a0"]
    };

    const skies = new Map();

    function sky(kind, w, h){
        const key = kind + w + "x" + h;
        let s = skies.get(key);

        if(s)return s;

        const g = layer(w, h), ramp = SKIES[kind].map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
        const img = g.createImageData(w, h), D = img.data;
        const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

        for(let y = 0; y < h; y++)for(let x = 0; x < w; x++){
            const f = noise(x / 74 + 3, y / 30 + 7) * .6 + noise(x / 31, y / 14 + 40) * .3 + noise(x / 12, y / 7) * .1;
            const band = kind === "dawn" ? (f - .5) * .16 : (f - .42) * .85;
            let v = clamp((y / h) * (kind === "dawn" ? .98 : .74) + band, 0, .999) * (ramp.length - 1);

            v = clamp(Math.floor(v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .8 + .5), 0, ramp.length - 1);

            const i = (y * w + x) * 4;

            D[i] = ramp[v][0];
            D[i + 1] = ramp[v][1];
            D[i + 2] = ramp[v][2];
            D[i + 3] = 255;
        }

        g.putImageData(img, 0, 0);

        for(let i = 0; i < w * h / 900; i++){
            const x = hash(i, 11) * w, y = hash(i, 12) * h * .8, k = hash(i, 13);

            px(g, x, y, 1, 1, k > .6 ? "#ffffff" : k > .3 ? "#cbb2f4" : "#8f74c8");

            if(k > .93)for(const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]])px(g, x + a, y + b, 1, 1, "#a88ae0");
        }

        s = g.canvas;
        skies.set(key, s);

        return s;
    }

    /* пласт облаков: бесшовная лента */
    const banks = new Map();

    function clouds(q, x, y, W, tone, seed, H){
        const key = tone.join() + seed + H;
        let s = banks.get(key);

        if(!s){
            const w = 384, g = layer(w, H);

            for(let i = 0; i < 46; i++){
                const cx = hash(i, seed) * w, r = 10 + hash(i, seed + 1) * 20, cy = 24 + r * .3 + hash(i, seed + 2) * 14;

                for(const X of [cx - w, cx, cx + w]){
                    disc(g, X, cy, r, tone[0]);
                }
            }

            for(let i = 0; i < 46; i++){
                const cx = hash(i, seed) * w, r = 10 + hash(i, seed + 1) * 20, cy = 24 + r * .3 + hash(i, seed + 2) * 14;

                for(const X of [cx - w, cx, cx + w])disc(g, X + 2, cy + 4, r * .9, tone[1]);
            }

            px(g, 0, 44, w, H, tone[1]);

            for(let i = 0; i < 30; i++)px(g, hash(i, seed + 5) * w, 40 + hash(i, seed + 6) * (H - 44), 20 + hash(i, seed + 7) * 40, 2, tone[2]);

            s = g.canvas;
            banks.set(key, s);
        }

        let X = -(((x % 384) + 384) % 384);

        for(; X < W; X += 384)q.drawImage(s, Math.round(X), Math.round(y));
    }

    /* ============================================================
       ЗАМОК
       ============================================================ */

    const STONE = ["#120c26", "#241a44", "#352859", "#4a3a72", "#66548e", "#8c78b0"];

    function towerArt(w, h, spire, seed){
        const cap = spire ? Math.round(w * 1.5) : 6, pad = 8;
        const g = layer(w + pad * 2, h + cap + 4), X = pad, Y = cap + 2;

        px(g, X - 1, Y, w + 2, h + 2, STONE[0]);

        for(let j = 0; j < h; j += 4){
            const row = j >> 2;

            for(let i = (row % 2 ? -4 : 0); i < w; i += 8){
                const a = clamp(i, 0, w), b = clamp(i + 7, 0, w);

                if(b <= a)continue;

                const u = (i + 4) / w;
                const v = clamp(3.7 - Math.abs(u - .26) * 4.4 + (hash(i + seed, row) - .5) * 1.3, 1, 4);

                px(g, X + a, Y + j, b - a, 3, STONE[Math.round(v)]);
                if(u < .4 && hash(i, row + seed) > .5)px(g, X + a, Y + j, b - a - 1, 1, STONE[5]);
            }
        }

        /* окна */
        const lights = [];

        for(let j = 10; j < h - 12; j += 17)for(let i = 5; i < w - 5; i += 11){
            if(hash(i * 3 + seed, j) < .3)continue;

            px(g, X + i - 1, Y + j - 2, 5, 10, STONE[0]);
            px(g, X + i, Y + j - 1, 3, 8, "#0a0616");
            lights.push([X + i, Y + j - 1]);
        }

        if(spire){
            for(let j = 0; j < cap; j++){
                const k = j / cap, ww = k * k * .3 * (w / 2 + 6) + k * .7 * (w / 2 + 6);

                px(g, X + w / 2 - ww - 1, Y - cap + j, ww * 2 + 2, 1, STONE[0]);
                px(g, X + w / 2 - ww, Y - cap + j, ww * 2, 1, j % 5 === 4 ? "#2a1030" : "#4c1c48");
                px(g, X + w / 2 - ww, Y - cap + j, ww * .75, 1, j % 5 === 4 ? "#3c163e" : "#7a2e5e");
                px(g, X + w / 2 - ww * .75, Y - cap + j, ww * .24, 1, j % 5 === 4 ? "#5a2450" : "#b04e78");
            }

            px(g, X - 4, Y - 1, w + 8, 4, STONE[0]);
            px(g, X - 3, Y, w + 6, 2, STONE[4]);
            px(g, X + w / 2 - .5, 0, 1, 8, "#e8b45e");
        }else{
            for(let i = 0; i < w; i += 8){
                px(g, X + i - 1, Y - 5, 6, 6, STONE[0]);
                px(g, X + i, Y - 4, 4, 5, STONE[3]);
                px(g, X + i, Y - 4, 4, 1, STONE[5]);
            }
        }

        return {img:g.canvas, w, h, cap, pad, Y, lights, full:h + cap};
    }

    /* x — от центра замка, y — насколько выше земли стоит основание */
    const PLAN = [
        [-104, 0, 20, 74, true, 5.4], [106, 0, 22, 82, true, 4.3],
        [-70, 0, 26, 112, true, 3.2], [72, 0, 27, 124, true, 6.1],
        [-38, 0, 24, 146, true, 6.9], [42, 0, 25, 138, true, 5],
        [2, 0, 38, 172, true, 7.8],
        [-88, 0, 66, 46, false, 8.4], [90, 0, 64, 48, false, 8.8],
        [-34, 0, 62, 78, false, 9.3], [34, 0, 64, 78, false, 9.3]
    ];

    class Castle{

        constructor(){
            this.t = 0;
            this.power = 0;       /* свет из окон */
            this.shake = 0;
            this.split = 0;       /* раскол крепости */
            this.dust = [];
            this.rocks = [];
            this.arms = [];
            this.beam = 0;
            this.towers = PLAN.map(([x, y, w, h, spire, fall], i) => ({
                x, y, w, h, fall, art:towerArt(w, h, spire, i * 31 + 5),
                state:0, t:0, side:x < 0 ? -1 : 1, crack:.3 + hash(i, 4) * .35,
                tip:{x:0, y:0, r:0, vx:0, vy:0, vr:0}, sink:0, lean:0
            }));

            /* щупальца: откуда, куда, когда */
            const S = (x, y, a, length, width, at, curl, back) => this.arms.push({x, y, a, length, width, at, curl, back, grow:0, seed:x * .7 + y, t:0, speed:1.7 + hash(x + 200, 1)});

            S(-70, 88, -2.5, 118, 9, 1.7, 1.5, false);
            S(72, 96, -.5, 128, 10, 2.6, -1.7, false);
            S(2, 150, -1.9, 132, 11, 3.5, -1.6, true);
            S(-38, 120, -2.1, 124, 9, 3.9, 1.4, true);
            S(42, 118, -1, 130, 9, 4.3, 1.4, true);
            S(-104, 48, -2.9, 104, 8, 4.7, 1.9, false);
            S(106, 54, -.2, 110, 8, 5.1, -1.9, false);
            S(-20, 60, -2.8, 142, 12, 5.7, 1.2, false);
            S(24, 58, -.3, 148, 12, 6.1, -1.2, false);
            S(4, 30, -1.5, 160, 13, 6.9, .8, true);
        }

        puff(x, y, n, power){
            for(let i = 0; i < n; i++){
                const a = Math.random() * TAU, v = Math.random() * 34 * (power || 1);

                this.dust.push({x:x + (Math.random() - .5) * 22, y:y - Math.random() * 10, vx:Math.cos(a) * v, vy:Math.sin(a) * v * .5 - 12, r:3 + Math.random() * 7, life:.8 + Math.random() * .9, max:1.7});
            }
        }

        burst(x, y, n, power){
            for(let i = 0; i < n; i++){
                const a = -Math.PI * Math.random(), v = (50 + Math.random() * 130) * (power || 1);

                this.rocks.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, r:Math.random() * 6, vr:(Math.random() - .5) * 14, s:2 + Math.random() * 5, life:2.4});
            }
        }

        /* башня ломается: верх летит отдельно, низ оседает */
        snap(o){
            if(o.state)return;

            o.state = 1;
            o.t = 0;

            const y = -(o.y + o.h * (1 - o.crack));

            Object.assign(o.tip, {vx:o.side * (18 + Math.random() * 22), vy:-26 - Math.random() * 20, vr:o.side * (.5 + Math.random() * .7)});
            this.shake = 1;
            this.burst(o.x, y, 12);
            this.puff(o.x, y, 9);
            T.boom && T.boom();
        }

        update(dt){
            this.t += dt;
            this.shake = Math.max(0, this.shake - dt * 1.4);

            for(const o of this.towers){
                if(!o.state)continue;

                o.t += dt;

                const p = o.tip;

                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 190 * dt;
                p.r += p.vr * dt;
                o.sink = Math.min(o.h * .3, o.sink + dt * (6 + o.t * 14));
                o.lean += o.side * dt * .02;

                if(!o.landed && p.y > o.h * .6){
                    o.landed = true;
                    this.shake = Math.max(this.shake, .7);
                    this.puff(o.x + p.x, 0, 14, 1.6);
                    this.burst(o.x + p.x, -2, 8, .7);
                }
            }

            for(const o of this.arms){
                o.t += dt;
                if(this.t > o.at || o.go)o.grow = Math.min(1, o.grow + dt * 1.5);
            }

            for(const d of this.dust){
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.vx *= 1 - dt * 1.4;
                d.r += dt * 6;
                d.life -= dt;
            }

            for(const d of this.rocks){
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.vy += 260 * dt;
                d.r += d.vr * dt;
                d.life -= dt;

                if(d.y > 4 && d.vy > 0){
                    d.vy *= -.35;
                    d.vx *= .6;
                    d.y = 4;
                }
            }

            this.dust = this.dust.filter(d => d.life > 0);
            this.rocks = this.rocks.filter(d => d.life > 0);
        }

        tower(q, o, X, G){
            const a = o.art, t = this.t;
            const cut = Math.round(a.Y + o.h * o.crack);          /* линия разлома в спрайте */
            const bx = X + o.x + o.side * this.split * (18 + Math.abs(o.x) * .22), by = G - o.y + o.sink;
            const lit = this.power;

            const paint = (from, to, dy) => {
                q.drawImage(a.img, 0, from, a.img.width, to - from, -a.pad - o.w / 2, dy, a.img.width, to - from);

                if(lit > 0)for(const [lx, ly] of a.lights)if(ly >= from && ly + 7 <= to){
                    const f = clamp(lit * 1.6 - hash(lx, ly) * .6 + Math.sin(t * 9 + lx + ly) * .12, 0, 1);

                    if(f <= 0)continue;

                    q.globalAlpha = f;
                    px(q, lx - a.pad - o.w / 2, dy + ly - from, 3, 8, "#c25aff");
                    px(q, lx - a.pad - o.w / 2 + 1, dy + ly - from + 1, 1, 6, "#ffe8ff");
                    q.globalAlpha = 1;
                }
            };

            q.save();
            q.translate(Math.round(bx), Math.round(by));
            q.rotate(o.lean + o.side * this.split * .16);

            if(!o.state){
                paint(0, a.img.height, -o.h - a.Y);

                /* трещины светятся раньше, чем башня ломается */
                if(lit > .3){
                    let cx = -o.w * .4, cy = -o.h * (1 - o.crack);

                    q.globalAlpha = clamp((lit - .3) * 1.6, 0, 1);

                    for(let i = 0; i < o.w * .8; i += 3){
                        const ny = -o.h * (1 - o.crack) + (hash(i, o.x + 300) - .5) * 9;

                        px(q, cx, Math.min(cy, ny), 1, Math.abs(ny - cy) + 1, "#ff9af0");
                        px(q, cx, ny, 4, 1, "#ff9af0");
                        cx += 3;
                        cy = ny;
                    }

                    q.globalAlpha = 1;
                }

                q.restore();
                return;
            }

            /* низ с рваным краем */
            paint(cut, a.img.height, -o.h - a.Y + cut);

            for(let i = 0; i < o.w; i += 4){
                const h = 1 + hash(i, o.w) * 7;

                px(q, i - o.w / 2, -o.h - a.Y + cut - h + 1, 4, h, STONE[2 + (i >> 2) % 2]);
                px(q, i - o.w / 2, -o.h - a.Y + cut - h, 4, 1, STONE[5]);
            }

            q.restore();

            /* верх летит */
            const p = o.tip;

            if(p.y < o.h + 60){
                q.save();
                q.translate(Math.round(bx + p.x), Math.round(G - o.y - o.h * (1 - o.crack) + p.y));
                q.rotate(p.r);
                paint(0, cut, -cut + 0);
                q.restore();
            }
        }

        draw(q, X, G, W, H, colossus){
            const t = this.t;
            const sx = this.shake > 0 ? Math.round(Math.sin(t * 61) * this.shake * 4) : 0;
            const sy = this.shake > 0 ? Math.round(Math.sin(t * 47) * this.shake * 3) : 0;

            q.save();
            q.translate(sx, sy);

            /* луч из сердца замка */
            if(this.beam > 0){
                q.save();
                q.globalCompositeOperation = "lighter";

                for(const [w, a, col] of [[74, .16, "#7a2ad0"], [44, .3, "#b45aff"], [18, .5, "#ffd8ff"]]){
                    const ww = w * this.beam * (1 + Math.sin(t * 23) * .06);

                    q.globalAlpha = a * this.beam;
                    q.fillStyle = col;
                    q.beginPath();
                    q.moveTo(X - ww * .3, G - 40);
                    q.lineTo(X + ww * .3, G - 40);
                    q.lineTo(X + ww * 1.5, -20);
                    q.lineTo(X - ww * 1.5, -20);
                    q.fill();
                }

                q.restore();
            }

            const arm = o => {
                const w = this.towers.find(v => v.x === o.x);
                const move = o.x === 0 ? 0 : Math.sign(o.x) * this.split * (18 + Math.abs(o.x) * .22);

                tentacle(q, {x:X + o.x + move, y:G - o.y + (w ? w.sink * .6 : 0), a:o.a, length:o.length, width:o.width, grow:soft(o.grow), curl:o.curl, t:o.t, seed:o.seed, speed:o.speed, wave:.13, skin:o.back ? "far" : "void"});
            };

            for(const o of this.arms)if(o.back)arm(o);

            const order = this.towers;

            for(let i = 0; i < 7; i++)this.tower(q, order[i], X, G);

            if(colossus)colossus(q);

            for(let i = 7; i < order.length; i++)this.tower(q, order[i], X, G);

            /* ворота */
            if(this.split < .05){
                px(q, X - 13, G - 34, 26, 34, STONE[0]);
                px(q, X - 11, G - 32, 22, 32, "#1a0f2e");
                for(let i = -9; i < 11; i += 5)px(q, X + i, G - 32, 1, 32, "#6a5090");
                px(q, X - 11, G - 20, 22, 1, "#6a5090");
            }

            for(const o of this.arms)if(!o.back)arm(o);

            /* холм */
            for(let x = -10; x < W + 10; x += 2){
                const d = (x - X) / 150, h = 14 * Math.exp(-d * d) + noise(x * .06, 3) * 5;

                px(q, x, G - h + 11, 2, H, "#150c28");
                px(q, x, G - h + 11, 2, 2, "#4c2f66");
                if(noise(x * .4, 9) > .62)px(q, x, G - h + 8, 1, 4, "#3a2454");
            }

            for(const d of this.rocks){
                q.save();
                q.translate(Math.round(X + d.x), Math.round(G + d.y));
                q.rotate(d.r);
                px(q, -d.s / 2 - 1, -d.s / 2 - 1, d.s + 2, d.s + 2, STONE[0]);
                px(q, -d.s / 2, -d.s / 2, d.s, d.s, STONE[3]);
                px(q, -d.s / 2, -d.s / 2, d.s, 1, STONE[5]);
                q.restore();
            }

            for(const d of this.dust){
                q.globalAlpha = clamp(d.life / d.max, 0, 1) * .62;
                disc(q, X + d.x, G + d.y, d.r, d.r % 2 > 1 ? "#4c3a66" : "#6a5684");
            }

            q.globalAlpha = 1;
            q.restore();
        }
    }

    window.ArtsBackFallenCastle = {Castle, tentacle, disc, sky, clouds, STONE};
})();
