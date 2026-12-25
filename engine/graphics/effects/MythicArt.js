/* ============================================================
   МИФИКИ — ДЕМОНИЧЕСКАЯ ЯРОСТЬ и АНГЕЛЬСКАЯ БЛАГОДАТЬ
   ------------------------------------------------------------------
   Только рисунок: состояние ведёт abyss018.js. Всё, что стоит на месте,
   хранится в координатах мира и проецируется каждый кадр, поэтому череп
   и копья больше не «уезжают» вслед за камерой.

   m = {kind, t, dur, x, y, waves:[{x,y,t}], lances:[{x,y,t}], feathers:[]}
   back(ctx, m, p) — под рыцарем, front(ctx, m, p) — поверх мира.
   ============================================================ */
;(function mythicArt024(root){

"use strict";

const R = root.ArtsBackPixelRig;
const T = root.ArtsBackTheatre;
const Wings = root.ArtsBackWings;

if(!R || !T || !Wings)return;

const {PixelRig, material, clamp, mix, noise, hash, TAU} = R;
const {px, glow, soft} = T;

/* ---------- рогатый череп ---------- */

const BONE = material(["#2c0a18", "#6a2030", "#a8483e", "#dc8a66", "#ffc89a", "#fff0d8"], {amb:.42, dif:.56});
const HORN = material(["#14060e", "#33101e", "#5c1c2c", "#8c3038", "#d0665a"], {amb:.4, dif:.6});
const VOID = material(["#0c0208", "#1c0610"], {});
const FIRE = material(["#ff3a2c", "#ffb04a", "#fff0b0"], {glow:true});

let skull = null;

function bake(rig){
    rig.finish({outline:"#0c0208", rim:"#ffe6b0", rimK:.6, back:"#ff3a4a", backK:.6});

    const make = img => {
        const cv = document.createElement("canvas");

        cv.width = rig.w;
        cv.height = rig.h;
        cv.getContext("2d").putImageData(img, 0, 0);

        return cv;
    };

    return {img:make(new ImageData(new Uint8ClampedArray(rig.out.buffer.slice(0)), rig.w, rig.h)), ox:rig.ox, oy:rig.oy};
}

function build(){
    if(skull)return skull;

    const g = new PixelRig(112, 92, 56, 56);

    g.begin();

    for(const s of [-1, 1]){
        g.next();
        g.tube([s * 13, -16, s * 25, -21, s * 36, -22, s * 43, -31, s * 42, -42, s * 35, -50], 7, 1, HORN);
        g.next();
        g.tube([s * 17, -6, s * 28, -3, s * 34, 4], 3.6, .8, HORN);
        for(let i = 0; i < 4; i++)g.line(s * (20 + i * 5), -25 - i, s * (21 + i * 5), -16 - i, HORN, .2);
    }

    g.next();
    g.ball(0, -12, 21, 18, BONE);
    g.flags = R.F_FLAT;
    g.ball(-14, 3, 8, 7, BONE);
    g.ball(14, 3, 8, 7, BONE);
    g.poly([-16, 0, 16, 0, 13, 13, 7, 20, -7, 20, -13, 13], BONE, {v:.55, cyl:[0, 18]});

    /* злые глазницы */
    for(const s of [-1, 1]){
        g.next(R.F_FLAT);
        g.poly([s * 3, 0, s * 5, -4, s * 17, -11, s * 18, -2, s * 12, 4, s * 6, 4], VOID, {v:.4});
        g.poly([s * 2, -3, s * 5, -7, s * 18, -14, s * 18, -11], BONE, {v:.92});
        g.next(R.F_FLAT);
        g.ball(s * 10.5, -1.5, 2.8, 2.4, FIRE);
        g.dot(s * 10.5, -2, FIRE, .95, 2);
    }

    g.next(R.F_FLAT);
    g.poly([-1, 5, -4, 12, -1, 11], VOID, {v:.3});
    g.poly([1, 5, 4, 12, 1, 11], VOID, {v:.3});

    /* клыки */
    for(const [x, h] of [[-9, 9], [-5, 5], [-1.6, 5], [1.6, 5], [5, 5], [9, 9]]){
        g.next(R.F_FLAT);
        g.poly([x - 1.9, 17, x + 1.9, 17, x, 18 + h], BONE, {v:.95});
    }

    /* трещина и руна на лбу */
    g.next(R.F_FLAT);
    g.line(0, -26, 0, -13, FIRE, .5);
    g.line(-4, -21, 4, -21, FIRE, .5);
    g.line(-3, -16, 3, -16, FIRE, .5);
    g.glow(0, -18, 12, "#ff5a3c", .5);

    const top = bake(g);
    const j = new PixelRig(64, 44, 32, 12);

    j.begin();
    j.poly([-15, -6, -13, 7, -6, 16, 6, 16, 13, 7, 15, -6, 11, -5, 8, 5, -8, 5, -11, -5], BONE, {v:.52, cyl:[0, 18], bevel:1.6});

    for(const [x, h] of [[-7.5, 9], [-3, 5], [1, 5], [7.5, 9]]){
        j.next(R.F_FLAT);
        j.poly([x - 1.8, 6, x + 1.8, 6, x, 6 - h], BONE, {v:.95});
    }

    skull = {top, jaw:bake(j)};

    return skull;
}

function dots(q, x, y, rx, ry, n, col, size, turn, cut){
    for(let i = 0; i < n; i++){
        if(cut && (i % cut) === 0)continue;

        const a = i / n * TAU + (turn || 0);

        px(q, x + Math.cos(a) * rx, y + Math.sin(a) * ry, size, size, col);
    }
}

function line(q, x1, y1, x2, y2, col){
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));

    for(let i = 0; i <= n; i++)px(q, mix(x1, x2, i / n), mix(y1, y2, i / n), 1, 1, col);
}

