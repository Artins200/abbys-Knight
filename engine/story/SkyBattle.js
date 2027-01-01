/* ============================================================
   ФИНАЛ, часть 2 — «БОЙ В НЕБЕ»
   ------------------------------------------------------------------
   Рыцарь летает свободно, Колосс занимает полнеба. Удары рук, луч из
   пасти, костяной дождь, щупальца из облаков, спираль украденного
   Солнца. Каждая атака сначала показывает, куда ударит.

   Управление: WASD — полёт, мышь — прицел, ЛКМ — меч (рубит и снаряды),
   ПКМ — солнечная волна, ПРОБЕЛ — рывок, R — солнечный взрыв.

   Урон — от силы рыцаря, но в рамках: ни слабый, ни переросший игру
   рыцарь не закончит этот бой ни вечностью, ни одним ударом.

   0.27: истинный облик и дерётся как истинный. Пауз почти нет, с первой
   же фазы атаки идут парами, руки бьют сериями, из глазниц — лучи, что
   ведут рыцаря, кулак и луч с середины боя снимают по два сердца. Последний
   удар теперь — отдельная сцена (Duel).
   ============================================================ */
;(function skyBattle024(){

    "use strict";

    const T = window.ArtsBackTheatre;
    const F = window.ArtsBackFallenCastle;
    const Col = window.ArtsBackColossus;
    const Omega = window.ArtsBackOmegaColossus;
    const Souls = window.ArtsBackBossSouls;
    const Wings = window.ArtsBackWings;
    const mood = window.ArtsBackKnightMood;
    const R = window.ArtsBackPixelRig;

    if(!T || !F || !Col || !Wings || !mood || !R)return;

    const {px, glow, soft, clamp, layer} = T;
    const {disc, tentacle, sky, clouds} = F;
    const {hash, mix, TAU} = R;

    /* Three ordinary phases, followed by a real, playable Omega phase.
       Older builds without the module keep their original three phases. */
    const HAS_OMEGA = !!(Omega && Omega.Colossus);
    const LIMIT = HAS_OMEGA ? [1, .75, .5, .25, 0] : [1, .66, .33, 0];
    const fx = (...a) => { try{ sound(...a); }catch(error){} };
    const snd = (name, o) => { try{ window.ArtsBackSound.play(name, o); }catch(error){} };

    let B = null;

    const bossScale = () => B && B.c && B.c.omega ? B.c.omegaScale || .55 : 1;

    function earnedBossIds(){
        const valid = list => list.filter((id, i, all) => Number.isInteger(id) && id >= 0 && id < 5 && all.indexOf(id) === i);
        const captured = Array.isArray(B && B.souls) ? valid(B.souls.map(s => s && s.id)) : [];
        const recorded = captured.length ? captured : typeof bosses07 !== "undefined" && Array.isArray(bosses07) ? valid(bosses07) : [];

        return recorded;
    }

    function setOmegaHeart(c, active){
        c.pixelHeart = true;
        /* Rainbow is reserved for the soul merger itself. Combat pulses
           stay yellow/white so the overload is readable without changing
           the heart into a rainbow orb. */
        c.rainbow = false;
        c.soulPulse = 0;
        c.heartMix = active ? 1 : 0;
        c.heart = 1;
        c.soulCrack = 0;
        c.peakClean = false;
    }

    function prepareHands(c){
        for(const h of c.hands){
            h.free = true;
            h.want = 0;
            h.weak = 0;
            h.hot = 0;
            if(!h.pose)h.pose = "open";
        }
    }

    /* Replace the body only at the actual third-to-fourth transition.
       The two inner hands remain the combat hands; the other four pairs
       stay visible as Omega's decorative arms. */
    function enterOmega(){
        if(!HAS_OMEGA || (B.phase !== 2 && B.phase !== 3) || B.c.omega)return B.c;

        const c = new Omega.Colossus(W(), H());

        c.configureCombat();
        c.x = W() / 2;
        c.y = c.homeY;
        c.damage = 0;
        c.eyes = 1;
        setOmegaHeart(c, true);
        c.cage = .62;
        c.jaw = 0;
        c.fire = 0;
        c.spread = 1;
        c.alpha = 1;
        c.dead = 0;
        c.update(0);
        prepareHands(c);

        for(const h of c.hands){
            const [x, y] = c.home(h.side);

            h.x = x;
            h.y = y;
            h.rot = -h.side * .25;
        }

        B.c = c;
        B.omega = c;
        B.soulReveal = 0;
        /* IDs are retained only as data. They are rendered by the merge
           cinematic, never orbited over the combat arena. */
        B.souls = earnedBossIds().map(id => ({id, alpha:0}));

        return c;
    }

    const finaleEase = k => {
        k = clamp(k, 0, 1);
        return k * k * (3 - 2 * k);
    };

    /* The generator owns the stage boundaries; this function owns the
       per-frame motion. Without it the five stages would only change labels. */
    function updateFinale(dt){
        const f = B.finale;
        if(!f)return;

        f.t += dt;
        if(B.stun > 0)B.stun = Math.max(0, B.stun - dt);
        const c = B.c, p = B.p, step = f.step, u = c.omega ? bossScale() : 1;
        const homeY = c.omega ? c.homeY : 70;

        if(B.stun > 0){
            p.body.act("flail");
            p.body.eyes("shock", "!");
        }else if(p.body.mood.act === "flail"){
            p.body.act("");
            p.body.eyes("");
        }

        c.x = W() / 2;
        /* Ordinary Colossus applies its own kneel transform to the whole
           silhouette. Omega keeps the original vertical pose offset. */
        c.y = homeY + (c.omega ? (c.kneel || 0) * 18 * u : 0);
        c.tilt = 0;
        c.look = [0, 0];
        c.fire = 0;
        c.cage += (.62 - c.cage) * (1 - Math.exp(-dt * 4));

        const jawTarget = step === 1 ? 1 : step === 2 ? .35 : step >= 4 ? .18 : 0;

        c.jaw += (jawTarget - c.jaw) * (1 - Math.exp(-dt * 8));
        for(const h of c.hands){
            const [x, y] = c.home(h.side);

            h.x = x; h.y = y; h.rot = -h.side * .25;
        }

        if(step === 1){
            p.vy += 260 * dt;
            p.x = clamp(p.x + p.vx * dt, 20, W() - 20);
            p.y = clamp(p.y + p.vy * dt, 50, H() - 20);
        }else if(step >= 2){
            const k = 1 - Math.exp(-dt * 3);

            p.x += (W() / 2 - p.x) * k;
            p.y += (H() - 60 - p.y) * k;
            p.vx = p.vy = 0;
        }

        /* Colossus.update also computes the kneeling core transform. */
        c.update(0);
        const core = [c.core[0], c.core[1]];

        f.core = core;
        if(f.spirits && f.spirits.length){
            const appear = step === 2 ? finaleEase(f.t / .65) : step === 3 ? 1 : 0;
            const converge = step >= 3 ? finaleEase(f.t / 1.35) : 0;
            const fade = step >= 3 ? 1 - finaleEase((f.t - .75) / .75) : 1;

            f.spirits.forEach((s, i) => {
                const bob = Math.sin(B.t * 3 + i) * 4;

                s.x = s.sx + (core[0] - s.sx) * converge;
                s.y = s.sy + (core[1] - s.sy) * converge + bob * (1 - converge);
                s.alpha = appear * fade;
            });
        }

        if(step === 3){
            const k = finaleEase(f.t / 1.35);

            /* The old heart is hidden while the single merger SOUL is
               drawn; two overlapping hearts make a muddy contour. */
            c.heart = 0;
            c.pixelHeart = true;
            c.rainbow = true;
            B.soulReveal = k;
        }else if(step >= 4){
            c.kneel = 0;
            c.heart = 1;
            c.damage = 0;
            c.eyes = 1;
            c.jaw = .18;
            c.rainbow = false;
            c.soulPulse = 0;
            B.shake = 0;
        }
    }

    function drawFinale(q, layer){
        const f = B.finale;
        if(!f || !Souls)return;

        if(layer !== "heart" && (f.step === 2 || f.step === 3) && f.spirits){
            for(const s of f.spirits)if(s.alpha > .01)Souls.drawSpirit(q, s.id, s.x, s.y, 94, s.alpha * .98);
        }

        if(layer !== "spirits" && f.step === 3 && Souls.soul){
            const k = finaleEase(f.t / 1.35), peakU = Math.max(.28, Math.min(W() / 678, H() / 452));
            const base = B.c.omega ? 124 * bossScale() : 64;
            const size = mix(base, 124 * peakU, k) * (1 + Math.sin(B.t * 7) * .045);
            const appear = finaleEase(f.t / .22);

            Souls.soul(q, f.core[0], f.core[1], size, "omega", appear, true, B.t, true);
        }
    }

    /* ---------- снаряды: готовые картинки, чтобы читались на любом фоне ---------- */

    let shotArt = null;

    function arts(){
        if(shotArt)return shotArt;

        const make = (w, h, fn) => { const g = layer(w, h); fn(g); return g.canvas; };
        const star = (a, b, d) => make(17, 17, g => {
            for(const [col, k] of [["#1a0424", 0], [a, 1], [b, 2.4], [d, 4]])for(let j = -8; j <= 8; j++)for(let i = -8; i <= 8; i++){
                const x = Math.abs(i), y = Math.abs(j);

                if(Math.sqrt(x) + Math.sqrt(y) < 2.78 - k * .2 && x < 8.5 - k && y < 8.5 - k || x * x + y * y < (3.8 - k * .75) ** 2)px(g, 8 + i, 8 + j, 1, 1, col);
            }
        });

        shotArt = {
            star:star("#b43aff", "#e8a0ff", "#ffffff"),
            sun:star("#ff6a1c", "#ffd060", "#fffbe0"),
            bone:make(19, 9, g => {
                for(const [o, c1] of [[1, "#1a0c2c"], [0, "#d8cbe8"]]){
                    px(g, 3 - o, 3 - o, 13 + o * 2, 3 + o * 2, c1);
                    for(const [a, b] of [[1, 1], [1, 5], [15, 1], [15, 5]])px(g, a - o, b - o, 3 + o * 2, 3 + o * 2, c1);
                }

                px(g, 3, 3, 13, 1, "#ffffff");
                px(g, 1, 1, 2, 1, "#ffffff");
                px(g, 15, 1, 2, 1, "#ffffff");
            }),
            fang:make(11, 25, g => {
                for(const [o, c1, c2] of [[1, "#1a0c2c", "#1a0c2c"], [0, "#c4b4dc", "#ffffff"]])for(let j = 0; j < 23; j++){
                    const w = (1 - j / 23) * 3.6 + o;

                    px(g, 5 - w, 1 + j, w * 2 + 1, 1, c1);
                    if(!o)px(g, 5 - w, 1 + j, Math.max(1, w * .8), 1, c2);
                }
            }),
            heart:make(11, 10, g => heartPixels(g, 0, 0, "#ff4a5c", "#ffb0a8")),
            hollow:make(11, 10, g => heartPixels(g, 0, 0, "#2c1a3c", "#3c264e"))
        };

        return shotArt;
    }

    function heartPixels(q, x, y, col, hi){
        const M = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];

        for(const [o, c1] of [[1, "#12061c"], [0, col]])M.forEach((row, j) => {
            for(let i = 0; i < 7; i++)if(row[i] === "1")px(q, x + 2 + i - o, y + 2 + j - o, 1 + o * 2, 1 + o * 2, c1);
        });

        px(q, x + 3, y + 3, 2, 1, hi);
        px(q, x + 3, y + 4, 1, 1, hi);
    }

    /* ---------- маленькие помощники ---------- */

    const W = () => VW, H = () => VH;

    function shoot(x, y, a, v, type, extra){
        B.shots.push(Object.assign({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, type, r:type === "fang" ? 5 : 4.5, life:9, spin:Math.random() * 6, t:0}, extra));
    }

    function spark(x, y, n, col, power, up){
        for(let i = 0; i < n; i++){
            const a = Math.random() * TAU, v = (20 + Math.random() * 90) * (power || 1);

            B.parts.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v - (up || 0), life:.25 + Math.random() * .5, max:.75, col, s:Math.random() < .3 ? 2 : 1, g:60});
        }
    }

    function ring(x, y, r, col, time){
        B.rings.push({x, y, r, col, t:0, max:time || .45});
    }

    function shakeBy(v){
        B.shake = Math.max(B.shake, v);
    }

    const pace = () => HAS_OMEGA ? [.84, .7, .58, .36][B.phase] : [.84, .7, .58][B.phase];
    const angleTo = (x, y) => Math.atan2(B.p.y - 13 - y, B.p.x - x);

    /* прижаться к черепу и рубить без остановки нельзя: он копит вой и
       отбрасывает; рывок сквозь волну спасает */
    const COIL = 104;
    const coilRadius = () => COIL * Math.max(1, bossScale() * .65);
    const coilCenter = () => [B.c.x, B.c.y + 34 * bossScale()];

    function crowd(dt){
        const p = B.p, c0 = B.c, [x, y] = coilCenter(), coil = coilRadius(), d = Math.hypot((p.x - x) / 1.1, p.y - 13 - y);

        if(B.over || B.calm || B.lock || B.big){
            B.near = 0;
            return;
        }

        B.near = Math.max(0, (B.near || 0) + (d < coil ? dt : -dt * .8));

        if(B.near < [1.5, 1.15, .85, .72][B.phase] || B.coil > 0){
            B.coil = Math.max(0, (B.coil || 0) - dt);
            return;
        }

        B.near = 0;
        B.coil = [1.7, 1.3, 1, .82][B.phase];
        snd("charge", {vol:.5, rate:1.5});
        B.marks.push({type:"coil", t:0, max:[.52, .46, .4, .34][B.phase], fire(){
            const [X, Y] = coilCenter(), coil = coilRadius(), k = Math.hypot((p.x - X) / 1.1, p.y - 13 - Y), a = Math.atan2(p.y - 13 - Y, p.x - X);

            c0.flash = .3;
            ring(X, Y, coil * 1.15, "#ffd0ff", .38);
            ring(X, Y, coil * .8, "#ffffff", .3);
            spark(X, Y, 40, "#e0a8ff", 2.4);
            shakeBy(1.4);
            snd("roar4", {vol:.55, rate:1.35, gap:.4});
            snd("boom", {vol:.6});

            if(k < coil + 8 && p.dash <= 0){
                hurtKnight("", true);
                p.vx = Math.cos(a) * 520;
                p.vy = Math.sin(a) * 520;
                p.push = .22;
            }

            /* осколки воя летят дальше круга */
            const n = [10, 14, 20, 24][B.phase], a0 = Math.random() * TAU;

            for(let i = 0; i < n; i++)shoot(X, Y, a0 + i / n * TAU, 92 + B.phase * 14, "star", {life:4});
        }});
    }

    /* ---------- урон ---------- */

    function hurtKnight(reason, heavy){
        const p = B.p;

        if(p.inv > 0 || p.dash > 0 || B.over || B.calm)return;

        p.hp = Math.max(0, p.hp - (heavy && B.phase > 0 ? 2 : 1));
        p.inv = 1.05;
        snd(heavy ? "crunch" : "hurt", {vol:.8});
        p.body.hurt = .3;
        B.red = .4;
        B.stop = .07;
        shakeBy(1);
        spark(p.x, p.y - 12, 16, "#ff5a6a", 1.1);
        fx(140, .22, "sawtooth", .045, 44);
        B.lost++;

        if(p.hp <= 0)fall(reason);
    }

    function startOmegaMechanic(ids){
        const count = Array.isArray(ids) ? ids.length : 0;

        const capacity = Math.max(1, count);

        B.omegaMechanic = {
            absorbed:capacity,
            capacity,
            required:Math.max(1, Math.min(3, count || 1)),
            charge:0, pulse:0, pulseClock:5.8, broken:false
        };
        B.omegaStorm = false;
        B.immuneFlash = 0;
        B.immuneText = null;
    }

    function immuneHit(x, y, label){
        B.immuneFlash = .65;
        B.immuneText = {x, y, t:0, max:.8, text:label || "IMMUNE · 0"};
        ring(x, y, 30, "#8ddcff", .28);
        spark(x, y, 10, "#bff4ff", 1);
        snd("parry", {vol:.35, rate:1.4, gap:.08});
    }

    function breakOmegaDefense(){
        const m = B.omegaMechanic;

        if(!m || m.broken)return;
        m.broken = true;
        m.pulse = 0;
        B.c.soulPulse = 0;
        B.c.rainbow = false;
        B.hp = B.shown = 0;
        B.turn = true;
        B.prism = 1;
        B.title = {t:0, max:2.4, a:"ПЕРЕГРУЗКА", b:"защита сломлена"};
        ring(B.c.core[0], B.c.core[1], 90, "#ffd84a", .8);
        spark(B.c.core[0], B.c.core[1], 36, "#fffbd0", 2);
        snd("rage", {vol:.8});
        snd("boom", {vol:.8});
    }

    function overloadHit(x, y){
        const m = B.omegaMechanic;

        if(!m || m.broken)return false;
        if(m.pulse <= 0){ immuneHit(x, y); return false; }
        if(m.absorbed <= 0){ immuneHit(x, y, "НУЖНА ДУША"); return false; }

        m.absorbed--;
        m.charge++;
        m.pulse = 0;
        B.c.soulPulse = 0;
        B.c.rainbow = false;
        B.immuneText = null;
        B.immuneFlash = 0;
        m.pulseClock = Math.max(2.4, m.pulseClock);
        B.prism = .8;
        B.c.beat = 1;
        ring(x, y, 54, "#ffd84a", .55);
        spark(x, y, 24, "#fffbd0", 1.8);
        snd("heavy", {vol:.7});

        if(m.charge >= m.required)breakOmegaDefense();
        else B.title = {t:0, max:1.8, a:"ДУША ПОГЛОЩЕНА", b:`перегрузка ${m.charge}/${m.required}`};
        return true;
    }

    function updateOmegaMechanic(dt){
        B.immuneFlash = Math.max(0, (B.immuneFlash || 0) - dt);
        if(B.immuneText){
            B.immuneText.t += dt;
            if(B.immuneText.t >= B.immuneText.max)B.immuneText = null;
        }
        if(B.phase !== 3 || !HAS_OMEGA || !B.c.omega || !B.omegaMechanic)return;

        const m = B.omegaMechanic;

        if(m.broken){ B.c.rainbow = false; B.c.soulPulse = 0; return; }
        if(m.pulse > 0){
            m.pulse = Math.max(0, m.pulse - dt);
        }else{
            m.pulseClock -= dt;
            if(m.pulseClock <= 0){
                m.pulse = 1.35;
                m.pulseClock = 5.8;
                B.c.beat = 1;
                ring(B.c.core[0], B.c.core[1], 62, "#ffd84a", .45);
                snd("charge", {vol:.45, rate:1.3});
            }
        }
        B.c.rainbow = false;
        B.c.soulPulse = m.pulse > 0 ? 1 : 0;
        B.c.heartMix = 0;
    }

    function wound(value, x, y, part, weak){
        if(B.over || B.calm)return 0;

        if(B.phase === 3 && HAS_OMEGA && B.c.omega){
            if(!B.omegaMechanic)startOmegaMechanic(earnedBossIds());
            if(!B.omegaMechanic.broken){
                if(part === "heart"){ overloadHit(x, y); return 0; }
                immuneHit(x, y);
                return 0;
            }
        }

        const c0 = B.c;
        const top = LIMIT[B.phase], floor = LIMIT[B.phase + 1];

        B.hp = Math.max(0, B.hp - value);
        B.lag = Math.max(B.lag, .35);
        spark(x, y, weak ? 12 : 6, weak ? "#ffe08a" : "#f0e4ff", weak ? 1.2 : .8);
        fx(weak ? 520 : 330, .07, "square", weak ? .012 : .008, weak ? 880 : 210);
        snd(weak ? "heavy" : "slash", {vol:weak ? .55 : .4, gap:.06});
        if(Math.random() < .16)snd("pain4", {vol:.6, gap:1.4});

        if(part === "skull")c0.flash = .55;
        else if(part === "heart"){ c0.flash = .4; c0.beat = 1; }
        else part.flash = .8;

        B.p.ult = Math.min(100, B.p.ult + (weak ? 4 : 2.6));

        if(B.hp <= floor + .0001 && top > floor){
            B.hp = Math.max(B.hp, floor);
            B.turn = true;
        }
    }

    /* сила одного удара: доля от здоровья босса, в разумных пределах */
    function force(k){
        let d = 0;

        try{
            d = damage() / Math.max(1, B.max);
        }catch(error){}

        /* слабый клинок кончает бой минуты за полторы, лучший — за минуту;
           каждое падение разжигает Солнце, и следующая попытка бьёт больнее */
        return clamp(d * .3, .0034, .0052) * (1 + Math.min(.8, B.falls * .2)) * k;
    }

    const PARTS = [
        {id:"heart", r:21, get:() => B.c.cage > .5 ? B.c.core : null, k:1.8, weak:true},
        {id:"hand0", r:27, get:() => handAt(0), k:.8},
        {id:"hand1", r:27, get:() => handAt(1), k:.8},
        {id:"skull", r:0, get:() => [B.c.x, B.c.y + 8 * bossScale()], k:1}
    ];

    function handAt(i){
        const h = B.c.hands[i];
        const s = Math.sin(h.rot), c0 = Math.cos(h.rot), reach = 26 * bossScale();

        /* центр кисти — чуть дальше запястья по направлению пальцев */
        return [h.x - s * reach, h.y + c0 * reach];
    }

    /* что задевает круг (x,y,r)? выбираем самую уязвимую часть */
    function strike(x, y, r, k){
        const u = B.c.omega ? bossScale() : 1;

        for(const part of PARTS){
            const c0 = part.get();

            if(!c0)continue;

            let near;

            if(part.id === "skull"){
                const dx = (x - c0[0]) / (52 * u + r), dy = (y - c0[1]) / (58 * u + r);

                near = dx * dx + dy * dy < 1;
            }else near = Math.hypot(x - c0[0], y - c0[1]) < part.r * u + r;

            if(!near)continue;

            const h = part.id === "hand0" ? B.c.hands[0] : part.id === "hand1" ? B.c.hands[1] : null;
            const weak = part.weak || h && h.weak > 0;
            const a = Math.atan2(y - c0[1], x - c0[0]);
            const reach = part.id === "skull" ? 46 * u : part.r * u * .7;

            wound(force(k) * part.k * (h && h.weak > 0 ? 2 : 1), c0[0] + Math.cos(a) * reach, c0[1] + Math.sin(a) * reach, h || part.id, weak);

            return true;
        }

        return false;
    }

    /* ============================================================
       АТАКИ
       ============================================================ */

    const wait = T.wait;

    function move(h, x, y, time, ease){
        let x0, y0, t = 0;

        return dt => {
            if(x0 === undefined){
                x0 = h.x;
                y0 = h.y;
            }

            t = Math.min(time, t + dt);

            const k = (ease || soft)(t / time);

            h.x = mix(x0, x, k);
            h.y = mix(y0, y, k);

            return t >= time;
        };
    }

    const drop = k => k * k * k;

    function take(h, pose){
        h.free = false;
        h.pose = pose;
        h.want = 0;
    }

    function give(h){
        h.free = true;
        h.hot = 0;
        h.pose = "open";
        h.want = 0;
        h.weak = 0;
    }

    const other = h => B.c.hands[h === B.c.hands[0] ? 1 : 0];
    const nearHand = () => B.c.hands[B.p.x < B.c.x ? 0 : 1];

    /* кулак сверху */
    function* slam(h){
        h = h || nearHand();
        take(h, "fist");
        fx(120, .5, "triangle", .03, 220);

        const time = .85 * pace();
        const mark = {type:"column", x:B.p.x, w:50, t:0, max:time + .2};

        B.marks.push(mark);

        let t = 0;

        yield dt => {
            t += dt;
            h.x += (B.p.x - h.x) * (1 - Math.exp(-dt * 9));
            h.y += (6 - h.y) * (1 - Math.exp(-dt * 8));
            mark.x = h.x;

            return t >= time;
        };

        const x = h.x;

        yield wait(.18 * pace());
        h.hot = 1;
        snd("wing", {vol:.5, rate:.7});
        yield move(h, x, H() - 48, .13, drop);
        shakeBy(1.4);
        snd("slam", {vol:.95});
        fx(66, .5, "sawtooth", .07, 26);
        fx(180, .14, "square", .04, 50);
        ring(x, H() - 24, 74, "#ffd0ff");
        spark(x, H() - 22, 26, "#cfc0e8", 1.4, 60);

        const n = 8 + B.phase * 2;

        for(let i = 0; i < n; i++)shoot(x, H() - 34, -Math.PI * (i + .5) / n, 118 + B.phase * 16, "bone");

        yield wait(.1);
        h.hot = 0;
        yield* tired(h, .95);
    }

    /* ладонь сметает всё на своей высоте */
    function* sweep(h){
        h = h || nearHand();

        const s = h.side, y0 = clamp(B.p.y - 13, 64, H() - 48);

        take(h, "flat");
        h.want = s * Math.PI / 2;

        const mark = {type:"row", y:y0, h:44, t:0, max:.95 * pace(), side:s};

        B.marks.push(mark);
        fx(200, .5, "triangle", .025, 90);
        yield move(h, s < 0 ? 4 : W() - 4, y0, .55 * pace());
        yield wait(.4 * pace());
        h.hot = 1;
        fx(90, .45, "sawtooth", .05, 240);

        let left = 0;
        snd("wing", {vol:.8, rate:.6});

        const go = move(h, s < 0 ? W() - 26 : 26, y0, .46, k => k * k * (3 - 2 * k));

        yield dt => {
            const done = go(dt);

            left += dt;

            if(left > .075){
                left = 0;
                shoot(h.x, h.y, (hash(B.t * 60 | 0, 3) - .5) * .7 + (Math.random() < .5 ? -1 : 1) * Math.PI / 2, 26, "star", {grow:1.5, max:120});
            }

            spark(h.x, h.y + (Math.random() - .5) * 40, 2, "#e8d8ff", .5);

            return done;
        };
        h.hot = 0;
        yield* tired(h, .6);
    }

    /* хлопок с двух сторон */
    function* clap(){
        const [a, b] = B.c.hands;
        const y0 = clamp(B.p.y - 13, 80, H() - 50);

        for(const h of [a, b]){
            take(h, "flat");
            h.want = h.side * Math.PI / 2;
        }

        const x0 = clamp(B.p.x, 90, W() - 90);

        B.marks.push({type:"row", y:y0, h:46, t:0, max:1.05 * pace(), side:0});
        fx(160, .7, "triangle", .03, 320);
        B.also = move(b, W() - 8, y0, .6 * pace());
        yield move(a, 8, y0, .6 * pace());
        yield wait(.45 * pace());
        a.hot = b.hot = 1;
        B.also = move(b, x0 + 17, y0, .2, drop);
        yield move(a, x0 - 17, y0, .2, drop);
        shakeBy(1.6);
        snd("boom", {vol:.9});
        fx(80, .4, "square", .04, 30);
        fx(900, .3, "triangle", .03, 200);
        ring(x0, y0, 110, "#ffffff");
        spark(x0, y0, 34, "#ffffff", 1.8);

        const n = 14 + B.phase * 3;

        for(let i = 0; i < n; i++)shoot(x0, y0, i / n * TAU + .1, 92, "star");

        yield wait(.12);
        a.hot = b.hot = 0;
        a.weak = b.weak = 1;
        yield wait(1);
        give(a);
        give(b);
    }

    /* пальцы стреляют веером */
    function* fingers(h){
        h = h || nearHand();
        take(h, "claw");

        const s = h.side;

        yield move(h, W() / 2 + s * W() * .36, 118, .45 * pace());

        for(let v = 0; v < 3 + B.phase; v++){
            const a = angleTo(h.x, h.y + 20);

            h.want = a - Math.PI / 2;
            yield wait(.26 * pace());
            h.pose = "open";
            snd("shot", {vol:.6, rate:1 - v * .06});

            for(let i = -2; i <= 2; i++){
                const q = a + i * .19;

                shoot(h.x + Math.cos(q) * 48, h.y + Math.sin(q) * 48, q, 128 + B.phase * 12, "bone");
            }

            yield wait(.12);
            h.pose = "claw";
            yield wait(.24 * pace());
        }

        give(h);
    }

    /* кольца звёзд из глазниц */
    function* rings(){
        const c0 = B.c, u = bossScale();

        B.stare = 1;
        fx(300, .6, "sine", .04, 900);
        yield wait(.55 * pace());

        const n = 15 + B.phase * 3, volleys = 3 + (B.phase > 1 ? 1 : 0);

        for(let v = 0; v < volleys; v++){
            snd("cast", {vol:.6, rate:1 + v * .08});
            ring(c0.x, c0.y + 6 * u, 66 * u, "#e0a0ff", .35);
            c0.jaw = .5;

            /* в кольце всегда есть просвет */
            const gap = angleTo(c0.x, c0.y) + (v % 2 ? .5 : -.5);

            for(let i = 0; i < n; i++){
                const a = i / n * TAU + v * .21;
                const d = Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap)));

                if(d > .27)shoot(c0.x + Math.cos(a) * 40 * u, c0.y + 8 * u + Math.sin(a) * 40 * u, a, 84 + v * 9, "star");
            }

            yield wait(.62 * pace());
        }

        B.stare = 0;
    }

    /* луч из пасти */
    function* beam(){
        const c0 = B.c;

        B.jawTo = 1;
        B.fireTo = 1;
        B.track = 34;
        B.marks.push({type:"beam", t:0, max:1.15 * pace()});
        snd("charge", {vol:.8});
        yield wait(1.15 * pace());
        B.beam = {t:0, w:0, life:2.3 + B.phase * .4};
        B.track = 46 + B.phase * 12;
        shakeBy(1.2);
        snd("beam", {vol:.95});
        fx(110, 2.2, "sawtooth", .025, 60);

        let t = 0;

        yield dt => {
            t += dt;
            B.shake = Math.max(B.shake, .32);

            if(!B.beam)return true;

            if(Math.random() < dt * 9 * (B.phase + 1) * .6)shoot(c0.x + (Math.random() - .5) * 30, H() + 4, -Math.PI / 2 + (Math.random() - .5) * 1.6, 110, "sun");

            return t >= B.beam.life;
        };
        B.beam = null;
        B.fireTo = 0;
        B.jawTo = 0;
        B.track = 16;
        yield wait(.3);
    }

    /* костяной дождь */
    function* rain(){
        const c0 = B.c;

        fx(260, .5, "square", .02, 120);
        shakeBy(.6);
        c0.spread = 1.05;

        const n = 12 + B.phase * 5;

        for(let i = 0; i < n; i++){
            const aim = i % 3 === 0 ? B.p.x : 20 + Math.random() * (W() - 40);

            B.marks.push({type:"thin", x:aim, w:12, t:0, max:.75 * pace(), fire(m){
                shoot(m.x, -12, Math.PI / 2, 340, "fang");
                snd("shot", {vol:.35, rate:1.3});
            }});
            yield wait(.15 * pace());
        }

        yield wait(.4);
    }

    /* щупальца из облаков */
    function* roots(){
        const n = 4 + B.phase;

        for(let i = 0; i < n; i++){
            const x = clamp(i % 2 ? B.p.x + (Math.random() - .5) * 150 : B.p.x, 20, W() - 20);

            B.roots.push({x, t:0, warn:.75 * pace(), top:70 + Math.random() * 50, seed:Math.random() * 9, side:Math.random() < .5 ? -1 : 1});
            fx(90, .4, "sine", .035, 140);
            yield wait(.36 * pace());
        }

        yield wait(.55);
    }

    /* рука ловит рыцаря */
    function* grab(h){
        h = h || nearHand();
        take(h, "claw");
        fx(210, .8, "triangle", .03, 420);

        let t = 0;

        yield dt => {
            t += dt;

            const [cx, cy] = handAt(B.c.hands.indexOf(h));
            const d = Math.hypot(B.p.x - cx, B.p.y - 13 - cy) || 1, v = 134 * Math.min(1, t / .5);

            h.want = clamp((h.x - B.p.x) / 90, -1.1, 1.1);
            h.x += (B.p.x - cx) / d * v * dt;
            h.y += (B.p.y - 13 - cy) / d * v * dt;

            return t > 2.3 * (1.2 - B.phase * .05) || d < 16;
        };
        h.pose = "grab";
        h.hot = 1;
        snd("punch", {vol:.9});
        yield wait(.16);
        h.pose = "fist";
        h.hot = 0;
        yield* tired(h, 1);
    }

    /* выдохшаяся рука открыта для удара; со второй фазы она не прощает:
       ровно через .53 с после передышки бьёт в ответ */
    function* tired(h, time){
        const recovery = B.phase === 3 ? .65 : 1, duration = time * recovery;

        h.weak = duration;
        yield wait(duration);
        give(h);
        const counter = B.phase === 3 ? .95 : .3 + B.phase * .2;

        if(B.phase > 0 && !B.calm && !B.over && Math.random() < counter)yield* jab(h, B.phase === 3 ? .4 : .53);
    }

    /* прямой удар кулаком по линии: замах, черта, выпад сквозь цель */
    function* jab(h, time){
        take(h, "fist");

        const s = h.side, x0 = clamp(B.p.x + s * 118, 12, W() - 12), y0 = clamp(B.p.y - 78, 26, H() - 90);
        const mark = {type:"line", x:x0, y:y0, a:0, len:190, w:34, t:0, max:time};

        B.marks.push(mark);
        snd("wing", {vol:.35, rate:.8});

        let t = 0;

        yield dt => {
            t += dt;

            const f = 1 - Math.exp(-dt * 13);

            h.x += (x0 - h.x) * f;
            h.y += (y0 - h.y) * f;

            /* последнюю пятую долю секунды направление уже не меняется */
            if(t < time - .17){
                const a = Math.atan2(B.p.y - 13 - h.y, B.p.x - h.x);

                mark.a = a;
                h.want = a - Math.PI / 2;
            }

            mark.x = h.x;
            mark.y = h.y;

            return t >= time;
        };

        const a = mark.a, l = 172;

        h.hot = 1;
        h.rot = h.want;
        yield move(h, clamp(h.x + Math.cos(a) * l, 10, W() - 10), clamp(h.y + Math.sin(a) * l, 14, H() - 34), .13, k => 1 - (1 - k) * (1 - k));
        snd("punch", {vol:.85});
        shakeBy(.7);

        const [hx, hy] = handAt(B.c.hands.indexOf(h));

        ring(hx, hy, 46, "#ffd0ff", .3);
        spark(hx, hy, 12, "#e8d8ff", 1.2);
        yield wait(.05);
        h.hot = 0;
        give(h);
    }

    /* град кулаков: правый, левый, правый… */
    function* flurry(n){
        let h = nearHand();

        n = n || 4 + B.phase;
        snd("growl4", {vol:.6, gap:1});

        for(let i = 0; i < n; i++){
            yield* jab(h, (i ? .4 : .56) * pace() + .06);
            h = other(h);
        }

        h = other(h);
        take(h, "open");
        yield* tired(h, .8);
    }

    /* лучи из глазниц: тонкая нить ведёт рыцаря, потом по ней бьёт свет */
    function ray(from, a, o){
        const v = Object.assign({from, a, t:0, warn:.6, life:.42, w:7, turn:0, follow:true, col:0}, o);

        B.rays.push(v);

        return v;
    }

    const socket = s => () => {
        const u = bossScale();

        return [B.c.x + s * 21 * u + B.c.look[0] * 5 * u, B.c.y + (B.c.omega ? 0 : 8) * u + s * B.c.tilt * 20 * u];
    };

    function* lasers(n){
        n = n || 3 + B.phase;
        B.stare = 1;
        snd("charge", {vol:.6, rate:1.5});

        for(let i = 0; i < n; i++){
            const two = B.phase > 1 || B.phase > 0 && i % 2;

            for(const s of two ? [-1, 1] : [i % 2 ? 1 : -1]){
                const [x, y] = socket(s)();

                ray(socket(s), angleTo(x, y) + (two ? s * -.13 : 0), {
                    warn:.62 * pace() + .06, bias:two ? s * -.13 : 0,
                    /* во второй половине боя луч доворачивает за рыцарем */
                    turn:B.phase * .34
                });
            }

            yield wait(.6 * pace());
        }

        yield wait(.5);
        B.stare = 0;
    }

    /* звёздная решётка: лучи с краёв неба, один за другим */
    function* lattice(){
        const n = 5 + B.phase * 2;

        snd("choir", {vol:.35, gap:2});

        for(let i = 0; i < n; i++){
            const side = i % 4;
            const x = side === 0 ? -6 : side === 1 ? W() + 6 : 30 + Math.random() * (W() - 60), y = side < 2 ? 50 + Math.random() * (H() - 90) : side === 2 ? -6 : H() + 6;
            const a = Math.atan2(B.p.y - 13 - y, B.p.x - x);

            ray(() => [x, y], a, {warn:.72 * pace() + .08, follow:false, life:.36, w:6, col:1});
            yield wait(.19 * pace());
        }

        yield wait(.7);
    }

    /* рёбра раскрыты: Солнце горит, но и уязвимо */
    function* sun(){
        const c0 = B.c, u = bossScale();

        B.cageTo = 1;
        fx(420, 1, "sine", .05, 1400);
        ring(c0.core[0], c0.core[1], 90 * u, "#ffd060", .6);
        yield wait(.8 * pace());

        snd("choice", {vol:.5});

        const time = B.phase > 1 ? 5.4 : 4.2, arms = B.phase > 1 ? 5 : 4;
        let t = 0, next = 0, a = Math.random() * 6;

        yield dt => {
            t += dt;
            next -= dt;
            a += dt * 1.15 * (t > time / 2 ? -1 : 1);

            /* тянет к себе — ближе к сердцу, ближе и к победе */
            const [x, y] = c0.core, dx = x - B.p.x, dy = y - B.p.y + 13, d = Math.hypot(dx, dy) || 1;

            if(d > 34 * u){
                B.p.x += dx / d * 24 * dt;
                B.p.y += dy / d * 24 * dt;
            }

            if(next <= 0){
                next = .2;
                fx(300 + Math.sin(t * 3) * 60, .06, "triangle", .012, 180);

                for(let i = 0; i < arms; i++){
                    const q = a + i / arms * TAU;

                    shoot(x + Math.cos(q) * 16 * u, y + Math.sin(q) * 16 * u, q, 74, "sun");
                }
            }

            return t >= time;
        };
        B.cageTo = B.phase > 1 ? .62 : 0;
        yield wait(.4);
    }

    function* soulStorm(){
        const m = B.omegaMechanic;

        if(!m || m.broken || B.phase !== 3){ yield wait(.2); return; }
        B.omegaStorm = true;
        /* The storm must be survived before the first overload window.
           An immediate pulse would let a one-soul run skip the mechanic. */
        m.pulse = 0;
        m.pulseClock = 5.8;
        B.c.rainbow = false;
        B.c.soulPulse = 0;
        B.c.beat = 1;
        B.title = {t:0, max:2.2, a:"ПОГЛОЩЕНИЕ ДУШ", b:"переживи атаку"};
        ring(B.c.core[0], B.c.core[1], 76, "#b64cff", .65);

        let t = 0, absorbed = false, opened = false;

        yield dt => {
            t += dt;
            if(!absorbed && t > 1.1){
                absorbed = true;
                const capacity = m.capacity || Math.max(1, m.absorbed);

                m.absorbed = Math.min(capacity, m.absorbed + 1);
                ring(B.c.core[0], B.c.core[1], 44, "#ffd84a", .45);
                spark(B.c.core[0], B.c.core[1], 18, "#fffbd0", 1.4);
            }
            if(!opened && t > 3.6){
                opened = true;
                m.pulse = 1.35;
                m.pulseClock = 5.8;
                B.c.soulPulse = 1;
                B.c.beat = 1;
                B.title = {t:0, max:1.8, a:"ПУЛЬС ПЕРЕГРУЗКИ", b:"ударь в сердце"};
                ring(B.c.core[0], B.c.core[1], 62, "#ffd84a", .55);
                snd("charge", {vol:.55, rate:1.2});
            }
            if(Math.random() < dt * 12){
                const a = Math.random() * TAU;

                shoot(B.c.core[0], B.c.core[1], a, 92 + Math.random() * 55, "star", {life:4});
            }
            return t >= 4.8;
        };
        B.omegaStorm = false;
        yield wait(.35);
    }

    const DECK = [
        [slam, lasers, flurry, rings, sweep, rain, fingers, beam, lattice],
        [flurry, beam, clap, lasers, slam, roots, sun, sweep, lattice, rings, grab, rain],
        [lattice, flurry, sun, grab, lasers, clap, beam, flurry, roots, rings, sun, rain, slam],
        /* Omega keeps the same readable attacks, but with a shorter
           recovery and a dedicated fourth-phase deck. */
        [soulStorm, flurry, lasers, clap, beam, sun, grab, flurry, rings, sweep, rain, lattice, slam, soulStorm]
    ];

    const FAR = new Set([rain, rings, roots, lattice, lasers]);

    function* brain(){
        yield wait(1);

        for(;;){
            const deck = DECK[B.phase];
            let next = deck[B.move % deck.length];

            B.move++;

            /* небо занято — руки свободны: вторая атака идёт одновременно с первой */
            if(!B.second && (B.phase > 0 || B.move % 2)){
                if(FAR.has(next))B.second = run(B.phase > 1 && B.move % 2 ? flurry(3) : B.phase ? slam(nearHand()) : jab(nearHand(), .62));
                else if(B.phase > 0 && next !== sun && B.move % 2)B.second = run(lasers(1 + B.phase));
            }

            yield* next();
            yield wait([.36, .2, .08, .03][B.phase]);
        }
    }

    /* исполнитель: генератор шагов → функция(dt) → закончено */
    function run(gen){
        let step = null, done = false;

        return dt => {
            for(let i = 0; i < 9 && !done; i++){
                if(!step){
                    const n = gen.next();

                    if(n.done){
                        done = true;
                        break;
                    }

                    step = n.value;
                }

                if(!step(i ? 0 : dt))break;

                step = null;
            }

            return done;
        };
    }

    /* ============================================================
       ХОД БОЯ
       ============================================================ */

    function clear(boom){
        for(const s of B.shots)spark(s.x, s.y, 3, s.type === "sun" ? "#ffc85a" : "#d8a0ff", .6);

        B.shots.length = 0;
        B.marks.length = 0;
        B.rays.length = 0;
        B.roots.length = 0;
        B.beam = null;
        B.also = B.second = null;
        B.omegaStorm = false;
        B.stare = B.jawTo = B.fireTo = 0;
        B.track = 16;
        B.cageTo = B.phase > 1 ? .62 : 0;
        for(const h of B.c.hands)give(h);
        if(boom)shakeBy(2);
    }

    /* смена фазы: череп трескается, Солнце лечит рыцаря */
    function* breakdown(){
        let c0 = B.c;
        const p = B.p;

        B.calm = true;
        clear(true);

        /* The merge cinematic belongs to the end of phase three. The
           phase number changes only after it has finished. */
        if(B.phase === 2 && HAS_OMEGA){
            yield* transformOmega();
            return;
        }

        B.phase++;
        B.cageTo = B.phase > 1 ? .62 : 0;
        B.stop = .16;
        c0.damage = Math.min(2, B.phase);
        c0.flash = 1;
        B.white = .8;
        ring(c0.x, c0.y, 190, "#ffffff", .8);
        spark(c0.x + 20, c0.y - 30, 60, "#f4eaff", 2);

        for(let i = 0; i < 14; i++)shootDebris(c0.x + (Math.random() - .5) * 80, c0.y - 20 + (Math.random() - .5) * 50);

        snd("boom");
        snd("roar4", {wait:.35, vol:1});
        fx(70, 1.4, "sawtooth", .05, 28);

        /* хватается за голову и кричит */
        const [a, b] = c0.hands;

        for(const h of [a, b]){
            take(h, "claw");
            h.want = -h.side * 2.5;
        }

        B.also = move(b, c0.x + 62 * bossScale(), c0.y + 46 * bossScale(), .35);
        yield move(a, c0.x - 62 * bossScale(), c0.y + 46 * bossScale(), .35);
        B.jawTo = 1;

        for(let i = 0; i < 3; i++){
            ring(c0.x, c0.y + 40 * bossScale(), 150 + i * 40, i % 2 ? "#ffb0c8" : "#d8a0ff", .6);
            fx(180 - i * 20, .5, "sawtooth", .055, 70);
            shakeBy(1.3);

            /* искры Солнца летят к рыцарю */
            for(let j = 0; j < 8; j++)B.motes.push({x:c0.core[0], y:c0.core[1], vx:(Math.random() - .5) * 160, vy:(Math.random() - .5) * 160, t:0});

            yield wait(.38);
        }

        p.hp = Math.min(p.max, p.hp + 2);
        B.jawTo = 0;
        B.title = B.phase === 3
            ? {t:0, max:3.2, a:"ЧЕТВЁРТАЯ ФАЗА: ОМЕГА", b:"бей в сердце"}
            : {t:0, max:2.4, a:B.phase === 1 ? "ЧЕРЕП ТРЕСНУЛ" : "СЕРДЦЕ ОТКРЫТО", b:B.phase === 1 ? "второе дыхание" : "бей в Солнце"};
        yield wait(B.phase === 3 ? 1 : .5);
        give(a);
        give(b);
        B.checkpoint = {phase:B.phase, hp:LIMIT[B.phase]};
        B.calm = false;
        B.move = 0;
    }

    function shootDebris(x, y){
        B.chunks.push({x, y, vx:(Math.random() - .5) * 190, vy:-40 - Math.random() * 110, r:Math.random() * 6, vr:(Math.random() - .5) * 10, s:3 + Math.random() * 6});
    }

    /* рыцарь упал: Солнце поднимает его с начала фазы */
    function fall(){
        B.over = "fall";
        B.title = null;
        B.hint = 0;
        B.fallT = 0;
        B.p.wings = 1;
        B.p.body.act("flail").eyes("shock", "");
        snd("death", {vol:.9});
        fx(400, 1.4, "sine", .03, 60);
    }

    function rise(){
        const p = B.p, k = B.checkpoint;

        clear();
        B.over = "";
        B.calm = false;
        B.big = false;
        B.turn = false;
        B.stop = 0;
        B.stun = 0;
        B.victoryScene = false;
        B.falls++;
        B.phase = k.phase;
        if(B.phase === 3 && HAS_OMEGA){
            const earned = earnedBossIds();

            enterOmega();
            setOmegaHeart(B.c, true);
            B.c.hyper = true;
            B.c.shed = 0;
            B.c.dead = 0;
            B.c.alpha = 1;
            B.c.kneel = 0;
            B.c.x = W() / 2;
            B.c.y = B.c.homeY;
            B.souls = [];
            B.finale = null;
            B.transforming = false;
            startOmegaMechanic(earned);
        }
        B.hp = B.shown = k.hp;
        B.c.damage = B.c.omega ? 0 : Math.min(2, B.phase);
        B.cageTo = B.phase > 1 ? .62 : 0;
        B.move = 0;
        B.think = run(brain());
        B.white = 1;
        Object.assign(p, {hp:p.max, inv:2.6, x:W() / 2, y:H() - 60, vx:0, vy:0, dash:0});
        p.body.act("").eyes("");
        ring(p.x, p.y - 12, 150, "#ffd060", .8);
        spark(p.x, p.y - 12, 40, "#ffe08a", 1.6);
        snd("rage", {vol:.8});
        B.title = {t:0, max:2.4, a:"СОЛНЦЕ РАЗГОРАЕТСЯ", b:B.falls > 3 ? "оно держит тебя изо всех сил" : "меч бьёт сильнее"};
    }

    /* The fourth phase ends with only the short legacy destruction
       handoff. The long merge scene is played before this phase starts. */
    function* finishOmega(){
        const c0 = B.c, p = B.p;

        B.calm = true;
        B.over = "last";
        B.lock = true;
        B.victoryScene = true;
        clear(true);
        B.stop = .12;
        B.hp = B.shown = 0;
        B.souls = [];
        B.finale = null;
        B.omegaStorm = false;
        if(B.omegaMechanic)B.omegaMechanic.broken = true;

        /* The hyper-form breaks apart instead of disappearing in one hit. */
        c0.hyper = true;
        c0.shed = 0;
        c0.dead = 0;
        c0.alpha = 1;
        c0.heart = 1;
        c0.pixelHeart = true;
        c0.rainbow = false;
        c0.soulPulse = 0;
        c0.kneel = 0;
        c0.x = W() / 2;
        c0.y = c0.homeY;
        snd("boom", {vol:.8});
        snd("shatter", {vol:.9});

        for(let i = 0; i < 24; i++)shootDebris(c0.x + (Math.random() - .5) * 150, c0.y + (Math.random() - .5) * 100);
        for(const h of c0.hands){
            take(h, "claw");
            h.want = -h.side * 2.5;
        }

        B.cageTo = 1;
        B.track = 60;
        p.body.eyes("");
        for(let i = 0; i < 3; i++){
            ring(c0.x, c0.y + 40 * bossScale(), 120 + i * 32, i % 2 ? "#ffb0c8" : "#ffd060", .5);
            shakeBy(1.2);
            yield wait(.14);
        }
        B.prism = 0;
        yield wait(.25);
        yield T.tween(2.2, k => {
            c0.shed = k;
            c0.flash = Math.max(c0.flash, .25 * (1 - k));
            B.prism = 0;
            if(Math.random() < .32)shootDebris(c0.x + (Math.random() - .5) * 260 * bossScale(), c0.y + (40 + Math.random() * 180) * bossScale());
        });
        c0.shed = 1;

        /* Return to the ordinary third-phase skeleton for the final dark
           frame. Duel creates its own legacy model when it starts. */
        const normal = new Col.Colossus(W(), H());

        normal.x = W() / 2;
        normal.y = 70;
        normal.damage = 2;
        normal.eyes = 1;
        normal.heart = .72;
        normal.pixelHeart = true;
        normal.rainbow = false;
        normal.soulPulse = 0;
        normal.soulCrack = 1;
        normal.kneel = .35;
        normal.cage = .3;
        normal.update(0);
        prepareHands(normal);

        B.c = normal;
        B.omega = null;
        B.souls = [];
        B.finale = null;
        /* The last frame is a clean defeat tableau, not a pile of debris.
           Keep the knight clear of the cracked SOUL so its loss is readable. */
        B.chunks.length = 0;
        B.parts.length = 0;
        B.rings.length = 0;
        p.x = W() * .18;
        p.y = H() - 54;
        p.vx = p.vy = 0;
        p.body.act("");
        p.body.eyes("");
        B.phase = 2;
        B.hp = B.shown = 0;
        B.cageTo = .3;
        B.track = 0;
        B.jawTo = 0;
        B.fireTo = 0;
        B.stare = 0;
        B.white = 0;
        B.prism = 0;
        yield wait(.85);
        B.lock = false;
        yield wait(.35);
    }

    /* Pre-combat transformation: earned spirits appear only here, converge
       into the core, and are gone before the fourth-phase fight begins. */
    function* transformOmega(){
        const p = B.p;
        let c0 = B.c;

        /* Keep the ordinary third-phase skeleton until the merge is done. */
        B.omega = null;
        B.calm = true;
        B.over = "";
        B.lock = true;
        B.transforming = true;
        B.title = null;
        clear(true);
        B.stop = .12;
        B.hp = B.shown = LIMIT[3];
        B.stun = 0;
        /* The reference keeps a pixel SOUL, never an anatomical organ,
           even before the merger. It starts dim and becomes the bright
           merger heart rather than swapping between two heart designs. */
        c0.pixelHeart = true;
        c0.rainbow = false;
        c0.soulPulse = 0;
        c0.heartMix = 0;
        c0.soulCrack = 0;
        c0.heart = .72;
        c0.damage = Math.min(2, B.phase);
        c0.dead = 0;
        c0.kneel = 0;
        c0.jaw = 0;
        c0.fire = 0;
        B.cageTo = .62;
        B.track = 0;
        p.body.act("");
        p.body.eyes("");

        /* The finishing blow lands before the scream. The ordinary
           third-phase body remains visible throughout the next frames. */
        const hitX = c0.x, hitY = c0.y + 88;

        c0.flash = 1;
        spark(hitX, hitY, 30, "#fff0b0", 1.8);
        ring(hitX, hitY, 74, "#ffd84a", .42);
        shakeBy(2);
        snd("heavy", {vol:.8, rate:.8});

        const defeated = earnedBossIds();
        const core = [c0.x, c0.y + (c0.omega ? 156 * bossScale() : 88)];
        const rx = Math.min(190, W() * .30), ry = Math.min(120, H() * .25);
        const spirits = defeated.map((id, i) => {
            const a = ((i + .5) / Math.max(1, defeated.length)) * TAU - Math.PI / 2;
            const x = clamp(core[0] + Math.cos(a) * rx, 28, W() - 28);
            const y = clamp(core[1] + Math.sin(a) * ry, 28, H() - 28);

            return {id, sx:x, sy:y, x, y};
        });
        B.finale = {step:0, t:0, spirits, core};

        /* The boss gathers itself; this is not a finishing strike. */
        p.x = W() / 2;
        p.y = H() - 60;
        p.vx = p.vy = 0;
        c0.kneel = .35;
        snd("roar4", {vol:.75, rate:1.1});
        yield wait(.9);

        B.finale.step = 1;
        B.finale.t = 0;
        c0.kneel = .8;
        c0.jawTo = 1;
        c0.flash = 1;
        B.stun = 1.6;
        p.body.act("flail");
        p.body.eyes("shock", "!");
        p.body.hurt = .35;
        shakeBy(1.8);
        for(let i = 0; i < 3; i++)ring(c0.x, c0.y + 42, 74 + i * 42, i % 2 ? "#b64cff" : "#ffd84a", .65);
        snd("boom", {vol:.75});
        yield wait(1.1);

        /* Only the bosses recorded in this run return as spirits. */
        B.finale.step = 2;
        B.finale.t = 0;
        c0.kneel = .45;
        c0.jawTo = .25;
        snd("choice", {vol:.55, rate:.7});
        yield wait(1.25);

        /* Convergence and merge. updateFinale fades every spirit away. */
        B.finale.step = 3;
        B.finale.t = 0;
        c0.kneel = .15;
        c0.jawTo = 0;
        c0.rainbow = true;
        B.soulReveal = 1;
        B.prism = 1;
        snd("rage", {vol:.65, rate:.75});
        yield wait(1.7);

        /* Only after the souls have merged may the hyper-form appear. */
        c0 = enterOmega();
        setOmegaHeart(c0, false);
        c0.hyper = true;
        c0.shed = 0;
        B.finale.step = 4;
        B.finale.t = 0;
        B.finale.spirits = [];
        B.finale.core = [c0.x, c0.y + 156 * bossScale()];
        B.prism = 0;
        c0.kneel = 0;
        c0.jaw = .18;
        snd("roar4", {vol:.8, rate:1.25});
        yield wait(.85);
        B.prism = .35;
        B.finale = null;
        B.souls = [];
        B.soulReveal = 0;
        B.stun = 0;
        p.body.act("");
        p.body.eyes("");

        /* Phase four starts only now, with the pixel SOUL core and its
           soul-overload defense mechanic. */
        B.phase = 3;
        setOmegaHeart(c0, true);
        startOmegaMechanic(defeated);
        c0.damage = 0;
        c0.dead = 0;
        c0.kneel = 0;
        c0.jaw = 0;
        c0.fire = 0;
        c0.cage = .62;
        c0.x = W() / 2;
        c0.y = c0.homeY;
        c0.tilt = 0;
        c0.look = [0, 0];
        c0.update(0);
        prepareHands(c0);
        for(const h of c0.hands){
            const [x, y] = c0.home(h.side);

            h.x = x;
            h.y = y;
            h.rot = -h.side * .25;
        }

        B.c = c0;
        B.omega = c0;
        B.hp = B.shown = LIMIT[3];
        B.checkpoint = {phase:3, hp:LIMIT[3]};
        B.cageTo = .62;
        B.track = 16;
        B.jawTo = 0;
        B.fireTo = 0;
        B.stare = 0;
        B.move = 0;
        B.white = 0;
        B.prism = 0;
        B.title = {t:0, max:3.2, a:"ЧЕТВЁРТАЯ ФАЗА: ОМЕГА", b:"перегрузи сердце"};
        /* update() clears transforming/lock/calm when this generator ends. */
    }

    /* сил у него не осталось, но упасть он отказывается: дальше — сцена Duel */
    function* finish(){
        const c0 = B.c, p = B.p;

        B.calm = true;
        B.over = "last";
        clear(true);
        B.white = 1;
        B.stop = .2;
        c0.damage = 2;
        snd("boom");
        snd("pain4", {wait:.2});

        for(let i = 0; i < 20; i++)shootDebris(c0.x + (Math.random() - .5) * 90, c0.y + (Math.random() - .5) * 70);

        for(const h of c0.hands){
            take(h, "claw");
            h.want = -h.side * 2.5;
        }

        B.cageTo = 1;
        B.track = 60;
        p.body.eyes("");
        B.also = move(c0.hands[1], W() / 2 + 62, c0.y + 46, .5);
        yield move(c0.hands[0], W() / 2 - 62, c0.y + 46, .5);
        yield wait(.5);
        snd("roar4", {vol:1.1});
        c0.jaw = 1;

        for(let i = 0; i < 4; i++){
            ring(c0.x, c0.y + 40, 170 + i * 46, i % 2 ? "#ffb0c8" : "#ffd060", .7);
            shakeBy(1.8);
            yield wait(.22);
        }

        yield T.tween(.5, k => { B.white = k * 1.4; });
    }

    /* ---------- кадр ---------- */

    function control(dt){
        const p = B.p, K = T.held;

        p.inv = Math.max(0, p.inv - dt);
        p.cut = Math.max(0, p.cut - dt);
        p.wave = Math.max(0, p.wave - dt);
        p.dashCD = Math.max(0, p.dashCD - dt);
        p.dash = Math.max(0, p.dash - dt);

        if(B.over || B.lock)return;

        const dx = (K.has("KeyD") || K.has("ArrowRight") ? 1 : 0) - (K.has("KeyA") || K.has("ArrowLeft") ? 1 : 0);
        const dy = (K.has("KeyS") || K.has("ArrowDown") ? 1 : 0) - (K.has("KeyW") || K.has("ArrowUp") ? 1 : 0);
        const d = Math.hypot(dx, dy) || 1;
        const speed = 158;

        p.aim = Math.atan2(mouse.y - (p.y - 13), mouse.x - p.x);

        if(p.dash > 0){
            p.vx = Math.cos(p.dashA) * 430;
            p.vy = Math.sin(p.dashA) * 430;
            B.parts.push({x:p.x + (Math.random() - .5) * 8, y:p.y - 12 + (Math.random() - .5) * 14, vx:-p.vx * .08, vy:-p.vy * .08, life:.4, max:.4, col:"#ffd060", s:2, g:0});
        }else{
            const f = 1 - Math.exp(-dt * 11);

            /* отброшенного ещё несёт */
            const g = p.push > 0 ? f * .25 : f;

            p.push = Math.max(0, (p.push || 0) - dt);
            p.vx += (dx / d * speed - p.vx) * g;
            p.vy += (dy / d * speed - p.vy) * g;
        }

        p.x = clamp(p.x + p.vx * dt, 14, W() - 14);
        p.y = clamp(p.y + p.vy * dt, 34, H() - 8);

        if(p.dashAsk > 0 && p.dashCD <= 0){
            p.dashAsk = 0;
            p.dash = .17;
            p.dashCD = .62;
            p.dashA = dx || dy ? Math.atan2(dy, dx) : p.aim;
            snd("wing", {vol:.5, rate:1.25});
        }

        p.dashAsk = Math.max(0, p.dashAsk - dt);

        /* меч */
        if(K.has("Mouse0") && p.cut <= 0){
            p.cut = .27;
            p.body.slash();
            p.swing = .2;
            p.swingA = p.aim;
            p.count++;
            snd("slash", {vol:.28, rate:1.2, gap:.04});

            const x = p.x + Math.cos(p.aim) * 26, y = p.y - 13 + Math.sin(p.aim) * 26;

            /* клинок рубит снаряды */
            let saved = 0;

            for(const s of B.shots)if(Math.hypot(s.x - x, s.y - y) < 32 && s.type !== "fang"){
                s.life = 0;
                saved++;
                spark(s.x, s.y, 5, "#ffe9b0", .8);
            }

            if(saved){
                snd("parry", {vol:.4});
                p.ult = Math.min(100, p.ult + saved * 1.2);
            }

            if(strike(x, y, 20, 1))B.stop = Math.max(B.stop, .022);
        }

        /* солнечная волна */
        if(K.has("Mouse2") && p.wave <= 0){
            p.wave = .95;
            snd("heavy", {vol:.5, rate:1.2});
            B.waves.push({x:p.x + Math.cos(p.aim) * 16, y:p.y - 13 + Math.sin(p.aim) * 16, a:p.aim, t:0, hits:0, cd:0});
        }
    }

    /* солнечный взрыв */
    function nova(){
        const p = B.p;

        if(p.ult < 100 || B.over || B.calm || B.lock)return;

        p.ult = 0;
        p.inv = Math.max(p.inv, 1.4);
        p.hp = Math.min(p.max, p.hp + 1);
        B.white = .9;
        shakeBy(2);

        for(const s of B.shots)spark(s.x, s.y, 5, "#ffd060", 1);

        B.shots.length = 0;
        ring(p.x, p.y - 13, 300, "#fff0b0", .7);
        ring(p.x, p.y - 13, 220, "#ffb84a", .6);
        ring(p.x, p.y - 13, 130, "#ffffff", .4);
        spark(p.x, p.y - 13, 80, "#ffe08a", 2.6);
        snd("rage");
        snd("boom", {vol:.8});
        wound(force(7), B.c.x, B.c.y + 40, "skull", true);
    }

    function hitTest(){
        const p = B.p, x = p.x, y = p.y - 12;

        for(const s of B.shots)if(s.t > .06 && Math.hypot(s.x - x, s.y - y) < s.r + 5){
            if(p.dash > 0 || p.inv > 0)continue;

            s.life = 0;
            hurtKnight("Звёзды");
        }

        B.c.hands.forEach((h, i) => {
            if(!h.hot)return;

            const [hx, hy] = handAt(i);

            if(Math.hypot(hx - x, hy - y) < 31 * (B.c.omega ? bossScale() : 1))hurtKnight("Рука Колосса", true);
        });

        const beamU = B.c.omega ? bossScale() : 1;

        if(B.beam && B.beam.w > .6 && Math.abs(x - B.c.x) < 24 * beamU && y > B.c.y + 44 * beamU)hurtKnight("Дыхание бездны", true);

        for(const v of B.rays){
            if(!(v.on > .5))continue;

            const [ox, oy] = v.from(), dx = x - ox, dy = y - oy;
            const along = dx * Math.cos(v.a) + dy * Math.sin(v.a), off = Math.abs(dx * Math.sin(v.a) - dy * Math.cos(v.a));

            if(along > 0 && off < v.w + 3)hurtKnight("Взгляд бездны");
        }

        for(const o of B.roots){
            if(o.up > .4 && Math.abs(x - o.x) < 14 && y > H() - (H() - o.top) * o.up)hurtKnight("Щупальце");
        }
    }

    function update(dt){
        if(B.pause)return;

        if(B.stop > 0){
            B.stop -= dt;
            return;
        }

        dt *= 1 - (B.slow || 0) * .55;
        B.t += dt;
        updateOmegaMechanic(dt);

        const c0 = B.c, p = B.p;

        /* падение рыцаря: мир почти замирает */
        if(B.over === "fall"){
            B.fallT += dt;
            p.wings = Math.max(0, p.wings - dt * 1.4);
            p.y += dt * (30 + B.fallT * 210);
            p.body.update(dt);
            c0.update(dt * .25);
            effects(dt);
            if(B.fallT > 5)rise();
            return;
        }

        control(dt);
        crowd(dt);

        /* ---------- разум ---------- */

        if(B.turn && !B.over){
            B.turn = false;
            for(const h of c0.hands)give(h);
            const next = B.hp <= .0001
                ? (B.phase === 3 && HAS_OMEGA ? finishOmega() : finish())
                : breakdown();

            B.think = run(next);
            B.big = true;
        }

        if(B.also && B.also(dt))B.also = null;
        if(B.second && B.second(dt))B.second = null;

        if(B.think && B.think(dt)){
            if(B.transforming){
                B.transforming = false;
                B.lock = false;
                B.calm = false;
                B.big = false;
                B.think = run(brain());
                return;
            }
            if(B.over === "last" || B.lock){
                B.done = true;
                return;
            }

            B.big = false;
            B.think = run(brain());
        }

        /* ---------- тело колосса ---------- */

        const beat = B.over === "last" ? 5.5 : 2.4 + B.phase * 1.3;

        c0.beat = Math.max(c0.beat - dt * 3, Math.pow(Math.max(0, Math.sin(B.t * beat)), 10));
const aimX = (B.over === "last" ? W() / 2 : mix(W() / 2, p.x, B.beam || B.fireTo ? 1 : .34)) - c0.x;

        if(!B.lock){
            c0.x += clamp(aimX / 12, -1, 1) * B.track * dt;
            c0.x = clamp(c0.x, W() * .3, W() * .7);
        }

        const homeY = c0.omega ? c0.homeY : (B.over === "last" ? 82 : 70);

        if(!B.lock)c0.y += (homeY + Math.sin(B.t * .9) * 4 - c0.y) * (1 - Math.exp(-dt * 3));

        const look = Math.atan2(p.y - c0.y, p.x - c0.x);

        c0.look[0] += (Math.cos(look) - c0.look[0]) * dt * 5;
        c0.look[1] += (Math.sin(look) - c0.look[1]) * dt * 5;
        c0.tilt += (clamp((p.x - c0.x) / W() * .16, -.1, .1) + (B.over === "last" ? .16 : 0) + (B.calm && B.over !== "last" ? Math.sin(B.t * 40) * .05 : 0) + (B.reel || 0) - c0.tilt) * dt * (B.lock ? 11 : 5);
        c0.jaw += (Math.max(B.jawTo, B.over === "last" ? .7 : 0) - c0.jaw) * (1 - Math.exp(-dt * 7));
        c0.fire += (B.fireTo - c0.fire) * (1 - Math.exp(-dt * 5));
        c0.cage += (B.cageTo - c0.cage) * (1 - Math.exp(-dt * 4));
        c0.spread += (1 - c0.spread) * dt * 2;
        if(c0.dead <= 0)c0.eyes += ((B.over === "last" ? .35 : B.stare ? 1.6 : 1) - c0.eyes) * dt * 6;

        /* Keep Omega upright and centered; attacks move its hands, not a
           crooked body. The cinematic temporarily owns the pose instead. */
        if(c0.omega && !B.finale){
            c0.x = W() / 2;
            c0.y = c0.homeY;
            c0.look = [0, 0];
            c0.tilt = 0;
        }

        c0.hands.forEach((h, i) => {
            h.weak = Math.max(0, (h.weak || 0) - dt);

            if(h.free){
                const [hx, hy] = c0.home(h.side);
                const f = 1 - Math.exp(-dt * 4.5);

                h.x += (hx - h.x) * f;
                h.y += (hy - h.y) * f;
                h.want = Math.sin(B.t * 1.3 + i * 2) * .1;
            }

            h.rot += ((h.want || 0) - h.rot) * (1 - Math.exp(-dt * 10));
        });

        updateFinale(dt);
        c0.update(dt);

        /* ---------- рыцарь ---------- */

        p.body.x = p.x;
        p.body.y = p.y;
        p.body.lastX = p.x;
        p.body.angle = p.aim;
        p.body.face = Math.cos(p.aim) < 0 ? -1 : 1;
        p.body.hp = p.hp;
        p.body.mood.pant = p.hp <= 1 && !B.over ? 1 : 0;
        p.body.update(dt);
        p.body.lean = clamp(p.vx / 40, -4, 4);
        p.flap += dt * (7 + (p.vy < -20 ? 7 : 0) + (p.dash > 0 ? 10 : 0));
        p.swing = Math.max(0, p.swing - dt);
        p.wings = Math.min(1, p.wings + dt * 3);
        if(Math.random() < dt * 16)B.parts.push({x:p.x + (Math.random() - .5) * 44, y:p.y - 14, vx:0, vy:22, life:.7, max:.7, col:"#ffc85a", s:1, g:10});

        effects(dt);
        if(!B.over && !B.calm)hitTest();
    }

    function effects(dt){
        const p = B.p, w = W(), h = H();

        B.shake = Math.max(0, B.shake - dt * 3);
        B.red = Math.max(0, B.red - dt);
        B.white = Math.max(0, B.white - dt * 1.5);
        B.prism = Math.max(0, (B.prism || 0) - dt * 1.8);
        B.lag = Math.max(0, B.lag - dt);
        if(B.lag <= 0)B.shown += (B.hp - B.shown) * (1 - Math.exp(-dt * 5));
        B.tone += (clamp(B.phase, 0, HAS_OMEGA ? 3 : 2) - B.tone) * dt * 1.4;
        B.dawn += (B.dawnTo - B.dawn) * dt * .9;

        for(const s of B.shots){
            s.t += dt;
            s.life -= dt;
            if(s.grow)for(const k of ["vx", "vy"])if(Math.hypot(s.vx, s.vy) < s.max)s[k] *= 1 + s.grow * dt;
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.spin += dt * 7;

            if(s.x < -30 || s.x > w + 30 || s.y < -40 || s.y > h + 30)s.life = 0;
        }

        B.shots = B.shots.filter(s => s.life > 0);

        for(const m of B.marks){
            m.t += dt;
            if(m.t >= m.max && m.fire){
                m.fire(m);
                m.fire = null;
            }
        }

        B.marks = B.marks.filter(m => m.t < m.max);

        for(const v of B.rays){
            v.t += dt;

            const k = v.t - v.warn;

            v.on = k < 0 ? 0 : Math.min(1, k / .05) * clamp((v.life - k) / .1, 0, 1);

            if(v.follow && k < -.17 || k >= 0 && v.turn){
                const [ox, oy] = v.from(), g = angleTo(ox, oy) + (k < 0 ? v.bias || 0 : 0), d = Math.atan2(Math.sin(g - v.a), Math.cos(g - v.a));

                v.a += k < 0 ? d * Math.min(1, dt * 14) : clamp(d, -v.turn * dt, v.turn * dt);
            }

            if(k >= 0 && !v.fired){
                v.fired = true;
                shakeBy(.55);
                snd("laser", {vol:.6, gap:.05});
            }
        }

        B.rays = B.rays.filter(v => v.t < v.warn + v.life);

        for(const o of B.roots){
            o.t += dt;

            const k = o.t - o.warn;

            o.up = k <= 0 ? 0 : k < .16 ? soft(k / .16) : k < .85 ? 1 : 1 - soft((k - .85) / .35);

            if(k > 0 && !o.hit){
                o.hit = true;
                shakeBy(.8);
                spark(o.x, h - 14, 14, "#8a5ac0", 1.2, 90);
                snd("rip", {vol:.6});
            }
        }

        B.roots = B.roots.filter(o => o.t < o.warn + 1.2);

        if(B.beam){
            B.beam.t += dt;
            B.beam.w = Math.min(1, B.beam.t / .14) * clamp((B.beam.life - B.beam.t) / .2, 0, 1);
            if(Math.random() < dt * 60)spark(B.c.x + (Math.random() - .5) * 30, h - 8, 2, "#ffb05a", 1, 60);
        }

        for(const v of B.waves){
            v.t += dt;
            v.cd -= dt;
            v.x += Math.cos(v.a) * 330 * dt;
            v.y += Math.sin(v.a) * 330 * dt;

            for(const s of B.shots)if(s.type !== "fang" && Math.hypot(s.x - v.x, s.y - v.y) < 17){
                s.life = 0;
                spark(s.x, s.y, 4, "#ffe9b0", .7);
            }

            if(v.cd <= 0 && v.hits < 2 && strike(v.x, v.y, 10, 1.15)){
                v.hits++;
                v.cd = .09;
            }

            if(v.t > 1.3 || v.hits >= 2)v.t = 9;
        }

        B.waves = B.waves.filter(v => v.t < 9);

        for(const s of B.parts){
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy += (s.g || 0) * dt;
            s.life -= dt;
        }

        B.parts = B.parts.filter(s => s.life > 0);
        if(B.parts.length > 420)B.parts.splice(0, B.parts.length - 420);

        for(const s of B.rings)s.t += dt;

        B.rings = B.rings.filter(s => s.t < s.max);

        for(const s of B.chunks){
            s.x += s.vx * dt;
            s.y += s.vy * dt;
            s.vy += 210 * dt;
            s.r += s.vr * dt;
        }

        B.chunks = B.chunks.filter(s => s.y < h + 30);

        for(const m of B.motes){
            m.t += dt;

            const k = clamp((m.t - .3) * 5, 0, 12);

            m.vx += (p.x - m.x) * k * dt * 8 - m.vx * dt * 2;
            m.vy += (p.y - 13 - m.y) * k * dt * 8 - m.vy * dt * 2;
            m.x += m.vx * dt;
            m.y += m.vy * dt;

            if(m.t > .4 && Math.hypot(p.x - m.x, p.y - 13 - m.y) < 14 || m.t > 2.4){
                m.t = 9;
                spark(p.x, p.y - 13, 3, "#ffe08a", .6);
            }
        }

        B.motes = B.motes.filter(m => m.t < 9);

        if(B.title){
            B.title.t += dt;
            if(B.title.t > B.title.max)B.title = null;
        }

        B.hint = Math.max(0, B.hint - dt);
    }

    /* ============================================================
       РИСУНОК
       ============================================================ */

    function backdrop(q, w, h){
        const t = B.t;

        q.drawImage(sky("void", w, h), 0, 0);

        if(B.tone > .02){
            q.globalAlpha = clamp(B.tone / 1.6, 0, 1);
            q.drawImage(sky("blood", w, h), 0, 0);
            q.globalAlpha = 1;
        }

        if(B.dawn > .01){
            q.globalAlpha = clamp(B.dawn, 0, 1);
            q.drawImage(sky("dawn", w, h), 0, 0);
            q.globalAlpha = 1;
        }

        /* затмение за спиной */
        const cx = mix(w / 2, B.c.x, .3), cy = 74 + (B.dawn > .01 ? 0 : 0), d = 1 - B.dawn;

        if(d > .02){
            q.globalAlpha = d;
            glow(q, cx, cy, 170, B.phase > 1 ? "#ff5a2c" : B.phase ? "#e0406a" : "#8a3ae0", .5 + B.c.beat * .14);

            for(let i = 0; i < 48; i++){
                const a = i / 48 * TAU + t * .03, l = 92 + hash(i, 5) * 34 + Math.sin(t * 2 + i) * 5;

                q.globalAlpha = d * (.18 + hash(i, 6) * .22);

                for(let r = 84; r < l; r += 3)px(q, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2, 2, B.phase > 1 ? "#ffb45a" : "#c88aff");
            }

            q.globalAlpha = d;
            disc(q, cx, cy, 85, B.phase > 1 ? "#ffb45a" : "#b47af0");
            disc(q, cx, cy, 83, "#07040f");
            q.globalAlpha = 1;
        }

        /* мерцание */
        for(let i = 0; i < 26; i++){
            const k = Math.sin(t * (1 + hash(i, 3) * 3) + i * 2);

            if(k < .3)continue;

            px(q, hash(i, 1) * w, hash(i, 2) * h * .8, 1, 1, "#ffffff");
        }

        /* обломки замка медленно плывут в воздухе */
        for(let i = 0; i < 13; i++){
            const far = hash(i, 9) > .5;
            const x = ((hash(i, 21) * (w + 80) + t * (far ? 3 : 7) * (i % 2 ? 1 : -1)) % (w + 80) + w + 80) % (w + 80) - 40;
            const y = 60 + hash(i, 22) * (h - 110) + Math.sin(t * .5 + i) * 5, s = (far ? 4 : 8) + hash(i, 23) * 8;

            q.save();
            q.translate(Math.round(x), Math.round(y));
            q.rotate(hash(i, 24) * 6 + t * .12 * (i % 2 ? 1 : -1));
            q.globalAlpha = .7;
            px(q, -s / 2 - 1, -s / 3 - 1, s + 2, s * .66 + 2, "#0c0618");
            px(q, -s / 2, -s / 3, s, s * .66, far ? "#2a1c44" : "#43335e");
            px(q, -s / 2, -s / 3, s, 1, far ? "#3c2a5c" : "#7a6698");
            if(!far)px(q, -s / 2 + 2, 0, s - 4, 1, "#2a1c44");
            q.restore();
        }

        const A = B.dawn > .5 ? ["#d8788a", "#b45a80", "#f0a08a"] : B.phase > 1 ? ["#5a1a34", "#40122c", "#7a2a3c"] : ["#3a1f5c", "#2a1648", "#4a2a6c"];

        clouds(q, t * 9, h - 74, w, A, 3, 90);
    }

    function front(q, w, h){
        const A = B.dawn > .5 ? ["#ffb48a", "#e88a80", "#ffd8a0"] : B.phase > 1 ? ["#8a2c3c", "#5c1a34", "#b0442c"] : ["#54307e", "#3c2060", "#6a4094"];

        clouds(q, t0() * 26 + 90, h - 40, w, A, 8, 60);
    }

    const t0 = () => B.t;

    function drawMarks(q, w, h){
        for(const m of B.marks){
            const k = m.t / m.max, on = Math.floor(m.t * (8 + k * 14)) % 2;

            if(m.type === "column" || m.type === "thin"){
                const ww = m.w * (m.type === "thin" ? 1 : .55 + .45 * k);

                q.globalAlpha = .1 + k * .2;
                px(q, m.x - ww / 2, 0, ww, h, "#ff4a6a");
                q.globalAlpha = on ? .9 : .4;

                for(let y = (m.t * 90) % 12 - 12; y < h; y += 12){
                    px(q, m.x - ww / 2, y, 1, 7, "#ff9aa8");
                    px(q, m.x + ww / 2 - 1, y, 1, 7, "#ff9aa8");
                }
            }else if(m.type === "row"){
                const hh = m.h * (.55 + .45 * k);

                q.globalAlpha = .1 + k * .2;
                px(q, 0, m.y - hh / 2, w, hh, "#ff4a6a");
                q.globalAlpha = on ? .9 : .4;

                for(let x = (m.t * 130 * (m.side < 0 || !m.side ? 1 : -1)) % 14 - 14; x < w; x += 14){
                    px(q, x, m.y - hh / 2, 8, 1, "#ff9aa8");
                    px(q, x, m.y + hh / 2 - 1, 8, 1, "#ff9aa8");
                }
            }else if(m.type === "line"){
                /* направление прямого удара */
                const ww = m.w * (.4 + .6 * k), c0 = Math.cos(m.a), s0 = Math.sin(m.a);

                for(let i = 18; i < m.len + 40; i += 5)for(const s of [-1, 1]){
                    const f = (i - m.t * 160) % 20;

                    q.globalAlpha = (f + 20) % 20 < 11 ? on ? .95 : .45 : .12;
                    px(q, m.x + c0 * i - s0 * s * ww / 2, m.y + s0 * i + c0 * s * ww / 2, 2, 2, "#ff9aa8");
                }

                q.globalAlpha = .1 + k * .2;
                q.save();
                q.translate(Math.round(m.x), Math.round(m.y));
                q.rotate(m.a);
                px(q, 14, -ww / 2, m.len + 26, ww, "#ff4a6a");
                q.restore();
            }else if(m.type === "coil"){
                /* кольцо воя: граница видна сразу, наполнение — это время до удара */
                const [x, y] = coilCenter(), coil = coilRadius(), n = 72;

                q.globalAlpha = .1 + k * .16;
                q.fillStyle = "#ff4a9a";
                q.beginPath();
                q.ellipse(x, y, coil * 1.1 * k, coil * k, 0, 0, TAU);
                q.fill();

                for(let i = 0; i < n; i++){
                    const a = i / n * TAU + m.t * 1.6;

                    q.globalAlpha = i % 3 ? on ? .95 : .5 : .15;
                    px(q, x + Math.cos(a) * coil * 1.1, y + Math.sin(a) * coil, 2, 2, "#ffb0d8");
                }
            }else if(m.type === "beam"){
                const u = bossScale(), x = B.c.x, y = B.c.y + 52 * u, half = 19 * u;

                q.globalAlpha = .12 + k * .22;
                px(q, x - half, y, half * 2, h - y, "#ff7a3a");
                q.globalAlpha = on ? .9 : .4;

                for(let v = y + (m.t * 90) % 12; v < h; v += 12){
                    px(q, x - half, v, 1, 7, "#ffc08a");
                    px(q, x + half - 1, v, 1, 7, "#ffc08a");
                }

                q.globalAlpha = 1;

                for(let i = 0; i < 16; i++){
                    const u = 1 - (m.t * 1.7 + hash(i, 2)) % 1, a = hash(i, 4) * TAU;

                    px(q, x + Math.cos(a) * u * 60, y + Math.sin(a) * u * 44, 2, 2, i % 2 ? "#ffd060" : "#ff7a3a");
                }
            }
        }

        q.globalAlpha = 1;
    }

    function drawBeam(q, w, h){
        if(!B.beam)return;

        const scale = bossScale(), x = B.c.x - B.c.tilt * 20 * scale, y = B.c.y + (B.c.omega ? 51 : 50) * scale, k = B.beam.w, t = B.t;

        for(const [ww, col] of [[27, "#7a1c1c"], [23, "#e0481c"], [18, "#ff9a3c"], [12, "#ffe08a"], [6, "#ffffff"]]){
            for(let v = y; v < h; v += 3){
                const n = Math.sin(v * .11 - t * 34) * 2.2 + Math.sin(v * .29 - t * 21) * 1.4;
                const open = Math.min(1, (v - y) / 26 + .45);
                const u = (ww * scale * open + n * scale) * k;

                if(u > .4)px(q, x - u, v, u * 2, 3, col);
            }
        }

        glow(q, x, y + 60 * scale, 90 * scale, "#ff8a3c", .5 * k, .8, 1.6);
        glow(q, x, h - 6, 70 * scale, "#ffd060", .7 * k);
    }

    const BEAMS = [
        [[1, "#5c1024"], [.78, "#e0304a"], [.52, "#ff8a5c"], [.26, "#ffffff"]],
        [[1, "#2a0f5c"], [.78, "#8a3ae0"], [.52, "#d89aff"], [.26, "#ffffff"]]
    ];

    /* луч: до выстрела — дрожащая нить, потом столб света; пиксельный под любым углом */
    function drawRay(q, v){
        const [x, y] = v.from(), c0 = Math.cos(v.a), s0 = Math.sin(v.a), far = v.len || 760, tone = BEAMS[v.col] || BEAMS[0];

        if(!(v.on > 0)){
            if(v.t >= v.warn)return;

            const k = v.t / v.warn;

            q.globalAlpha = .35 + k * .6;

            for(let i = 6; i < far; i += 6){
                if((i + Math.floor(B.t * 90)) % 18 < 5 && k < .75)continue;
                px(q, x + c0 * i, y + s0 * i, k > .75 && Math.floor(B.t * 30) % 2 ? 2 : 1, 1, k > .75 ? "#ffffff" : v.col ? "#d89aff" : "#ff6a7a");
            }

            q.globalAlpha = 1;
            glow(q, x, y, 8 + k * 14, v.col ? "#c88aff" : "#ff5a6a", .4 + k * .5);

            return;
        }

        const w = v.w * 2 * v.on;

        for(const [k, col] of tone){
            q.fillStyle = col;

            for(let i = 0; i < far; i += 3){
                const n = Math.max(1, Math.round(w * k * (1 + Math.sin(i * .16 - B.t * 40) * .13) * Math.min(1, .5 + i / 30)));

                q.fillRect(Math.round(x + c0 * i - n / 2), Math.round(y + s0 * i - n / 2), n, n);
            }
        }

        glow(q, x, y, 34, v.col ? "#c88aff" : "#ff7a5c", .8 * v.on);
    }

    function drawKnight(q){
        const p = B.p;

        if(B.under)B.under(q);
        if(p.hide)return;

        if(B.over === "fall"){
            q.save();
            q.translate(Math.round(p.x), Math.round(p.y - 12));
            q.rotate(B.fallT * 2.2);
            p.body.draw(q, 0, 12);
            q.restore();

            if(p.wings > 0)Wings.draw(q, "sun", p.x, p.y - 15, {open:p.wings, flap:p.flap, alpha:p.wings});

            return;
        }

        const blink = p.inv > 0 && p.inv < 2.4 && Math.floor(B.t * 16) % 2 && B.over !== "last";

        glow(q, p.x, p.y - 14, 40, "#ffb84a", .42 + (p.ult >= 100 ? .25 + Math.sin(B.t * 8) * .12 : 0));

        const stunned = B.stun > 0;
        const hover = Math.sin(p.flap) * (stunned ? .45 : 1.6);

        /* в сцене поединка рыцаря крутит от ударов */
        q.save();

        if(p.roll){
            q.translate(Math.round(p.x), Math.round(p.y - 12));
            q.rotate(p.roll);
            q.translate(-Math.round(p.x), -Math.round(p.y - 12));
        }

        q.save();
        q.translate(0, Math.round(hover));
        if(blink)q.globalAlpha = .45;
        Wings.draw(q, "sun", p.x, p.y - 15, {open:stunned ? p.wings * .35 : p.wings, flap:stunned ? 0 : p.flap});
        q.restore();
        p.body.inv = 0;
        p.body.aloft = true;

        if(!blink)p.body.draw(q, p.x, p.y + Math.round(hover));
        q.restore();

        if(stunned){
            q.save();
            for(let i = 0; i < 3; i++){
                const a = B.t * 5 + i * TAU / 3;
                const x = Math.round(p.x + Math.cos(a) * 19), y = Math.round(p.y - 43 + Math.sin(a) * 5);
                const col = i % 2 ? "#fffbd0" : "#ffd84a";

                px(q, x - 2, y, 5, 2, col);
                px(q, x, y - 2, 2, 5, col);
            }
            q.restore();
        }

        /* дуга клинка */
        if(p.swing > 0){
            const k = 1 - p.swing / .2, s = p.count % 2 ? 1 : -1;
            const x = p.x, y = p.y - 13;

            for(let i = 0; i < 34; i++){
                const u = i / 33;

                if(u > k * 1.5 || u < k * 1.5 - .75)continue;

                const a = p.swingA + s * (u - .5) * 2.5, r = 33 + Math.sin(u * Math.PI) * 6;
                const f = 1 - Math.abs(k * 1.5 - .3 - u);

                for(let j = 0; j < 9 * f; j++)px(q, x + Math.cos(a) * (r - j), y + Math.sin(a) * (r - j), 2, 2, j < 2 ? "#ffffff" : j < 5 ? "#ffe9a0" : "#ff9a3c");
            }
        }
    }

    function drawShots(q){
        const A = arts();

        for(const s of B.shots){
            const img = A[s.type];

            q.save();
            q.translate(Math.round(s.x), Math.round(s.y));

            if(s.type === "bone")q.rotate(s.spin);
            else if(s.type === "star" || s.type === "sun")q.rotate(Math.round(s.spin / .39) * .39);

            q.drawImage(img, -(img.width >> 1), -(img.height >> 1));
            q.restore();
        }

        for(const v of B.waves){
            const f = clamp(v.t / .1, .4, 1);

            for(let i = -14; i <= 14; i++){
                const u = i / 14, a = v.a + u * 1.05, r = 19 * f, w = 6 * (1 - u * u) + 1;
                const x = v.x - Math.cos(v.a) * 14 * f, y = v.y - Math.sin(v.a) * 14 * f;

                for(let j = 0; j < w; j++)px(q, x + Math.cos(a) * (r - j), y + Math.sin(a) * (r - j), 2, 2, j < 1.5 ? "#ffffff" : j < 3.5 ? "#ffe08a" : "#ff8a2c");
            }
        }
    }

    function text(q, s, x, y, size, col, align, font){
        q.font = "bold " + size + "px " + (font || "monospace");
        q.textAlign = align || "center";
        q.textBaseline = "middle";
        q.fillStyle = "#07040f";

        /* пока надпись проявляется, контур не должен опережать буквы */
        const al = q.globalAlpha;

        q.globalAlpha = al * al * al;

        for(const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]])q.fillText(s, Math.round(x) + a, Math.round(y) + b);

        q.globalAlpha = al;
        q.fillStyle = col;
        q.fillText(s, Math.round(x), Math.round(y));
    }

    function hud(q, w, h){
        const p = B.p, A = arts();

        if(B.over === "last" || B.lock)return;

        for(let i = 0; i < p.max; i++){
            const low = p.hp <= 1 && i === 0 ? Math.round(Math.abs(Math.sin(B.t * 7))) : 0;

            q.drawImage(i < p.hp ? A.heart : A.hollow, 8 + (i % 10) * 11, 8 + Math.floor(i / 10) * 10 - low);
        }

        /* заряд солнца */
        const y = 22 + Math.floor((p.max - 1) / 10) * 10, full = p.ult >= 100;

        px(q, 9, y, 66, 6, "#07040f");
        px(q, 10, y + 1, 64, 4, "#2c1a3c");
        px(q, 10, y + 1, 64 * p.ult / 100, 4, full && Math.floor(B.t * 8) % 2 ? "#ffffff" : "#ffb03a");
        px(q, 10, y + 1, 64 * p.ult / 100, 1, "#ffe9a0");

        if(full)text(q, "R", 83, y + 3, 8, "#ffe08a");

        /* босс: полоса показывает здоровья текущей фазы, а не остаток
           общего прогресса. Так четвёртая фаза не выглядит пустой. */
        const bw = Math.min(300, w - 150), bx = Math.round((w - bw) / 2), by = h - 17;
        const top = LIMIT[B.phase], floor = LIMIT[B.phase + 1] || 0;
        const span = Math.max(.0001, top - floor);
        const hp = clamp((B.hp - floor) / span, 0, 1);
        const shown = clamp((B.shown - floor) / span, 0, 1);
        const phases = HAS_OMEGA ? 4 : 3;
        const omega = HAS_OMEGA && B.phase === 3;
        const colors = ["#a044e0", "#e0406a", "#ff8a2c", "#d84aff"];
        const lights = ["#dca0ff", "#ffa0b4", "#ffe08a", "#f0b0ff"];

        text(q, omega ? "ОМЕГА · ЧЕТВЁРТАЯ ФАЗА" : `ПОЖИРАТЕЛЬ ЗВЁЗД · ФАЗА ${B.phase + 1}/${phases}`, w / 2, by - 7, 8, omega ? "#f0b0ff" : "#e8d4ff");
        px(q, bx - 2, by - 1, bw + 4, 9, "#07040f");
        px(q, bx - 1, by, bw + 2, 7, "#8a6ab0");
        px(q, bx, by + 1, bw, 5, "#1c0f2e");
        px(q, bx, by + 1, bw * shown, 5, "#fff0d0");
        px(q, bx, by + 1, bw * hp, 5, colors[B.phase] || colors[2]);
        px(q, bx, by + 1, bw * hp, 1, lights[B.phase] || lights[2]);

        for(let i = 0; i < phases; i++)px(q, bx + i * 14, by + 8, 10, 2, i === B.phase ? "#fff0d0" : i < B.phase ? "#8a6ab0" : "#2c1a3c");

        if(omega && B.omegaMechanic){
            const m = B.omegaMechanic;
            const label = m.pulse > 0 ? "ПЕРЕГРУЗКА — УДАРЬ В СЕРДЦЕ" : `ИММУНИТЕТ · ДУШИ ${m.charge}/${m.required}`;

            text(q, label, w / 2, by - 24, 8, m.pulse > 0 ? "#fffbd0" : "#bff4ff");
            for(let i = 0; i < m.required; i++)px(q, w / 2 - m.required * 5 + i * 10, by - 14, 7, 2, i < m.charge ? "#ffd84a" : "#493558");
        }

        if(B.hint > 0){
            q.globalAlpha = clamp(B.hint, 0, 1) * clamp((9 - B.hint) * 2, 0, 1);
            text(q, "WASD — ПОЛЁТ    ЛКМ — МЕЧ    ПКМ — ВОЛНА    ПРОБЕЛ — РЫВОК    R — ВЗРЫВ", w / 2, h - 40, 8, "#fff0c8");
            q.globalAlpha = 1;
        }
    }

    function drawTitle(q, w, h){
        if(!B.title)return;

        const m = B.title, k = soft(m.t / .3) * clamp((m.max - m.t) / .4, 0, 1);

        q.globalAlpha = k * .55;
        px(q, 0, h * .5 - 26, w, 52, "#07040f");
        q.globalAlpha = k;
        text(q, m.a, w / 2 - (1 - k) * 30, h * .5 - 6, 24, "#ffe9b0", "center", "Georgia,serif");
        text(q, m.b, w / 2 + (1 - k) * 30, h * .5 + 15, 9, "#d8a0ff");
        px(q, w / 2 - 110 * k, h * .5 + 6, 220 * k, 1, "#c88aff");
        q.globalAlpha = 1;
    }

    function drawPeakBackdrop(q, w, h){
        const g = q.createLinearGradient(0, 0, 0, h);

        g.addColorStop(0, "#000000");
        g.addColorStop(.46, "#000000");
        g.addColorStop(.72, "#08040f");
        g.addColorStop(.9, "#030208");
        g.addColorStop(1, "#000000");
        q.fillStyle = g;
        q.fillRect(0, 0, w, h);
    }

    function drawPrismFlash(q, w, h){
        /* The prism is a merger effect, not a permanent Omega skin. */
        if(!B.finale || B.finale.step !== 3)return;
        const k = clamp(B.prism || 0, 0, 1);

        if(k <= .01)return;
        q.save();
        q.globalCompositeOperation = "lighter";
        q.globalAlpha = k * .22;
        const colors = ["#ff4a8a", "#ffd84a", "#4affc8", "#4aa8ff", "#b64cff"];

        for(let i = 0; i < 15; i++){
            q.fillStyle = colors[i % colors.length];
            q.fillRect(i * w / 15, 0, w / 15 + 1, h);
        }
        q.restore();
    }

    function drawCinematicEffects(q){
        for(const s of B.rings){
            const k = s.t / s.max, r = s.r * (1 - (1 - k) ** 3), n = Math.max(12, Math.round(r * 1.7));

            q.globalAlpha = 1 - k;
            for(let i = 0; i < n; i++){
                const a = i / n * TAU;

                px(q, s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, 3 - k * 2, 3 - k * 2, s.col);
            }
        }
        q.globalAlpha = 1;
        for(const s of B.chunks){
            q.save();
            q.translate(Math.round(s.x), Math.round(s.y));
            q.rotate(s.r);
            px(q, -s.s / 2 - 1, -s.s / 2 - 1, s.s + 2, s.s + 2, "#1d1234");
            px(q, -s.s / 2, -s.s / 2, s.s, s.s, "#d6cce6");
            px(q, -s.s / 2, -s.s / 2, s.s, 1, "#ffffff");
            q.restore();
        }
        for(const s of B.parts){
            q.globalAlpha = clamp(s.life / s.max * 1.6, 0, 1);
            px(q, s.x, s.y, s.s, s.s, s.col);
        }
        q.globalAlpha = 1;
    }

    function draw(q){
        const w = W(), h = H(), c0 = B.c, t = B.t;

        /* Every transformation/victory frame uses the same dark stage. */
        if(B.finale || B.victoryScene){
            drawPeakBackdrop(q, w, h);
            q.save();
            q.imageSmoothingEnabled = false;
            if(B.shake > 0)q.translate(Math.round(Math.sin(t * 73) * B.shake * 4), Math.round(Math.sin(t * 59) * B.shake * 4));
            if(B.finale)drawFinale(q, "spirits");
            if(B.finale && B.finale.step === 4 && Omega && Omega.absolutePeak){
                const core = Omega.absolutePeak(q, c0, glow);

                if(core)B.finale.core = core;
            }else c0.draw(q, glow);
            if(B.finale)drawFinale(q, "heart");
            drawKnight(q);
            drawCinematicEffects(q);
            q.restore();
            drawPrismFlash(q, w, h);
            return;
        }

        q.save();

        if(B.shake > 0)q.translate(Math.round(Math.sin(t * 73) * B.shake * 4), Math.round(Math.sin(t * 59) * B.shake * 3));

        backdrop(q, w, h);

        /* щупальца — позади всего, растут из облаков */
        for(let i = 0; i < 6; i++){
            if(B.dawn > .4)break;

            tentacle(q, {x:w * (i + .5) / 6, y:h + 8, a:-1.57 + (i - 2.5) * .12, length:74 + hash(i, 7) * 46, width:7, grow:1 - B.dawn * 2.4, t, seed:i * 2, curl:i % 2 ? 1 : -1, wave:.13, skin:B.phase > 1 ? "hot" : "far", speed:1.3});
        }

        c0.draw(q, glow);
        drawFinale(q);

        /* оглушённая рука — бей сюда */
        c0.hands.forEach((s, i) => {
            if(!(s.weak > 0) || c0.dead > 0)return;

            const [x, y] = handAt(i);

            for(let k = 0; k < 3; k++){
                const a = t * 5 + k * 2.1;

                q.drawImage(arts().sun, Math.round(x + Math.cos(a) * 25 - 8), Math.round(y - 20 + Math.sin(a) * 6 - 8));
            }
        });

        drawMarks(q, w, h);
        drawBeam(q, w, h);
        for(const v of B.rays)drawRay(q, v);

        for(const o of B.roots){
            if(o.t < o.warn){
                const k = o.t / o.warn;

                q.globalAlpha = .12 + k * .2;
                px(q, o.x - 13, o.top, 26, h - o.top, "#c04aff");
                q.globalAlpha = Math.floor(o.t * 14) % 2 ? .9 : .4;
                for(let y = o.top; y < h; y += 10)for(const s of [-13, 12])px(q, o.x + s, y, 1, 6, "#e0a0ff");
                q.globalAlpha = 1;
                disc(q, o.x, h - 8, 6 + k * 8, "#2a1450");
                continue;
            }

            tentacle(q, {x:o.x, y:h + 14, a:-1.57, length:(h - o.top) * 1.08, width:14, grow:o.up, t, seed:o.seed, curl:o.side * .5, wave:.05, speed:5, skin:B.phase > 1 ? "hot" : "void"});
        }

        for(const s of B.chunks){
            q.save();
            q.translate(Math.round(s.x), Math.round(s.y));
            q.rotate(s.r);
            px(q, -s.s / 2 - 1, -s.s / 2 - 1, s.s + 2, s.s + 2, "#1d1234");
            px(q, -s.s / 2, -s.s / 2, s.s, s.s, "#d6cce6");
            px(q, -s.s / 2, -s.s / 2, s.s, 1, "#ffffff");
            q.restore();
        }

        drawKnight(q);
        if(B.above)B.above(q);
        drawShots(q);

        for(const m of B.motes){
            px(q, m.x - 1, m.y - 1, 3, 3, "#ffb03a");
            px(q, m.x, m.y, 1, 1, "#ffffff");
        }

        for(const s of B.parts){
            q.globalAlpha = clamp(s.life / s.max * 1.6, 0, 1);
            px(q, s.x, s.y, s.s, s.s, s.col);
        }

        for(const s of B.rings){
            const k = s.t / s.max, r = s.r * (1 - (1 - k) ** 3), n = Math.max(12, Math.round(r * 1.7));

            q.globalAlpha = 1 - k;

            for(let i = 0; i < n; i++){
                const a = i / n * TAU;

                px(q, s.x + Math.cos(a) * r, s.y + Math.sin(a) * r, 3 - k * 2, 3 - k * 2, s.col);
            }
        }

        q.globalAlpha = 1;
        front(q, w, h);
        q.restore();

        if(B.red > 0){
            q.globalAlpha = B.red;
            for(let i = 0; i < 12; i++){
                px(q, i * 2, 0, 2, h, "#ff2c4a" + ["b0", "98", "80", "68", "50", "40", "30", "24", "1a", "12", "0c", "08"][i]);
                px(q, w - 2 - i * 2, 0, 2, h, "#ff2c4a" + ["b0", "98", "80", "68", "50", "40", "30", "24", "1a", "12", "0c", "08"][i]);
            }
            q.globalAlpha = 1;
        }

        hud(q, w, h);
        drawTitle(q, w, h);

        if(B.immuneText){
            const f = B.immuneText, k = clamp(f.t / f.max, 0, 1);

            q.globalAlpha = 1 - k;
            text(q, f.text, f.x, f.y - 18 - k * 20, 12, "#bff4ff");
            q.globalAlpha = 1;
        }

        if(B.over === "fall"){
            const k = soft((B.fallT - .5) / .9);

            q.globalAlpha = k * .86;
            px(q, 0, 0, w, h, "#07040f");
            q.globalAlpha = k;

            const [x, y] = [w / 2, h / 2 - 34], b = 1 + Math.pow(Math.max(0, Math.sin(B.fallT * 5)), 6) * .4;

            glow(q, x, y, 44 * b, "#ff9a3c", .8);
            disc(q, x, y, 7 * b, "#ffd45a");
            disc(q, x - 1, y - 1, 5 * b, "#fffbe0");
            text(q, "СОЛНЦЕ ЕЩЁ БЬЁТСЯ", w / 2, h / 2 + 6, 20, "#ffe9b0", "center", "Georgia,serif");
            if(B.fallT > 1.3)text(q, "ЛКМ — ПОДНЯТЬСЯ", w / 2, h / 2 + 30, 9, Math.floor(B.fallT * 4) % 2 ? "#ffffff" : "#d8a0ff");
            q.globalAlpha = 1;
        }

        if(B.white > 0){
            q.globalAlpha = Math.min(1, B.white);
            px(q, 0, 0, w, h, "#fffaf0");
            q.globalAlpha = 1;
        }

        if(B.pause){
            q.globalAlpha = .72;
            px(q, 0, 0, w, h, "#07040f");
            q.globalAlpha = 1;
            text(q, "ПАУЗА", w / 2, h / 2 - 22, 22, "#ffe9b0", "center", "Georgia,serif");
            text(q, "ESC — ПРОДОЛЖИТЬ БОЙ", w / 2, h / 2 + 6, 9, "#ffffff");
            text(q, "M — ВЫЙТИ В МЕНЮ", w / 2, h / 2 + 22, 9, "#b89ad8");
        }
    }

    /* ---------- управление ---------- */

    function key(code, down, repeat){
        if(!down)return false;

        if(B.pause){
            if(code === "KeyM" && B.quit)B.quit();
            else if(code === "Escape" || code === "Enter" || code === "Mouse0")B.pause = false;

            return true;
        }

        if(repeat)return true;

        if(code === "Escape"){
            if(B.over !== "last" && !B.lock)B.pause = true;

            return true;
        }

        if(B.over === "fall"){
            if(B.fallT > 1.3 && (code === "Mouse0" || code === "Space" || code === "Enter"))rise();

            return true;
        }

        if(code === "Space" || code === "ShiftLeft")B.p.dashAsk = .16;
        if(code === "KeyR" || code === "KeyE")nova();

        return true;
    }

    /* o: {max — здоровье босса, hp/heart — рыцарь, sword, quit()} */
    function create(o){
        const w = VW, h = VH;
        const body = new mood.Puppet(w / 2, h - 60, {sword:o.sword || 0, hp:o.hearts, max:o.hearts});

        body.aloft = true;
        T.held.clear();

        B = {
            t:0, max:o.max || 1000, quit:o.quit,
            c:new Col.Colossus(w, h), omega:null, souls:[], soulReveal:0,
            p:{x:w / 2, y:h - 60, vx:0, vy:0, hp:o.hearts, max:o.hearts, inv:1.5, dash:0, dashCD:0, dashAsk:0, dashA:0, aim:-1.57, cut:0, wave:0, ult:0, swing:0, swingA:0, count:0, wings:1, flap:0, body},
            hp:1, shown:1, lag:0, phase:0, tone:0, move:0, think:null, also:null, second:null,
            shots:[], marks:[], rays:[], roots:[], waves:[], parts:[], rings:[], chunks:[], motes:[], beam:null,
            jawTo:0, fireTo:0, cageTo:0, stare:0, track:16,
            shake:0, red:0, white:1, prism:0, stop:0, slow:0, dawn:0, dawnTo:0,
            victoryScene:false, omegaMechanic:null, omegaStorm:false, immuneFlash:0, immuneText:null, stun:0,
            title:{t:0, max:3.2, a:"ПОЖИРАТЕЛЬ ЗВЁЗД", b:"истинный облик"}, hint:9,
            checkpoint:{phase:0, hp:1}, falls:0, lost:0, over:"", calm:false, turn:false
        };

        prepareHands(B.c);

        B.think = run(brain());
        T.music = "final";

        return B;
    }

    window.ArtsBackSkyBattle = {
        version:"0.28",
        create, update, draw, key, backdrop, front, text, spark, ring, shakeBy, move, take, give, handAt, ray, drawRay, socket, snd, shoot, debris:shootDebris,
        end(){
            B = null;
            T.music = "";
        },
        get state(){ return B; },
        attacks:{slam, sweep, clap, fingers, rings, beam, rain, roots, grab, sun, jab, flurry, lasers, lattice},
        run
    };
})();
