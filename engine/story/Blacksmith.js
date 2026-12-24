/* ============================================================
   КУЗНЕЦ
   Рыжий великан из кузницы у дороги: борода, очки на лбу, кожаный
   фартук. Собран на PixelRig, как и боссы. +x — в сторону собеседника.
   ============================================================ */
;(function blacksmith024(root){

"use strict";

const R = root.ArtsBackPixelRig;
const {material, clamp, ik} = R;

const SKIN = material(["#5c2a2c", "#9c5342", "#d08664", "#f0b48c", "#ffdcb6"]);
const RED = material(["#42101a", "#80261a", "#bd4b1e", "#ea7f30", "#ffb964"]);
const CLOTH = material(["#241f36", "#3b3452", "#5b5174", "#867b9c"]);
const HIDE = material(["#26130f", "#4a2819", "#754426", "#a3693b", "#cf9857"]);
const IRON = material(["#141826", "#36405c", "#6d7d98", "#b4c6d6", "#f6fbff"], {metal:true});
const BRASS = material(["#3a2014", "#7c4a1c", "#c48a34", "#f6c65c", "#fff2b4"], {metal:true});
const WOOD = material(["#2c1712", "#5b3520", "#8f5a32", "#c08a50"]);
const GLASS = material(["#0f3c50", "#1f7c92", "#54c6cc", "#c8fff0"], {metal:true});
const DARK = material(["#1a0a12", "#2c1018"]);
const EYE = material(["#ffffff", "#ffffff"], {glow:true});
const HOT = material(["#a8241c", "#f0641e", "#ffb440", "#fff0b0"], {glow:true});

const W = 124, H = 104, OX = 62, OY = 96;

class Blacksmith{

    constructor(){
        this.rig = new R.PixelRig(W, H, OX, OY);
        this.sheet = document.createElement("canvas");
        this.sheet.width = W;
        this.sheet.height = H;
        this.paint = this.sheet.getContext("2d");
        this.image = new ImageData(new Uint8ClampedArray(this.rig.out.buffer), W, H);
        this.t = 0;
        this.face = -1;
        this.mode = "forge";
        this.talk = 0;
        this.jaw = 0;
        this.hit = 0;
        this.spark = false;
        this.modeT = 0;
        this.p = null;
    }

    set(mode){
        if(this.mode !== mode){
            this.mode = mode;
            this.modeT = 0;
        }
    }

    pose(){
        const t = this.t, m = this.modeT;
        const p = {
            lean:Math.sin(t * 1.1) * .012, head:Math.sin(t * .9) * .03, hy:0, dy:Math.sin(t * 2) * .5,
            ax:15, ay:-27, bx:-13, by:-26, brow:0, hammer:0, bottle:0
        };

        if(this.mode === "forge"){
            /* удар молота: медленный замах, быстрый удар */
            const q = (t * 1.05) % 1;
            const up = q < .62 ? Math.sin(q / .62 * Math.PI / 2) : Math.max(0, 1 - (q - .62) / .1);

            Object.assign(p, {ax:17 - up * 6, ay:-27 - up * 34, bx:18, by:-25, hammer:1, lean:.09 - up * .14, head:.2 - up * .12, brow:.5});
            this.up = up;
        }

        if(this.mode === "hello")Object.assign(p, {ax:21, ay:-54 + Math.sin(t * 9) * 3, bx:-14, by:-28, brow:-.9, head:-.06});
        if(this.mode === "lean")Object.assign(p, {ax:18, ay:-25, bx:12, by:-24, lean:.13, head:.06, brow:-.4});
        if(this.mode === "ask")Object.assign(p, {ax:20, ay:-44 + Math.sin(t * 5) * 1.5, bx:-13, by:-27, brow:-.7, head:.05 + Math.sin(t * 3) * .04});
        if(this.mode === "proud")Object.assign(p, {ax:16, ay:-54 - Math.sin(Math.min(1, m * 2) * 1.57) * 5, bx:-13, by:-27, brow:-.5, head:-.1, bottle:1});
        if(this.mode === "stern")Object.assign(p, {ax:25, ay:-40 + Math.sin(t * 7) * .8, bx:16, by:-25, brow:1, head:.1, lean:.12});
        if(this.mode === "cross")Object.assign(p, {ax:4, ay:-37, bx:7, by:-34, brow:.4, head:.02});
        if(this.mode === "point")Object.assign(p, {ax:-22, ay:-49 + Math.sin(t * 4), bx:13, by:-26, brow:-.3, head:-.1});

        if(this.mode === "laugh"){
            const s = Math.abs(Math.sin(t * 9));

            Object.assign(p, {ax:9, ay:-32, bx:-7, by:-32, brow:-1, head:-.22 + s * .06, dy:-s * 1.6});
        }

        return p;
    }

    update(dt){
        this.t += dt;
        this.modeT += dt;

        const target = this.pose();
        const k = this.p ? 1 - Math.exp(-dt * (this.mode === "forge" ? 40 : 13)) : 1;

        if(!this.p)this.p = target;
        else for(const n in target)this.p[n] += (target[n] - this.p[n]) * k;

        const want = this.talk ? .35 + Math.abs(Math.sin(this.t * 13) * Math.sin(this.t * 5.3)) * .75 : this.mode === "laugh" ? .9 : 0;

        this.jaw += (want - this.jaw) * (1 - Math.exp(-dt * 26));

        /* момент касания наковальни */
        const now = this.mode === "forge" && this.up < .05;

        this.spark = now && !this.was;
        this.was = now;
        if(this.spark)this.hit = 1;
        this.hit = Math.max(0, this.hit - dt * 5);
    }

    arm(rig, sx, sy, tx, ty, bend){
        const j = ik(sx, sy, tx, ty, 12, 12, bend);

        rig.next();
        rig.limb(sx, sy, 5.2, j[0], j[1], 4.3, CLOTH);
        rig.next();
        rig.limb(j[0], j[1], 3.9, j[2], j[3], 3, SKIN);
        rig.next();
        rig.limb((j[0] + j[2]) / 2, (j[1] + j[3]) / 2, 3.9, j[2] * .8 + j[0] * .2, j[3] * .8 + j[1] * .2, 3.7, HIDE);

        return j;
    }

    hand(rig, x, y){
        rig.next();
        rig.ball(x, y, 3.8, 3.5, SKIN);
        rig.line(x + 1, y + 1, x + 3, y + .5, SKIN, .3);
    }

    draw(q, x, y){
        const rig = this.rig, p = this.p || this.pose();
        const t = this.t;
        const b = p.dy;

        rig.begin(this.face, 1);
        rig.push(0, 0, p.lean);

        /* дальняя рука */
        const far = this.arm(rig, -11, -46 + b, p.bx, p.by, p.bx > 0 ? 1 : -1);

        this.hand(rig, far[2], far[3]);

        /* корпус */
        rig.next();
        rig.poly([-15, -44 + b, -10, -51 + b, -2, -54 + b, 8, -52 + b, 14, -45 + b, 16, -32 + b, 15, -18, -15, -18, -16, -32 + b], CLOTH, {v:.52, cyl:[1, 17]});
        rig.next();
        rig.ball(2, -30 + b, 14.5, 12, CLOTH);
        rig.next();
        rig.poly([-6, -46 + b, 10, -46 + b, 13, -34 + b, 15, -18, -11, -18, -10, -34 + b], HIDE, {v:.5, cyl:[2, 14]});
        rig.line(-6, -46 + b, -10, -52 + b, HIDE, .7, true);
        rig.line(10, -46 + b, 8, -52 + b, HIDE, .8, true);
        rig.line(-8, -31 + b, 13, -31 + b, HIDE, .22);
        rig.next();
        rig.poly([1, -30 + b, 10, -30 + b, 9, -23 + b, 2, -23 + b], HIDE, {v:.72, bevel:1});
        rig.next();
        rig.ball(-4, -45 + b, 1.5, 1.5, BRASS);
        rig.next();
        rig.ball(9, -45 + b, 1.5, 1.5, BRASS);

        /* голова */
        rig.push(3, -52 + b, p.head);
        rig.next();
        rig.ball(-1, 0, 6, 5, SKIN);
        rig.next();
        rig.ball(-6.5, -8, 3.4, 5, RED);
        rig.next();
        rig.ball(1, -10, 8.6, 9, SKIN);
        rig.next();
        rig.ball(-5, -8.5, 2.2, 2.9, SKIN);

        /* очки кузнеца на лбу */
        rig.next();
        rig.poly([-8, -16, 9, -16.5, 9, -14.4, -8, -13.6], HIDE, {v:.4});
        for(const gx of [1.5, 7.5]){
            rig.next();
            rig.ball(gx, -16, 2.9, 2.7, BRASS);
            rig.next();
            rig.ball(gx + .2, -16, 1.7, 1.6, GLASS);
        }

        /* глаза и брови */
        const blink = (t % 3.7) < .12;
        const joy = this.mode === "laugh";

        for(const ex of [2.4, 7.4]){
            if(blink || joy){
                rig.line(ex - 1, -10.4, ex + 1, joy ? -11 : -10.4, DARK, .4);
            }else{
                rig.dot(ex - .8, -11.4, EYE, 1, 2);
                rig.dot(ex + .3, -11.4, DARK, .2);
                rig.dot(ex + .3, -10.4, DARK, .2);
            }
        }

        const br = p.brow;

        rig.next(R.F_FLAT);
        rig.limb(.6, -13.6 - br * 1.2 + .4, 1, 3.8, -13.4 + br * 1.1, 1, RED);
        rig.limb(6.2, -13.4 + br * 1.1, 1, 9, -13.6 - br * 1.2 + .4, 1, RED);

        /* борода лопатой: дышит вместе с челюстью */
        const j = this.jaw * 3;
        const sway = Math.sin(t * 1.7) * .5;

        rig.next();
        rig.poly([-7, -9, -8, -2, -6, 6 + j * .6, -1 + sway, 13 + j, 4 + sway, 16 + j, 8, 9 + j, 10.4, 1 + j * .4, 9.6, -6, 6, -4.6, 1, -4.6, -4, -6], RED, {v:.5, cyl:[2, 10], bevel:1.4, power:.3});

        for(const [a, d] of [[-3, .3], [1, .75], [5, .3]])rig.line(a, 1, a + sway * .7, 9 + j, RED, d);

        if(this.jaw > .08){
            rig.next(R.F_FLAT);
            rig.ball(5, -2.6 + j * .3, 2.8, .7 + this.jaw * 1.9, DARK);
        }

        rig.next();
        rig.limb(5.6, -5.2, 2.1, .6, -3 + j * .1, 1.2, RED);
        rig.next();
        rig.limb(6, -5.2, 2, 10, -3.2 + j * .1, 1.1, RED);
        rig.next();
        rig.ball(6.4, -7.8, 2.7, 2.3, SKIN);

        /* латунное кольцо в бороде */
        rig.next();
        rig.ball(3 + sway, 12 + j, 2, 1.6, BRASS);
        rig.pop();

        /* ближняя рука и то, что она держит */
        const near = this.arm(rig, 10, -46 + b, p.ax, p.ay, p.ax < 0 ? -1 : this.mode === "forge" ? -1 : 1);

        if(p.hammer > .3){
            const a = -1.25 + (1 - this.up) * 1.5;
            const hx = near[2] + Math.cos(a) * 15, hy = near[3] + Math.sin(a) * 15;

            rig.next();
            rig.limb(near[2] - Math.cos(a) * 4, near[3] - Math.sin(a) * 4, 1.5, hx, hy, 1.5, WOOD);
            rig.push(hx, hy, a);
            rig.next();
            rig.poly([-3.6, -6.5, 3.6, -6.5, 3.6, 6.5, -3.6, 6.5], IRON, {v:.52, bevel:1.4, power:.5});
            rig.pop();
        }

        if(p.bottle > .4){
            const bx = near[2] + 1, by = near[3] - 7;

            rig.next();
            rig.ball(bx, by, 4.2, 4.6, GLASS);
            rig.next();
            rig.poly([bx - 1.5, by - 8, bx + 1.5, by - 8, bx + 1.5, by - 4, bx - 1.5, by - 4], GLASS, {v:.7});
            rig.next();
            rig.poly([bx - 1.6, by - 10, bx + 1.6, by - 10, bx + 1.6, by - 8, bx - 1.6, by - 8], WOOD, {v:.8});

            for(let i = 0; i < 3; i++)rig.dot(bx - 2 + i * 2, by + 2 - ((t * 5 + i * 2.3) % 5), EYE, 1);
        }

        this.hand(rig, near[2], near[3]);
        rig.pop();

        this.tool = [x + this.face * (near[2]), y + near[3]];

        rig.finish({outline:"#120a14", rim:"#ffe2b0", rimK:.22, back:"#ff8a3c", backK:.42});
        this.paint.putImageData(this.image, 0, 0);
        q.drawImage(this.sheet, Math.round(x) - OX, Math.round(y) - OY);
    }
}

void HOT;
void clamp;

root.ArtsBackBlacksmith = Blacksmith;

})(typeof window !== "undefined" ? window : globalThis);