/* круг призыва лежит на земле */
function circle(q, x, y, k, t, a, b, points){
    const rx = 44 * k, ry = 17 * k;

    if(k <= 0)return;

    glow(q, x, y, 62 * k, a, .5, 1, .5);
    dots(q, x, y, rx, ry, 120, a, 2, 0);
    dots(q, x, y, rx - 5, ry - 2.4, 90, b, 1, 0);

    const P = [];

    for(let i = 0; i < points; i++){
        const g = i / points * TAU + t * .9 - 1.57;

        P.push([x + Math.cos(g) * (rx - 5), y + Math.sin(g) * (ry - 2.4)]);
    }

    for(let i = 0; i < points; i++){
        const u = P[i], v = P[(i + (points === 5 ? 2 : 3)) % points];

        line(q, u[0], u[1], v[0], v[1], b);
        px(q, u[0] - 1, u[1] - 1, 3, 3, "#ffffff");
    }

    /* руны по краю */
    for(let i = 0; i < 12; i++){
        const g = i / 12 * TAU - t * .6, X = x + Math.cos(g) * (rx + 5), Y = y + Math.sin(g) * (ry + 3);

        px(q, X - 1, Y - 2, 1, 4, a);
        px(q, X, Y - 2 + i % 3, 2, 1, b);
    }
}

/* появление и угасание */
const life = (m, a, b) => soft(m.t / a) * soft((m.dur - m.t) / b);

/* высота, на которую поднимается рыцарь */
function lift(m){
    if(!m || !m.kind)return 0;

    const top = m.kind === "demon" ? 20 : 26;
    const up = m.kind === "demon" ? soft((m.t - .38) / .28) : soft((m.t - .25) / .55);

    return top * up * soft((m.dur - m.t) / .32) + (up > .9 ? Math.sin(m.t * 5) * 1.5 : 0);
}

function back(q, m, p){
    if(!m.kind)return;

    const k = life(m, .28, .35), y = p.y - lift(m), t = m.t;

    q.save();

    if(m.kind === "demon"){
        circle(q, p.x, p.y, k, t * 2.4, "#ff2c4a", "#ffb09a", 5);

        /* пламя по кругу */
        for(let i = 0; i < 26; i++){
            const a = i / 26 * TAU, h = (6 + noise(i * 1.7, t * 7) * 17) * k * soft((t - .2) / .3);
            const X = p.x + Math.cos(a) * 44 * k, Y = p.y + Math.sin(a) * 17 * k;

            if(Math.sin(a) > .2)continue;

            px(q, X - 1, Y - h, 3, h, "#b01c34");
            px(q, X, Y - h * .7, 2, h * .7, "#ff6a3c");
            px(q, X, Y - h * .35, 1, h * .35, "#ffe08a");
        }

        glow(q, p.x, y - 14, 58, "#ff2c4a", .5 * k);
        Wings.draw(q, "demon", p.x, y - 15, {open:soft((t - .16) / .3) * soft((m.dur - t) / .3), flap:t * 11});
    }else{
        /* столб света */
        const w = 30 * soft(t / .3) * soft((m.dur - t) / .4);

        q.globalCompositeOperation = "lighter";

        for(const [f, a, col] of [[1.5, .12, "#ffd870"], [1, .16, "#ffe9a8"], [.5, .24, "#fffbe0"]]){
            q.globalAlpha = a;
            q.fillStyle = col;
            q.beginPath();
            q.moveTo(p.x - w * f * .55, -4);
            q.lineTo(p.x + w * f * .55, -4);
            q.lineTo(p.x + w * f, p.y);
            q.lineTo(p.x - w * f, p.y);
            q.fill();
        }

        q.globalAlpha = 1;
        q.globalCompositeOperation = "source-over";
        circle(q, p.x, p.y, k, t * 1.3, "#ffd36a", "#fff6d0", 8);

        for(let i = 0; i < 22; i++){
            const u = (t * .9 + hash(i, 3)) % 1;

            q.globalAlpha = Math.sin(u * Math.PI) * k;
            px(q, p.x + (hash(i, 1) - .5) * w * 1.7, p.y - u * 120, 1, 3, "#fff6d0");
        }

        q.globalAlpha = 1;
        glow(q, p.x, y - 16, 64, "#ffd870", .6 * k);
        Wings.draw(q, "angel", p.x, y - 15, {open:soft((t - .2) / .4) * soft((m.dur - t) / .35), flap:t < .75 ? t * 4 : 3 + (t - .75) * 9, scale:1.12});
    }

    q.restore();
}

