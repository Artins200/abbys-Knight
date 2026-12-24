/* ============================================================
   КРЫЛЬЯ — ангельские, солнечные и демонические
   ------------------------------------------------------------------
   Одно крыло собирается на PixelRig: плечо, предплечье, кисть и веер
   перьев (или пальцы с перепонкой). Кадры взмаха готовятся один раз,
   второе крыло — зеркало первого. Рисуется за спиной рыцаря.

       ArtsBackWings.draw(ctx, "angel" | "sun" | "demon", x, y, {open, flap, alpha, scale})

   x, y — точка между лопаток; open 0..1 — раскрыты ли; flap — фаза взмаха.
   ============================================================ */
;(function wings024(root){

"use strict";

const R = root.ArtsBackPixelRig;
const {PixelRig, material, clamp, mix, TAU} = R;

const KINDS = {
    angel:{
        a:material(["#6f7fb4", "#a9bbe4", "#dbe6fb", "#f6faff", "#ffffff"], {amb:.55, dif:.45}),
        b:material(["#c08a4a", "#ecc070", "#ffe6a4", "#fff8dc"], {amb:.55, dif:.45}),
        look:{outline:"#2b2f5c", rim:"#ffffff", rimK:.5, back:"#ffe08a", backK:.45}
    },
    sun:{
        a:material(["#a8421c", "#e8791f", "#ffb03a", "#ffdc7a", "#fffbdc"], {amb:.55, dif:.45}),
        b:material(["#8a2418", "#d8501e", "#ff9a3c", "#ffe08a"], {amb:.55, dif:.45}),
        look:{outline:"#4a1424", rim:"#fffbe0", rimK:.6, back:"#ffe08a", backK:.6}
    },
    demon:{
        a:material(["#22081c", "#4a0f2a", "#7e1a36", "#b02c42", "#e0525a"], {amb:.42, dif:.5}),
        b:material(["#1c0a1c", "#3a1530", "#6a2a44", "#b0566a", "#f0a0a0"], {amb:.45, dif:.55}),
        look:{outline:"#0c0410", rim:"#ff9a8a", rimK:.5, back:"#ff3a5a", backK:.5}
    }
};

const FLAPS = 12, OPENS = 6;
const store = new Map();

/* пёрышко: узкое тело, острый конец, светлый стержень */
function feather(g, x, y, a, l, w, m, v){
    g.next();
    g.push(x, y, a);
    g.poly([0, -w * .55, l * .35, -w, l * .8, -w * .72, l, 0, l * .78, w * .7, l * .3, w * .9, 0, w * .5], m, {v, bevel:1.6, power:.3});
    if(l > 9)g.line(1, 0, l * .72, 0, m, v + .22);
    g.pop();
}

function bird(g, kind, o, f){
    /* o — раскрытие, f — взмах −1..1 */
    const lift = f * .5;
    const s = mix(1.35, -.62 - lift * .55, o);                  /* плечо */
    const e = s + mix(-2.5, -.5 - lift * .35, o);               /* предплечье */
    const ex = Math.cos(s) * 12, ey = Math.sin(s) * 12;
    const wx = ex + Math.cos(e) * mix(9, 15, o), wy = ey + Math.sin(e) * mix(9, 15, o);
    const fan = mix(.12, 1, o);
    const tip = mix(1.62, -.55 - lift * .75, o);

    /* маховые: от кончика вниз к телу */
    for(let i = 9; i >= 0; i--){
        const u = i / 9;
        const px = mix(wx, ex * .5, u), py = mix(wy, ey * .5 + 1, u);
        const a = tip + (mix(0, 2.05, Math.pow(u, .85)) + (f < 0 ? -f * .12 : 0)) * fan;
        const l = mix(27, 12, Math.pow(u, .8)) * mix(.74, 1, o);

        feather(g, px, py, a, l, mix(2.5, 3, u), kind.a, .62 - u * .14);
    }

    /* кроющие: второй ряд короче и теплее */
    for(let i = 7; i >= 0; i--){
        const u = i / 7;
        const px = mix(wx, ex * .3, u), py = mix(wy, ey * .3, u);

        feather(g, px, py, tip + .12 + mix(0, 1.9, u) * fan, mix(13, 8, u), 2.4, kind.b, .7 - u * .1);
    }

    g.next();
    g.limb(0, 0, 3, ex, ey, 2.4, kind.a);
    g.limb(ex, ey, 2.4, wx, wy, 1.7, kind.a);
    g.next();
    g.ball(wx, wy, 2.2, 2.2, kind.b);
}

function bat(g, kind, o, f){
    const lift = f * .5;
    const s = mix(1.2, -.85 - lift * .5, o);
    const e = s + mix(-2.3, .1 - lift * .3, o);
    const ex = Math.cos(s) * 13, ey = Math.sin(s) * 13;
    const wx = ex + Math.cos(e) * mix(9, 13, o), wy = ey + Math.sin(e) * mix(9, 13, o);
    const fingers = [];

    for(let i = 0; i < 4; i++){
        const a = mix(1.5 + i * .06, -.42 - lift * .7 + i * .62, o);
        const l = [30, 29, 25, 20][i] * mix(.62, 1, o);

        fingers.push([wx + Math.cos(a) * l * .55 + Math.cos(a - .5) * 2, wy + Math.sin(a) * l * .55 + Math.sin(a - .5) * 2, wx + Math.cos(a) * l, wy + Math.sin(a) * l]);
    }

    fingers.push([5, 9, 3, 17 - o * 3]);

    /* перепонка: между соседними пальцами провисает дугой */
    for(let i = 0; i < 4; i++){
        const a = fingers[i], b = fingers[i + 1];
        const cx = (a[2] + b[2]) / 2 + (wx - (a[2] + b[2]) / 2) * .34, cy = (a[3] + b[3]) / 2 + (wy - (a[3] + b[3]) / 2) * .34;
        const root0 = i === 3 ? [wx, wy, ex, ey, 0, 0] : [wx, wy];
        const back = i === 3 ? [b[0], b[1]] : [b[0], b[1]];

        g.next(R.F_FLAT);
        g.poly([...root0.slice(0, 2), a[0], a[1], a[2], a[3], cx, cy, b[2], b[3], ...back, ...root0.slice(2).reverse().reduce((r, v, k, z) => k % 2 ? r : r.concat(z[k + 1], z[k]), [])], kind.a, {v:.34 + i * .07, bevel:2, power:.26});
    }

    for(let i = 0; i < 4; i++){
        const q = fingers[i];

        g.next();
        g.limb(wx, wy, 1.7, q[0], q[1], 1.3, kind.b);
        g.limb(q[0], q[1], 1.3, q[2], q[3], .6, kind.b);
    }

    g.next();
    g.limb(0, 0, 3.2, ex, ey, 2.4, kind.b);
    g.limb(ex, ey, 2.4, wx, wy, 2, kind.b);
    g.next();
    g.limb(wx, wy, 1.8, wx + mix(0, 3, o), wy - 6, .5, kind.b);
}

function sheet(name){
    if(store.has(name))return store.get(name);

    const kind = KINDS[name], list = [];
    const g = new PixelRig(62, 88, 8, 50);

    for(let o = 0; o < OPENS; o++)for(let f = 0; f < FLAPS; f++){
        /* взмах: вверх плавно, вниз резко */
        const p = f / FLAPS * TAU;
        const v = Math.sin(p + Math.sin(p) * .45);

        g.begin();
        (name === "demon" ? bat : bird)(g, kind, o / (OPENS - 1), v);
        g.finish(kind.look);

        const cv = document.createElement("canvas");

        cv.width = g.w;
        cv.height = g.h;
        cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(g.out.buffer.slice(0)), g.w, g.h), 0, 0);
        list.push(cv);
    }

    store.set(name, list);

    return list;
}

function draw(q, name, x, y, options){
    const o = options || {};
    const list = sheet(name);
    const open = clamp(o.open === undefined ? 1 : o.open, 0, 1);
    const f = ((Math.floor((o.flap || 0) / TAU * FLAPS) % FLAPS) + FLAPS) % FLAPS;
    const img = list[Math.round(open * (OPENS - 1)) * FLAPS + f];
    const k = (o.scale || 1) * mix(.45, 1, Math.min(1, open * 2.5));

    q.save();
    q.imageSmoothingEnabled = false;
    q.globalAlpha *= (o.alpha === undefined ? 1 : o.alpha) * Math.min(1, open * 5);
    q.translate(Math.round(x), Math.round(y));

    for(const s of [-1, 1]){
        if(o.side && o.side !== s)continue;

        q.save();
        q.scale(s * k, k);
        q.drawImage(img, -8 + 2, -50);
        q.restore();
    }

    q.restore();
}

root.ArtsBackWings = {draw, sheet, KINDS};

})(typeof window !== "undefined" ? window : globalThis);
