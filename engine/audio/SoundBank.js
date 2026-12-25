/* ============================================================
   ARTSBACK ENGINE II — SOUND BANK
   ------------------------------------------------------------------
   Все эффекты синтезируются один раз в буфер и дальше просто играют:
   ни одного лишнего файла и никакой нагрузки на кадр. Звук намеренно
   «пиксельный»: 22 кГц и грубая сетка громкости, как у картинки.

   render(имя, частота) — чистая математика, её можно проверить без
   браузера; play(имя, {vol, rate, pan, gap}) — то, что зовёт игра.
   ============================================================ */
;(function soundBank027(root){

"use strict";

const PI2 = Math.PI * 2;
const RATE = 22050;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, k) => a + (b - a) * k;

/* ---------- кирпичики ---------- */

function noise(seed){
    let s = seed | 0 || 1;

    return () => {
        s ^= s << 13;
        s ^= s >>> 17;
        s ^= s << 5;

        return (s >>> 0) / 2147483648 - 1;
    };
}

/* однополюсный срез и полосовой резонатор: частоту можно вести на ходу */
function low(){
    let y = 0;

    return (x, f) => y += (x - y) * (1 - Math.exp(-PI2 * f / RATE));
}

function band(q){
    let a = 0, b = 0;

    return (x, f) => {
        const g = Math.min(.95, 2 * Math.sin(Math.PI * Math.min(f, RATE * .22) / RATE));

        a += g * b;
        b += g * (x - a - b / q);

        return b / Math.sqrt(q);
    };
}

/* генератор с накопленной фазой: свип без щелчков */
function osc(kind){
    let p = 0;

    return f => {
        p = (p + f / RATE) % 1;

        return kind === "saw" ? p * 2 - 1 : kind === "square" ? (p < .5 ? 1 : -1) : kind === "tri" ? 1 - Math.abs(p * 4 - 2) : Math.sin(p * PI2);
    };
}

const hump = (t, a, d) => t < a ? t / a : Math.exp(-(t - a) / d);
const slide = (a, b, k) => a * Math.pow(b / a, clamp(k, 0, 1));

/* o: {len, f(t, k) → −1..1} */
function make(len, f){
    const n = Math.floor(len * RATE), d = new Float32Array(n);
    let top = 1e-4;

    for(let i = 0; i < n; i++){
        const t = i / RATE, v = Math.tanh(f(t, i / n));

        d[i] = v;
        if(Math.abs(v) > top)top = Math.abs(v);
    }

    /* одна громкость у всех, мягкий хвост, грубая сетка */
    for(let i = 0; i < n; i++){
        const tail = Math.min(1, (n - i) / (RATE * .02));

        d[i] = Math.round(d[i] / top * .92 * tail * 90) / 90;
    }

    return d;
}

/* ---------- рецепты ---------- */

/* удар о землю: провал баса, взрыв камня, осыпь */
function ground(len, f0, f1, dirt, seed){
    return () => {
        const r = noise(seed), s = osc("sin"), sub = osc("tri"), l = low(), h = band(3), b = low();
        let click = 0, wait = .12;

        return make(len, t => {
            const body = s(slide(f0, f1, t / (len * .5))) * hump(t, .004, len * .3) * 1.5 + sub(slide(f0 * 2.1, f1, t * 5)) * Math.exp(-t * 14) * .7;
            const burst = l(r(), slide(4200, 160, t / (len * .6))) * hump(t, .002, len * .2) * 2.6 * dirt;

            /* камешки сыплются после удара */
            wait -= 1 / RATE;
            if(wait <= 0){
                wait = .012 + (r() + 1) * .035;
                click = (r() + 1) * .5 * Math.exp(-t * 3.4);
            }

            click *= .985;

            const rubble = h(r() * click, 900 + 1400 * Math.exp(-t * 2)) * 1.4 * dirt;

            return b(body + burst, 5200) + rubble;
        });
    };
}

function whoosh(len, f0, f1, f2, q, seed, tone){
    return () => {
        const r = noise(seed), b = band(q), c = band(q * 1.4), o = osc("sin");

        return make(len, (t, k) => {
            const f = k < .45 ? slide(f0, f1, k / .45) : slide(f1, f2, (k - .45) / .55), a = Math.pow(Math.sin(Math.PI * Math.pow(k, .7)), 1.6);

            return (b(r(), f) * 1.6 + c(r(), f * 1.9) * .8) * a + (tone ? o(slide(tone, tone * .5, k)) * a * .25 : 0);
        });
    };
}

function metal(len, base, decay, click, seed){
    return () => {
        const r = noise(seed), P = [1, 2.76, 4.07, 5.43, 8.93, 11.3].map(k => [osc("sin"), k]), l = band(1.2);

        return make(len, t => {
            let v = 0;

            P.forEach(([o, k], i) => { v += o(base * k * (1 + Math.exp(-t * 60) * .02)) * Math.exp(-t * decay * (.5 + i * .55)) / (1 + i * .55); });

            return v * .75 + l(r(), 4200) * Math.exp(-t * 70) * click;
        });
    };
}

/* голос чудовища: рык = пила через форманты, дрожь связок, дыхание */
function voice(o){
    return () => {
        const r = noise(o.seed), a = osc("saw"), b = osc(o.wave || "saw"), sub = osc("tri"), am = osc("sin"), F = o.form.map(([, , q]) => band(q)), h = band(1.2), wob = osc("sin"), ring = osc("sin");
        let jitter = 0;

        return make(o.len, (t, k) => {
            jitter += (r() - jitter) * .004;

            const bend = k < .22 ? slide(o.f * .72, o.f * 1.22, k / .22) : slide(o.f * 1.22, o.f * .55, (k - .22) / .78);
            const f = bend * (1 + jitter * 2.4 + wob(6.5) * .03);
            const growl = .55 + .45 * am(o.growl * (1 + jitter));
            const env = Math.min(1, t / .06) * Math.pow(1 - k, .8) * (1 + .25 * Math.sin(k * 9));
            const src = (a(f) * .7 + b(f * 1.503) * .4 + sub(f * .5) * .9) * growl + r() * o.air;
            let v = 0;

            o.form.forEach(([f0, f1, , g], i) => { v += F[i](src, mix(f0, f1, Math.sin(Math.min(1, k * 1.7) * Math.PI))) * g; });

            if(o.ring)v *= .45 + .75 * Math.abs(ring(o.ring));

            return (v * 1.7 + sub(f * .5) * .28 + h(r(), o.hiss || 1800) * o.air * .5) * env;
        });
    };
}

const FORM = {
    regent:{f:74, growl:21, air:.24, ring:311, hiss:3100, form:[[310, 640, 5, 1.2], [900, 1250, 6, .8], [2300, 2700, 7, .35]]},
    mother:{f:58, growl:13, air:.42, hiss:900, wave:"tri", form:[[240, 520, 4, 1.3], [620, 880, 5, .9], [1500, 1100, 6, .3]]},
    ash:{f:49, growl:31, air:.6, hiss:2300, form:[[280, 700, 3.4, 1.3], [1050, 1400, 4, .8], [2600, 2200, 5, .4]]},
    frost:{f:226, growl:37, air:.5, ring:1447, hiss:5200, form:[[620, 1100, 5, 1], [1900, 2500, 7, .9], [3500, 4100, 8, .5]]},
    star:{f:38, growl:17, air:.36, ring:93, hiss:1300, wave:"square", form:[[200, 460, 4, 1.4], [720, 980, 6, .8], [1700, 2300, 7, .45]]}
};

const VOICES = ["regent", "mother", "ash", "frost", "star"];

const BOOK = {
    slam:ground(.85, 128, 30, 1, 11),
    quake:ground(1.7, 96, 22, 1.25, 23),
    step:ground(.26, 92, 40, .45, 31),
    land:ground(.38, 150, 44, .7, 37),
    boom:() => {
        const r = noise(71), s = osc("sin"), l = low(), l2 = low();

        return make(1.5, t => s(slide(170, 24, t * 1.6)) * hump(t, .003, .42) * 1.7 + l(r(), slide(6200, 120, t / 1.1)) * hump(t, .002, .34) * 3.4 + l2(r(), 90) * Math.exp(-t * 2) * 4);
    },
    punch:() => {
        const r = noise(41), s = osc("sin"), q = osc("square"), l = low();

        return make(.24, t => s(slide(230, 46, t * 9)) * Math.exp(-t * 17) * 1.6 + q(slide(420, 90, t * 14)) * Math.exp(-t * 42) * .5 + l(r(), slide(5200, 500, t * 8)) * Math.exp(-t * 34) * 2.2);
    },
    crunch:() => {
        const r = noise(43), s = osc("tri"), b = band(2.4);

        return make(.3, t => s(slide(190, 60, t * 7)) * Math.exp(-t * 13) + b(r() * (Math.sin(t * 480) > .1 ? 1 : .2), slide(2600, 700, t * 4)) * Math.exp(-t * 14) * 2);
    },
    slash:whoosh(.19, 900, 3600, 1100, 1.7, 51, 0),
    heavy:whoosh(.36, 260, 1500, 300, 1.5, 53, 90),
    spin:whoosh(.26, 420, 2100, 520, 2.2, 57, 160),
    wing:whoosh(.3, 160, 620, 140, 1.1, 59, 0),
    clang:metal(.5, 540, 9, 1.1, 61),
    parry:metal(1, 830, 4.6, 1.5, 63),
    laser:() => {
        const a = osc("saw"), b = osc("square"), m = osc("sin"), r = noise(73), h = band(2);

        return make(.42, (t, k) => {
            const f = slide(1900, 150, Math.pow(k, .55));

            return ((a(f) + b(f * 1.01) * .5) * (.6 + .4 * m(74)) + h(r(), f * 2) * .8) * hump(t, .004, .16) * .8;
        });
    },
    beam:() => {
        const a = osc("saw"), b = osc("saw"), s = osc("sin"), m = osc("sin"), r = noise(77), h = band(1.6);

        return make(1.9, (t, k) => {
            const f = 78 + 26 * k;

            return ((a(f) + b(f * 1.507)) * (.55 + .3 * m(31)) + s(f * .5) * .8 + h(r(), 2600 + 900 * Math.sin(t * 21)) * .9) * Math.min(1, t / .05) * Math.min(1, (1 - k) / .16) * .7;
        });
    },
    charge:() => {
        const s = osc("sin"), a = osc("saw"), m = osc("sin"), l = low();

        return make(.8, (t, k) => (s(slide(90, 760, k)) + l(a(slide(45, 380, k)), 900) * .7) * (.6 + .4 * m(8 + k * 34)) * Math.pow(k, 1.3));
    },
    shot:() => {
        const a = osc("square"), r = noise(79), h = band(2);

        return make(.17, t => a(slide(1150, 240, t * 7)) * Math.exp(-t * 20) * .7 + h(r(), 3000) * Math.exp(-t * 44));
    },
    cast:() => {
        const S = [1, 1.26, 1.498, 2].map(() => osc("tri")), r = noise(83), h = band(3);

        return make(.7, (t, k) => {
            let v = 0;

            S.forEach((o, i) => { v += o(330 * [1, 1.189, 1.498, 2][i] * (1 + k * .5)) * clamp((t - i * .04) * 30, 0, 1); });

            return v * .3 * Math.exp(-t * 4.4) + h(r(), 1200 + 3200 * k) * Math.sin(Math.min(1, k * 1.4) * Math.PI) * .6;
        });
    },
    fire:() => {
        const r = noise(89), l = low(), b = band(1.3);
        let pop = 0;

        return make(.8, (t, k) => {
            if(r() > .9988)pop = 1;
            pop *= .992;

            return l(r(), 420 + 700 * Math.sin(k * 3)) * hump(t, .05, .3) * 2.6 + b(r(), 2400) * pop * .9 * (1 - k);
        });
    },
    ice:metal(.7, 1490, 7, .9, 97),
    goo:() => {
        const s = osc("sin"), m = osc("sin"), r = noise(101), l = low();

        return make(.5, (t, k) => s(150 + 210 * Math.abs(m(5.5 + k * 9)) + 60 * k) * Math.sin(Math.min(1, k * 1.2) * Math.PI) * (.4 + .6 * Math.abs(m(3))) + l(r(), 700) * Math.exp(-t * 12) * 1.4);
    },
    shatter:() => {
        const r = noise(103), b = band(5), g = [2100, 2870, 3650, 4480].map(() => osc("sin"));
        let v = 0, w = 0, f = 2600;

        return make(.95, t => {
            w -= 1 / RATE;
            if(w <= 0){
                w = .006 + (r() + 1) * .02 * (1 + t * 4);
                v = Math.exp(-t * 3.4);
                f = 1500 + (r() + 1) * 1900;
            }

            v *= .994;

            let s = 0;

            g.forEach((o, i) => { s += o([2100, 2870, 3650, 4480][i]) * Math.exp(-t * (7 + i * 2)); });

            return b(r() * v, f) * 2.4 + s * .14 + r() * Math.exp(-t * 60) * .9;
        });
    },
    pop:() => {
        const q = osc("square"), r = noise(107), l = low();

        return make(.3, t => q(slide(520, 60, t * 5)) * Math.exp(-t * 14) * .5 + l(r(), slide(3600, 300, t * 5)) * Math.exp(-t * 12) * 2);
    },
    hurt:() => {
        const q = osc("saw"), s = osc("sin"), r = noise(109), l = low();

        return make(.36, t => l(q(slide(300, 70, t * 4)), 1500) * Math.exp(-t * 9) + s(slide(140, 40, t * 6)) * Math.exp(-t * 9) + l(r(), 2600) * Math.exp(-t * 30) * 1.1);
    },
    heart:() => {
        const s = osc("sin"), l = osc("sin");

        return make(.5, t => s(slide(86, 38, t * 6)) * hump(t, .012, .07) + (t > .2 ? l(slide(70, 34, (t - .2) * 6)) * hump(t - .2, .012, .08) * .8 : 0));
    },
    death:() => {
        const a = osc("saw"), s = osc("sin"), r = noise(113), l = low(), l2 = low();

        return make(2.1, (t, k) => l(a(slide(190, 26, k)) * (.6 + .4 * Math.sin(t * 90)), slide(2400, 160, k)) * (1 - k) * 1.2 + s(slide(90, 24, k)) * (1 - k) + l2(r(), slide(1800, 120, k)) * Math.pow(1 - k, 2) * 1.6);
    },
    rage:() => {
        const a = osc("saw"), b = osc("saw"), s = osc("sin"), r = noise(127), l = low(), h = band(1.6);

        return make(1.15, (t, k) => {
            if(k < .34)return (l(a(slide(60, 340, k / .34)), 1500) + h(r(), slide(300, 3200, k / .34)) * .8) * k * 2.6;

            const u = t - 1.15 * .34;

            return s(slide(150, 34, u * 2.4)) * Math.exp(-u * 4) * 1.5 + l(a(110) + b(165.4), 900 * Math.exp(-u * 2) + 200) * Math.exp(-u * 3.4) + h(r(), 1500) * Math.exp(-u * 9) * 1.4;
        });
    },
    chop:() => {
        const r = noise(131), b = band(1.8), l = low(), s = osc("tri"), m = [osc("sin"), osc("sin")];

        return make(.62, t => {
            const u = t - .1;

            if(u < 0)return b(r(), slide(900, 5200, t * 10)) * t * 13;

            return l(r(), slide(4600, 240, u * 5)) * Math.exp(-u * 15) * 2.6 + s(slide(210, 44, u * 7)) * Math.exp(-u * 11) + (m[0](1620) + m[1](2510)) * Math.exp(-u * 8) * .22;
        });
    },
    rip:() => {
        const r = noise(137), b = band(2), l = low(), s = osc("sin");

        return make(.8, (t, k) => {
            const tear = Math.sin(t * 190 * (1 + k)) > .2 ? 1 : .25;

            return b(r() * tear, slide(500, 2200, k)) * Math.sin(Math.min(1, k * 1.15) * Math.PI) * 1.7 + l(r(), 300) * Math.exp(-t * 6) + s(slide(120, 60, k)) * Math.exp(-t * 5) * .7;
        });
    },
    clothes:whoosh(.4, 300, 900, 240, .9, 139, 0),
    choice:metal(.9, 392, 4, .1, 149),
    /* хор для трона: мягкий аккорд, который долго набирает силу */
    choir:() => {
        const N = [110, 164.8, 220, 261.6, 329.6, 440], S = N.map(() => [osc("saw"), osc("saw")]), l = low(), l2 = low(), v = osc("sin");

        return make(4.6, (t, k) => {
            let s = 0;

            N.forEach((f, i) => {
                const d = 1 + v(.8) * .0015 + i * .0004;

                s += (S[i][0](f * d) + S[i][1](f * (2 - d) * 1.004)) / (1.4 + i * .3);
            });

            return l2(l(s, 500 + 900 * Math.sin(k * Math.PI)), 1700) * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2) * Math.min(1, (1 - k) * 3) * .5;
        });
    }
};

