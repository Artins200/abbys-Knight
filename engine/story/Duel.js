/* ============================================================
   ФИНАЛ, часть 3 — «ПОСЛЕДНЯЯ СХВАТКА»
   ------------------------------------------------------------------
   Минута боя без слов и почти без пауз. Рыцарь влетает и рубит, Колосс
   отвечает кулаками и лучами; отброшенный — кто бы ни был — через .53 с
   снова в бою. Сердце разбито, Пожиратель падает в обычном облике, рыцарь
   пикирует следом, и всё кончается в руинах замка.

   Небо, Колосса, крылья, искры и лучи даёт SkyBattle (его мир — один
   экран), здесь — хореография, камера и вторая половина: падение и казнь.

       ArtsBackDuel.begin(next, {sword, ruins})
   ============================================================ */
;(function duel027(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const F = window.ArtsBackFallenCastle;
    const Sky = window.ArtsBackSkyBattle;
    const Col = window.ArtsBackColossus;
    const Wings = window.ArtsBackWings;
    const mood = window.ArtsBackKnightMood;
    const R = window.ArtsBackPixelRig;
    const Bosses = window.ArtsBackBosses;
    const Souls = window.ArtsBackBossSouls;

    if(!T || !F || !Sky || !Col || !Wings || !mood || !R || !Bosses)return;

    const {px, glow, soft, clamp} = T;
    const {disc, sky, clouds} = F;
    const {hash, mix, TAU} = R;
    const wait = T.wait, tween = T.tween, run = Sky.run, snd = Sky.snd;
    const BACK = .53;            /* столько лежит отброшенный */
    const W = () => VW, H = () => VH;

    const out3 = k => 1 - (1 - k) ** 3, in2 = k => k * k, line = k => k;

    let b = null;                /* небо и Колосс (состояние SkyBattle) */
    let D = null;                /* сцена */
    let film = null;

    /* ============================================================
       КАМЕРА И ВРЕМЯ
       ============================================================ */

    /* look(x, y, наезд, скорость, крен) или look(функция → [x, y], наезд, скорость, крен) */
    function look(x, y, zoom, rate, roll){
        if(typeof x === "function"){
            [zoom, rate, roll] = [y, zoom, rate];
            D.look = x;
        }else D.look = () => [x, y];

        D.zoom = zoom;
        D.rate = rate || 6;
        D.lean = roll || 0;
    }

    const wide = rate => look(W() / 2, H() / 2, 1, rate || 5);

    function camera(dt){
        const k = 1 - Math.exp(-dt * D.rate), [x, y] = D.look();

        D.x += (x - D.x) * k;
        D.y += (y - D.y) * k;
        D.z += (D.zoom - D.z) * k;
        D.r += (D.lean - D.r) * k;
        D.kick = Math.max(0, D.kick - dt * 4);
    }

    /* кадр мира → экран: наезд, крен, толчок; края мира не показываются */
    function lens(q){
        const c0 = Math.abs(Math.cos(D.r)), s0 = Math.abs(Math.sin(D.r)), w = W(), h = H();
        const least = Math.max(c0 + s0 * h / w, c0 + s0 * w / h);
        const z = Math.max(D.z * (1 + D.kick * .05), least);
        const hw = (w * c0 + h * s0) / 2 / z, hh = (w * s0 + h * c0) / 2 / z;

        q.save();
        q.imageSmoothingEnabled = false;
        q.translate(w / 2, h / 2);
        q.rotate(D.r);
        q.scale(z, z);
        q.translate(-clamp(D.x, hw, w - hw), -clamp(D.y, hh, h - hh));
        q.drawImage(film.canvas, 0, 0, w, h);
        q.restore();
    }

    /* несколько дел сразу; закончено, когда закончены все */
    function both(...jobs){
        const list = jobs.map(j => typeof j === "function" ? j : run(j)), fin = list.map(() => false);

        return dt => {
            let all = true;

            list.forEach((j, i) => {
                if(!fin[i])fin[i] = Boolean(j(dt));
                all = all && fin[i];
            });

            return all;
        };
    }

    const side = job => { D.jobs.push(typeof job === "function" ? job : run(job)); };

    /* ============================================================
       УДАРЫ
       ============================================================ */

    /* вспышка столкновения: звезда, кольцо, искры, стоп-кадр */
    function impact(x, y, k, col){
        D.stars.push({x, y, t:0, max:.1 + k * .09, k, a:Math.random() * 3});
        Sky.ring(x, y, 34 + k * 74, col || "#fff0b0", .34);
        if(k > .9)Sky.ring(x, y, 60 + k * 120, "#ffffff", .5);
        Sky.spark(x, y, Math.round(10 + k * 22), "#ffe9a0", .9 + k);
        Sky.spark(x, y, Math.round(4 + k * 10), "#ffffff", 1.3 + k);
        Sky.shakeBy(.5 + k);
        D.stop = Math.max(D.stop, .025 + k * .04);
        D.kick = 1;
    }

    function slash(x, y, k){
        const p = b.p;

        p.body.slash();
        p.swing = .2;
        p.swingA = p.aim = Math.atan2(y - p.y + 13, x - p.x);
        p.count++;
        impact(x, y, k);
        snd("heavy", {vol:.7, gap:0});
        snd(k > .9 ? "boom" : "slash", {vol:.8, gap:0});
    }

    /* рана: Колосс дёргается, трещины вспыхивают */
    function wound(x, y, k, vx, vy){
        slash(x, y, k);
        b.c.flash = Math.max(b.c.flash, .35 + k * .4);
        D.rec.vx += vx || 0;
        D.rec.vy += vy || 0;
        if(k > .8){
            snd("pain4", {vol:.9, gap:.5});
            for(let i = 0; i < 6; i++)Sky.debris(x + (Math.random() - .5) * 26, y + (Math.random() - .5) * 26);
        }
    }

    /* полёт по дуге; to — точка или функция, если цель движется */
    function fly(to, time, o){
        o = o || {};

        const at = typeof to === "function" ? to : () => to;
        const ease = o.ease || soft;
        let x0, y0, t = 0;

        return dt => {
            const p = b.p, [x, y] = at();

            if(x0 === undefined){
                x0 = p.x;
                y0 = p.y;
                if(!o.quiet)snd("wing", {vol:.45, rate:1.2, gap:.08});
            }

            t = Math.min(time, t + dt);

            const k = ease(t / time), u = 1 - k, n = o.bend || 0;
            const cx = (x0 + x) / 2 - (y - y0) * n, cy = (y0 + y) / 2 + (x - x0) * n;
            const nx = u * u * x0 + 2 * u * k * cx + k * k * x, ny = u * u * y0 + 2 * u * k * cy + k * k * y;
            const d = Math.hypot(nx - p.x, ny - p.y);

            if(d > .5 && !o.keep)p.aim = Math.atan2(ny - p.y, nx - p.x);
            if(!o.keep && dt > 0 && d / dt > 260)p.body.dash = .07;
            if(o.roll)p.roll = t >= time ? 0 : k * TAU * o.roll;

            p.x = nx;
            p.y = ny;

            return t >= time;
        };
    }

    /* кулак: короткий замах и выпад так, чтобы костяшки пришли в точку */
    function* punch(i, to, o){
        o = o || {};

        const h = b.c.hands[i], at = typeof to === "function" ? to : () => to;
        let [x, y] = at(), a = Math.atan2(y - h.y, x - h.x);

        Sky.take(h, o.pose || "fist");
        h.want = a - Math.PI / 2;
        yield Sky.move(h, h.x - Math.cos(a) * (o.back || 26), h.y - Math.sin(a) * (o.back || 26), o.wind === undefined ? .13 : o.wind);
        [x, y] = at();
        a = Math.atan2(y - h.y, x - h.x);
        h.rot = h.want = a - Math.PI / 2;
        snd("wing", {vol:.6, rate:.7, gap:.03});
        h.fast = 1;
        yield Sky.move(h, x - Math.cos(a) * 30, y - Math.sin(a) * 30, o.time || .11, in2);
        h.fast = 0;
    }

    /* меч и кулак встречаются в точке */
    function* clash(i, x, y, k, bend, quick){
        const s = i ? 1 : -1, q = quick || 1;

        look(x, y, 1.45 + k * .25, 11, s * -.07);
        yield both(
            fly([x - s * 24, y + 15], .17 * q, {bend:bend === undefined ? s * .35 : bend, ease:in2}),
            punch(i, [x + s * 5, y - 3], {wind:.07 * q, time:.1 * q})
        );
        b.c.hands[i].flash = .9;
        slash(x, y, k);
        snd("clang", {vol:.7, gap:0});
        snd("punch", {vol:.6, gap:0});
        D.rec.vx += s * 60;

        /* обоих отдаёт друг от друга, без паузы */
        const h = b.c.hands[i];

        side(Sky.move(h, h.x + s * 34, h.y - 16, .15, out3));
        yield fly([x - s * 46, y + 24], .1 * q, {keep:true, quiet:true, ease:out3});
    }

    /* рука вырывает из облаков кусок замка и бросает; клинок делит его пополам */
    function* hurl(i, x, y, bend){
        const p = b.p, h = b.c.hands[i], s = h.side, w = W(), H0 = H();
        const v = {x:0, y:0, r:0, vr:0, vx:0, vy:0, hold:i, t:0, cut:0, kind:D.blockN = (D.blockN || 0) + 1};

        Sky.take(h, "grab");
        yield both(Sky.move(h, w * (.5 + s * .43), H0 * .84, .13), fly([x, y], .19, {bend}));
        D.blocks.push(v);
        snd("quake", {vol:.4, gap:0});
        Sky.shakeBy(.6);
        yield Sky.move(h, w * (.5 + s * .4), H0 * .3, .14, out3);
        h.pose = "open";
        v.hold = -1;
        snd("wing", {vol:.8, rate:.6, gap:0});
        side(Sky.move(h, h.x - s * 60, h.y + 50, .16, out3));

        const x0 = v.x, y0 = v.y;

        yield tween(.17, k => {
            v.x = mix(x0, p.x + s * 24, k * k);
            v.y = mix(y0, p.y - 18, k * k);
            v.r -= s * .16;
        });

        return v;
    }

    function* halve(i, x, y, bend){
        const v = yield* hurl(i, x, y, bend), s = i ? 1 : -1;

        slash(v.x, v.y, .85);
        snd("shatter", {vol:.8, gap:0});
        v.cut = 1;
        v.vx = -s * 210;
        v.vy = 10;
        v.vr = -s * 1.4;
        for(let j = 0; j < 9; j++)Sky.debris(v.x + (Math.random() - .5) * 30, v.y + (Math.random() - .5) * 24);
        yield wait(.05);
    }

    /* рыцаря отбросило: кувырком, через .53 с крылья раскрываются снова */
    function* thrown(x, y, o){
        o = o || {};

        const p = b.p, dir = x < p.x ? -1 : 1;

        p.body.hurt = .3;
        p.body.eyes("shock", "");
        D.wings = .12;
        snd("crunch", {vol:.9});
        snd("hurt", {vol:.8});
        impact(p.x, p.y - 12, 1, "#ff9ab0");
        b.red = .35;
        yield fly([x, y], BACK - .13, {keep:true, quiet:true, ease:out3, roll:dir * 1.75});

        /* спиной в обломок замка */
        if(o.wall){
            for(let i = 0; i < 16; i++)Sky.debris(x + dir * 8 + (Math.random() - .5) * 20, y - 14 + (Math.random() - .5) * 24);
            snd("quake", {vol:.7});
            Sky.shakeBy(1.4);
        }

        p.roll = dir * .5;
        yield wait(.13);
        p.roll = 0;
        rise();
    }

    function rise(){
        const p = b.p;

        p.body.eyes("");
        D.wings = 1;
        Sky.ring(p.x, p.y - 13, 74, "#ffd060", .34);
        Sky.ring(p.x, p.y - 13, 42, "#ffffff", .26);
        Sky.spark(p.x, p.y - 13, 24, "#ffd060", 1.7);
        snd("wing", {vol:.9, rate:.9, gap:0});
    }

    /* бросок из точки: воздух рвётся, остаётся кольцо */
    function burst(){
        const p = b.p;

        Sky.ring(p.x, p.y - 13, 56, "#ffe9a0", .3);
        Sky.spark(p.x, p.y - 13, 16, "#ffd060", 1.4);
        snd("wing", {vol:.8, rate:1.4, gap:0});
    }

    const skull = (dx, dy) => () => [b.c.x + dx * b.c.omegaScale, b.c.y + dy * b.c.omegaScale];

    /* ============================================================
       СЦЕНАРИЙ: НЕБО
       ============================================================ */

    function* fight(){
        const p = b.p, c0 = b.c, w = W(), h = H(), hands = c0.hands;

        /* ---------- 1. взгляд и рывок ---------- */

        p.aim = -.5;
        look(() => [p.x + 8, p.y - 14], 2.7, 60);
        yield tween(.45, k => { b.white = 1 - k; });
        yield wait(.35);
        look(() => [c0.x, c0.y + 14 * c0.omegaScale], 1.9, 9);
        b.jawTo = 1;
        snd("roar4", {vol:1.1});

        for(let i = 0; i < 3; i++){
            Sky.ring(c0.x, c0.y + 42 * c0.omegaScale, 120 + i * 50, i % 2 ? "#ffb0c8" : "#ffd060", .55);
            Sky.shakeBy(1.5);
            yield wait(.2);
        }

        b.jawTo = 0;
        wide(7);
        burst();

        /* кулак навстречу — рыцарь проходит над ним и бежит вверх по руке */
        yield both(
            punch(1, () => [p.x + 26, p.y - 12], {wind:.16, time:.15}),
            (function*(){
                yield fly([w * .47, h * .72], .17, {ease:in2});
                yield fly([w * .6, h * .47], .16, {bend:-.5, roll:1});
            })()
        );
        snd("quake", {vol:.4});
        look(() => [p.x, p.y - 10], 1.75, 9);
        side(tween(.42, () => {
            Sky.spark(p.x + 6, p.y - 2, 3, "#ffe9a0", 1.1);
            if(Math.random() < .3)snd("clang", {vol:.35, rate:1.5, gap:.07});
            hands[1].flash = .5;
        }));
        yield fly(() => [c0.x + w * .3, c0.y + 30 * c0.omegaScale], .24, {ease:line, bend:-.2});
        yield fly(skull(48, 30), .18, {ease:in2, bend:-.25});
        wound(c0.x + 32 * c0.omegaScale, c0.y + 14 * c0.omegaScale, 1.1, -240, -30);
        yield fly(skull(-52, 6), .13, {bend:-.6});
        wound(c0.x - 30 * c0.omegaScale, c0.y - 4 * c0.omegaScale, .7, 60, 0);
        yield fly(skull(34, -22), .12, {bend:.7});
        wound(c0.x + 14 * c0.omegaScale, c0.y - 24 * c0.omegaScale, 1.2, -260, 60);
        b.jawTo = .8;
        yield fly([c0.x + 86 * c0.omegaScale, c0.y + 34 * c0.omegaScale], .16, {keep:true, quiet:true, ease:out3});
        look(() => [c0.x + 20 * c0.omegaScale, c0.y + 40 * c0.omegaScale], 1.3, 7);

        /* …и ровно через .53 с в ответ прилетает ладонь */
        yield wait(BACK - .32);
        b.jawTo = 0;
        yield* punch(1, () => [p.x + 4, p.y - 14], {wind:.12, time:.09, pose:"flat", back:40});
        wide(9);
        side(both(Sky.move(hands[1], w * .3, h * .7, .16, out3)));
        yield* thrown(26, h * .8, {wall:true});
        Sky.give(hands[1]);

        /* ---------- 2. размен: девять столкновений подряд ---------- */

        burst();
        yield* clash(0, w * .3, h * .56, .5);
        yield* clash(1, w * .6, h * .42, .55);
        yield* clash(0, w * .4, h * .72, .5, .5);
        yield* clash(1, w * .72, h * .62, .7);
        look(w * .5, h * .5, 1.25, 8);
        yield* clash(0, w * .24, h * .4, .6, -.4);
        yield* clash(1, w * .54, h * .74, .6);
        yield* clash(0, w * .44, h * .5, .7, .6);
        yield* clash(1, w * .66, h * .46, .75, -.5);

        /* оба кулака разом: взрыв разносит всех */
        look(w * .5, h * .6, 1.6, 10);
        yield both(
            fly([w * .5, h * .7], .2, {ease:in2, bend:.3}),
            punch(0, [w * .5 - 18, h * .62], {wind:.14, time:.1}),
            punch(1, [w * .5 + 18, h * .62], {wind:.14, time:.1})
        );
        slash(w * .5, h * .6, 1.5);
        snd("boom", {vol:1, gap:0});
        b.white = .55;
        wide(12);
        D.rec.vy -= 260;
        side(both(Sky.move(hands[0], w * .1, h * .3, .3, out3), Sky.move(hands[1], w * .9, h * .3, .3, out3)));
        yield* thrown(w * .5, h - 14);

        /* ---------- 3. лучи ---------- */

        const eye = s => Sky.socket(s);
        const sweep = (s, a, turn, life) => Sky.ray(eye(s), a, {warn:.2, life, turn, w:6, len:620, col:0, follow:false});

        b.stare = 1;
        snd("charge", {vol:.7, rate:1.6});
        side(both(Sky.move(hands[0], w * .13, h * .55, .4), Sky.move(hands[1], w * .87, h * .55, .4)));
        look(() => [mix(w / 2, p.x, .4), h * .52], 1.18, 5);
        side(tween(3.4, () => {
            /* лучи режут небо там, где рыцарь только что был */
            if(Math.random() < .35)Sky.spark(p.x + (Math.random() - .5) * 40, p.y - 12 + (Math.random() - .5) * 40, 1, "#ff9a7a", .7);
        }));
        sweep(-1, 1.9, 1.5, 1.5);
        sweep(1, 1.3, 1.5, 1.5);
        yield fly([w * .24, h * .5], .3, {bend:.4});
        yield fly([w * .36, h * .82], .26, {bend:-.6, roll:1});
        yield fly([w * .6, h * .84], .24, {bend:.4});
        yield fly([w * .82, h * .52], .28, {bend:.5, roll:-1});
        yield fly([w * .7, h * .34], .2, {bend:.4});
        sweep(-1, .4, 1.9, 1.2);
        sweep(1, .9, 1.9, 1.2);
        for(let i = 0; i < 9; i++)Sky.debris(w * .84 + (Math.random() - .5) * 30, h * .4 + (Math.random() - .5) * 30);
        snd("boom", {vol:.7});
        Sky.shakeBy(1);
        yield fly([w * .88, h * .74], .24, {bend:.5});
        yield fly([w * .62, h * .66], .22, {bend:-.5, roll:-1});
        yield fly([w * .4, h * .8], .22, {bend:.4});
        yield fly([w * .18, h * .6], .24, {bend:.5, roll:-1});
        b.stare = 0;

        /* удар из пасти: рыцарь принимает его на клинок */
        yield fly([w * .5, h - 34], .24, {bend:-.35});
        p.aim = -Math.PI / 2;
        b.jawTo = b.fireTo = 1;
        snd("charge", {vol:.9});
        look(() => [w * .5, h * .58], 1.35, 7);
        yield wait(.34);
        D.push = {k:0};
        snd("beam", {vol:1});
        p.body.eyes("");

        const lane = () => [c0.x, c0.y + 54 * c0.omegaScale];

        yield tween(.75, k => {
            D.push.k = Math.min(1, k * 6);
            p.x = c0.x + Math.sin(D.t * 60) * 1.4;
            p.y = h - 34 + soft(k) * 24;
            p.aim = -Math.PI / 2;
            Sky.shakeBy(.8);
        });
        /* …и идёт сквозь него вверх */
        look(() => [p.x, p.y - 26], 1.9, 5);
        snd("rage", {vol:.7});
        yield tween(1.05, k => {
            p.x = c0.x + Math.sin(D.t * 60) * (1.8 - k);
            p.y = mix(h - 10, lane()[1] + 34, in2(k));
            p.aim = -Math.PI / 2;
            Sky.shakeBy(.7 + k);
        });
        D.push = null;
        b.fireTo = 0;
        wound(c0.x, c0.y + 40 * c0.omegaScale, 1.5, 0, -330);
        snd("shatter", {vol:.8});
        b.white = .5;
        wide(9);
        b.jawTo = 1;
        yield fly([w * .5 + 40, h * .74], .2, {keep:true, quiet:true, ease:out3});
        yield wait(BACK - .3);
        b.jawTo = 0;

        /* ---------- 3½. он бросается обломками замка ---------- */

        look(() => [mix(w / 2, p.x, .5), h * .5], 1.22, 6);
        yield* halve(1, w * .36, h * .6, .4);
        yield* halve(0, w * .62, h * .7, -.4);
        yield* halve(1, w * .3, h * .46, .5);

        /* четвёртый — ступенька: от него рыцарь прыгает прямо в череп */
        const step = yield* hurl(0, w * .52, h * .74, -.3);

        yield fly([step.x, step.y - 18], .07, {quiet:true, ease:line});
        step.vx = -40;
        step.vy = 260;
        step.vr = 3;
        burst();
        Sky.shakeBy(.8);
        snd("land", {vol:.8});
        look(() => [c0.x, c0.y + 34 * c0.omegaScale], 1.6, 9);
        yield fly(skull(-30, 20), .15, {ease:in2, bend:.25});
        wound(c0.x - 14 * c0.omegaScale, c0.y + 6 * c0.omegaScale, 1.5, 620, -120);
        snd("shatter", {vol:.8});
        b.jawTo = .9;
        yield fly([c0.x - 70 * c0.omegaScale, c0.y + 70 * c0.omegaScale], .2, {keep:true, quiet:true, ease:out3});

        /* его унесло — и через .53 с он уже здесь, обоими кулаками */
        yield wait(BACK - .28);
        b.jawTo = 0;
        wide(9);
        D.rec.vx = -760;
        snd("growl4", {vol:.9});
        side(punch(1, () => [p.x + 26, p.y - 24], {wind:.05, time:.12}));
        yield* punch(0, () => [p.x - 14, p.y - 14], {wind:.1, time:.11});
        yield* thrown(w * .12, h * .84, {wall:true});

        /* серия вдвое быстрее первой */
        burst();
        yield* clash(1, w * .46, h * .7, .5, .4, .74);
        yield* clash(0, w * .34, h * .5, .5, -.4, .74);
        yield* clash(1, w * .66, h * .5, .55, .5, .74);
        yield* clash(0, w * .28, h * .74, .5, .4, .74);
        yield* clash(1, w * .74, h * .72, .55, -.4, .74);
        yield* clash(0, w * .42, h * .42, .6, .5, .74);
        yield* clash(1, w * .56, h * .62, .9, .4, .8);

        /* ---------- 3¾. буря украденного Солнца ---------- */

        b.cageTo = 1;
        b.stare = 1;
        for(const v of hands)Sky.give(v);
        look(() => [c0.x, c0.y + 92 * c0.omegaScale], 1.3, 6);
        snd("choice", {vol:.8});
        Sky.ring(c0.core[0], c0.core[1], 120, "#ffd060", .5);
        p.body.mood.whirl = 1;
        snd("spin", {vol:.8});

        let next = 0, turn = 0;
        const a0 = Math.atan2(p.y - 13 - c0.core[1], (p.x - c0.core[0]) / 1.25), r0 = Math.hypot((p.x - c0.core[0]) / 1.25, p.y - 13 - c0.core[1]);

        yield tween(2.5, (k, dt) => {
            const [x, y] = c0.core, a = a0 + soft(k) * 9.6, r = mix(Math.min(r0, 118), 40, k);

            next -= dt;
            turn += dt * 2.2;

            if(next <= 0 && k < .9){
                next = .075;
                snd("shot", {vol:.3, gap:.1});
                for(let i = 0; i < 5; i++)Sky.shoot(x, y, turn + i / 5 * TAU, 118, "sun", {life:2.4});
            }

            p.x = clamp(x + Math.cos(a) * r * 1.25, 20, w - 20);
            p.y = clamp(y + Math.sin(a) * r * .8 + 13, 40, h - 12);

            for(const s of b.shots)if(Math.hypot(s.x - p.x, s.y - p.y + 13) < 34){
                s.life = 0;
                Sky.spark(s.x, s.y, 5, "#ffe9a0", 1.2);
                snd("parry", {vol:.3, gap:.07, rate:1.1 + k * .5});
            }
        });
        p.body.mood.whirl = 0;
        b.stare = 0;
        wound(c0.core[0], c0.core[1], 1.4, -120, -300);
        snd("heart", {vol:1, gap:0});
        b.white = .5;
        for(const s of b.shots)Sky.spark(s.x, s.y, 3, "#ffc85a", 1);
        b.shots.length = 0;
        b.cageTo = .3;
        wide(8);
        b.jawTo = 1;
        yield fly([w * .62, h * .78], .2, {keep:true, quiet:true, ease:out3});
        yield wait(BACK - .3);
        b.jawTo = 0;

        /* ---------- 4. хватка ---------- */

        yield* punch(0, () => [p.x, p.y - 12], {wind:.14, time:.12, pose:"grab", back:34});
        hands[0].pose = "fist";
        p.hide = true;
        D.grip = {t:0, k:0};
        snd("crunch");
        Sky.shakeBy(1.2);
        look(() => Sky.handAt(0), 1.7, 8);
        hands[0].want = -.3;
        yield Sky.move(hands[0], c0.x - 50 * c0.omegaScale, h * .52, .34);
        b.jawTo = .7;
        snd("growl4", {vol:.9});
        yield tween(.95, k => {
            D.grip.k = k;
            hands[0].x += Math.sin(D.t * 71) * (.3 + k);
            Sky.shakeBy(.25 + k * .8);
            if(Math.random() < .25)snd("heart", {vol:.5, rate:1 + k, gap:.16});
        });

        const [gx, gy] = Sky.handAt(0);

        /* кулак взрывается изнутри */
        p.hide = false;
        p.x = gx;
        p.y = gy + 14;
        D.grip = null;
        rise();
        impact(gx, gy, 1.7, "#ffd060");
        Sky.ring(gx, gy, 260, "#fff0b0", .6);
        snd("rage", {vol:1, gap:0});
        snd("boom", {gap:0});
        b.white = .8;
        hands[0].pose = "claw";
        hands[0].flash = 1.4;
        b.jawTo = 1;
        for(let i = 0; i < 18; i++)Sky.debris(gx + (Math.random() - .5) * 40, gy + (Math.random() - .5) * 40);
        D.rec.vx += 230;
        side(Sky.move(hands[0], w * .06, h * .22, .25, out3));
        wide(8);
        yield wait(.3);
        b.jawTo = 0;

        /* ---------- 5. град кулаков против юлы ---------- */

        yield fly([w * .26, h * .82], .2, {bend:-.3});
        p.body.mood.whirl = 1;
        snd("spin", {vol:.9});
        D.rush = {n:0};
        look(() => [mix(p.x, c0.x, .35), mix(p.y, c0.y + 60 * c0.omegaScale, .35)], 1.4, 5);

        const steps = 13;

        side(function*(){
            for(let i = 0; i < steps; i++){
                const hnd = i % 2;

                yield* punch(hnd, () => [p.x + (hnd ? 14 : -10), p.y - 20], {wind:.045, time:.075, back:44});
                impact(p.x + (hnd ? 12 : -8), p.y - 20, .35 + (i % 3) * .12, i % 2 ? "#ffd0ff" : "#fff0b0");
                hands[hnd].flash = .8;
                snd("punch", {vol:.6, gap:0, rate:1 + (i % 4) * .08});
                snd("clang", {vol:.4, gap:0, rate:1.2});
                Sky.spark(p.x, p.y - 14, 8, "#ffffff", 1.6);
            }
        }());
        yield fly(() => [c0.x - 6 * c0.omegaScale, c0.y + 128 * c0.omegaScale], 1.75, {ease:k => k * .75 + k * k * .25, keep:true, quiet:true, bend:.12});
        D.rush = null;
        p.body.mood.whirl = 0;
        for(const v of hands)Sky.give(v);

        /* пять разрезов по рёбрам */
        look(() => [c0.x, c0.y + 88 * c0.omegaScale], 2.05, 10);

        for(let i = 0; i < 6; i++){
            const s = i % 2 ? 1 : -1, [x, y] = c0.core, a = s * (.5 + (i % 3) * .16);

            yield fly([x + s * 46, y + 12 + (i % 3 - 1) * 22], .085, {ease:line, quiet:true});
            D.cuts.push({x, y, a, t:0, l:78});
            wound(x + s * 8, y + (i % 3 - 1) * 8, .45, s * 50, -20);
            snd("chop", {vol:.5, gap:0, rate:1 + i * .06});
        }

        b.cageTo = 1;
        c0.cage = Math.max(c0.cage, .8);
        wound(c0.x, c0.y + 74 * c0.omegaScale, 1.2, 0, -190);
        snd("shatter", {vol:.9});
        for(let i = 0; i < 16; i++)Sky.debris(c0.x + (Math.random() - .5) * 70, c0.y + 84 * c0.omegaScale + (Math.random() - .5) * 40 * c0.omegaScale);

        /* ---------- 6. хлопок, падение, тишина ---------- */

        yield both(
            punch(0, [c0.x - 14 * c0.omegaScale, c0.y + 122 * c0.omegaScale], {wind:.22, time:.09, pose:"flat", back:60}),
            punch(1, [c0.x + 14 * c0.omegaScale, c0.y + 122 * c0.omegaScale], {wind:.22, time:.09, pose:"flat", back:60}),
            fly(() => [c0.x, c0.y + 134 * c0.omegaScale], .3, {keep:true, quiet:true})
        );
        impact(c0.x, c0.y + 122 * c0.omegaScale, 1.6, "#ff9ab0");
        snd("boom", {gap:0});
        snd("crunch", {gap:0});
        b.red = .5;
        b.white = .5;
        p.body.eyes("closed");
        p.body.act("slump");
        D.wings = 0;
        look(() => [p.x, p.y - 10], 2.3, 9);
        D.slow = .32;
        D.dim = 1;
        snd("heart", {vol:.9, rate:.8});
        yield fly([c0.x + 6 * c0.omegaScale, h - 16], .4, {keep:true, quiet:true, ease:in2, roll:.36});
        p.roll = 2.2;
        snd("heart", {vol:1, rate:.8});
        yield wait(.17);
        /* глаза вспыхнули */
        p.body.eyes("");
        p.body.act("");
        p.roll = 0;
        D.slow = 1;
        D.dim = 0;
        D.blaze = 1;
        rise();
        impact(p.x, p.y - 12, 1.3, "#ffd060");
        snd("rage", {vol:1, gap:0});
        b.white = .6;

        /* ---------- 7. комета ---------- */

        wide(8);
        b.jawTo = 1;
        b.stare = 1;
        snd("roar4", {vol:.9});
        for(let i = 0; i < 9; i++)Sky.ray(() => [w * (.04 + i * .115), -8], Math.PI / 2 + (i % 2 ? .1 : -.1), {warn:.12 + i * .06, life:.34, follow:false, w:7, col:1, len:560});
        side(punch(0, () => [p.x, p.y - 12], {wind:.1, time:.12, back:30}));
        yield fly([w * .2, h * .62], .19, {bend:-.4, roll:-1});
        side(punch(1, () => [p.x, p.y - 12], {wind:.08, time:.12, back:30}));
        yield fly([w * .8, h * .56], .24, {bend:-.3});
        Sky.ray(eye(-1), .5, {warn:.05, life:.6, turn:2.4, follow:false, w:7, len:620});
        Sky.ray(eye(1), .7, {warn:.05, life:.6, turn:2.4, follow:false, w:7, len:620});
        yield fly([w * .5, h * .9], .2, {bend:.4});
        yield fly([w * .12, h * .44], .2, {bend:.4, roll:1});

        /* от черепа к черепу; кулаки не успевают */
        look(() => [c0.x, c0.y + 40 * c0.omegaScale], 1.35, 7);
        b.jawTo = .5;

        for(let i = 0; i < 5; i++){
            const s = i % 2 ? 1 : -1;

            yield fly(skull(s * 44, 26 - i * 9), .12, {ease:in2, bend:s * .4});
            wound(c0.x + s * 24 * c0.omegaScale, c0.y + (14 - i * 8) * c0.omegaScale, .6 + i * .08, -s * 130, 0);
            side(punch(s > 0 ? 1 : 0, () => [p.x + s * 16, p.y - 10], {wind:.05, time:.1, back:40}));
            yield fly([c0.x + s * (96 + i * 6) * c0.omegaScale, c0.y + (66 + (i % 3) * 14) * c0.omegaScale], .13, {bend:-s * .5, roll:s});
        }

        /* сел на темя — и ушёл, когда кулак уже летел: Колосс бьёт сам себя */
        yield fly(skull(6, -44), .15, {bend:.4});
        p.aim = Math.PI / 2;
        side(function*(){
            yield* punch(1, () => [c0.x + 10 * c0.omegaScale, c0.y - 34 * c0.omegaScale], {wind:.13, time:.11, back:50});
            impact(c0.x + 8 * c0.omegaScale, c0.y - 24 * c0.omegaScale, 1.4, "#ffd0ff");
            c0.flash = 1;
            D.rec.vy += 420;
            snd("boom", {vol:1, gap:0});
            snd("crunch", {gap:0});
            snd("pain4", {vol:1, gap:0});
            for(let i = 0; i < 14; i++)Sky.debris(c0.x + (Math.random() - .5) * 60, c0.y - 30 * c0.omegaScale + (Math.random() - .5) * 20 * c0.omegaScale);
        }());
        yield wait(.2);
        yield fly([c0.x - 104 * c0.omegaScale, c0.y + 20 * c0.omegaScale], .13, {bend:-.4, roll:-1});
        wide(8);
        yield wait(.22);
        burst();

        /* вверх, за край неба */
        yield fly([w * .3, -70], .2, {ease:in2, bend:-.2});
        b.jawTo = 0;
        b.stare = 0;
        for(const v of hands)Sky.give(v);
        look(() => [c0.x, c0.y + 26 * c0.omegaScale], 1.75, 4);
        c0.look[1] = -1;
        D.up = 1;
        yield wait(.42);
        snd("parry", {vol:.9});
        D.glint = {t:0};
        yield wait(.38);

        /* ---------- 8. сердце ---------- */

        D.up = 0;
        p.x = w * .84;
        p.y = -40;
        snd("heavy", {vol:1, rate:.8});
        yield fly(() => [c0.core[0] + 12 * c0.omegaScale, c0.core[1] - 4 * c0.omegaScale], .12, {ease:line});
        snd("chop", {vol:1, gap:0});
        snd("heart", {vol:1, gap:0});
        D.split = {t:0, x:c0.core[0], y:c0.core[1]};
        yield tween(1.15, () => {});
        D.split = null;
        D.blaze = 0;
        b.white = 1.5;
        c0.hurry = .55;
        /* Сердце разбито, но скелет ещё стоит. Следующие шестьдесят
           секунд будут именно его постепенным разрушением, а не
           мгновенным падением обычного бронированного облика. */
        c0.eyes = .35;
        c0.heart = .65;
        snd("shatter", {vol:1, gap:0});
        snd("quake", {vol:1, gap:0});
        snd("death", {vol:.9});
        Sky.shakeBy(2.6);
        Sky.ring(c0.core[0], c0.core[1], 280, "#fff0b0", 1);
        Sky.ring(c0.core[0], c0.core[1], 190, "#ffffff", .7);
        Sky.spark(c0.core[0], c0.core[1], 90, "#ffe08a", 2.6);
        p.x = c0.core[0] - 96 * c0.omegaScale;
        p.y = c0.core[1] + 40 * c0.omegaScale;
        look(() => [c0.x, h * .5], 1.12, 2);
        yield wait(2.1);
        yield tween(.35, k => { b.white = k * 1.3; });
    }

    /* ============================================================
       ОБЫЧНЫЙ ОБЛИК: своя маленькая мастерская кадра
       ============================================================ */

    let shop = null;

    function foe(q, a, x, y, o){
        if(!shop){
            const rig = new R.PixelRig(208, 168, 104, 134), g = T.layer(208, 168);

            shop = {rig, g, frame:new ImageData(new Uint8ClampedArray(rig.out.buffer), 208, 168)};
        }

        o = o || {};
        a.part = o.part || "";

        const tone = a.draw(shop.rig);

        if(o.melt)tone.melt = o.melt;
        if(o.flash)tone.flash = o.flash;
        shop.rig.finish(tone);
        shop.g.putImageData(shop.frame, 0, 0);

        q.save();
        q.imageSmoothingEnabled = false;
        q.translate(Math.round(x), Math.round(y));

        if(o.r){
            q.translate(0, o.py || 0);
            q.rotate(o.r);
            q.translate(0, -(o.py || 0));
        }

        q.drawImage(shop.g.canvas, -104, -134);

        for(const [gx, gy, r, hex, alpha] of shop.rig.glows)glow(q, gx, gy, r, hex, alpha * .8 * (1 - (o.melt || 0)));

        q.restore();
    }

    function actor(clip){
        const a = new Bosses.BossActor(4, 1);

        for(let i = 0; i < 40; i++)a.update(1 / 60, {x:0, y:0, face:1, phase:2, finale:clip, skipIntro:true});

        return a;
    }

    const feed = (a, dt, clip) => a.update(dt, {x:0, y:0, face:1, phase:2, finale:clip, skipIntro:true});

    /* ============================================================
       ОМЕГА: ПОСЛЕДНЕЕ РАЗРУШЕНИЕ
       ------------------------------------------------------------------
       Шестьдесят секунд без реплик. Главные руки разрываются по частям,
       затем разлетаются рёбра, позвонки, таз и череп. Никакой падающей
       брони: только кости, пыль и последнее биение радужного сердца.
       ============================================================ */

    const DEFEAT_LENGTH = 60;

    function defeatArm(c0, side){
        const p = c0.arm(side), u = c0.omegaScale;
        const upperLength = Math.hypot(p.ex - p.sx, p.ey - p.sy);
        const foreLength = Math.hypot(p.hx - p.ex, p.hy - p.ey);

        return Object.assign(p, {
            upper:{x:p.sx, y:p.sy, rot:Math.atan2(p.ey - p.sy, p.ex - p.sx), sx:upperLength / 52 * u, sy:u * 1.15},
            fore:{x:p.ex, y:p.ey, rot:Math.atan2(p.hy - p.ey, p.hx - p.ex), sx:foreLength / 94 * u, sy:u * 1.22},
            handTransform:{x:p.hx, y:p.hy, rot:p.hand.rot, sx:u * 1.12, sy:u * 1.12}
        });
    }

    /* Кость живёт до конца сцены. life больше не используется как
       таймер исчезновения: после приземления она остаётся в руинах. */
    function defeatBone(s, art, x, y, sx, sy, rot, flip, vx, vy){
        if(!art || !art.img)return;

        s.bones.push({
            img:art.img, ox:art.ox, oy:art.oy, x, y,
            sx:Math.abs(sx) || 1, sy:Math.abs(sy === undefined ? sx : sy) || 1,
            vx:vx || 0, vy:vy || 0, r:rot || 0,
            vr:(Math.random() - .5) * 5, flip:flip || 1, rest:false
        });
    }

    function defeatSegment(s, art, p0, p1, u, base, vx, vy, flip){
        const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);

        defeatBone(s, art, p0[0], p0[1], len / base * u, u,
            Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), flip, vx, vy);
    }

    function defeatChips(s, x, y, n, power){
        for(let i = 0; i < n; i++){
            const a = Math.random() * TAU, v = (35 + Math.random() * 150) * (power || 1);

            s.chips.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - 35, r:Math.random() * 6, vr:(Math.random() - .5) * 9, size:1 + Math.random() * 4, life:2 + Math.random() * 3, max:5, gold:i % 7 === 0});
        }
    }

    function defeatBreakArm(s, side, stage){
        const c0 = b.c, key = side > 0 ? "1" : "-1", p = defeatArm(c0, side), a = Col.build();

        if(stage === 1){
            c0.flash = 1;
            c0.hands[side < 0 ? 0 : 1].flash = 1;
            defeatChips(s, p.sx, p.sy, 22, 1.2);
            snd("crunch", {vol:1, gap:0});
            snd("quake", {vol:.65});
            Sky.shakeBy(1.8);
            return;
        }

        if(stage === 2){
            const t = p.upper;

            c0.hiddenParts["upper" + key] = true;
            defeatBone(s, a.upper, t.x, t.y, t.sx, t.sy, t.rot, side, side * 95, -80);
            defeatChips(s, p.sx, p.sy, 30, 1.5);
            snd("shatter", {vol:1, gap:0});
            Sky.shakeBy(2.4);
            return;
        }

        const f = p.fore, h = p.handTransform;

        c0.hiddenParts["fore" + key] = true;
        c0.hiddenParts["hand" + key] = true;
        defeatBone(s, a.fore, f.x, f.y, f.sx, f.sy, f.rot, side, side * 125, -35);
        defeatBone(s, a.hand[p.hand.pose] || a.hand.open, h.x, h.y, h.sx, h.sy, h.rot, side, side * 155, 30);
        defeatChips(s, p.ex, p.ey, 34, 1.7);
        snd("crunch", {vol:1, gap:0});
        snd("boom", {vol:.65, gap:0});
        Sky.shakeBy(2.8);
    }

    function defeatBreakRaised(s, side){
        const c0 = b.c, r = c0.raisedArm(side), h = r.h, key = side > 0 ? "R" : "L", u = c0.omegaScale, a = Col.build();

        for(const part of ["raisedHand", "raisedWrist", "raisedJoint", "raisedFore", "raisedElbow", "outerFore", "outerHand"])c0.hiddenParts[part + key] = true;

        defeatBone(s, a.hand.open, h.x, h.y, 1.45 * u, 1.45 * u, h.rot, side, side * 110, -45);
        defeatSegment(s, a.upper, r.wrist0, r.wrist1, u, 52, side * 75, -35, side);
        defeatBone(s, a.joint, r.wrist1[0], r.wrist1[1], 1.3 * u, 1.3 * u, 0, side, side * 90, -25);
        defeatSegment(s, a.fore, r.wrist1, r.elbow, u, 94, side * 105, -30, side);
        defeatBone(s, a.joint, r.elbow[0], r.elbow[1], .82 * u, .82 * u, 0, side, side * 120, -20);
        defeatSegment(s, a.fore, r.elbow, r.outer, u, 94, side * 135, 10, side);
        defeatBone(s, a.hand.open, r.outer[0], r.outer[1], 1.08 * u, 1.08 * u, -side * .55, side, side * 150, 35);
        defeatChips(s, h.x, h.y, 24, 1.3);
        snd("shatter", {vol:.75, gap:0});
    }

    function defeatOnce(s, name, at, fn){
        if(s.t >= at && !s.done[name]){
            s.done[name] = true;
            fn();
        }
    }

    function updateDefeatBones(s, dt, groundY){
        if(!s)return;

        for(const bone of s.bones){
            if(bone.rest)continue;

            bone.x += bone.vx * dt;
            bone.y += bone.vy * dt;
            bone.vy += 190 * dt;
            bone.r += bone.vr * dt;

            if(bone.y >= groundY && bone.vy > 0){
                bone.y = groundY;
                bone.vy *= -.22;
                bone.vx *= .58;
                bone.vr *= .3;
                if(Math.abs(bone.vy) < 24 && Math.abs(bone.vx) < 8){
                    bone.vy = 0;
                    bone.vx = 0;
                    bone.vr = 0;
                    bone.rest = true;
                }
            }
        }
    }

    function drawDefeatBones(q, bones){
        if(!bones)return;

        for(const bone of bones){
            q.save();
            q.imageSmoothingEnabled = false;
            q.translate(Math.round(bone.x), Math.round(bone.y));
            q.rotate(bone.r);
            q.scale(bone.sx * bone.flip, bone.sy);
            q.drawImage(bone.img, -bone.ox, -bone.oy);
            q.restore();
        }
    }

    function* defeat(){
        const w = W(), h = H(), c0 = b.c;

        D.act = "defeat";
        D.white = 0;
        D.slow = 1;
        D.dim = 0;
        D.bars = 1;
        D.stop = 0;
        D.split = null;
        D.push = null;
        D.blocks = [];
        D.ghosts = [];
        D.stars = [];
        D.cuts = [];
        b.title = null;
        b.hint = 0;
        b.calm = true;
        b.lock = true;
        b.over = "last";
        b.p.hide = true;

        /* Разрыв сердца не должен сразу превращать скелет в кучу
           случайных обломков: сначала видны все части Omega. */
        c0.dead = 0;
        c0.debris = {};
        c0.hiddenParts = Object.create(null);
        c0.alpha = 1;
        c0.raisedManual = false;
        c0.x = w / 2;
        c0.y = c0.homeY;
        c0.damage = 1;
        c0.cage = 0;
        c0.cageTo = 0;
        c0.heart = 1;
        c0.eyes = 1;
        c0.jaw = .25;
        c0.hands.forEach((hand, i) => {
            const side = i ? 1 : -1;

            hand.free = false;
            const home = c0.home(side);

            hand.x = home[0];
            hand.y = home[1];
            hand.rot = -side * .25;
            hand.pose = "open";
        });
        D.x = w / 2;
        D.y = h / 2;
        D.z = 1.25;
        D.r = 0;
        D.defeat = {t:0, bones:[], chips:[], done:Object.create(null)};
        c0.update(0);
        look(c0.core[0], c0.core[1], 1.55, 2);
        snd("heart", {vol:.8, rate:.7});

        yield wait(DEFEAT_LENGTH);
    }

    function defeatUpdate(dt){
        const s = D.defeat, c0 = b.c, w = W(), h = H();

        if(!s)return;

        s.t += dt;
        b.t += dt;

        const t = s.t, u = c0.omegaScale;

        c0.x = w / 2 + Math.sin(t * .37) * (t < 28 ? 5 : 1.5);
        c0.y = c0.homeY + Math.sin(t * .51) * 3 * c0.omegaScale + Math.max(0, t - 42) * .7 * c0.omegaScale;
        c0.damage = t > 46 ? 2 : 1;
        c0.cage = 0;
        c0.heart = t < 52 ? Math.max(.18, 1 - t / 70) : 0;
        c0.eyes = t < 46 ? 1 : Math.max(0, 1 - (t - 46) / 3);
        c0.alpha = t > 54 ? clamp(1 - (t - 54) / 6, 0, 1) : 1;
        c0.jaw = t < 46 ? .25 + Math.sin(t * 2) * .08 : Math.max(0, 1 - (t - 46) / 4);

        c0.hands.forEach((hand, i) => {
            const side = i ? 1 : -1, broken = side < 0 ? t >= 15 : t >= 24;

            if(!broken){
                const home = c0.home(side);

                hand.x = home[0];
                hand.y = home[1];
                hand.rot = -side * .25 + Math.sin(t * .7) * .04;
            }
        });

        /* c0.update computes core from the new position. Ручные кисти
           остаются там, где их оставила хореография. */
        c0.update(dt);

        defeatOnce(s, "left-crack", 8, () => defeatBreakArm(s, -1, 1));
        defeatOnce(s, "left-upper", 12, () => defeatBreakArm(s, -1, 2));
        defeatOnce(s, "left-fore", 15, () => defeatBreakArm(s, -1, 3));
        defeatOnce(s, "right-crack", 18, () => defeatBreakArm(s, 1, 1));
        defeatOnce(s, "right-upper", 22, () => defeatBreakArm(s, 1, 2));
        defeatOnce(s, "right-fore", 25, () => defeatBreakArm(s, 1, 3));
        defeatOnce(s, "raised-left", 29, () => defeatBreakRaised(s, -1));
        defeatOnce(s, "raised-right", 32, () => defeatBreakRaised(s, 1));

        /* Все десять рёбер имеют свой ключ и свою точку крепления. */
        const a = Col.build();
        const ribOrder = [[34, -1, 2], [35, 1, 2], [36, -1, 1], [37, 1, 1], [38, -1, 0], [39, 1, 0], [40, -1, 3], [41, 1, 3], [42, -1, 4], [43, 1, 4]];

        for(const [at, side, row] of ribOrder)defeatOnce(s, "rib-" + at, at, () => {
            const r = c0.ribTransform(side, row);

            c0.hiddenParts["rib" + row + side] = true;
            defeatBone(s, a.rib[row], r.x, r.y, r.sx, r.sy, r.rot, side, side * 90, -45);
            defeatChips(s, r.x, r.y, 18, 1.1);
            snd("crunch", {vol:.65, gap:0});
            Sky.shakeBy(1.2);
        });

        defeatOnce(s, "spine", 45, () => {
            for(let i = 0; i < 19; i++){
                const r = c0.spineTransform(i);

                c0.hiddenParts["spine" + i] = true;
                defeatBone(s, a.vertebra, r.x, r.y, r.sx, r.sy, r.rot, 1, (i % 2 ? 1 : -1) * (25 + i * 3), -35 - i * 2);
            }
            defeatChips(s, c0.x, c0.y + 150 * u, 45, 1.8);
            snd("quake", {vol:1});
            Sky.shakeBy(2.5);
        });

        defeatOnce(s, "pelvis", 47, () => {
            const u0 = c0.omegaScale, center = c0.pelvisTransform(1).pelvis;

            c0.hiddenParts.pelvis = true;
            defeatBone(s, a.pelvis, center.x, center.y, center.sx, center.sy, center.rot, 1, 0, -25);

            for(const side of [-1, 1]){
                const r = c0.pelvisTransform(side);

                for(const key of ["pelvis", "pelvisUpper" + side, "pelvisLower" + side, "knee" + side])c0.hiddenParts[key] = true;

                defeatSegment(s, a.upper, [r.upper.x, r.upper.y], [r.upper.x2, r.upper.y2], u0, 52, side * 80, -20, side);
                defeatBone(s, a.joint, r.knee.x, r.knee.y, r.knee.sx, r.knee.sy, r.knee.rot, side, side * 90, -10);
                defeatSegment(s, a.fore, [r.lower.x, r.lower.y], [r.lower.x2, r.lower.y2], u0, 94, side * 100, 5, side);
            }
            defeatChips(s, c0.x, c0.y + 190 * u0, 35, 1.5);
        });

        defeatOnce(s, "skull", 50, () => {
            const u0 = c0.omegaScale, d = Math.min(2, c0.damage);
            const jawX = c0.x - c0.tilt * 20 * u0, jawY = c0.y + (51 + c0.jaw * 27) * u0;

            c0.hiddenParts.skull = true;
            c0.hiddenParts.jaw = true;
            defeatBone(s, a.skull[d], c0.x, c0.y, u0 * 1.16, u0 * 1.08, c0.tilt, 1, -35, -100);
            defeatBone(s, a.jaw[d], jawX, jawY, u0 * 1.12, u0 * 1.08, c0.tilt * .8, 1, 55, -65);
            defeatChips(s, c0.x, c0.y + 20 * u0, 60, 2);
            snd("shatter", {vol:1, gap:0});
            snd("death", {vol:.65});
            Sky.shakeBy(3);
        });

        defeatOnce(s, "last-bones", 54, () => {
            const u0 = c0.omegaScale;

            for(const side of [-1, 1]){
                const key = side > 0 ? "R" : "L";

                c0.hiddenParts["scapula" + key] = true;
                c0.hiddenParts["clavicle" + key] = true;
                defeatBone(s, a.scapula, c0.x + side * 117 * u0, c0.y + 61 * u0, u0, u0, side * (-.12 + Math.sin(c0.t * 1.25 + side) * .025), side, side * 65, -30);
                defeatSegment(s, a.upper, [c0.x + side * 35 * u0, c0.y + 65 * u0], [c0.x + side * 88 * u0, c0.y + 72 * u0], u0, 52, side * 75, -25, side);
            }
            defeatChips(s, c0.x, c0.y + 100 * u0, 50, 1.4);
        });

        updateDefeatBones(s, dt, h - 48);

        for(const chip of s.chips){
            chip.life -= dt;
            chip.x += chip.vx * dt;
            chip.y += chip.vy * dt;
            chip.vy += 220 * dt;
            chip.r += chip.vr * dt;
        }
        s.chips = s.chips.filter(chip => chip.life > 0);

        if(t < 8)look(c0.core[0], c0.core[1], 1.55, 2);
        else if(t < 28)look(c0.x, c0.y + 80 * u, 1.18, 2.2);
        else if(t < 48)look(w / 2, h * .55, 1, 1.8);
        else look(w / 2, h * .55, .92, 1.4);
    }

    function defeatFrame(real){
        const w = W(), h = H(), s = D.defeat;

        film = T.film(film, w, h);
        const q = film;

        q.save();
        if(D.shake > 0)q.translate(Math.round(Math.sin(D.t * 73) * D.shake * 3), Math.round(Math.sin(D.t * 59) * D.shake * 2));
        Sky.backdrop(q, w, h);
        q.globalAlpha = .28;
        px(q, 0, 0, w, h, "#050407");
        q.globalAlpha = 1;
        b.c.draw(q, glow);

        if(s){
            drawDefeatBones(q, s.bones);

            for(const chip of s.chips){
                q.globalAlpha = clamp(chip.life / 2, 0, 1);
                px(q, chip.x, chip.y, chip.size, chip.size, chip.gold ? "#ffd84a" : chip.size > 3 ? "#c9c3cb" : "#69636d");
            }
            q.globalAlpha = 1;
        }

        q.restore();
        lens(real);
        bars(real, 1);
    }

    /* ============================================================
       СЦЕНАРИЙ: ПАДЕНИЕ И РУИНЫ
       ============================================================ */

    function* plunge(){
        const w = W(), h = H();

        D.act = "fall";
        D.foe = actor("limp");
        D.hero = new mood.Puppet(w / 2, -60, {sword:D.sword});
        D.hero.aloft = true;
        D.fall = {t:0, v:150, bx:w / 2 + 30, by:h * .3, br:.3, vr:.5, hx:w * .34, hy:-60, on:false, ground:0, far:0, lock:false};
        D.white = 1;
        D.lines = .15;
        D.tail = [];

        const f = D.fall;

        D.x = f.bx;
        D.y = f.by;
        D.z = 2;
        D.r = .1;
        look(() => [mix(f.bx, W() / 2, .3), f.by + 6], 1.75, 3, -.05);

        /* тишина: он просто падает */
        snd("wing", {vol:.3, rate:.5});
        yield tween(1.35, k => {
            D.white = 1 - soft(k * 2);
            f.by = h * (.3 + k * .2);
            f.v = 150 + k * 60;
        });

        /* золотая искра высоко над ним */
        D.glint = {t:0, x:w * .3, y:22};
        snd("parry", {vol:.8});
        yield wait(.34);
        snd("heavy", {vol:1, rate:.7});
        f.on = true;
        D.lines = 1;
        look(() => [f.bx - 10, f.by - 14], 1.5, 6, .04);
        yield tween(.42, k => {
            const e = in2(k);

            f.hx = mix(w * .3, f.bx - 14, e);
            f.hy = mix(-30, f.by - 26, e);
            f.v = 210 + 700 * e;
        });
        f.lock = true;
        snd("punch", {vol:1});
        snd("boom", {vol:.7});
        D.kick2 = 1;
        D.white = .5;
        D.flash = 1;
        yield tween(.95, k => {
            f.v = 910 + k * 700;
            f.by = mix(h * .5, h * .58, k);
            f.vr = 0;
            f.br += (.12 - f.br) * .1;
            f.hx = f.bx - 14;
            f.hy = f.by - 26;
            D.kick2 = .4 + k * .8;
        });
        /* земля */
        look(w / 2, h * .62, 1.15, 9);
        yield tween(.3, k => { f.ground = k; D.kick2 = 1.4; });
        snd("quake", {vol:1.2});
        snd("slam", {vol:1});
        snd("boom", {vol:1, gap:0});
        D.white = 1.5;
    }

    function* ruin(){
        const w = W(), h = H(), G = h - 46, hero = D.hero;

        D.act = "ruin";
        D.G = G;
        D.foe = actor("broken");
        D.bx = w * .5 - 34;
        Object.assign(hero, {x:D.bx + 104, lastX:D.bx + 104, y:G, face:-1, angle:Math.PI - .12, aloft:false});
        hero.act("kneel", {k:1});
        hero.eyes("");
        D.wing2 = 1;
        D.shake = 2.6;
        D.x = w / 2;
        D.y = h / 2;
        D.z = 1;
        D.r = 0;
        D.foeMelt = 0;
        D.near = 0;
        look(w / 2, h / 2, 1, 4);

        for(let i = 0; i < 46; i++)D.smoke.push({x:D.bx + 30 + (Math.random() - .5) * 150, y:G - Math.random() * 30, vx:(Math.random() - .5) * 120, vy:-12 - Math.random() * 40, r:6 + Math.random() * 13, t:0, max:.9 + Math.random() * 1.5});
        for(let i = 0; i < 26; i++)D.rocks.push({x:D.bx + 20 + (Math.random() - .5) * 60, y:G - 6, vx:(Math.random() - .5) * 280, vy:-90 - Math.random() * 230, s:2 + Math.random() * 5, r:Math.random() * 6, vr:(Math.random() - .5) * 12});

        yield tween(.9, k => { D.white = 1.5 * (1 - k); });
        yield wait(.5);

        /* встаёт из дыма, крылья гаснут */
        hero.act("");
        snd("clothes", {vol:.6});
        look(() => [mix(hero.x, D.bx + 30, .5), G - 34], 1.9, 2.4);
        yield tween(.7, k => { D.wing2 = 1 - soft(k); });
        yield wait(.2);

        /* четыре тяжёлых шага */
        let foot = 0;

        yield dt => {
            const goal = D.bx + 47, d = goal - hero.x;

            hero.face = -1;
            hero.x += Math.sign(d) * Math.min(Math.abs(d), 40 * dt);

            const s = Math.floor(hero.phase / Math.PI);

            if(s !== foot){
                foot = s;
                snd("step", {vol:.35, rate:1.5});
            }

            return Math.abs(d) < .5;
        };

        /* за рог — и голову вверх */
        look(D.bx + 34, G - 24, 3, 4);
        hero.act("grip", {restart:true});
        snd("crunch", {vol:.5, rate:1.3});
        yield tween(.4, k => { D.foe.grip = soft(k); });
        D.foe.calm = 1;
        snd("heart", {vol:.9, rate:.8});
        yield wait(.62);
        snd("heart", {vol:1, rate:.75});
        yield wait(.56);

        /* удар: чёрный кадр, одна черта */
        hero.act("chop", {restart:true, k:1});
        snd("chop", {vol:1.2});
        yield wait(.05);
        D.black = {t:0};
        yield wait(.42);
        D.black = null;
        D.cut = true;
        D.shake = 1.2;
        snd("rip", {vol:.8});
        for(let i = 0; i < 26; i++)D.blood.push({x:D.bx + 15, y:G - 26, vx:-20 + Math.random() * 130, vy:-30 - Math.random() * 110, t:0, s:Math.random() < .4 ? 2 : 1});

        /* поднимает отсечённую голову; глазницы гаснут */
        hero.act("lift", {restart:true});
        look(() => [hero.x - 12, G - 28], 3, 5);
        D.held = {k:1};
        side(tween(.9, k => { D.foe.off = k; }));
        yield wait(1.15);

        /* роняет её в пепел */
        D.held = null;
        D.skull = {x:hero.x - 22, y:G - 18, vx:-30, vy:-24, r:-.4, vr:-1.6, rest:false};
        hero.act("");
        yield wait(.45);

        /* в груди ещё бьётся */
        hero.act("reach", {restart:true});
        D.gem = {k:0};
        snd("heart", {vol:1});
        yield tween(.75, k => { D.gem.k = soft(k); });
        hero.act("carry", {restart:true});
        side(tween(1.6, k => { D.foeMelt = k; }));
        snd("choir", {vol:.7});
        look(() => [hero.x - 10, G - 18], 3.6, 2);
        yield wait(.7);
        snd("heart", {vol:.8, rate:.8});
        yield wait(.8);
        snd("heart", {vol:.6, rate:.75});
        yield wait(.5);
        yield tween(.8, k => { D.white = k * k * 1.05; });
    }

    /* ============================================================
       СКЕЛЕТНЫЙ ФИНАЛ
       ------------------------------------------------------------------
       После минуты разрушения не появляется ordinary BossActor с бронёй.
       Здесь остаются только кости, а сердце переходит к рыцарю.
       ============================================================ */

    function* skeletalRuin(){
        const w = W(), h = H(), G = h - 46;

        D.act = "ruin";
        D.skeletal = true;
        D.G = G;
        D.bx = w * .5 - 34;
        D.foe = null;
        D.foeMelt = 0;
        D.gem = {k:0};
        D.cut = false;
        D.held = null;
        D.skull = null;
        D.rocks = [];
        D.blood = [];
        D.smoke = [];
        D.wing2 = 0;

        D.hero = new mood.Puppet(D.bx + 104, G, {sword:D.sword});
        Object.assign(D.hero, {x:D.bx + 104, lastX:D.bx + 104, y:G, face:-1, angle:Math.PI - .12, aloft:false});
        D.hero.act("kneel", {k:1});
        D.hero.eyes("");

        D.x = w / 2;
        D.y = h / 2;
        D.z = 1;
        D.r = 0;
        D.white = .7;
        look(w / 2, h / 2, 1, 4);

        for(let i = 0; i < 34; i++)D.smoke.push({x:D.bx + 20 + (Math.random() - .5) * 150, y:G - Math.random() * 24, vx:(Math.random() - .5) * 80, vy:-8 - Math.random() * 25, r:5 + Math.random() * 11, t:0, max:.9 + Math.random() * 1.4});

        yield tween(.9, k => { D.white = .7 * (1 - k); });
        yield wait(.5);

        D.hero.act("");
        look(() => [mix(D.hero.x, D.bx + 30, .5), G - 34], 1.9, 2.4);

        let foot = 0;

        yield dt => {
            const goal = D.bx + 47, d = goal - D.hero.x;

            D.hero.face = -1;
            D.hero.x += Math.sign(d) * Math.min(Math.abs(d), 40 * dt);
            const step = Math.floor(D.hero.phase / Math.PI);

            if(step !== foot){
                foot = step;
                snd("step", {vol:.35, rate:1.5});
            }

            return Math.abs(d) < .5;
        };

        look(D.bx + 4, G - 18, 3.2, 4);
        D.hero.act("reach", {restart:true});
        snd("heart", {vol:1, rate:.8});
        yield tween(.75, k => { D.gem.k = soft(k); });
        D.hero.act("carry", {restart:true});
        side(tween(1.6, k => { D.foeMelt = k; }));
        snd("choir", {vol:.55});
        look(() => [D.hero.x - 10, G - 18], 3.6, 2);
        yield wait(.7);
        snd("heart", {vol:.8, rate:.8});
        yield wait(.8);
        snd("heart", {vol:.6, rate:.75});
        yield wait(.5);
        yield tween(.8, k => { D.white = k * k * 1.05; });
    }

    /* ============================================================
       КАДР
       ============================================================ */

    /* золотая лента за рыцарем */
    function ribbon(q, tail, wide0){
        const n = tail.length;

        for(const [k, col] of [[1, "#c8501c"], [.7, "#ffa03c"], [.38, "#ffe9a0"], [.16, "#ffffff"]]){
            q.fillStyle = col;

            for(let i = 1; i < n; i++){
                const a = tail[i - 1], z = tail[i], d = Math.hypot(z[0] - a[0], z[1] - a[1]);

                if(d > 190)continue;

                const m = Math.max(1, Math.ceil(d / 3));

                for(let j = 0; j < m; j++){
                    const u = (i - 1 + j / m) / n, s = Math.round(wide0 * k * u * (d > 2 ? 1 : .4));

                    if(s < 1)continue;
                    q.fillRect(Math.round(mix(a[0], z[0], j / m) - s / 2), Math.round(mix(a[1], z[1], j / m) - s / 2), s, s);
                }
            }
        }
    }

    function under(q){
        const p = b.p, t = D.t;

        /* тени кулаков: град, в котором не видно, где настоящий */
        for(const g of D.ghosts){
            const s = Col.build().hand.fist;

            q.save();
            q.globalAlpha = clamp(g.life / g.max, 0, 1) * .42;
            q.translate(Math.round(g.x), Math.round(g.y));
            q.rotate(g.r);
            q.scale(g.s, 1);
            q.drawImage(s.img, -s.ox, -s.oy);
            q.restore();
        }

        if(!p.hide)ribbon(q, D.tail, D.blaze ? 15 : 9);

        if(D.blaze && !p.hide){
            glow(q, p.x, p.y - 13, 84, "#ff9a3c", .6);
            glow(q, p.x, p.y - 13, 40, "#fff0b0", .5 + Math.sin(t * 30) * .15);
        }
    }

    function above(q){
        const p = b.p, c0 = b.c, t = D.t;

        /* луч из пасти разбивается о клинок */
        if(D.push){
            const x = c0.x - c0.tilt * 14 * c0.omegaScale, y = c0.y + 50 * c0.omegaScale, X = p.x, Y = p.y - 36, k = D.push.k, a = Math.atan2(Y - y, X - x), l = Math.hypot(X - x, Y - y);
            const from = () => [x, y], at = () => [X, Y];

            for(const [g, w0, len] of [[-.5, 4, 210], [.5, 4, 210], [-.95, 3, 130], [.95, 3, 130], [-.22, 3, 250], [.22, 3, 250]])Sky.drawRay(q, {from:at, a:a + g + Math.sin(t * 47 + g * 9) * .06, len, w:w0 * k, on:1, t:1, warn:0, col:0});
            Sky.drawRay(q, {from, a, len:l, w:13 * k, on:1, t:1, warn:0, col:0});
            glow(q, X, Y, 70 + Math.sin(t * 50) * 10, "#ff9a3c", .9 * k);
            glow(q, X, Y, 34, "#ffffff", .8 * k);
            disc(q, X, Y, 6 + Math.sin(t * 60) * 2, "#ffffff");
            Sky.spark(X, Y, 3, "#ffe9a0", 1.8);
        }

        /* свет сквозь сжатые пальцы */
        if(D.grip && D.grip.k > .1){
            const [x, y] = Sky.handAt(0), k = D.grip.k;

            q.save();
            q.globalCompositeOperation = "lighter";

            for(let i = 0; i < 9; i++){
                const a = i / 9 * TAU + t * 1.1 + Math.sin(i * 4) * .3, l = (20 + 120 * k * k) * (.6 + hash(i, 4) * .6), w0 = .05 + k * .09;

                q.fillStyle = i % 2 ? "#ffb84a" : "#fff0b0";

                for(let j = 0; j < 7; j++){
                    const m = l * (.3 + j * .13);

                    q.globalAlpha = k * .16;
                    q.beginPath();
                    q.moveTo(x, y);
                    q.lineTo(x + Math.cos(a - w0) * m, y + Math.sin(a - w0) * m);
                    q.lineTo(x + Math.cos(a + w0) * m, y + Math.sin(a + w0) * m);
                    q.fill();
                }
            }

            q.restore();
            glow(q, x, y, 20 + k * 50, "#ffd060", k);
        }

        for(const v of D.blocks)block(q, v);
        for(const s of D.stars)star(q, s);

        /* разрезы: белая черта с красной кромкой */
        for(const v of D.cuts){
            const k = v.t / .32, l = v.l * Math.min(1, v.t / .05), wide0 = 5 * (1 - k);

            for(let i = -l; i < l; i += 2){
                const u = 1 - (i / v.l) ** 2, x = v.x + Math.cos(v.a) * i, y = v.y + Math.sin(v.a) * i;

                px(q, x, y - wide0 * u * .5 - 1, 2, wide0 * u + 2, "#d8203c");
                px(q, x, y - wide0 * u * .3, 2, Math.max(1, wide0 * u * .6), "#ffffff");
            }
        }
    }

    /* обломок замка: кладка, зубцы, ещё светящееся окно */
    const rocks = [];

    function masonry(n){
        n %= 3;
        if(rocks[n])return rocks[n];

        const g = T.layer(66, 52), base = ["#5a4478", "#4c3a6a", "#64507e"][n];

        for(let j = 0; j < 40; j += 6)for(let i = 0; i < 58; i += 10){
            const x = 4 + i + (j / 6 % 2 ? -4 : 0), y = 9 + j, edge = Math.hypot((x - 30) / 30, (y - 30) / 23);

            if(edge > 1.02 + hash(i + n * 9, j) * .22)continue;
            px(g, x - 1, y - 1, 12, 8, "#150a24");
        }

        for(let j = 0; j < 40; j += 6)for(let i = 0; i < 58; i += 10){
            const x = 4 + i + (j / 6 % 2 ? -4 : 0), y = 9 + j, edge = Math.hypot((x - 30) / 30, (y - 30) / 23);

            if(edge > 1.02 + hash(i + n * 9, j) * .22)continue;
            px(g, x, y, 10, 6, "#2a1a44");
            px(g, x, y, 9, 5, hash(i, j + n) > .6 ? "#6e5890" : base);
            px(g, x, y, 9, 1, "#9a84b8");
        }

        if(n < 2){
            px(g, 27, 21, 9, 13, "#150a24");
            px(g, 28, 22, 7, 11, "#ffb84a");
            px(g, 30, 23, 3, 9, "#fff0b0");
            px(g, 31, 22, 1, 11, "#8a4a1c");
        }

        return rocks[n] = g.canvas;
    }

    function block(q, v){
        const s = masonry(v.kind);

        for(const k of v.cut ? [-1, 1] : [0]){
            q.save();
            q.translate(Math.round(v.x), Math.round(v.y + k * v.t * 130));
            q.rotate(v.r + k * v.t * 2);

            if(k){
                q.beginPath();
                q.moveTo(-50, 14);
                q.lineTo(50, -14);
                q.lineTo(50, k * 60);
                q.lineTo(-50, k * 60);
                q.clip();
            }

            q.drawImage(s, -33, -30);

            /* раскалённый срез */
            if(k && v.t < .3){
                q.globalAlpha = 1 - v.t / .3;
                for(let i = -30; i < 30; i += 2)px(q, i, -i * .28 - 1, 2, 2, "#ffe9a0");
            }

            q.restore();
        }
    }

    /* звезда удара: четыре длинных луча и четыре коротких */
    function star(q, s){
        const k = s.t / s.max, f = 1 - k;

        for(let i = 0; i < 8; i++){
            const a = s.a + i * TAU / 8, l = (i % 2 ? 16 : 40) * (.5 + s.k * .8) * (.5 + k * .7);

            for(let j = 0; j < l; j += 2){
                const z = Math.max(1, (1 - j / l) * (i % 2 ? 4 : 7) * f * (.6 + s.k * .5));

                px(q, s.x + Math.cos(a) * j - z / 2, s.y + Math.sin(a) * j - z / 2, z, z, j < l * .5 ? "#ffffff" : "#ffe08a");
            }
        }

        glow(q, s.x, s.y, 50 * (.6 + s.k), "#ffd060", f);
    }

    function bars(q, k){
        const h = Math.round(22 * k);

        px(q, 0, 0, W(), h, "#05040a");
        px(q, 0, H() - h, W(), h, "#05040a");
    }

    /* удар сквозь сердце: чёрный кадр, оно расходится по линии клинка */
    function splitFrame(q){
        const w = W(), h = H(), s0 = D.split, t = s0.t, x = w / 2, y = h / 2;

        px(q, 0, 0, w, h, t < .05 ? "#ffffff" : "#07040f");

        const a = Col.build().heart, k = clamp((t - .42) * 8, 0, 1), z = 2;

        glow(q, x, y, 150 * (1 + Math.sin(t * 30) * .05), "#b84aff", .75 * (1 - k * .5));
        glow(q, x, y, 72, "#ffd84a", .55 * (1 - k * .5));

        for(const s of [-1, 1]){
            q.save();
            q.translate(x + s * k * 9, y + s * k * 7);
            q.scale(z, z);
            q.beginPath();
            q.moveTo(-60, 60 * .28);
            q.lineTo(60, -60 * .28);
            q.lineTo(60, s * 80);
            q.lineTo(-60, s * 80);
            q.clip();
            q.rotate(s * k * .1);
            q.drawImage(a.img, -a.ox, -a.oy);
            q.globalAlpha = clamp(1 - Math.abs(t - .42) * 5, 0, 1);
            q.drawImage(a.lit, -a.ox, -a.oy);
            q.restore();
        }

        const f = clamp(t / .06, 0, 1), e = clamp((1 - t) / .5, 0, 1);

        for(let X = -20; X < w * f + 20; X += 2){
            const u = Math.abs(X - x) / (w / 2), ww = Math.max(0, 1 - u * u) * 7 * e + .6;

            px(q, X, y - (X - x) * .28 - ww / 2 - 1, 2, ww + 2, "#ffb03c");
            px(q, X, y - (X - x) * .28 - ww / 2, 2, ww, "#ffffff");
        }

        /* осколки света */
        if(k > 0)for(let i = 0; i < 60; i++){
            const g = hash(i, 71) * TAU, v = (60 + hash(i, 72) * 260) * (t - .42);

            px(q, x + Math.cos(g) * v, y + Math.sin(g) * v, 2, 2, i % 3 ? "#ffd060" : "#ffffff");
        }
    }

    function skyFrame(q){
        const w = W(), h = H(), t = D.t;

        film = T.film(film, w, h);
        Sky.draw(film);

        if(D.dim > 0){
            film.globalAlpha = D.dimK * .62;
            px(film, 0, 0, w, h, "#0a0318");
            film.globalAlpha = 1;
            b.p.body.draw && drawHero(film);
        }

        lens(q);

        /* встречный ветер на рывках */
        const v = clamp((D.speed - 240) / 900, 0, 1);

        if(v > 0 && !D.dim){
            for(let i = 0; i < 26; i++){
                const X = hash(i, Math.floor(t * 24)) * w, Y = hash(i + 40, Math.floor(t * 24)) * h, l = 24 + hash(i, 7) * 60, a = D.course;

                q.globalAlpha = v * .5;

                for(let j = 0; j < l; j += 3)px(q, X + Math.cos(a) * j, Y + Math.sin(a) * j, 2, 1, "#fff0d0");
            }

            q.globalAlpha = 1;
        }

        if(D.glint)spark4(q, w * .74, 30, D.glint.t);
        if(D.split)splitFrame(q);
        bars(q, D.bars);
    }

    function drawHero(q){
        const p = b.p;

        q.save();
        q.translate(Math.round(p.x), Math.round(p.y - 12));
        q.rotate(p.roll || 0);
        p.body.draw(q, 0, 12);
        q.restore();
    }

    /* блик клинка в вышине */
    function spark4(q, x, y, t){
        const k = Math.sin(clamp(t / .34, 0, 1) * Math.PI);

        if(k <= 0)return;

        glow(q, x, y, 60 * k, "#ffd060", .9);

        for(let i = 0; i < 4; i++){
            const a = i * Math.PI / 2 + .2, l = 46 * k;

            for(let j = 0; j < l; j += 2){
                const z = Math.max(1, (1 - j / l) * 5 * k);

                px(q, x + Math.cos(a) * j - z / 2, y + Math.sin(a) * j - z / 2, z, z, "#ffffff");
            }
        }
    }

    /* ---------- падение ---------- */

    function fallFrame(real){
        const w = W(), h = H(), f = D.fall, t = D.t;

        film = T.film(film, w, h);

        const q = film;

        q.save();
        if(D.kick2 > 0)q.translate(Math.round(Math.sin(t * 83) * D.kick2 * 3), Math.round(Math.sin(t * 67) * D.kick2 * 3));
        q.drawImage(sky("blood", w, h), 0, 0);
        glow(q, w * .5, h + 30, 260, "#ff6a3c", .35);

        const A = ["#5a1a34", "#40122c", "#7a2a3c"], Z = ["#8a2c3c", "#5c1a34", "#b0442c"];

        for(let i = 0; i < 4; i++){
            const y = h + 90 - ((f.far * (.35 + i * .16) + i * 137) % (h + 220));

            clouds(q, i * 90 + t * 8, y, w, A, 3 + i, 60 + i * 8);
        }

        /* кости Колосса летят рядом и гаснут */
        const rib = Col.build().rib;

        for(let i = 0; i < 7; i++){
            const y = h + 60 - ((f.far * (.12 + hash(i, 3) * .3) + hash(i, 1) * 400) % (h + 160)), s = rib[i % 3];

            q.save();
            q.translate(Math.round(hash(i, 2) * w), Math.round(y));
            q.rotate(t * (hash(i, 5) - .5) * 5 + i);
            q.globalAlpha = .55;
            q.scale(.5, .5);
            q.drawImage(s.img, -s.ox, -s.oy);
            q.restore();
        }

        /* полосы скорости */
        const n = Math.round(12 + 60 * D.lines);

        for(let i = 0; i < n; i++){
            const X = hash(i, 11) * w, l = (14 + hash(i, 12) * 60) * (.4 + D.lines), y = h + 60 - ((f.far * (1.3 + hash(i, 13)) + hash(i, 14) * 900) % (h + 160));

            q.globalAlpha = (.12 + .3 * D.lines) * (.4 + hash(i, 15) * .6);
            px(q, X, y, hash(i, 16) > .8 ? 2 : 1, l, i % 4 ? "#ffd8b0" : "#ffffff");
        }

        q.globalAlpha = 1;

        /* дым за падающим */
        for(let i = 0; i < 16; i++){
            const k = ((t * 1.6 + i / 16) % 1), y = f.by - 40 - k * 150;

            q.globalAlpha = (1 - k) * .5;
            disc(q, f.bx + Math.sin(i * 7 + t * 6) * 9 * (1 + k), y, 3 + k * 9, i % 2 ? "#3a1450" : "#5a2470");
        }

        q.globalAlpha = 1;
        foe(q, D.foe, f.bx, f.by + 26, {r:f.br, py:-28, flash:D.flash > .4 ? D.flash * .6 : 0});

        if(f.on){
            ribbon(q, D.tail, 14);
            glow(q, f.hx, f.hy, 60, "#ffb84a", .7);
            q.save();
            q.translate(Math.round(f.hx), Math.round(f.hy));
            /* головой вниз: клинок впереди, крылья сложены */
            q.rotate(f.lock ? 1.75 : 1.3);
            Wings.draw(q, "sun", 0, -2, {open:.42, flap:t * 30});
            D.hero.angle = .1;
            D.hero.dash = .1;
            D.hero.draw(q, 0, 12);
            q.restore();
        }

        const N = 6;

        for(let i = 0; i < 2; i++)clouds(q, i * 170 - t * 20, h + 70 - ((f.far * (1.1 + i * .3) + i * 260) % (h * 2.4 + N)), w, Z, 8 + i, 60);

        /* руины несутся навстречу */
        if(f.ground > 0 && D.ruins){
            const k = f.ground, G = mix(h + 210, h - 46, k * k);

            D.ruins(q, w, G);
            px(q, 0, G - 1, w, h - G + 20, "#24142c");
            px(q, 0, G - 1, w, 2, "#8a4452");
        }

        q.restore();
        lens(real);

        if(D.glint && D.glint.x)spark4(real, D.glint.x, D.glint.y, D.glint.t);
        bars(real, 1);
    }

    /* ---------- руины ---------- */

    function heartAt(q, x, y, t, k, dim){
        const beat = Math.pow(Math.max(0, Math.sin(t * 4.6)), 8), z = (.14 + beat * .02) * (k || 1);

        /* dim — притушить ореол, чтобы не засветить того, кто его держит */
        const f = dim === undefined ? 1 : dim;

        glow(q, x, y, 46 + beat * 30, "#b84aff", (.5 + beat * .3) * f);
        glow(q, x, y, 18 + beat * 10, "#ffd84a", .7 * f);

        if(Souls)Souls.draw(q, "omega", x, y, z, Math.max(.3, f), t, false);
        else{
            const s = Col.build().heart;

            q.save();
            q.imageSmoothingEnabled = false;
            q.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
            q.scale(z, z);
            q.drawImage(s.img, -s.ox, -s.oy);
            q.restore();
        }
    }

    function drawSkeletalRemains(q, x, G, t, fade){
        const a = Col.build();
        const cx = x + 4, cy = G - 18;

        const put = (art, px0, py0, rot, scale, flip) => {
            q.save();
            q.translate(Math.round(px0), Math.round(py0));
            q.rotate(rot);
            q.scale((flip || 1) * scale, scale);
            q.drawImage(art.img, -art.ox, -art.oy);
            q.restore();
        };

        q.save();
        q.globalAlpha = 1 - clamp(fade || 0, 0, 1) * .88;

        /* Разбитая грудная клетка держит последнее сердце. */
        for(const side of [-1, 1])for(let i = 0; i < 3; i++){
            put(a.rib[i], cx + side * (20 + i * 4), cy - 12 + i * 11, side * (1.05 + i * .14) + Math.sin(t + i) * .025, .72, side);
        }

        put(a.scapula, cx + 38, cy - 28, -1.1, .68, 1);
        put(a.scapula, cx - 42, cy - 23, 1.15, .58, -1);
        put(a.skull[2], cx - 58, cy - 3, 1.15, .66, -1);
        put(a.jaw[2], cx - 48, cy + 17, .8, .62, -1);

        for(let i = 0; i < 5; i++)put(a.rib[2], cx + 30 + i * 13, cy + 7 + i * 2, Math.PI / 2, .32, 1);
        put(a.upper, cx - 78, cy + 13, .25, .72, -1);
        put(a.fore, cx + 72, cy + 15, 2.7, .62, 1);
        put(a.hand.open, cx - 88, cy + 22, .5, .65, -1);
        put(a.hand.open, cx + 86, cy + 24, 2.5, .62, 1);
        q.restore();
    }

    function ruinFrame(real){
        const w = W(), h = H(), G = D.G, t = D.t, hero = D.hero;

        film = T.film(film, w, h);

        const q = film;

        q.save();
        if(D.shake > 0)q.translate(Math.round(Math.sin(t * 73) * D.shake * 3), Math.round(Math.sin(t * 59) * D.shake * 3));
        q.drawImage(sky("blood", w, h), 0, 0);
        glow(q, w * .66, G - 10, 210, "#ff7a3c", .42);
        clouds(q, t * 5, G - 64, w, ["#5a1a34", "#40122c", "#7a2a3c"], 3, 110);
        if(D.ruins)D.ruins(q, w, G);

        /* земля и воронка */
        for(let x = 0; x < w; x += 2){
            const v = Math.sin(x * .031) * 3 + Math.sin(x * .11) * 1.4, d = (x - D.bx - 18) / 78, dip = Math.abs(d) < 1 ? (1 - d * d) * 3 : 0;

            px(q, x, G - 1 + v * .3 + dip, 2, h - G + 6, "#24142c");
            px(q, x, G - 1 + v * .3 + dip, 2, 2, dip > .4 ? "#c8623c" : "#8a4452");
            if(dip < .2 && (x * 7919) % 11 < 4)px(q, x, G - 4 + v * .3 - (x * 31) % 3, 1, 4, "#5c2a40");
        }

        for(let i = 0; i < 46; i++)px(q, (i * 71.7) % w, G + 8 + (i * 37) % 36, 4 + i % 7, 2, i % 2 ? "#341c38" : "#432446");

        /* трещины, ещё горячие */
        for(let i = 0; i < 9; i++){
            const s = i % 2 ? 1 : -1, l = 16 + hash(i, 31) * 52;
            let y = G + 5 + hash(i, 33) * 5;

            for(let j = 0; j < l; j += 3){
                const v = (hash(i, j) - .35) * 3.4;

                px(q, D.bx + 18 + s * (4 + j), Math.min(y, y + v), 1, Math.abs(v) + 1, "#140a1a");
                y += v;
                px(q, D.bx + 18 + s * (4 + j), y, 3, 2, "#140a1a");
                if(j < l * .5)px(q, D.bx + 18 + s * (4 + j), y, 3, 1, j < l * .25 ? "#ffa04a" : "#a8402c");
            }
        }

        if(D.skeletal)drawSkeletalRemains(q, D.bx, G, t, D.foeMelt);
        else{
            /* Старый ordinary-облик остаётся только для legacy-вызова. */
            if(D.foeMelt < 1){
                q.save();
                q.beginPath();
                q.rect(0, 0, w, G + 5);
                q.clip();
                foe(q, D.foe, D.bx, G + 1, {part:D.cut ? "body" : "", melt:D.foeMelt});
                q.restore();
            }

            const hx = hero.x - 14.5, hy = G - 23.5;

            if(D.held)foe(q, D.foe, hx - 9, hy + 23, {part:"head", r:-.4, py:-22});
            if(D.skull)foe(q, D.foe, D.skull.x, D.skull.y, {part:"head", r:D.skull.r, py:-6});
        }

        if(D.skeletal && D.defeat)drawDefeatBones(q, D.defeat.bones);

        if(D.gem && hero.mood.act !== "carry"){
            const k = D.gem.k;

            heartAt(q, mix(D.bx + 4, hero.x - 10.5, k), mix(G - 18, G - 14, k) - Math.sin(k * Math.PI) * 12, t);
        }

        if(D.wing2 > 0)Wings.draw(q, "sun", hero.x, hero.y - 15, {open:D.wing2, flap:t * 5, alpha:D.wing2});

        hero.draw(q);

        if(D.gem && hero.mood.act === "carry")heartAt(q, hero.x - 11, G - 14.5 + Math.sin(t * 1.9) * .4, t);

        for(const s of D.blood)px(q, s.x, s.y, s.s, s.s, s.t < .2 ? "#ff5a6a" : "#a41c3c");

        for(const s of D.rocks){
            q.save();
            q.translate(Math.round(s.x), Math.round(s.y));
            q.rotate(s.r);

            if(s.bone){
                q.scale(.42, .42);
                q.drawImage(s.bone.img, -s.bone.ox, -s.bone.oy);
            }else{
                px(q, -s.s / 2 - 1, -s.s / 2 - 1, s.s + 2, s.s + 2, "#140a1a");
                px(q, -s.s / 2, -s.s / 2, s.s, s.s, "#5a3a58");
                px(q, -s.s / 2, -s.s / 2, s.s, 1, "#a4607a");
            }

            q.restore();
        }

        for(const s of D.smoke){
            const k = s.t / s.max;

            q.globalAlpha = (1 - k) * .55;
            disc(q, s.x, s.y, s.r * (.7 + k), D.skeletal ? (k < .3 ? "#8b858e" : "#3b363e") : (k < .3 ? "#8a5a68" : "#4a2c48"));
        }

        q.globalAlpha = 1;

        /* пепел */
        for(let i = 0; i < 40; i++){
            const X = (hash(i, 51) * w + t * (6 + hash(i, 52) * 14)) % w, Y = (hash(i, 53) * h + t * (9 + hash(i, 54) * 16)) % h;

            px(q, X, Y, 1, 1, i % 5 ? "#c88a8a" : "#ffb05a");
        }

        q.restore();
        lens(real);

        /* чёрный кадр удара */
        if(D.black){
            const k = clamp(D.black.t / .05, 0, 1), e = clamp((.42 - D.black.t) / .3, 0, 1);

            px(real, 0, 0, w, h, "#07040f");

            for(let X = 0; X < w * k; X += 2){
                const u = Math.abs(X - w * .5) / (w * .5), ww = Math.max(0, 1 - u * u) * 9 * e + 1, y = h * .5 + (X - w * .5) * .34;

                px(real, X, y - ww / 2 - 2, 2, ww + 4, "#c4203c");
                px(real, X, y - ww / 2, 2, ww, "#ffffff");
            }
        }

        bars(real, 1);
    }

    /* ============================================================
       ШАГ
       ============================================================ */

    function update(dt){
        /* стоп-кадр удара */
        if(D.stop > 0){
            D.stop -= dt;

            return;
        }

        dt *= D.slow;
        D.t += dt;

        if(D.main && D.main(dt)){
            D.main = null;
            D.done = true;
        }

        D.jobs = D.jobs.filter(j => !j(dt));

        for(const s of D.stars)s.t += dt;
        D.stars = D.stars.filter(s => s.t < s.max);
        for(const s of D.cuts)s.t += dt;
        D.cuts = D.cuts.filter(s => s.t < .32);
        if(D.glint && (D.glint.t += dt) > .4)D.glint = null;
        if(D.split)D.split.t += dt;
        if(D.black)D.black.t += dt;
        D.white = Math.max(0, D.white - dt * (D.act === "fall" ? 1.6 : 0));
        D.flash = Math.max(0, D.flash - dt * 4);
        D.shake = Math.max(0, D.shake - dt * 2.4);

        if(D.act === "sky")airborne(dt);
        else if(D.act === "defeat")defeatUpdate(dt);
        else if(D.act === "fall")falling(dt);
        else grounded(dt);

        camera(dt);
    }

    function airborne(dt){
        const p = b.p, c0 = b.c, r = D.rec;

        /* Колосса отбрасывает и возвращает пружиной */
        r.vx += (-r.x * 30 - r.vx * 5.4) * dt;
        r.vy += (-r.y * 30 - r.vy * 5.4) * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        c0.x = W() / 2 + r.x;
        c0.y = c0.homeY + r.y + Math.sin(D.t * .9) * 4 * c0.omegaScale;
        b.reel = clamp(r.x / 90, -.5, .5);

        const x = p.x, y = p.y;

        D.dimK += ((D.dim ? 1 : 0) - D.dimK) * Math.min(1, dt * 16);
        Sky.update(dt);
        p.wings = D.wingNow += (D.wings - D.wingNow) * Math.min(1, dt * (D.wings > D.wingNow ? 18 : 12));

        /* ветер и лента — по настоящей скорости */
        const v = dt > 0 ? Math.hypot(x - D.px, y - D.py) / dt : 0;

        D.speed += (v - D.speed) * Math.min(1, dt * 20);
        if(v > 60)D.course = Math.atan2(y - D.py, x - D.px);
        D.px = x;
        D.py = y;
        D.tail.push([x, y - 13]);
        if(D.tail.length > 15)D.tail.shift();

        for(const v of D.blocks){
            if(v.hold >= 0){
                [v.x, v.y] = Sky.handAt(v.hold);
                v.y += 8;
                continue;
            }

            if(v.cut || v.vy)v.t += dt;
            v.x += v.vx * dt;
            v.y += v.vy * dt;
            if(v.vy)v.vy += 380 * dt;
            v.r += v.vr * dt;
        }

        D.blocks = D.blocks.filter(v => v.t < 1.1 && v.y < H() + 60);

        /* призрачные кулаки */
        for(const g of D.ghosts)g.life -= dt;
        D.ghosts = D.ghosts.filter(g => g.life > 0);

        for(const h of c0.hands)if(h.fast)D.ghosts.push({x:h.x, y:h.y, r:h.rot, s:h.side > 0 ? 1 : -1, life:.13, max:.13});

        if(D.rush && Math.random() < dt * 34){
            const s = Math.random() < .5 ? -1 : 1, x0 = p.x + s * (20 + Math.random() * 50), y0 = p.y - 50 - Math.random() * 40, a = Math.atan2(p.y - 16 - y0, p.x - x0);

            D.ghosts.push({x:x0, y:y0, r:a - Math.PI / 2, s, life:.15, max:.15});
        }
    }

    function falling(dt){
        const f = D.fall;

        f.t += dt;
        f.far += f.v * dt;
        f.br += f.vr * dt;
        D.kick2 = Math.max(0, D.kick2 - dt * 1.6);
        feed(D.foe, dt, "limp");
        D.hero.update(dt);
        D.tail.push([f.hx, f.hy]);
        if(D.tail.length > 16)D.tail.shift();
        /* мир несётся вверх — лента тянется туда же */
        for(const s of D.tail)s[1] -= f.v * dt * .55;
    }

    function grounded(dt){
        if(D.foe)feed(D.foe, dt, "broken");
        D.hero.update(dt);
        if(D.skeletal)updateDefeatBones(D.defeat, dt, D.G - 4);

        for(const s of D.smoke){
            s.t += dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vx *= 1 - dt * 1.4;
            s.vy *= 1 - dt * .8;
        }

        D.smoke = D.smoke.filter(s => s.t < s.max);

        for(const s of D.rocks){
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy += 330 * dt;
            s.r += s.vr * dt;

            if(s.y > D.G + 2 && s.vy > 0){
                s.y = D.G + 2;
                s.vy *= -.25;
                s.vx *= .5;
                s.vr *= .3;
            }
        }

        for(const s of D.blood){
            s.t += dt;
            s.vy += 260 * dt;
            if(s.y < D.G + 2 || s.vy < 0){
                s.x += s.vx * dt;
                s.y += s.vy * dt;
            }
        }

        const k = D.skull;

        if(k && !k.rest){
            k.vy += 260 * dt;
            k.x += k.vx * dt;
            k.y += k.vy * dt;
            k.r += k.vr * dt;

            if(k.y > D.G - 2){
                k.y = D.G - 2;
                snd("step", {vol:.6});
                if(k.vy < 40){ k.rest = true; }
                else{ k.vy *= -.3; k.vx *= .5; k.vr = 2.2; }
            }
        }
    }

    function draw(q){
        if(D.act === "sky")skyFrame(q);
        else if(D.act === "defeat")defeatFrame(q);
        else if(D.act === "fall")fallFrame(q);
        else ruinFrame(q);

        if(D.white > 0){
            q.globalAlpha = Math.min(1, D.white);
            px(q, 0, 0, W(), H(), "#fff6e6");
            q.globalAlpha = 1;
        }
    }

    /* ---------- вход ---------- */

    function begin(next, o){
        o = o || {};

        b = Sky.create({max:1, hearts:6, sword:o.sword});
        b.lock = b.calm = true;
        b.title = null;
        b.hint = 0;
        b.phase = b.tone = 2;
        b.c.damage = 2;
        b.cageTo = b.c.cage = .3;
        b.track = 0;
        b.think = null;
        b.under = under;
        b.above = above;
        Object.assign(b.p, {x:W() * .22, y:H() * .7, inv:0});
        for(const h of b.c.hands)Sky.give(h);

        D = {
            act:"sky", t:0, sword:o.sword || 0, ruins:o.ruins, done:false, main:null, jobs:[],
            x:b.p.x, y:b.p.y - 14, z:2.7, r:0, look:() => [W() / 2, H() / 2], zoom:2.7, rate:6, lean:0, kick:0,
            stop:0, slow:1, dim:0, dimK:0, blaze:0, bars:1, white:0, flash:0, shake:0, lines:0, kick2:0,
            rec:{x:0, y:0, vx:0, vy:0}, wings:1, wingNow:1, speed:0, course:0, px:b.p.x, py:b.p.y,
            tail:[], stars:[], cuts:[], blocks:[], ghosts:[], smoke:[], rocks:[], blood:[],
            push:null, grip:null, rush:null, split:null, glint:null, black:null, held:null, skull:null, gem:null, cut:false, foeMelt:0, wing2:0,
            skeletal:false, foe:null, defeat:null
        };
        D.main = run(function*(){
            yield* fight();
            yield* defeat();
            yield* skeletalRuin();
        }());
        T.battle = true;
        T.music = "final";
        T.start({
            skippable:true,
            script:function*(){ yield T.until(() => D.done); },
            update, draw,
            end(){
                Sky.end();
                T.battle = false;
                b = D = film = null;
                next();
            }
        });
    }

    window.ArtsBackDuel = {version:"0.27", begin, heartAt, get state(){ return D; }};
    console.info("[DUEL 0.27] последняя схватка готова");
})();
