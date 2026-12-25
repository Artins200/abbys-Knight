/* ============================================================
   ARTSBACK ENGINE II — BOSS ACTOR
   ------------------------------------------------------------------
   Машина состояний анимации босса. Ничего не меняет в игре: получает
   наблюдаемое состояние врага и решает, какой клип играть.

   Клипы:  intro · idle · walk · windup · strike · cast · channel ·
           rush · dodge · weak · roar (вторая фаза) · death
   Переходы сглаживаются по каждому параметру позы, поэтому тело
   никогда не «прыгает» между кадрами.
   ============================================================ */
;(function bossActor023(root){

"use strict";

const R = root.ArtsBackPixelRig;
const {clamp, mix, TAU} = R;

const MODELS = [];

const LENGTH = {
    intro:1.5,
    roar:1.35,
    strike:.52,
    cast:.7,
    dodge:.32,
    death:2.6,

    /* финал: последний босс не умирает, а падает на колени и раскрывается */
    kneel:1.5,
    burst:1.1,
    /* 0.27: сердце разбито — падает с неба без сил; стоит, сломленный, на коленях */
    limp:1, broken:1.2,

    /* 0.25, сцена перед боем (Audience): дремлет, прислушивается, поражён,
       говорит, в ярости, набирает воздух, боевой клич */
    rest:1, stir:1, shock:1.2, talk:1, wrath:1, inhale:.9, cry:3
};

const SCENE = {rest:1, stir:1, shock:1, talk:1, wrath:1, inhale:1, cry:1};

/* эти клипы держат последнюю позу, пока сцена не сменит их сама */
const HOLD = Object.assign({death:1, kneel:1, burst:1, limp:1, broken:1}, SCENE);

/* скорость подтягивания позы к цели, 1/с */
const RATE = {
    intro:7, idle:9, walk:15, windup:11, strike:38, cast:22, channel:9,
    rush:26, dodge:26, weak:8, roar:15, death:7, kneel:7, burst:20, limp:9, broken:8,
    rest:6, stir:5, shock:24, talk:10, wrath:17, inhale:6, cry:20
};

const ease = {
    in:k => k * k,
    out:k => 1 - (1 - k) * (1 - k),
    io:k => k * k * (3 - 2 * k),
    /* короткий всплеск: 0 → 1 → 0 */
    bump:k => Math.sin(clamp(k, 0, 1) * Math.PI)
};

class BossActor{

    constructor(id, seed){
        this.id = clamp(id | 0, 0, MODELS.length - 1);
        this.model = MODELS[this.id];
        this.seed = seed || 0;
        this.t = (this.seed % 7) * .9;
        this.mode = "idle";
        this.k = 0;
        this.clip = null;
        this.clipT = 0;
        this.variant = 0;
        this.count = 0;
        this.warn = 0;
        this.phase = 1;
        this.fury = 0;
        this.walk = 0;
        this.move = 0;
        this.face = 1;
        this.turn = 1;
        this.vx = 0;
        this.vy = 0;
        this.x = null;
        this.y = null;
        this.weak = 0;
        this.hit = 0;
        this.flinch = 0;
        this.power = 0;
        this.surge = 0;
        this.act = 0;
        this.spell = 0;
        this.special = null;
        this.pose = null;
        this.trail = [];
        this.sim = {};
        this.dead = false;
    }

    play(name, spell){
        this.clip = name;
        this.clipT = 0;

        if(spell !== undefined)this.spell = spell;
    }

    /* s: {x,y,face,phase,warn,weak,hit,freeze,dodge,channel,rush,special,dead} */
    update(dt, s){
        const first = this.x === null;

        dt = clamp(dt, 0, .05);

        if(first){
            this.x = s.x;
            this.y = s.y;
            this.face = this.turn = s.face || 1;
            this.phase = s.phase || 1;
            this.fury = this.phase === 2 ? 1 : 0;
            this.special = s.special || 0;

            if(!s.skipIntro)this.play("intro");
        }

        if(s.freeze > 0 && !s.dead){
            this.x = s.x;
            this.y = s.y;
            this.hit = s.hit || 0;
            return this;
        }

        this.t += dt;

        /* движение: по фактическому смещению, поэтому работает в любой арене */
        let dx = s.x - this.x, dy = s.y - this.y;

        if(Math.abs(dx) > 40 || Math.abs(dy) > 40)dx = dy = 0;

        this.x = s.x;
        this.y = s.y;

        if(dt > 0){
            const k = 1 - Math.exp(-dt * 14);

            this.vx += (dx / dt - this.vx) * k;
            this.vy += (dy / dt - this.vy) * k;
        }

        const speed = Math.hypot(this.vx, this.vy);
        const wantMove = clamp((speed - 5) / 26, 0, 1);

        this.move += (wantMove - this.move) * (1 - Math.exp(-dt * 9));
        this.walk += dt * (2.6 + speed * .085) * this.move;

        /* события боя */
        if(s.dead && !this.dead){
            this.dead = true;
            this.play("death");
        }

        if(s.finale && this.clip !== s.finale)this.play(s.finale);
        if(!s.finale && SCENE[this.clip])this.clip = null;

        if(!this.dead && !s.finale){
            if(s.phase === 2 && this.phase !== 2)this.play("roar");
            this.phase = s.phase || 1;

            const warn = s.warn || 0;

            if(warn > 0 && this.warn <= 0){
                this.act = this.count++ % this.model.attacks;
                this.trail.length = 0;
            }

            if(warn <= 0 && this.warn > 0 && this.clip !== "roar"){
                this.play("strike");
            }

            this.warn = warn;

            if((s.special || 0) !== this.special){
                this.special = s.special || 0;

                /* в бою замах следует за замахом почти без пауз: жест заклинания
                   вклинивается в начало замаха или в хвост удара, но никогда
                   не закрывает сам удар */
                const busy =
                    this.clip === "roar" || this.clip === "intro" ||
                    warn > .5 ||
                    (this.clip === "strike" && this.clipT < LENGTH.strike * .5);

                if(busy)this.surge = 1;
                else this.play("cast", this.special % 3);
            }

            if(s.dodge > 0 && this.clip !== "dodge" && this.clip !== "roar")this.play("dodge");
            if((s.hit || 0) > this.hit + .01)this.flinch = 1;
        }

        this.hit = s.hit || 0;
        this.weak = s.weak > 0 ? 1 : 0;
        this.fury += ((this.phase === 2 ? 1 : 0) - this.fury) * (1 - Math.exp(-dt * 2.4));
        this.flinch = Math.max(0, this.flinch - dt * 5);

        if(this.clip){
            this.clipT += dt;

            if(this.clipT >= LENGTH[this.clip] && !HOLD[this.clip])this.clip = null;
        }

        /* выбор клипа */
        if(HOLD[this.clip] || this.clip === "roar" || this.clip === "intro"){
            this.mode = this.clip;
            this.k = clamp(this.clipT / LENGTH[this.clip], 0, 1);
        }else if(this.warn > 0 && !(this.clip === "cast" && this.warn < .72)){
            this.mode = "windup";
            this.k = this.warn;
            this.clip = null;
        }else if(this.clip){
            this.mode = this.clip;
            this.k = clamp(this.clipT / LENGTH[this.clip], 0, 1);
        }else if(s.rush > 0){
            this.mode = "rush";
            this.k = 1;
        }else if(s.channel > 0){
            this.mode = "channel";
            this.k = 1;
        }else if(this.weak && this.move < .5){
            this.mode = "weak";
            this.k = 1;
        }else{
            this.mode = this.move > .15 ? "walk" : "idle";
            this.k = 0;
        }

        /* удар и заклинание ведут каждый свой вариант */
        this.variant = this.mode === "cast" ? this.spell : this.act;

        /* заряд: общий уровень свечения */
        const want =
            this.mode === "windup" ? ease.in(this.k) :
            this.mode === "strike" ? 1 - this.k :
            this.mode === "cast" ? 1 - this.k * .8 :
            this.mode === "channel" ? 1 :
            this.mode === "roar" ? ease.bump(this.k) * 1.2 :
            this.mode === "burst" || this.mode === "cry" ? 1.3 :
            this.mode === "wrath" || this.mode === "inhale" ? .8 :
            this.mode === "rush" ? .7 : 0;

        /* заклинание поверх занятого тела видно хотя бы по вспышке силы */
        this.surge = Math.max(0, this.surge - dt * 2.2);
        this.power += (Math.max(want, this.surge) - this.power) * (1 - Math.exp(-dt * 16));

        /* разворот через сужение, а не мгновенным зеркалом */
        if(s.face && this.mode !== "strike" && this.mode !== "death")this.face = s.face;

        const spinRate = s.turnRate || 13;

        this.turn += clamp(this.face - this.turn, -dt * spinRate, dt * spinRate);

        /* поза */
        const target = this.model.pose(this, ease);

        if(!this.pose){
            this.pose = Object.assign({}, target);
        }else{
            const k = 1 - Math.exp(-dt * RATE[this.mode]);

            for(const key in target)this.pose[key] += (target[key] - this.pose[key]) * k;
        }

        /* ткань живёт в координатах модели: импульс от движения — против хода */
        const side = this.turn < 0 ? -1 : 1;

        this.model.step(
            this, dt,
            clamp(-dx * side * .1, -.6, .6),
            clamp(-dy * .05, -.4, .4)
        );

        return this;
    }

    draw(rig){
        const s = Math.abs(this.turn) < .3 ? (this.turn < 0 ? -.3 : .3) : this.turn;

        rig.begin(s, 1);

        this.model.draw(rig, this, this.pose, ease);

        const look = this.model.look(this);

        look.flash = this.hit > 0 ? clamp(this.hit * 5.5, 0, .72) : 0;

        if(this.mode === "death"){
            look.melt = clamp((this.k - .34) / .66, 0, 1) * 1.02;
            look.flash = Math.max(look.flash, ease.bump(clamp(this.k * 6, 0, 1)) * .8);
        }

        if(this.mode === "intro"){
            look.melt = clamp(1 - this.k * 1.9, 0, 1);
        }

        return look;
    }
}

/* ============================================================
   ОБЩИЕ ЧАСТИ ТЕЛА И ЭФФЕКТЫ
   ============================================================ */

const parts = {

    /* поворот точки вокруг опоры */
    spin(px, py, angle, x, y){
        const c = Math.cos(angle), s = Math.sin(angle);

        return [px + c * x - s * y, py + s * x + c * y];
    },

    /* шаг: [x, y] стопы относительно её места; phase 0..TAU */
    foot(phase, length, lift){
        const p = ((phase % TAU) + TAU) % TAU / TAU;

        if(p < .56){
            const k = p / .56;

            return [mix(length, -length, k), 0];
        }

        const k = (p - .56) / .44;

        return [mix(-length, length, ease.io(k)), -Math.sin(k * Math.PI) * lift];
    },

    /* квадратичная кривая в виде точек для rig.tube */
    curve(x0, y0, x1, y1, x2, y2, n){
        const out = [];

        for(let i = 0; i <= n; i++){
            const k = i / n, q = 1 - k;

            out.push(
                q * q * x0 + 2 * q * k * x1 + k * k * x2,
                q * q * y0 + 2 * q * k * y1 + k * k * y2
            );
        }

        return out;
    },

    /* след оружия: последние положения клинка */
    track(actor, base, tip, on){
        const T = actor.trail;

        if(on)T.unshift([base[0], base[1], tip[0], tip[1]]);
        else T.pop();

        if(T.length > 8)T.length = 8;
    },

    swoosh(rig, actor, m){
        const T = actor.trail;
        const n = T.length - 1;

        if(n < 1)return;

        rig.next(R.F_FLAT);

        /* серп: у клинка широкий и белый, к хвосту — тонкий и тусклый */
        for(let i = n - 1; i >= 0; i--){
            const a = T[i], b = T[i + 1];

            for(let j = 3; j >= 0; j--){
                const u = j / 4, w = (j + 1.15) / 4;
                const k = (i + u) / n;
                const in0 = .3 + k * .62, in1 = .3 + (i + w) / n * .62;

                /* сглаживание дуги: выгибаем хорду наружу */
                const at = (q, f) => {
                    const bx = mix(a[0], b[0], q), by = mix(a[1], b[1], q);
                    const tx = mix(a[2], b[2], q), ty = mix(a[3], b[3], q);
                    const len = mix(Math.hypot(a[2] - a[0], a[3] - a[1]), Math.hypot(b[2] - b[0], b[3] - b[1]), q);
                    const d = Math.hypot(tx - bx, ty - by) || 1;

                    return [bx + (tx - bx) / d * len * f, by + (ty - by) / d * len * f];
                };

                for(const [lo, hi, v] of [[0, .62, .62], [.55, 1, .99]]){
                    const p = at(u, mix(in0, 1, lo)), q = at(u, mix(in0, 1, hi));
                    const r = at(w, mix(in1, 1, hi)), o = at(w, mix(in1, 1, lo));

                    rig.alpha = (1 - k) * (lo ? .92 : .5);
                    rig.poly([p[0], p[1], q[0], q[1], r[0], r[1], o[0], o[1]], m, {v:v - k * .55});
                }
            }
        }

        rig.alpha = 1;
    },

    /* искры/споры/снег: детерминированные частицы вокруг тела */
    motes(rig, actor, m, o){
        rig.next(R.F_FLAT);

        for(let i = 0; i < o.n; i++){
            const a = R.hash(i, 17), b = R.hash(i, 91), d = R.hash(i, 5);
            const k = (actor.t * (o.speed || .5) * (.6 + d * .8) + a) % 1;
            const x = (b - .5) * o.w + Math.sin(actor.t * 1.6 + i * 2.1) * (o.sway || 3);
            const y = (o.y || 0) - k * o.h * (o.dir || 1);

            if(k > .9 || k < .03)continue;

            rig.dot(x + (o.x || 0), y, m, .84 - k * .74, d > .72 && k < .5 ? 2 : 1);
        }
    },

    /* энергия стягивается в точку во время замаха */
    gather(rig, actor, x, y, m, k, radius){
        if(k < .06)return;

        rig.next(R.F_FLAT);

        for(let i = 0; i < 12; i++){
            const p = (actor.t * 1.9 + R.hash(i, 3)) % 1;
            const a = i / 12 * TAU + R.hash(i, 9);
            const r = (1 - p) * radius * (.6 + k * .5) + 3;
            const q = r + 2 + p * 3;

            rig.line(
                x + Math.cos(a) * r, y + Math.sin(a) * r * .85,
                x + Math.cos(a) * q, y + Math.sin(a) * q * .85,
                m, p * k
            );
        }
    },

    /* ударная волна по полу */
    shock(rig, x, k, m, radius){
        if(k <= 0 || k >= 1)return;

        rig.next(R.F_FLAT);

        const r = ease.out(k) * radius;

        rig.alpha = 1 - k * .8;

        for(let i = 0; i < 64; i++){
            const a = i / 64 * TAU;
            const j = R.hash(i, 21);

            if(j < k * .8)continue;

            rig.dot(x + Math.cos(a) * r, 1 + Math.sin(a) * r * .28, m, 1 - k * .7, j > .6 ? 2 : 1);

            if(j > .55 && Math.sin(a) < .5){
                rig.dot(
                    x + Math.cos(a) * r * .9,
                    -Math.sin(k * Math.PI) * j * 15,
                    m, .9 - k * .5
                );
            }
        }

        rig.alpha = 1;
    }
};

root.ArtsBackBosses = {BossActor, MODELS, LENGTH, parts, ease};

if(typeof module === "object" && module && module.exports)module.exports = root.ArtsBackBosses;

})(typeof window !== "undefined" ? window : globalThis);