VOICES.forEach((name, i) => {
    BOOK["roar" + i] = voice(Object.assign({len:1.5, seed:200 + i}, FORM[name]));
    BOOK["growl" + i] = voice(Object.assign({len:.5, seed:300 + i}, FORM[name], {f:FORM[name].f * .92}));
    BOOK["pain" + i] = voice(Object.assign({len:.32, seed:400 + i}, FORM[name], {f:FORM[name].f * 1.34, growl:FORM[name].growl * 1.6}));
});

/* рёв Колосса: два чудовища в одной глотке */
BOOK.titan = voice({len:2.6, seed:500, f:30, growl:14, air:.5, ring:61, hiss:900, wave:"square", form:[[150, 420, 3.4, 1.6], [520, 900, 5, .9], [1300, 1900, 6, .5]]});

const pcm = {};

function render(name){
    if(!BOOK[name])return null;

    return pcm[name] || (pcm[name] = BOOK[name]());
}

/* ---------- проигрывание ---------- */

const buffers = {}, last = {};
let voices = 0;
const log = [];

function play(name, o){
    o = o || {};

    /* для проверок: что и когда должно было прозвучать */
    log.push(name);
    if(log.length > 240)log.splice(0, 120);

    const A = root.artsAudio019;
    const ctx = A && (A.ctx || A.open && A.open());

    if(!ctx || !A.sfxBus || A.quiet && A.quiet() || ctx.state === "suspended")return false;

    const now = ctx.currentTime;

    if(now - (last[name] || -9) < (o.gap === undefined ? .05 : o.gap) || voices > 26)return false;

    last[name] = now;

    try{
        if(!buffers[name]){
            const d = render(name);

            if(!d)return false;

            buffers[name] = ctx.createBuffer(1, d.length, RATE);
            buffers[name].getChannelData(0).set(d);
        }

        const s = ctx.createBufferSource(), g = ctx.createGain();

        s.buffer = buffers[name];
        s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() - .5) * (o.spread === undefined ? .09 : o.spread));
        g.gain.value = clamp(o.vol === undefined ? .6 : o.vol, 0, 1.4);
        s.connect(g);

        let end = g;

        if(o.pan && ctx.createStereoPanner){
            end = ctx.createStereoPanner();
            end.pan.value = clamp(o.pan, -1, 1);
            g.connect(end);
        }

        end.connect(A.sfxBus);
        voices++;
        s.onended = () => { voices--; };
        s.start(now + (o.wait || 0));
    }catch(error){
        return false;
    }

    return true;
}

/* тяжёлые звуки готовим заранее, по одному в свободную минуту */
function warm(){
    const names = Object.keys(BOOK);
    const next = () => {
        const name = names.find(v => !pcm[v]);

        if(!name)return;

        render(name);
        setTimeout(next, 60);
    };

    setTimeout(next, 400);
}

root.ArtsBackSound = {version:"0.27", RATE, names:Object.keys(BOOK), render, play, warm, log, voice:VOICES};

if(typeof module === "object" && module && module.exports)module.exports = root.ArtsBackSound;
else if(typeof window !== "undefined")window.addEventListener("pointerdown", warm, {once:true, passive:true});

})(typeof window !== "undefined" ? window : globalThis);