function front(q, m, p, project){
    if(!m.kind)return;

    const t = m.t, y = p.y - lift(m), k = life(m, .28, .35);

    q.save();

    if(m.kind === "demon"){
        /* рога растут прямо из шлема */
        const h = soft((t - .22) / .25) * soft((m.dur - t) / .25);

        for(const s of [-1, 1])for(let i = 0; i < 9 * h; i++){
            const u = i / 9, X = p.x + s * (5 + Math.sin(u * 1.9) * 5), Y = y - 22 - i * 1.25, r = 3 - u * 2.2;

            px(q, X - r / 2 - 1, Y - 1, r + 2, 3, "#1c0610");
            px(q, X - r / 2, Y, r, 1.6, i > 6 ? "#ffd0a0" : "#d8344a");
        }

        /* угли */
        for(let i = 0; i < 24; i++){
            const u = (t * 1.1 + hash(i, 5)) % 1;

            q.globalAlpha = (1 - u) * k;
            px(q, p.x + (hash(i, 6) - .5) * 90 + Math.sin(u * 7 + i) * 5, p.y - u * 90, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? "#ff6a3c" : "#ffd08a");
        }

        q.globalAlpha = 1;

        /* череп держится над местом призыва */
        const w = project(m.x, m.y), a = soft((t - .5) / .3) * soft((m.dur - t) / .4);

        if(a > 0){
            const art = build();
            const roar = Math.max(0, ...m.waves.map(v => 1 - v.t / .3), 0);
            const open = Math.max(roar, soft((t - .72) / .2) * .5) * soft((m.dur - t) / .4);
            const big = mix(.55, 1, a) + roar * .1;
            const X = Math.round(w.x + (roar ? Math.sin(t * 90) * 2 : 0)), Y = Math.round(w.y - 97 + Math.sin(t * 4) * 2);

            glow(q, X, Y, 92, "#ff2c3c", (.4 + roar * .4) * a);
            q.globalAlpha = a;
            q.imageSmoothingEnabled = false;
            q.translate(X, Y);
            q.scale(big, big);

            /* пламя за черепом */
            for(let i = -22; i <= 22; i += 2){
                const f = noise(i * .2 + 5, t * 6) * 34 * (1 - Math.abs(i) / 26);

                px(q, i, -22 - f, 2, f + 8, "#8c1428");
                px(q, i, -22 - f * .62, 2, f * .62 + 6, "#ff5a2c");
                px(q, i, -22 - f * .3, 2, f * .3 + 4, "#ffc04a");
            }

            const gap = open * 13;

            if(gap > 1){
                px(q, -9, 14, 18, 8 + gap, "#1c0610");
                for(let i = -8; i < 9; i += 2){
                    const f = noise(i * .4, t * 9) * gap;

                    px(q, i, 22 + gap - f, 2, f, "#ff5a2c");
                    px(q, i, 22 + gap - f * .5, 2, f * .5, "#ffe08a");
                }
            }

            q.drawImage(art.jaw.img, -art.jaw.ox, 17 + gap - art.jaw.oy);
            q.drawImage(art.top.img, -art.top.ox, -art.top.oy);
            q.setTransform(HD, 0, 0, HD, 0, 0);
            glow(q, X - 10 * big, Y - 2, 15, "#ff8a3c", .9 * a);
            glow(q, X + 10 * big, Y - 2, 15, "#ff8a3c", .9 * a);
        }

        /* волны рёва и языки адского огня из-под земли */
        for(const v of m.waves){
            const u = v.t / .6;

            if(u >= 1)continue;

            const c0 = project(v.x, v.y), r = v.r * (1 - (1 - u) ** 2);

            q.globalAlpha = 1 - u;
            dots(q, c0.x, c0.y - 8, r, r * .6, Math.round(r * 2.2), "#ff2c4a", 3, 0);
            dots(q, c0.x, c0.y - 8, r * .93, r * .55, Math.round(r * 1.8), "#ffb09a", 2, 0);
            dots(q, c0.x, c0.y - 8, r * .74, r * .44, Math.round(r), "#8c1428", 2, .1, 3);

            for(let i = 0; i < 14; i++){
                const g = i / 14 * TAU + v.turn, f = Math.sin(Math.min(1, u * 1.4) * Math.PI) * (22 + hash(i, 8) * 16);
                const X = c0.x + Math.cos(g) * r * .86, Y = c0.y + Math.sin(g) * r * .5;

                for(let j = 0; j < f; j += 2){
                    const ww = (1 - j / f) * 7;

                    px(q, X - ww / 2, Y - j, ww, 2, "#a81c34");
                    if(ww > 3)px(q, X - ww / 4, Y - j, ww / 2, 2, j < f * .5 ? "#ffd06a" : "#ff6a3c");
                }
            }
        }
    }else{
        /* нимб */
        const h = soft((t - .3) / .3) * soft((m.dur - t) / .3), Y = y - 34 + Math.sin(t * 3) * 1.2;

        q.globalAlpha = h;
        glow(q, p.x, Y, 26, "#ffe08a", .8);
        dots(q, p.x, Y, 12, 4, 44, "#c88a34", 2, 0);
        dots(q, p.x, Y - 1, 12, 4, 44, "#ffe9a0", 2, 0);
        dots(q, p.x, Y - 1, 12, 4, 7, "#ffffff", 2, t * 4);

        /* копья света */
        for(const v of m.lances){
            const c0 = project(v.x, v.y), u = clamp((v.t + .22) / .22, 0, 1);

            if(v.t < -.22)continue;

            if(v.t < .5){
                const Yt = mix(-60, c0.y, u * u), a = v.t < 0 ? 1 : 1 - v.t / .5;

                q.globalAlpha = a;
                glow(q, c0.x, Yt - 26, 30, "#ffe08a", .8, .5, 1.6);
                px(q, c0.x - 3, Yt - 46, 7, 40, "#c88a34");
                px(q, c0.x - 2, Yt - 48, 5, 42, "#ffe9a0");
                px(q, c0.x - 1, Yt - 50, 2, 44, "#ffffff");
                px(q, c0.x - 8, Yt - 42, 17, 3, "#ffd36a");
                for(let j = 0; j < 7; j++)px(q, c0.x - (6 - j) / 2, Yt - 6 + j, 7 - j, 1, "#fffbe0");
            }

            if(v.t > 0 && v.t < .45){
                const e = v.t / .45;

                q.globalAlpha = 1 - e;
                dots(q, c0.x, c0.y, 30 * e, 12 * e, 40, "#ffe08a", 2, 0);
                glow(q, c0.x, c0.y - 6, 34, "#fff0b0", 1 - e);
            }
        }

        /* волна благодати */
        for(const v of m.waves){
            const u = v.t / .75;

            if(u >= 1)continue;

            const c0 = project(v.x, v.y), r = v.r * (1 - (1 - u) ** 3);

            q.globalAlpha = 1 - u;
            dots(q, c0.x, c0.y - 10, r, r * .62, Math.round(r * 2.4), "#ffd36a", 3, 0);
            dots(q, c0.x, c0.y - 10, r * .94, r * .58, Math.round(r * 2), "#fffbe0", 2, 0);

            for(let i = 0; i < 12; i++){
                const g = i / 12 * TAU + .2;

                line(q, c0.x + Math.cos(g) * r * .5, c0.y - 10 + Math.sin(g) * r * .31, c0.x + Math.cos(g) * r * .86, c0.y - 10 + Math.sin(g) * r * .53, "#ffe9a0");
            }
        }

        /* перья ещё долго кружатся */
        for(const v of m.feathers){
            const c0 = project(v.x, v.y), a = clamp(Math.min(v.life, 1), 0, 1), s = Math.sin(v.t * 3 + v.seed);

            q.globalAlpha = a;
            px(q, c0.x + s * 7 - 4, c0.y - v.z + Math.cos(v.t * 3 + v.seed) * 1.5, 8, 3, "#8a9ad0");
            px(q, c0.x + s * 7 - 3, c0.y - v.z + Math.cos(v.t * 3 + v.seed) * 1.5, 6, 2, "#ffffff");
            px(q, c0.x + s * 7 + (s > 0 ? 3 : -5), c0.y - v.z + 1, 2, 1, "#ffe08a");
        }
    }

    q.restore();
}

/* затемнение мира: мифик — это событие */
function veil(q, m, w, h){
    if(!m.kind)return;

    const k = life(m, .2, .5);

    q.save();
    q.globalAlpha = k * (m.kind === "demon" ? .4 : .2);
    px(q, 0, 0, w, h, m.kind === "demon" ? "#22040e" : "#2a2350");
    q.restore();
}

root.ArtsBackMythicArt = {back, front, lift, veil, build};

})(typeof window !== "undefined" ? window : globalThis);
