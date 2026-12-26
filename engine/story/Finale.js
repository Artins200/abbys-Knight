/* ============================================================
   ФИНАЛ — «ПОСЛЕДНИЙ НЕ СДАЁТСЯ»
   ------------------------------------------------------------------
   Пожиратель Звёзд, хранитель последней границы, теряет обычную форму и
   не умирает: падает на колени, в груди мигает украденное Солнце, из
   тела вырываются руки. Снаружи замок рвут щупальца. Искра Солнца даёт
   рыцарю крылья, и бой уходит в небо.

   Порядок: зал → замок снаружи → прощание со скелетиком, если он был
   (Farewell) → бой (SkyBattle) → последняя схватка (Duel) → дорога домой → кузница.
   ESC пропускает катсцены, но не сам бой: в бою ESC — пауза, а M в паузе
   честно выводит в меню (босс остаётся жив с 1 HP, финал можно начать заново).
   ============================================================ */
;(function finale024(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const F = window.ArtsBackFallenCastle;
    const Sky = window.ArtsBackSkyBattle;
    const Duel = window.ArtsBackDuel;
    const FinalBattle = window.ArtsBackFinalBattle;
    const Bye = window.ArtsBackFarewell;
    const Skel = window.ArtsBackBones;
    const Col = window.ArtsBackColossus;
    const Wings = window.ArtsBackWings;
    const mood = window.ArtsBackKnightMood;

    if(!T || !F || !Sky || !Col || !Wings || !mood){
        console.warn("[FINALE 0.24] финал недоступен, босс погибнет как обычно");
        return;
    }

    const LAST = 4;
    const {px, glow, soft, clamp, layer} = T;
    const {disc, tentacle, sky, clouds} = F;
    const wait = T.wait, tween = T.tween;
    const TAU = Math.PI * 2;
    const mix = (a, b, k) => a + (b - a) * k;
    const fx = (...a) => { try{ sound(...a); }catch(error){} };

    let boss = null;            /* враг, с которого всё началось */
    let S = null;

    T.boom = () => {
        fx(74, .55, "sawtooth", .05, 28);
        fx(190, .2, "square", .02, 60);
    };

    function bars(q, k){
        const h = Math.round(24 * k);

        px(q, 0, 0, VW, h, "#05040a");
        px(q, 0, VH - h, VW, h, "#05040a");
    }

    function cover(q, k, col){
        if(k <= 0)return;

        q.globalAlpha = Math.min(1, k);
        px(q, 0, 0, VW, VH, col);
        q.globalAlpha = 1;
    }

    /* удар сердца: частота растёт вместе с тревогой */
    function pulse(dt){
        S.heart += dt * S.pace;

        if(S.heart >= 1){
            S.heart -= 1;
            S.thump = 1;
            fx(62, .16, "sine", .12, 40);
            S.second = .16;
        }

        if(S.second > 0){
            S.second -= dt;
            if(S.second <= 0)fx(54, .14, "sine", .09, 34);
        }

        S.thump = Math.max(0, S.thump - dt * 2.6);
    }

    /* ============================================================
       1. ЗАЛ
       ============================================================ */

    let copy = null;

    function hall(){
        S = {t:0, zoom:0, shake:0, white:.9, black:0, bars:0, heart:0, pace:0, thump:0, second:0, dark:0, crack:0};

        const e = boss;

        function* script(){
            /* обычный бой окончен… */
            fx(90, .9, "sawtooth", .07, 32);
            yield tween(.5, k => { S.white = .9 * (1 - k); S.bars = soft(k); });
            yield wait(.35);
            e.finale024 = "kneel";

            /* камера вползает в замедлении: босс на коленях — событие, а не поза */
            yield T.now(() => T.slow(.35, 2.2));
            yield tween(1.25, k => { S.zoom = soft(k); });
            S.shake = 1;
            fx(58, .5, "square", .07, 30);
            yield wait(1.1);

            /* …но сердце ещё бьётся */
            S.pace = .8;
            yield tween(1.8, k => { S.dark = soft(k); S.pace = .8 + k * .5; });
            yield T.say("ПОЖИРАТЕЛЬ ЗВЁЗД", "Ты думаешь… это конец, маленький рыцарь?", {pitch:52, speed:22});
            S.pace = 1.7;
            yield T.say("ПОЖИРАТЕЛЬ ЗВЁЗД", "Ты разбил лишь скорлупу. Солнце вашего королевства… всё ещё бьётся ВО МНЕ!", {pitch:46, speed:26});

            /* именная карточка в самом тихом месте: сердце колотится, камера дышит */
            yield T.title("ПОЖИРАТЕЛЬ ЗВЁЗД", "хранитель последнего Солнца", 2.8, {color:"#e8a0ff"});
            S.pace = 3.4;
            yield tween(1, k => { S.shake = Math.max(S.shake, k * .6); S.pace = 3.4 + k * 3; });

            /* трещины по доспеху бегут раньше рук: три содрогания, потом разрыв */
            for(let i = 0; i < 3; i++){
                S.crack = (i + 1) / 3;
                S.shake = Math.max(S.shake, .9 + i * .6);
                fx(190 - i * 35, .3, "sawtooth", .055, 50);
                yield wait(.3);
            }

            yield T.now(() => T.slow(.3, .9));

            /* руки */
            S.crack = 1;
            e.finale024 = "burst";
            S.white = .7;
            S.shake = 2.2;
            mood.awe();
            fx(48, 1.8, "sawtooth", .12, 22);
            fx(1600, .6, "square", .035, 90);
            yield wait(.25);
            for(let i = 0; i < 4; i++){
                S.shake = 1.8;
                fx(150 - i * 18, .22, "square", .05, 40);
                yield wait(.17);
            }
            yield wait(.45);
            yield tween(.55, k => { S.white = k * k; S.shake = 2; });
        }

        T.battle = true;
        T.start({
            skippable:true, script,
            update(dt){
                S.t += dt;
                S.shake = Math.max(0, S.shake - dt * 2.4);
                if(S.white > 0 && !S.keep)S.white = Math.max(0, S.white - dt * .7);
                if(S.pace)pulse(dt);

                try{
                    mood.tick(dt);
                    player.angle = Math.atan2(e.y - player.y, e.x - player.x);
                }catch(error){}
            },
            draw(q){
                const w = VW, h = VH;

                q.save();
                drawWorld();
                q.restore();
                T.base(q);

                /* тьма сгущается, светится только сердце */
                const at = project(e.x, e.y, 0);

                if(S.dark > 0){
                    q.globalAlpha = S.dark * .52;
                    px(q, 0, 0, w, h, "#0a0318");
                    q.globalAlpha = 1;
                    /* вырвавшиеся руки должны читаться: свет сердца уступает силуэту */
                    const lit = e.finale024 === "burst" ? .42 : 1;

                    glow(q, at.x + 4, at.y - 40, 60 + S.thump * 70, "#ff9a3c", S.dark * (.35 + S.thump * .6) * lit);
                    glow(q, at.x + 4, at.y - 40, 26 + S.thump * 30, "#fff0b0", S.dark * S.thump * .8 * lit);
                }

                copy = T.grab(T.film(copy, w, h));

                const z = 1 + S.zoom + (S.thump || 0) * .05, vw = w / z, vh = h / z;
                const cx = clamp(mix(w / 2, at.x, S.zoom) - vw / 2, 0, w - vw), cy = clamp(mix(h / 2, at.y - 34, S.zoom) - vh / 2, 0, h - vh);
                const sx = Math.round(Math.sin(S.t * 71) * S.shake * 4), sy = Math.round(Math.sin(S.t * 57) * S.shake * 3);

                q.imageSmoothingEnabled = false;
                T.blit(q, copy, cx, cy, vw, vh, sx, sy, w, h);

                /* трещины расходятся от босса по самому кадру */
                if(S.crack > 0){
                    const ox = sx + (at.x + 4 - cx) * z, oy = sy + (at.y - 40 - cy) * z;

                    q.save();
                    q.globalAlpha = .8 * S.crack;
                    q.strokeStyle = "#ffd9a0";
                    q.lineWidth = 1;

                    for(let i = 0; i < 6; i++){
                        const a = i / 6 * Math.PI * 2 + .4;

                        q.beginPath();
                        q.moveTo(Math.round(ox), Math.round(oy));

                        for(let j = 1; j <= 5; j++){
                            const len = (j / 5) * (26 + S.crack * 100);
                            const wob = Math.sin(i * 12.9 + j * 7.3) * 10 * (j / 5);

                            q.lineTo(Math.round(ox + Math.cos(a) * len + Math.cos(a + .9) * wob * z),
                                     Math.round(oy + Math.sin(a) * len + Math.sin(a + .9) * wob * z));
                        }

                        q.stroke();
                    }

                    q.restore();
                }

                bars(q, S.bars);
                cover(q, S.white, "#fff6ff");
            },
            end:castle
        });
    }

    /* ============================================================
       2. ЗАМОК СНАРУЖИ
       ============================================================ */

    function castle(){
        const hero = new mood.Puppet(VW / 2, 0, {sword:blade()});
        const art = new F.Castle();
        const col = new Col.Colossus(VW, VH);
        const hasMate = Bye && Skel && Bye.due();
        const mate = hasMate ? new Skel.Bones().act("fall") : null;

        if(Bye){
            Bye.obtained = Boolean(hasMate);
            if(!mate)Bye.lost = false;
        }
        hero.aloft = true;
        S = {
            t:0, cam:0, white:1, bars:1, shake:0, black:0, art, col, hero,
            rise:0, fly:null, wings:0, flap:0, mote:null, near:0, up:0, birds:[], chunks:[], auto:true
        };

        for(let i = 0; i < 14; i++)S.birds.push({x:VW / 2 + (Math.random() - .5) * 200, y:70 + Math.random() * 70, s:Math.random() < .5 ? -1 : 1, v:34 + Math.random() * 30, p:Math.random() * 6});

        function* script(){
            yield tween(.9, k => { S.white = 1 - soft(k); });
            yield wait(.5);

            /* рыцаря выбрасывает взрывом */
            yield T.until(() => art.t > 7.7);
            S.fly = {x:VW / 2 + 6, y:VH - 210, vx:-26, vy:-150, r:0, vr:-9};
            hero.act("flail").eyes("shock", "");
            fx(620, .6, "square", .02, 1300);
            yield T.until(() => art.t > 11.4);

            /* искра Солнца догоняет падающего */
            S.mote = {x:VW / 2, y:col.y + 88, t:0};
            fx(700, 1, "sine", .04, 1500);
            yield tween(.55, k => { S.near = soft(k); });

            /* искра летит в замедлении — момент, ради которого всё это */
            yield T.now(() => T.slow(.3, 1.6));
            yield tween(.95, k => {
                S.mote.k = soft(k);
            });
            S.mote = null;
            S.white = 1;
            fx(260, 1.2, "sine", .1, 1760);
            fx(80, .6, "sawtooth", .04, 30);
            S.fly.lift = true;
            hero.act("").eyes("wide", "");
            yield tween(.6, k => { S.wings = soft(k); });
            yield T.title("СОЛНЦО ДАЛО ТЕБЕ КРЫЛЬЯ", "теперь — в небо", 2.6, {color:"#ffd27a"});
            yield wait(.35);
            hero.eyes("stars");
            fx(880, .5, "triangle", .03, 1320);
            yield wait(mate ? .8 : 1.25);

            if(mate){
                /* мимо летит скелетик: его выбросило следом */
                S.mate = {x:S.fly.x + 40, y:S.fly.y - 74, vx:-9, vy:30, r:-.5, vr:3.4};
                mate.look = "wide";
                T.sfx("wing", {vol:.4, rate:1.7});
                yield wait(.5);
                hero.face = 1;
                hero.act("").eyes("shock", "!");
                fx(980, .3, "square", .03, 1500);
                yield T.until(() => S.mate.y > S.fly.y + 34);

                /* и рыцарь — головой вниз, за ним */
                hero.act("swoop").eyes("shock");
                T.sfx("wing", {vol:1, rate:1.1});
                yield tween(.28, k => { S.fly.r = soft(k) * 2.6; S.fly.y -= k * .7; S.wings = 1 - k * .7; });
                S.dive = 40;
                yield tween(.4, k => { S.white = soft((k - .4) / .6); });
                return;
            }

            hero.eyes("");
            hero.act("triumph", {restart:true});
            yield wait(.8);
            hero.act("");
            yield tween(.45, k => { S.near = 1 - soft(k); });

            /* вверх, сквозь облака */
            S.up = .001;
            fx(300, 1.6, "sawtooth", .03, 1200);
            yield wait(1.1);
            yield tween(.45, k => { S.white = soft(k); });
        }

        T.start({
            skippable:true, script,
            update(dt){
                const slow = S.near > .1 ? 1 - S.near * .82 : 1, d = dt * slow;

                S.t += dt;
                S.white = S.white > 0 && S.t > 1.2 ? Math.max(0, S.white - dt * 1.3) : S.white;
                art.power = clamp((art.t - .7) / 2.4, 0, 1);

                for(const o of art.towers)if(art.t > o.fall)art.snap(o);

                const was = art.split;

                art.split = soft((art.t - 8.6) / 2.2);
                art.beam = soft((art.t - 8.2) / 1.2) * (1 - S.near * .5);
                if(was === 0 && art.split > 0){
                    art.shake = 1.6;
                    fx(44, 2.6, "sawtooth", .12, 20);
                }

                if(art.split > 0 && art.split < 1)art.shake = Math.max(art.shake, .8);

                /* обломки сыплются с разломанного замка, пока Колосс встаёт */
                if(art.split > 0 && art.split < 1 && Math.random() < dt * 24){
                    S.chunks.push({
                        x:VW / 2 + (Math.random() - .5) * 280, y:VH * .3 + Math.random() * 90,
                        vx:(Math.random() - .5) * 60, vy:30 + Math.random() * 70,
                        r:Math.random() * 6, vr:(Math.random() - .5) * 8, s:2 + Math.random() * 4, t:0
                    });
                }

                for(const c of S.chunks){
                    c.t += dt;
                    c.x += c.vx * dt;
                    c.y += c.vy * dt;
                    c.vy += 190 * dt;
                    c.r += c.vr * dt;
                }

                S.chunks = S.chunks.filter(c => c.y < VH + 20 && c.t < 4);

                art.update(d);
                S.rise = soft((art.t - 8.6) / 2.6);
                col.y = mix(VH + 60, 92, S.rise);
                col.jaw = S.rise > .96 ? Math.min(1, col.jaw + d * 3) * (art.t < 12.4 ? 1 : .4) : 0;
                if(S.rise > .96 && !S.roar){
                    S.roar = true;
                    art.shake = 2;
                    fx(130, 1.6, "sawtooth", .1, 36);
                }

                col.hands.forEach(o => {
                    o.pose = S.rise < .9 ? "grab" : "claw";
                    o.x = VW / 2 + o.side * mix(66, VW * .37, S.rise);
                    o.y = mix(VH - 96, VH - 124, S.rise);
                });
                col.beat = Math.pow(Math.max(0, Math.sin(S.t * 4)), 8);
                col.update(d);

                /* толчки перед разрывом */
                if(art.t < 1.7 && Math.random() < dt * 5)art.shake = Math.max(art.shake, .25);

                for(const b of S.birds){
                    b.p += dt * 14;
                    if(art.t > .6){
                        b.x += b.s * b.v * dt;
                        b.y -= b.v * .6 * dt;
                    }
                }

                const f = S.fly;

                if(f){
                    if(!f.lift){
                        f.vy += 96 * d;
                        f.x += f.vx * d;
                        f.y += f.vy * d;
                        f.r += f.vr * d;
                        f.vr *= 1 - d * .4;
                        f.y = Math.min(f.y, VH - 92);
                    }else{
                        if(!S.mate)f.r += -f.r * Math.min(1, dt * 9);
                        if(S.up)S.up += dt;
                        if(S.dive){
                            S.dive += 900 * dt;
                            f.y += S.dive * dt;
                            f.x += S.dive * .22 * dt;
                        }else f.y -= S.up ? S.up * S.up * 260 * dt : -Math.sin(S.t * 3) * 5 * dt;
                    }

                    if(S.mote && S.mote.k !== undefined){
                        S.mote.x = mix(VW / 2, f.x, S.mote.k);
                        S.mote.y = mix(col.y + 88, f.y - 12, S.mote.k) - Math.sin(S.mote.k * Math.PI) * 34;
                    }
                }

                const m = S.mate;

                if(m){
                    m.vy += 60 * dt;
                    m.x += m.vx * dt;
                    m.y += m.vy * dt;
                    m.r += m.vr * dt;
                    m.vr *= 1 - dt * .8;
                    mate.update(dt, {vx:20, vy:m.vy * 2});
                }

                S.flap += dt * (S.up ? 15 : 7);
                hero.update(dt);
            },
            draw(q){
                const w = VW, h = VH, G = h - 36;

                copy = T.film(copy, w, h);

                const s = copy, t = S.t;

                s.drawImage(sky("void", w, h), 0, 0);
                glow(s, w / 2, G - 70, 190, "#8a3ae0", .25 + art.power * .3);
                clouds(s, t * 7, h - 104, w, ["#3a1f5c", "#2a1648", "#4a2a6c"], 3, 110);

                for(const b of S.birds){
                    const v = Math.sin(b.p) > 0 ? 1 : -1;

                    px(s, b.x, b.y, 1, 1, "#0c0618");
                    px(s, b.x - 2, b.y - v, 2, 1, "#0c0618");
                    px(s, b.x + 1, b.y - v, 2, 1, "#0c0618");
                }

                art.draw(s, w / 2, G, w, h, S.rise > 0 ? g => col.draw(g, glow) : null);

                const f = S.fly;

                if(f){
                    if(S.wings > 0){
                        glow(s, f.x, f.y - 14, 60 * S.wings, "#ffb84a", .6);
                        Wings.draw(s, "sun", f.x, f.y - 15, {open:S.wings, flap:S.flap});
                    }

                    s.save();
                    s.translate(Math.round(f.x), Math.round(f.y - 12));
                    s.rotate(f.r);
                    hero.draw(s, 0, 12);
                    s.restore();
                }

                if(S.mate){
                    glow(s, S.mate.x, S.mate.y - 9, 20, "#5cc8ff", .4);
                    mate.draw(s, S.mate.x - Math.sin(S.mate.r) * -9, S.mate.y - 9 + Math.cos(S.mate.r) * 9, {rot:S.mate.r, face:-1, k:.9});
                }

                if(S.mote){
                    glow(s, S.mote.x, S.mote.y, 26, "#ffb84a", .9);
                    disc(s, S.mote.x, S.mote.y, 3, "#ffd45a");
                    disc(s, S.mote.x, S.mote.y, 1, "#ffffff");
                }

                for(const c of S.chunks){
                    s.save();
                    s.translate(Math.round(c.x), Math.round(c.y));
                    s.rotate(c.r);
                    px(s, -c.s / 2 - 1, -c.s / 2 - 1, c.s + 2, c.s + 2, "#1d1234");
                    px(s, -c.s / 2, -c.s / 2, c.s, c.s, "#d6cce6");
                    s.restore();
                }

                /* наезд на рыцаря в тот самый миг */
                const z = 1 + S.near * 2, vw = w / z, vh = h / z;
                const cx = f ? clamp(mix(w / 2, f.x, S.near) - vw / 2, 0, w - vw) : 0, cy = f ? clamp(mix(h / 2, f.y - 18, S.near) - vh / 2, 0, h - vh) : 0;

                q.imageSmoothingEnabled = false;
                T.blit(q, s, cx, cy, vw, vh, 0, 0, w, h);

                if(S.up){
                    for(let i = 0; i < 34; i++){
                        const X = (i * 97.3) % w, Y = ((i * 53 + S.t * (420 + i % 5 * 90)) % (h + 80)) - 60;

                        q.globalAlpha = Math.min(1, S.up) * .5;
                        px(q, X, Y, 1, 40, "#d8b0ff");
                    }

                    q.globalAlpha = 1;
                }

                bars(q, S.bars);
                cover(q, S.white, "#fff6e0");
            },
            end:() => mate ? Bye.begin(battle, {sword:blade()}) : battle()
        });
    }

    /* ============================================================
       3. БОЙ
       ============================================================ */

    function blade(){
        try{
            return Number(state011().sword) || 0;
        }catch(error){
            return 0;
        }
    }

    function battle(){
        T.battle = true;

        /* выход в меню из паузы — не пропуск победы, а честный отказ от финала:
           leave() вернёт боссу 1 HP и обычную смерть, концовка не засчитывается */
        let aborted = false;

        const b = Sky.create({
            max:boss ? boss.max : 1000,
            hearts:Math.max(3, Math.min(20, Math.round(player.max || 6))),
            sword:blade(),
            quit(){
                aborted = true;
                T.stop(false);
            }
        });
        let next = duel;

        T.start({
            /* сам бой не пропускается: ESC здесь — пауза SkyBattle (см. её key) */
            skippable:false,
            script:function*(){ yield T.until(() => b.done); },
            update:Sky.update,
            draw:Sky.draw,
            key(code, down, repeat){
                /* раньше KeyM глотался здесь глухо, и «M — выйти в меню» из паузы
                   не работало никогда; теперь клавиша уходит в SkyBattle */
                return Sky.key(code, down, repeat);
            },
            blur(){ if(b.over !== "last")b.pause = true; },
            end(){
                T.battle = false;
                if(aborted){
                    leave();
                    return;
                }
                next();
            }
        });
    }

    /* ============================================================
       3½. ПОСЛЕДНЯЯ СХВАТКА — сцена без слов (Duel)
       ============================================================ */

    function duel(){
        Sky.end();

        if(FinalBattle)FinalBattle.begin(road, {sword:blade(), ruins});
        else if(Duel)Duel.begin(road, {sword:blade(), ruins});
        else road();
    }

    /* ============================================================
       4. ДОРОГА ДОМОЙ
       Солнца больше нет — его жар остался только в сердце. Рыцарь
       уносит его от руин. Кому оно достанется, решится у кузнеца.
       ============================================================ */

    function road(){
        const G = VH - 46;
        const hero = new mood.Puppet(VW * .4, G, {sword:blade()});

        Sky.end();
        S = {t:0, black:1, title:0, hero, bars:1, ash:[], drops:[], birds:[], near:1, foot:0};
        hero.face = 1;
        hero.angle = .12;
        hero.act("carry");

        const say = (name, o) => T.sfx && T.sfx(name, o);

        function* script(){
            say("heart", {vol:.8});
            yield tween(1, k => { S.black = 1 - soft(k); });
            say("heart", {vol:.8});
            yield wait(.7);

            /* уходит, не оборачиваясь; камера отстаёт и показывает небо */
            let t = 0, beat = 0;

            yield dt => {
                t += dt;
                beat += dt;
                hero.x += 27 * soft(t / .8) * dt;
                S.near = 1 - soft((t - .6) / 3.6);

                const f = Math.floor(hero.phase / Math.PI);

                if(f !== S.foot){
                    S.foot = f;
                    say("step", {vol:.3, rate:.9 + Math.random() * .2});
                    S.drops.push({x:hero.x + 9, s:1 + Math.random() * 1.6});
                }

                if(beat > 1.05){
                    beat = 0;
                    say("heart", {vol:.5});
                }

                /* к рассвету из руин разлетаются птицы */
                if(t > 3.4 && Math.random() < dt * .6 && S.birds.length < 7){
                    S.birds.push({x:-12, y:26 + Math.random() * 66, v:38 + Math.random() * 30, p:Math.random() * 6});
                }

                if(t > 3.1 && !S.title){
                    S.title = .001;
                    fx(196, 2.2, "triangle", .045, 196);
                    fx(233, 2.2, "triangle", .035, 233);
                    fx(294, 2.4, "triangle", .03, 294);
                }

                S.black = soft((t - 7.4) / 1);

                return t > 8.5;
            };
        }

        T.music = "final";
        T.start({
            skippable:true, script,
            update(dt){
                S.t += dt;
                if(S.title)S.title += dt;
                for(const b of S.birds){
                    b.p += dt * 9;
                    b.x += b.v * dt;
                    b.y -= dt * 5;
                }
                S.birds = S.birds.filter(b => b.x < VW + 16);
                hero.update(dt);
                if(Math.random() < dt * 16)S.ash.push({x:Math.random() * VW, y:-4, v:12 + Math.random() * 16, t:0, hot:Math.random() < .3});
                for(const d of S.ash)d.t += dt;
                S.ash = S.ash.filter(d => d.t * d.v < G + 10);
            },
            draw(real){
                const w = VW, h = VH, t = S.t;

                copy = T.film(copy, w, h);

                const q = copy;

                q.drawImage(sky("blood", w, h), 0, 0);

                /* небо теплеет к горизонту, пока он уходит */
                const dawnK = soft((t - 3.2) / 5);

                if(dawnK > 0){
                    for(let i = 0; i < 4; i++){
                        q.globalAlpha = dawnK * .055 * (4 - i);
                        px(q, 0, G - 72 + i * 18, w, 18, "#ff9a5a");
                    }
                    q.globalAlpha = 1;
                }

                /* остывшее солнце: бурый уголь, по кромке ещё тлеет */
                const sx = w * .69, sy = G - 40, r = 46;

                glow(q, sx, sy, 150, "#ff5a34", .35 + Math.sin(t * .9) * .05);
                disc(q, sx, sy, r + 2, "#c8523a");
                disc(q, sx, sy, r, "#6a2a3a");
                disc(q, sx + 2, sy + 4, r - 3, "#4a1c34");
                disc(q, sx + 4, sy + 9, r - 9, "#38142e");

                for(let i = 0; i < 15; i++){
                    const a = i * 2.4, d = 8 + (i * 37) % 32, l = 4 + (i * 13) % 9;

                    q.globalAlpha = .35 + Math.max(0, Math.sin(t * 1.3 + i * 1.9)) * .6;
                    px(q, Math.round(sx + Math.cos(a) * d - l / 2), Math.round(sy + Math.sin(a) * d), l, 1, "#e8683c");
                    px(q, Math.round(sx + Math.cos(a) * d + l / 2 - 1), Math.round(sy + Math.sin(a) * d) + 1, 1, 3, "#b8442c");
                }

                q.globalAlpha = 1;
                clouds(q, t * 4, G - 52, w, ["#5a1a34", "#40122c", "#7a2a3c"], 3, 110);
                ruins(q, w, G);

                for(const b of S.birds){
                    const f = Math.sin(b.p) * 3;

                    px(q, b.x - 3, b.y - f, 3, 1, "#2a1626");
                    px(q, b.x, b.y + f, 3, 1, "#2a1626");
                    px(q, b.x - 1, b.y, 2, 1, "#2a1626");
                }

                for(let x = 0; x < w; x += 2){
                    const v = Math.sin(x * .031) * 3 + Math.sin(x * .11) * 1.4;

                    px(q, x, G - 1 + v * .3, 2, h - G + 6, "#24142c");
                    px(q, x, G - 1 + v * .3, 2, 2, "#8a4452");
                    if((x * 7919) % 11 < 4)px(q, x, G - 4 + v * .3 - (x * 31) % 3, 1, 4, "#5c2a40");
                }

                for(let i = 0; i < 46; i++)px(q, (i * 71.7) % w, G + 8 + (i * 37) % 36, 4 + i % 7, 2, i % 2 ? "#341c38" : "#432446");

                /* следы: капли с перчатки */
                for(const d of S.drops)px(q, d.x, G + 2, d.s * 1.6, 1, "#b0243c");

                /* сердце освещает землю под ногами */
                glow(q, hero.x + 10, G + 2, 62, "#ffb04a", .3 + Math.sin(t * 6) * .04);
                hero.draw(q);
                if(Duel)Duel.heartAt(q, hero.x + 11, G - 14.5 + Math.sin(t * 1.9) * .4, t, 1, .45);

                for(const d of S.ash){
                    q.globalAlpha = Math.min(1, d.t) * .8;
                    px(q, d.x + Math.sin(d.t * 1.4 + d.x) * 9, d.y + d.t * d.v, d.hot ? 1 : 2, 1, d.hot ? "#ff9a4a" : "#8a6474");
                }

                q.globalAlpha = 1;

                const z = 1 + S.near * 1.6, vw = w / z, vh = h / z;

                real.imageSmoothingEnabled = false;
                T.blit(real, copy, clamp(mix(w / 2, hero.x + 14, S.near) - vw / 2, 0, w - vw), clamp(mix(h / 2, hero.y - 30, S.near) - vh / 2, 0, h - vh), vw, vh, 0, 0, w, h);

                if(S.title){
                    const k = soft(S.title / 1.2), q = real;

                    q.globalAlpha = k;
                    Sky.text(q, "СЕРДЦЕ ЕЩЁ БЬЁТСЯ", w / 2, 66 - (1 - k) * 8, 27, "#ffe2b0", "center", "Georgia,serif");
                    px(q, w / 2 - 110 * k, 85, 220 * k, 1, "#ff9a5a");
                    q.globalAlpha = k * .85;
                    Sky.text(q, "солнце мертво · сердце — нет", w / 2, 99, 8, "#ffb48a");
                    q.globalAlpha = 1;
                }

                bars(real, S.bars);
                cover(real, S.black, "#05060f");
            },
            end:home
        });
    }

    let wreck = null;

    /* то, что осталось от замка, и рёбра Колосса, торчащие из холма */
    function ruins(q, w, G){
        if(!wreck || wreck.width !== w){
            const g = layer(w, 170), art = new F.Castle();

            for(const o of art.towers){
                o.crack = Math.max(.45, 1 - 26 / o.h - Math.abs(Math.sin(o.x)) * .2);
                o.state = 2;
                o.tip.y = 900;
                o.lean = o.side * .04;
            }

            for(const o of art.towers)art.tower(g, o, w * .24, 168);

            /* закатный силуэт */
            g.globalCompositeOperation = "source-atop";
            g.globalAlpha = .6;
            px(g, 0, 0, w, 170, "#6a2f5a");
            g.globalAlpha = 1;
            wreck = g.canvas;
        }

        q.drawImage(wreck, 0, G - 166);

        const rib = Col.build().rib;

        for(let i = 0; i < 4; i++){
            q.save();
            q.translate(Math.round(w * .78 + i * 24), G + 8);
            q.scale(i % 2 ? .8 : 1, 1);
            q.rotate(-1.5 + i * .12);
            q.drawImage(rib[i % 3].img, -rib[i % 3].ox, -rib[i % 3].oy);
            q.restore();
        }
    }

    /* ============================================================
       5. ВОЗВРАЩЕНИЕ
       ============================================================ */

    function home(){
        S = null;

        const story = window.ArtsBackStory;

        if(story && story.epilogue)story.epilogue(finish);
        else finish();
    }

    /* теперь босс побеждён по всем правилам игры: награда, печать, запись */
    function finish(){
        const e = boss;

        S = null;
        boss = null;
        if(Bye)Bye.obtained = false;
        Sky.end();
        T.battle = false;
        mode = "play";
        panel = "";

        if(e){
            e.finale024 = "";
            e.done024 = true;
            e.hp = 0;

            try{
                killBefore(e);
                window.ArtsBackBossStage?.forgetFallen?.();
                window.ArtsBackMythic?.hush();
            }catch(error){
                console.error("[FINALE 0.24]", error);
                e.dead = true;
            }

            enemies = enemies.filter(v => !v.dead);
            player.hp = player.max;

            try{
                completeRoom08();
                notices = [];
            }catch(error){
                console.error("[FINALE 0.24]", error);
            }
        }

        try{
            areaTitle07 = null;
        }catch(error){}

        /* плашка трофея легла бы на заголовок итогов цикла */
        document.querySelectorAll(".noticeDiv011").forEach(node => node.remove());

        /* проверочный заход из «Выбора уровня» возвращается в меню */
        if(runType === "level"){
            window.returnHome07();

            return;
        }

        try{
            ending07();
        }catch(error){
            console.error("[FINALE 0.24]", error);
            resume();
        }
    }

    function leave(){
        const e = boss;

        boss = null;
        S = null;
        if(Bye)Bye.obtained = false;
        Sky.end();
        mode = "play";
        panel = "";

        if(e){
            e.finale024 = "";
            e.hp = 1;
            e.dead = false;
        }

        window.returnHome07();
    }

    /* ---------- вход ---------- */

    const killBefore = kill;

    function last(e){
        try{
            return Boolean(
                e && e.type === "boss" && !e.dead && !e.done024 &&
                region07 === LAST && castleMode08() && hall08 === bossHall08() &&
                (runType === "normal" || runType === "level") && !training && !home07 && mode === "play"
            );
        }catch(error){
            return false;
        }
    }

    function begin(e){
        if(Bye)Bye.obtained = Bye.due();
        boss = e;
        Object.assign(e, {hp:1, warn:0, weak:0, hit:0, vx:0, vy:0, freeze:0, burn:0, poison:0, resistant:-1, gravity06:0, spiral06:0});
        window.ArtsBackMythic?.clear();
        shots = [];
        bossHazards06 = [];
        player.inv = 1;
        player.dash = 0;
        player.swing = 0;
        try{
            effects = [];
        }catch(error){}
        hall();
    }

    kill = function(e){
        if(boss && e === boss && T.active)return undefined;

        if(last(e)){
            begin(e);
            return undefined;
        }

        return killBefore.apply(this, arguments);
    };

    window.ArtsBackFinale = {
        version:"0.24",
        /* для проверки: любая часть отдельно */
        begin(){
            const e = enemies.find(v => v.type === "boss" && !v.dead);

            if(e)begin(e);

            return Boolean(e);
        },
        castle, battle, duel, road, home,
        get state(){ return S; }
    };

    console.info("[FINALE 0.24] финал готов");
})();
