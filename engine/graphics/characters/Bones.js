/* ============================================================
   КОСТЯНОЙ СПУТНИК
   ------------------------------------------------------------------
   Маленький скелет в синем шарфе. Появляется только у того рыцаря, что
   нашёл «Костяное яйцо»; без реликвии его в игре нет.

   · в бою парит за плечом и бросает кости;
   · в финале висит на руке рыцаря — и срывается (Farewell).

       const b = new ArtsBackBones.Bones();
       b.act("hang"); b.update(dt, {vx, vy, aim}); b.draw(q, x, y, {face, k, rot, alpha})

   Позы: float cast hang climb pat slip fall wave
   Точка (x, y) — ступни, а в позах, где он держится, — его кисть.
   ============================================================ */
;(function bones028(root){

"use strict";

const R = root.ArtsBackPixelRig;
const X = root.ArtsBackChibi;

if(!R || !X)return;

const {material, clamp, mix, TAU} = R;
const {ease, box, leg, arm} = X;

const BONE = material(["#4b3d4c", "#8d7b78", "#cdbd9e", "#f1e8c8", "#fffdec"]);
const BLUE = material(["#12204a", "#22408a", "#3a70c4", "#6cb0f0", "#c4ecff"]);
const GOLD = material(["#5e3322", "#a4662c", "#df9e42", "#ffdb78", "#fff6cc"], {metal:true});
const DARK = material(["#080610", "#140e1e"]);
const EYE = material(["#4fd0ff", "#a8f2ff", "#ffffff"], {glow:true});

const SKULL = [
    "..44443..",
    ".4555443.",
    "455554443",
    "4kkk44kkk",
    "4kkk44kkk",
    "4kkk44kkk",
    "344433433",
    ".3443343.",
    ".2323232."
];

const INK = {"1":[BONE, .1], "2":[BONE, .3], "3":[BONE, .5], "4":[BONE, .7], "5":[BONE, .95], k:[DARK, .5]};

const foot = r => r.poly([-1.5, -1.8, 1.2, -1.8, 1.6, -1.1, 3, -.9, 3, 0, -1.6, 0], BONE, {v:.62, bevel:1});

/* позы, в которых он держится рукой */
const HELD = {hang:1, climb:1, pat:1, slip:1};

const REST = {
    hx:0, hy:-6, lean:0, hr:0, hdx:0, hdy:0,
    ax:-1.7, ay:0, ar:.25, bx:1.9, by:0, br:.15,
    nx:5, ny:-6, fx:-4.6, fy:-6, reach:4.4, jaw:0, eye:2
};

class Bones{

    constructor(){
        this.t = Math.random() * 9;
        this.T = 0;
        this.name = "float";
        this.p = Object.assign({}, REST);
        this.sheet = new X.Sheet(76, 84, 38, 52);
        this.sway = {x:0, v:0};         /* раскачка всего тела */
        this.vx = 0;
        this.vy = 0;
        this.scarf = [];
        this.look = "";                 /* "", shut, wide, calm */
        this.bare = false;              /* шарф сорван */
        this.at = [0, 0];               /* кисть в мире после draw */
        this.blink = 2;

        for(let i = 0; i < 6; i++)this.scarf.push([-3 - i * 1.6, -11 + i, 0, 0]);
    }

    act(name){
        if(this.name !== name){
            this.name = name;
            this.T = 0;
        }

        return this;
    }

    pose(){
        const t = this.t, T = this.T, q = Object.assign({}, REST), a = Math.sin(t * 2.6), n = this.name;
        const s = this.sway.x;

        if(n === "float" || n === "cast"){
            const v = clamp(this.vx / 90, -1, 1);

            q.hy = -7 + a * .4; q.lean = .06 + v * .3;
            q.ax = -2 - v * 2.4; q.ay = -1.4 + a * .5; q.ar = .6;
            q.bx = 1 - v * 2; q.by = -.7 - a * .5; q.br = .5;
            q.nx = 4.6; q.ny = -7 + a * .5; q.fx = -4.4; q.fy = -7 - a * .5;
            q.hr = -v * .12 + Math.sin(t * .9) * .05;

            if(n === "cast"){
                const k = T < .12 ? ease.out(T / .12) * .4 : ease.out3(clamp((T - .12) / .08, 0, 1));

                q.nx = T < .12 ? 1 - k * 6 : mix(-2, 9.6, k); q.ny = T < .12 ? -15 : mix(-15, -9, k);
                q.lean += T < .12 ? -.16 : .26; q.jaw = .8; q.reach = 5;
            }
        }

        if(HELD[n]){
            /* висит: рука вытянута, тело раскачивается под ней */
            const kick = n === "climb" ? 1 : n === "slip" ? .55 : .18, w = Math.sin(t * (n === "climb" ? 13 : 4.4)) * kick;

            q.nx = 1.4; q.ny = -21.6; q.reach = 6.2;
            q.fx = -4.4 + w * 1.4; q.fy = -5.4 - Math.abs(w) * 2.4;
            q.hy = -5.6; q.lean = s * .4;
            q.ax = -2.6 - w * 3.4 - s * 3; q.ay = -.6 - Math.max(0, w) * 3.6; q.ar = .7;
            q.bx = 1.6 + w * 3.4 - s * 3; q.by = -.6 - Math.max(0, -w) * 3.6; q.br = .5;
            q.hr = -.34 + s * .1; q.hdy = -.2; q.hdx = -1.4;
            q.jaw = n === "climb" ? .5 + w * .2 : .12;

            if(n === "climb" || n === "slip"){ q.fx = -.4; q.fy = -20.4 + w * .4; q.hy = -5.6 - Math.abs(w) * .5; }

            if(n === "pat"){
                /* свободной ладонью — по латной перчатке: «всё, хватит» */
                const tap = Math.max(0, Math.sin(clamp(T - .35, 0, 1.4) * TAU * 1.45));

                q.fx = -1.6; q.fy = -21.6 - (1 - tap) * 2.4; q.jaw = 0; q.hr = -.3;
                q.ax = -1.8 - s * 2; q.bx = 1.6 - s * 2; q.ay = q.by = -.2;
            }
        }

        if(n === "fall" || n === "wave"){
            const w = Math.sin(t * 9), k = ease.out(clamp(T / .3, 0, 1));

            q.hy = -6; q.lean = 0; q.hr = -.3;
            q.nx = mix(1.4, 4.6, k); q.ny = mix(-21.6, -19.6, k) + w * .4; q.reach = 6;
            q.fx = -5.4; q.fy = -17.6 - w * .5;
            q.ax = -4.6; q.ay = -2.4 + w * .6; q.ar = .9;
            q.bx = 4.4; q.by = -3.4 - w * .6; q.br = -.7;
            q.jaw = .35;

            if(n === "wave"){
                /* прощается */
                q.nx = 5.6 + Math.sin(T * 10) * 3; q.ny = -19.6; q.fx = -4; q.fy = -7;
                q.ax = -2.4; q.ay = -.8; q.bx = 2.2; q.by = -1.4; q.jaw = 0; q.hr = -.16;
            }
        }

        q.eye = this.look === "wide" ? 2.6 : 1.8;

        return q;
    }

    /* o: vx, vy — скорость (для шарфа и наклона), pull — рывок раскачки */
    update(dt, o){
        const v = o || {}, q = this.pose(), k = 1 - Math.exp(-dt * (HELD[this.name] ? 20 : 15)), p = this.p;

        this.t += dt;
        this.T += dt;
        this.blink -= dt;
        if(this.blink < -.12)this.blink = 1.6 + Math.random() * 3;

        for(const n in q)p[n] += (q[n] - p[n]) * k;

        this.vx += ((v.vx || 0) - this.vx) * (1 - Math.exp(-dt * 10));
        this.vy += ((v.vy || 0) - this.vy) * (1 - Math.exp(-dt * 10));
        X.spring(this.sway, v.pull || 0, dt, 34, 1.6);

        /* шарф: цепочка точек за плечом */
        let ax = p.hx - 2.6 + p.lean * 6, ay = p.hy - 5;

        for(let i = 0; i < this.scarf.length; i++){
            const s = this.scarf[i], w = Math.sin(this.t * 7 - i * .9) * (4 + i * 3);

            s[2] += ((-this.vx * .9 - 16) - s[2] * 3 + w * 5) * dt * 6;
            s[3] += ((-this.vy * .9 + 34) - s[3] * 3 + w * 4) * dt * 6;
            s[0] += s[2] * dt;
            s[1] += s[3] * dt;

            const dx = s[0] - ax, dy = s[1] - ay, d = Math.hypot(dx, dy) || 1, l = 1.9;

            s[0] = ax + dx / d * l;
            s[1] = ay + dy / d * l;
            ax = s[0];
            ay = s[1];
        }

        return this;
    }

    paint(){
        const rig = this.sheet.rig, p = this.p, m = this;

        rig.begin(1, 1);

        /* хвост шарфа */
        if(!m.bare){
            const pts = [p.hx - 2 + p.lean * 6, p.hy - 5.2];

            for(const s of m.scarf)pts.push(s[0], s[1]);
            rig.next();
            rig.tube(pts, 1.5, .8, BLUE);
        }

        leg(rig, p.hx - 1.3, p.hy + .4, p.ax, p.ay, p.ar, BONE, foot, .85);
        leg(rig, p.hx + 1.3, p.hy + .4, p.bx, p.by, p.br, BONE, foot, .85);

        rig.push(p.hx, p.hy, p.lean);
        rig.push(0, 6);

        /* рука, вытянутая вверх, должна доставать до цели при любом наклоне */
        const c = Math.cos(-p.lean), s = Math.sin(-p.lean), to = (x, y) => [(x - p.hx) * c - (y - p.hy) * s, (x - p.hx) * s + (y - p.hy) * c - 6];
        const N = to(p.nx, p.ny), F = to(p.fx, p.fy), hand = {hand:BONE, thick:.8, palm:1.3, upper:p.reach, fore:p.reach};

        arm(rig, -2.6, -9.6, F[0], F[1], BONE, Object.assign({}, hand, {bend:-1}));

        /* таз, позвоночник, рёбра */
        rig.next();
        rig.line(0, -11, 0, -5, BONE, .45, 1.4);
        rig.next();
        rig.poly([-2.8, -11, 2.8, -11, 3.3, -8.4, 2, -6.6, -2, -6.6, -3.3, -8.4], DARK, {v:.6});
        rig.next(R.F_FLAT);
        for(let i = 0; i < 3; i++)rig.line(-2.8 + i * .3, -10 + i * 1.5, 2.8 - i * .3, -10 + i * 1.5, BONE, .8 - i * .1);
        rig.next();
        rig.poly([-2.9, -6.2, 2.9, -6.2, 3.3, -3.6, .6, -2.4, -2.6, -3.4], BLUE, {v:.5, bevel:1});
        rig.next(R.F_FLAT);
        box(rig, -2.8, -6.4, 5.7, 1, GOLD, .6);
        box(rig, -.6, -6.7, 1.6, 1.6, GOLD, .95);

        /* голова */
        rig.push(p.hdx + .3, -11 + p.hdy, p.hr);
        rig.next();
        rig.poly([-2.4, -.4, 3, -.4, 2.6, .7 + p.jaw * 1.9, -1.4, .7 + p.jaw * 1.4], BONE, {v:.35});
        rig.next();
        rig.stamp(SKULL, INK, 4.4, 8.6);
        rig.next(R.F_FLAT);

        const shut = m.look === "shut" || m.blink < 0 && m.look !== "wide", z = p.eye;

        /* в чёрных глазницах — синие огоньки; зрачок белый, но маленький */
        for(const x of [-1.9, 3.1]){
            if(shut)box(rig, x - 1.2, -4, 2.4, .6, EYE, .2);
            else{
                box(rig, x - z / 2, -4.1 - z / 2, z, z, EYE, .15);
                box(rig, x - .5, -4.6, 1, 1, EYE, m.look === "calm" ? .5 : .95);
            }
        }

        rig.pop();

        /* шарф на шее */
        if(!m.bare){
            rig.next();
            rig.poly([-3.4, -12, 3.2, -12, 3.6, -10, 1.2, -9, -3, -9.4], BLUE, {v:.62, bevel:1.1});
        }

        const j = arm(rig, 2.6, -9.6, N[0], N[1], BONE, hand);

        rig.pop();
        rig.pop();

        /* настоящая кисть: рука могла не дотянуться */
        const C = Math.cos(p.lean), S = Math.sin(p.lean), y = j[3] + 6;

        m.grip = [p.hx + j[2] * C - y * S, p.hy + j[2] * S + y * C];
    }

    draw(q, x, y, o){
        const v = o || {}, f = (v.face || 1) < 0 ? -1 : 1, k = v.k || 1, held = HELD[this.name] && v.hold !== false;

        this.paint();
        this.sheet.bake({outline:"#0b0716", rim:v.rim || "#cfeaff", rimK:.34, back:v.back || "#4a8cff", backK:v.backK === undefined ? .3 : v.backK, tint:v.tint, tintK:v.tintK || 0});

        q.save();
        q.translate(x, y);
        if(v.rot)q.rotate(v.rot);
        if(held)q.rotate(-this.sway.x * .5 * f);
        q.scale(f * k, k);
        if(held)q.translate(-this.grip[0], -this.grip[1]);
        if(v.alpha !== undefined)q.globalAlpha *= v.alpha;
        q.imageSmoothingEnabled = false;
        this.sheet.stamp(q, 0, 0);
        q.restore();
    }
}

/* ---------- спутник в игре ---------- */

let mate = null, last = -1, cd = 0, px0 = 0, py0 = 0, failed = 0;

/* рисует спутника вместо старого значка; false — пусть рисует прежний код */
function companionDraw(q, x, y){
    if(failed > 2)return false;

    try{
        mate = mate || new Bones();

        const dt = last < 0 ? 0 : clamp(visualTime - last, 0, .05), side = player.x < companion.x - 3 ? -1 : player.x > companion.x + 3 ? 1 : mate.face || 1;

        if(dt > 0){
            const vx = clamp((companion.x - px0) / dt, -260, 260), vy = clamp((companion.y - py0) / dt, -260, 260);

            /* перезарядка прыгнула вверх — значит, только что бросил кость */
            if(companion.cd > cd + .5)mate.act("cast");
            if(mate.name === "cast" && mate.T > .42)mate.act("float");
            if(mate.name !== "cast")mate.face = Math.abs(vx) > 24 ? Math.sign(vx) : side;
            mate.update(dt, {vx:vx * mate.face, vy});
        }

        last = visualTime;
        px0 = companion.x;
        py0 = companion.y;
        cd = companion.cd;
        mate.draw(q, x, y + 1, {face:mate.face || 1, k:.86});

        return true;
    }catch(error){
        if(!failed++)console.error("[BONES 0.28]", error);

        return false;
    }
}

root.ArtsBackBones = {version:"0.28", Bones, companion:companionDraw, BONE, BLUE, GOLD, DARK, EYE};

})(typeof window !== "undefined" ? window : globalThis);
