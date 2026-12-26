/* ============================================================
   КУЗНЕЦ
   Рыжий бородач из кузницы у дороги: очки на лбу, кожаный фартук,
   молот. Того же роста и сложения, что рыцарь, — скелет у них общий
   (Chibi). +x — в сторону собеседника.
   ============================================================ */
;(function blacksmith025(root){

"use strict";

const R = root.ArtsBackPixelRig;
const X = root.ArtsBackChibi;
const {material, mix, Cloth} = R;
const {BONE, ease, part, spring, box} = X;
const PI = Math.PI;

const SKIN = material(["#7a3a3a", "#b86a5c", "#e8a688", "#fbcfae", "#fff0d8"]);
const RED = material(["#4a0f14", "#8a2016", "#c8401a", "#ee6c22", "#ffa24a"]);
const CLOTH = material(["#211d33", "#3a3453", "#5d5478", "#8a80a2"]);
const PANTS = material(["#17131f", "#2b2335", "#43384d", "#5c5066"]);
const HIDE = material(["#2c1610", "#54301c", "#844f2a", "#b27740", "#dba663"]);
const IRON = material(["#141826", "#36405c", "#6d7d98", "#b4c6d6", "#f6fbff"], {metal:true});
const BRASS = material(["#3a2014", "#7c4a1c", "#c48a34", "#f6c65c", "#fff2b4"], {metal:true});
const WOOD = material(["#2c1712", "#5b3520", "#8f5a32", "#c08a50"]);
const GLASS = material(["#0f3c50", "#1f7c92", "#54c6cc", "#c8fff0"], {metal:true});
const DARK = material(["#1a0a12", "#2c1018"], {glow:true});
const EYE = material(["#fff6ea", "#ffffff"], {glow:true});

/* голова без бороды: затылок, лоб с очками, нос */
const HEAD = [
    "....rrrrr....",
    "..rrRRRRRrr..",
    ".rlllllllll..",
    "llllGgllGgl..",
    ".rRlgglbggl..",
    "rRRsssssssSS.",
    "rRsssssssssSS",
    "rRssssssssSSs",
    "rRrsssssssnnn",
    "rRRRRsssrnnnn",
    "rRRRRRRRRRRRr",
    ".rRRRRRRRRRR."
];

const INKS = {
    r:[RED, .3], R:[RED, .6], s:[SKIN, .6], S:[SKIN, .85], n:[SKIN, .95], d:[SKIN, .3],
    l:[HIDE, .3], b:[BRASS, .6], g:[GLASS, .4], G:[GLASS, .95]
};

const REST = {
    hy:-6, hx:0, lean:0, y:0, sx:1, sy:1,
    ax:-2.4, ar:0, bx:2.6, by:0, br:0,
    nx:6, ny:-6, fx:-6, fy:-6.4,
    hr:0, hdx:0, hdy:0, brow:0,
    ha:-1.2, hold:1, flask:0, two:0, thumb:0
};

const BEAT = 1.04;             /* секунд на удар молота */

class Blacksmith{

    constructor(){
        this.sheet = new X.Sheet(84, 66, 42, 54);
        this.t = 0;
        this.face = -1;
        this.turn = -1;
        this.mode = "forge";
        this.talk = 0;
        this.jaw = 0;
        this.hit = 0;
        this.up = 0;
        this.spark = false;
        this.modeT = 0;
        this.p = Object.assign({}, REST);
        this.ham = {x:-1.2, v:0};
        this.nod = {x:0, v:0};
        this.was = false;
        this.beard = new Cloth(3, 4, (q, r) => [(q - 1) * (4.6 - r * 1.15) + 1.2, r * 2.15], {stiff:.2, damp:.76, wind:.03, speed:2.4});
        this.hair = null;
    }

    set(mode){
        if(this.mode !== mode){
            this.mode = mode;
            this.modeT = 0;
        }
    }

    pose(){
        const t = this.t, m = this.modeT;
        const p = Object.assign({}, REST);
        const breath = Math.sin(t * 2.3);
        let rate = 13, direct = false;

        p.hdy = breath * .35;
        p.hy += breath * .2;
        p.hr = Math.sin(t * .9) * .03;

        switch(this.mode){

        case "forge":{
            /* медленно поднял, задержал, обрушил, отскок от наковальни */
            const q = (t / BEAT) % 1;
            const lift = ease.io(part(q, .1, .52)), fall = ease.in3(part(q, .62, .74)), back = ease.bump(part(q, .74, .96));

            this.up = lift * (1 - fall);
            p.ha = mix(.42, -2.5, lift) + (q > .52 && q < .62 ? -.12 : 0) + 2.92 * fall - back * .34;
            p.nx = mix(7.6, 3.4, this.up);
            p.ny = mix(-8.4, -16.6, this.up) - back * 1.2;
            p.fx = 7.2; p.fy = -7.4 - back * .5;
            p.lean = mix(.26, -.16, this.up);
            p.hy = -5.4 - this.up * .8 + fall * .5;
            p.hr = mix(.16, -.1, this.up);
            p.hdy += fall * (1 - part(q, .76, .9)) * 1;
            p.ax = -3.6; p.ar = (1 - this.up) * .3; p.bx = 3.4; p.by = -this.up * .7;
            p.brow = .7;
            p.sy = 1 + this.up * .05;
            direct = true;
            rate = 45;
            break;
        }

        case "hello":
            p.nx = 9.6 + Math.sin(t * 9) * 1.6; p.ny = -15.6 - Math.abs(Math.sin(t * 9)) * .6; p.hold = 0; p.brow = -1; p.hr = -.08; p.lean = -.05;
            p.by = -Math.max(0, Math.sin(t * 9)) * .7; p.fx = -5; p.fy = -6.2;
            break;

        case "lean":
            /* опирается на молот, как на трость */
            p.nx = 8.4; p.ny = -9.2; p.ha = PI / 2; p.fx = 7.6; p.fy = -10; p.lean = .17; p.hx = .6;
            p.bx = 1.4; p.ax = -3; p.ar = .35; p.brow = -.4; p.hr = -.05 + breath * .02; p.two = 1;
            break;

        case "ask":
            p.nx = 8; p.ny = -11.6 + Math.sin(t * 4) * .9; p.fx = -7; p.fy = -11 + Math.sin(t * 4 + 1) * .9;
            p.hold = 0; p.brow = -.8; p.hr = .06 + Math.sin(t * 2.7) * .08; p.hdx = .5;
            break;

        case "proud":{
            const k = ease.io(Math.min(1, m * 3));

            p.nx = 8.6; p.ny = -9 - k * 6.8; p.fx = -5.4; p.fy = -7.4; p.flask = 1; p.hold = 0;
            p.brow = -.6; p.hr = -.14; p.lean = -.1; p.hy = -6.3; p.sy = 1.03;
            break;
        }

        case "stern":
            p.nx = 9.4; p.ny = -13 + Math.sin(t * 7) * .9; p.hold = 0; p.thumb = 1; p.fx = -5.2; p.fy = -7.6;
            p.brow = 1; p.lean = .16; p.hr = .06; p.bx = 4; p.hdx = .6;
            break;

        case "cross":
            p.nx = -1.4; p.ny = -8.4 + breath * .2; p.fx = 4; p.fy = -7.4 + breath * .2; p.hold = 0; p.two = 1;
            p.brow = .4; p.hr = .02; p.lean = -.05;
            p.br = -Math.max(0, Math.sin(t * 6)) * .3;
            break;

        case "point":
            p.fx = -9.4; p.fy = -14.4 + Math.sin(t * 4) * .5; p.hold = 0; p.thumb = 2; p.nx = 6; p.ny = -7;
            p.brow = -.4; p.hr = -.16; p.hdx = -.6; p.lean = -.07;
            break;

        case "demand":
            /* рука вперёд ладонью кверху, пальцы поторапливают */
            p.nx = 10; p.ny = -10.8 + Math.max(0, Math.sin(t * 6.5)) * 1.1; p.hold = 0; p.fx = -5; p.fy = -7;
            p.lean = .15; p.hdx = .5; p.brow = -.4; p.bx = 3.8; p.hr = .02;
            break;

        case "take":
            /* держит подарок двумя руками и не верит */
            p.nx = 8.2; p.ny = -11.6 + breath * .3; p.fx = 7; p.fy = -10.8 + breath * .3; p.two = 1; p.hold = 0;
            p.brow = -1; p.hr = .12; p.lean = .06; p.hdx = .3;
            break;

        case "shock":{
            const k = ease.out ? ease.out(Math.min(1, m * 5)) : Math.min(1, m * 5);

            p.nx = 9; p.ny = -15.4 + Math.sin(t * 17) * .3; p.fx = -8.4; p.fy = -14.6 - Math.sin(t * 17) * .3; p.hold = 0;
            p.lean = -.2 * k; p.hr = -.16; p.brow = -1.5; p.y = -Math.sin(Math.min(1, m * 4) * PI) * 3; p.ax = -3.6;
            rate = 24;
            break;
        }

        case "fear":{
            /* вжался, ладони вперёд, дрожит */
            const j = Math.sin(t * 34) * .28;

            p.hx = -1.6; p.hy = -5; p.lean = -.26 + j * .03; p.hr = .16; p.hdy = .8 + j * .3; p.hdx = -.4; p.brow = -1.5;
            p.nx = 6.8 + j; p.ny = -13.4; p.fx = 5 - j; p.fy = -11.6; p.two = 1; p.hold = 0; p.ax = -5; p.ar = .2; p.bx = 1.6;
            rate = 18;
            break;
        }

        case "yield":
            /* понял, что ничего не сделает: руки повисли, голова вниз */
            p.hy = -5.3; p.lean = .16; p.hr = .34; p.hdy = 1.3 + breath * .2; p.hdx = .6; p.brow = -1.3;
            p.nx = 4; p.ny = -4 + breath * .2; p.fx = -3; p.fy = -4 + breath * .2; p.hold = 0;
            rate = 6;
            break;

        case "bow":
            /* на коленях у трона */
            p.hy = -4.4; p.hx = -1.6; p.lean = .48 + breath * .02; p.hr = .5; p.hdy = 1; p.hdx = .6; p.brow = -1.2;
            p.ax = -5.6; p.ar = .5; p.bx = 2.6; p.nx = 5.6; p.ny = -6; p.fx = 4.6; p.fy = -6.2; p.two = 1; p.hold = 0;
            break;

        case "laugh":{
            const s = Math.abs(Math.sin(t * 9.5));

            p.nx = 3.6; p.ny = -6.4; p.fx = -4.4; p.fy = -6.4; p.hold = 0; p.brow = -1;
            p.y = -s * 1.3; p.hr = -.3 + s * .12; p.lean = -.16 + s * .07; p.hdy = -s * .6; p.sy = 1 + s * .03;
            break;
        }

        }

        p.rate = rate;
        p.direct = direct;

        return p;
    }

    update(dt){
        this.t += dt;
        this.modeT += dt;
        this.turn += Math.max(-dt * 12, Math.min(dt * 12, this.face - this.turn));

        const q = this.pose(), p = this.p;
        const k = 1 - Math.exp(-dt * q.rate);

        for(const n in REST){
            if(n === "ha" || n === "hold" || n === "flask")continue;
            p[n] += (q[n] - p[n]) * k;
        }

        p.hold = q.hold;
        p.flask = q.flask;
        p.thumb = q.thumb;

        if(q.direct){
            this.ham.x = q.ha;
            this.ham.v = 0;
        }else spring(this.ham, q.ha, dt, 190, 15);

        p.ha = this.ham.x;
        spring(this.nod, q.hr, dt, 260, 17);
        p.hr = this.nod.x;

        /* рот */
        const want = this.talk ? .35 + Math.abs(Math.sin(this.t * 13) * Math.sin(this.t * 5.3)) * .75 : this.mode === "laugh" ? .95 : this.mode === "shock" ? .8 : this.mode === "fear" ? .32 + Math.sin(this.t * 34) * .08 : 0;

        this.jaw += (want - this.jaw) * (1 - Math.exp(-dt * 26));

        /* борода — ткань, тянется за подбородком */
        const a = this.at(-3.8, -1.2), b = this.at(1.2, -.4), c = this.at(5.8, -1.2);

        this.hair = this.beard.step(dt, [...a, ...b, ...c], 0, this.jaw * .35, this.t);

        /* касание наковальни */
        const phase = (this.t / BEAT) % 1;
        const now = this.mode === "forge" && phase > .735 && phase < .9;

        this.spark = now && !this.was;
        this.was = now;
        if(this.spark)this.hit = 1;
        this.hit = Math.max(0, this.hit - dt * 5);
    }

    /* точка головы (ноль — шея) в координатах корня */
    at(x, y){
        const p = this.p;
        const a = p.hr, hx = p.hdx + .4 + Math.cos(a) * x - Math.sin(a) * y, hy = -5 + p.hdy + Math.sin(a) * x + Math.cos(a) * y;
        const c = Math.cos(p.lean), n = Math.sin(p.lean);

        return [(p.hx + c * hx - n * hy) * p.sx, p.y + (p.hy + n * hx + c * hy) * p.sy];
    }

    draw(ctx, x, y){
        const rig = this.sheet.rig, p = this.p, t = this.t;

        rig.begin(Math.abs(this.turn) < .28 ? .28 * (this.turn < 0 ? -1 : 1) : this.turn, 1);
        rig.push(0, p.y, 0, p.sx, p.sy);

        const boot = v => r => {
            r.poly([-2, -2.8, 1.5, -2.8, 1.7, -1.9, 3.6, -1.6, 3.9, 0, -2.1, 0], HIDE, {v, bevel:1});
            r.line(-2, -.3, 3.6, -.3, HIDE, .1);
        };

        X.leg(rig, p.hx - 1.9, p.hy + .4, p.ax, 0, p.ar, PANTS, boot(.26), 1.8);
        X.leg(rig, p.hx + 1.9, p.hy + .4, p.bx, p.by, p.br, PANTS, boot(.5), 1.8);

        rig.push(p.hx, p.hy, p.lean);
        rig.push(0, 6);

        const arm = (sx, tx, ty, bend) => X.arm(rig, sx, -9.8, tx, ty, CLOTH, {lower:SKIN, sleeve:1, thick:1.8, bend, hand:HIDE, palm:1.9});
        const far = () => arm(-BONE.shoulder - .4, p.fx, p.fy, p.fx > 0 ? -1 : 1);

        const ham = () => {
            const cane = this.mode === "lean" ? 0 : 1;

            rig.push(p.nx, p.ny, p.ha - p.lean);
            rig.next();
            rig.limb(cane ? -2.4 : -.6, 0, 1, 7.4, 0, .9, WOOD);
            rig.next();
            rig.poly([6, -3.6, 10, -3.6, 10, 3.6, 6, 3.6], IRON, {v:.52, bevel:1.2, power:.5});
            rig.line(6.6, -3, 9.4, -3, IRON, .95);
            rig.pop();
        };
        const over = p.hold && p.ha < -1.25;

        if(over)ham();
        if(!p.two && p.fx < 4)far();

        /* торс бочонком и фартук */
        rig.next();
        rig.poly([-4.2, -11.2, 4.2, -11.2, 5.4, -8.6, 5, -4.4, -5, -4.4, -5.4, -8.6], CLOTH, {v:.52, cyl:[0, 5.6]});
        rig.next();
        rig.poly([-2.4, -10.2, 4, -10.2, 5.2, -7, 5, -2.2, -3, -2.2, -3.6, -7], HIDE, {v:.6, cyl:[1, 5.4]});
        rig.line(-2.4, -10.2, -3.8, -11.4, HIDE, .8);
        rig.next();
        box(rig, -4.8, -6.4, 9.8, 1.4, HIDE, .24);
        box(rig, .8, -6.8, 2.2, 2.1, BRASS, .75);

        if(p.two || p.fx >= 4)far();

        /* голова */
        rig.push(p.hdx + .4, -11 + p.hdy, p.hr);
        rig.next();
        rig.stamp(HEAD, INKS, 6.5, 12);
        this.look(rig, t);
        rig.pop();
        rig.pop();
        rig.pop();
        rig.pop();

        /* борода поверх груди */
        if(this.hair){
            rig.next();
            rig.mesh(this.hair, 3, 4, RED, (u, v) => .74 - v * .3 + Math.sin(u * 9 + 1) * .16);
        }

        rig.push(0, p.y, 0, p.sx, p.sy);
        rig.push(p.hx, p.hy, p.lean);
        rig.push(0, 6);
        rig.push(p.hdx + .4, -11 + p.hdy, p.hr);
        this.mouth(rig);
        rig.pop();

        /* ближняя рука и ноша */
        const nx = p.nx, ny = p.ny;

        if(p.hold && !over)ham();

        if(p.flask){
            const bx = nx + .4, by = ny - 3.6;

            rig.next();
            rig.ball(bx, by, 2.7, 2.8, GLASS);
            box(rig, bx - 1, by - 5, 2, 2.6, GLASS, .7);
            rig.next();
            box(rig, bx - 1.2, by - 6.2, 2.4, 1.6, WOOD, .8);

            for(let i = 0; i < 3; i++)rig.dot(bx - 1.3 + i * 1.3, by + 1.6 - ((t * 4 + i * 1.3) % 3), EYE, 1);
        }

        arm(BONE.shoulder + .2, nx, ny, nx < 0 ? -1 : 1);

        if(p.thumb){
            const a = p.thumb === 2 ? -2.5 : -.5, hx = p.thumb === 2 ? p.fx : nx, hy = p.thumb === 2 ? p.fy : ny;

            rig.next();
            rig.limb(hx, hy, .9, hx + Math.cos(a) * 3.4, hy + Math.sin(a) * 3.4, .7, HIDE);
        }

        rig.pop();
        rig.pop();
        rig.pop();

        this.tool = [x + this.face * nx, y + ny];
        this.sheet.bake({outline:"#120a14", rim:"#ffe2b0", rimK:.16, back:"#ff8a3c", backK:.34});
        this.sheet.stamp(ctx, x, y);
    }

    look(rig, t){
        const p = this.p, joy = this.mode === "laugh" || this.mode === "proud";
        const blink = t % 3.7 < .12;

        rig.next(R.F_FLAT);

        for(const ex of [-.4, 3.6]){
            if(joy){
                rig.line(ex - .7, -4.2, ex + .4, -5.3, DARK, .5);
                rig.line(ex + .4, -5.3, ex + 1.5, -4.2, DARK, .5);
            }else if(this.mode === "shock" || this.mode === "fear"){
                box(rig, ex - .9, -6.6, 2.8, 3, EYE, .6);
                box(rig, ex + .4, -5.6, .9, 1, DARK, .2);
            }else if(blink)box(rig, ex - .4, -5, 1.9, .9, DARK, .5);
            else{
                box(rig, ex - .5, -6, 2, 2.1, EYE, .6);
                box(rig, ex + .5, -6, 1, 2.1, DARK, .2);
            }
        }

        const b = p.brow;

        rig.limb(-1.5, -7 - b * .5, .6, 1.2, -7 + b * .7, .6, RED);
        rig.limb(3, -7 + b * .7, .6, 5.6, -7 - b * .5, .6, RED);
    }

    mouth(rig){
        const j = this.jaw;

        rig.next(R.F_FLAT);
        if(j > .08)rig.ball(3.4, -.6 + j * .5, 1.9, .3 + j * 1.3, DARK);

        rig.next();
        rig.limb(3.4, -2.2, 1, -.6, -1.4 - j * .3, .7, RED);
        rig.next();
        rig.limb(4, -2.2, 1, 7, -1.6 - j * .3, .6, RED);
        rig.next();
        rig.ball(5, -3.3, 1.7, 1.3, SKIN);
    }
}

root.ArtsBackBlacksmith = Blacksmith;

if(typeof module === "object" && module && module.exports)module.exports = Blacksmith;

})(typeof window !== "undefined" ? window : globalThis);
