/* ============================================================
   КИНЕМАТИЧЕСКИЕ ТЕСТЫ (без браузера, на моках canvas)
   ------------------------------------------------------------------
   node tools/test-cinematics.cjs

   Покрывает три системы финала:
     1) Theatre   — пропуск по ESC, ускорение до выбора, леттербокс,
                    титульные карточки, слоу-мо.
     2) SkyBattle — переходы между тремя фазами босса и финальный удар:
                    длительность, титулы, леттербокс, пропуск по ESC
                    с сохранением фазы/чекпоинта/лечения, пауза и M.
     3) FinalBattle — полный прогон катсцены после победы в небе:
                    все этапы по порядку, QTE (тап/последовательность/
                    удержание), заморозки и толчки камеры, выход в road.
   Выход ≠ 0, если хоть одна проверка упала.
   ============================================================ */

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const soft = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
const DT = 1 / 60;

let failed = 0;

function check(name, cond){
    console.log((cond ? "[OK] " : "[FAIL] ") + name);
    if(!cond)failed++;
}

/* ---------- моки холста ---------- */

function makeCtx(){
    const base = {measureText:s => ({width:String(s).length * 6}), canvas:null};

    return new Proxy(base, {
        get(t, p){ return p in t ? t[p] : () => {}; },
        set(t, p, v){ t[p] = v; return true; }
    });
}

function makeCanvas(){
    return {
        width:640, height:360, _listeners:{}, _ctx:null,
        getContext(){
            if(!this._ctx){ this._ctx = makeCtx(); this._ctx.canvas = this; }
            return this._ctx;
        },
        addEventListener(type, fn){ (this._listeners[type] = this._listeners[type] || []).push(fn); },
        getBoundingClientRect(){ return {left:0, top:0, width:640, height:360}; }
    };
}

/* ============================================================
   1) THEATRE
   ============================================================ */

function testTheatre(){
    console.log("\n== THEATRE ==");

    const handlers = {keydown:[], keyup:[]};
    const sb = {
        console, VW:640, VH:360, HD:1,
        mode:"play", panel:"", visualTime:0,
        sound:() => {}, clearInput:() => {},
        realmFrame07:function(){}, castleKey08:function(){ return false; },
        document:{
            createElement:() => makeCanvas(),
            head:{appendChild(){}},
            body:{classList:{add(){}, remove(){}}},
            getElementById:() => ({classList:{add(){}}})
        },
        addEventListener:(t, fn) => { (handlers[t] = handlers[t] || []).push(fn); },
        removeEventListener:() => {}
    };

    sb.window = sb;
    sb.globalThis = sb;
    sb.canvas = makeCanvas();
    sb.c = sb.canvas.getContext();
    sb.mouse = {x:0, y:0};

    vm.createContext(sb);
    vm.runInContext(read("engine/story/Theatre.js"), sb, {filename:"Theatre.js"});

    const T = sb.ArtsBackTheatre;
    check("Theatre загрузился", Boolean(T));
    if(!T)return;

    const frames = n => { for(let i = 0; i < n; i++)sb.realmFrame07(DT); };
    const keydown = code => {
        const e = {code, repeat:false, preventDefault(){}, stopImmediatePropagation(){}};

        for(const fn of handlers.keydown)fn(e);
    };
    const keyup = code => { for(const fn of handlers.keyup)fn({code, repeat:false}); };
    const esc = () => { keydown("Escape"); keyup("Escape"); };

    /* грейс-период и обычный скип */
    let ended = null;

    T.start({draw(){}, script:function*(){ yield T.wait(10); }, end(s){ ended = s; }});
    frames(20);
    esc();
    check("grace: ранний ESC не скипает", T.active && ended === null);
    frames(40);
    esc();
    check("skippable: ESC пропускает, end(true)", !T.active && ended === true);

    /* сцена по умолчанию теперь пропускается без явного флага */
    ended = null;
    T.start({draw(){}, script:function*(){ yield T.wait(10); }, end(s){ ended = s; }});
    frames(50);
    esc();
    check("сцена без флага пропускается по умолчанию", ended === true);

    /* непропускаемая сцена со своим ESC (как бой) */
    ended = null;
    T.start({
        skippable:false, draw(){},
        script:function*(){ yield T.wait(10); },
        key(code, down){ return code === "Escape" && down; },
        end(s){ ended = s; }
    });
    frames(50);
    esc();
    check("battle-like: ESC уходит сцене, театр не скипает", T.active && ended === null);
    check("battle-like: внешний stop(true) запрещён", T.stop(true) === false && T.active);
    T.stop(false);
    check("battle-like: stop(false) завершает", !T.active && ended === false);

    /* ускорение до интерактивного выбора */
    const A = {asked:false, done:false};

    ended = null;
    T.start({
        skippable:false, fastForward:true, ffSpeed:4,
        interactive:() => A.asked && !A.done,
        draw(){},
        script:function*(){
            yield T.wait(1);
            A.asked = true;
            yield T.until(() => A.done);
            yield T.wait(1);
        },
        end(s){ ended = s; }
    });
    frames(40);
    esc();
    check("ff: ESC не скипает сцену с выбором", T.active && ended === null);

    let guard = 0;

    while(!A.asked && guard < 40){ frames(1); guard++; }
    check("ff: ожидание пройдено быстро (" + guard + " кадров)", A.asked && guard < 30);

    frames(5);
    esc();
    check("ff: в выборе ESC ничего не делает", T.active && ended === null);
    A.done = true;
    guard = 0;
    while(T.active && guard < 200){ frames(1); guard++; }
    check("ff: после выбора wait идёт без ускорения (" + guard + " кадров)", !T.active && guard > 40);
    check("ff: естественное завершение — end(false)", ended === false);

    /* титульная карточка как шаг сценария */
    let afterTitle = false;

    T.start({
        draw(){},
        script:function*(){
            yield T.title("HELLO", "sub", 1);
            afterTitle = true;
        },
        end(){}
    });
    guard = 0;
    while(!afterTitle && guard < 120){ frames(1); guard++; }
    check("title: шаг длится ~1 сек (" + guard + " кадров)", afterTitle && guard >= 50 && guard <= 75);
    frames(10);

    /* слоу-мо: wait(1) растягивается окном 1.2 сек при ×0.25 */
    let afterSlow = false;

    T.start({
        draw(){},
        script:function*(){
            yield T.now(() => T.slow(.25, 1.2));
            yield T.wait(1);
            afterSlow = true;
        },
        end(){}
    });
    guard = 0;
    while(!afterSlow && guard < 300){ frames(1); guard++; }
    check("slow: ожидание растянуто (" + guard + " кадров)", afterSlow && guard >= 95 && guard <= 150);
    frames(10);

    /* леттербокс плавно выходит к 1 */
    T.start({
        draw(){},
        script:function*(){
            T.setCine(1);
            yield T.wait(.6);
        },
        end(){}
    });
    frames(45);
    check("cine: леттербокс вышел к ~1 (" + T.cine.toFixed(2) + ")", T.cine > .9);
    frames(40);
    check("cine: сцена завершилась", !T.active);
}

/* ============================================================
   2) SKYBATTLE
   ============================================================ */

function testSkyBattle(){
    console.log("\n== SKYBATTLE ==");

    const fakeT = {
        px(){}, glow(){}, soft, clamp,
        layer(w, h){ const q = makeCtx(); q.canvas = {width:w, height:h}; return Object.assign(q, {lw:w, lh:h}); },
        held:new Set(), music:"", battle:false,
        wait(time){ let t = 0; return dt => (t += dt) >= time; },
        tween(time, fn){ let t = 0; return dt => { t = Math.min(time, t + dt); fn(t / time, dt); return t >= time; }; },
        sfx(){}
    };

    class FakeColossus{
        constructor(w, h){
            this.w = w; this.h = h; this.x = w / 2; this.y = 70; this.t = 0;
            this.damage = 0; this.flash = 0; this.beat = 0; this.jaw = 0; this.cage = 0;
            this.eyes = 1; this.fire = 0; this.look = [0, 0];
            this.spread = 1; this.dead = 0; this.tilt = 0; this.heart = 1;
            this.core = [this.x, this.y + 88];
            this.hands = [-1, 1].map(s => ({side:s, x:this.x + s * w * .37, y:h * .66, rot:0, pose:"open", flash:0, free:true, want:0, weak:0, hot:0}));
        }
        home(side){ return [this.x + side * 220, 260]; }
        update(dt){ this.t += dt; this.core = [this.x, this.y + 88]; }
        draw(){}
        shatter(){ this.dead = .0001; }
    }

    class FakePuppet{
        constructor(x, y, o){ this.x = x; this.y = y; this.mood = {}; this.hp = (o && o.hp) || 6; }
        update(){} draw(){} act(){ return this; } eyes(){ return this; } slash(){}
    }

    const sb = {
        console, VW:800, VH:450, mouse:{x:400, y:200},
        ArtsBackTheatre:fakeT,
        ArtsBackFallenCastle:{disc(){}, tentacle(){}, sky(){ return {width:800, height:450}; }, clouds(){}},
        ArtsBackColossus:{Colossus:FakeColossus},
        ArtsBackWings:{draw(){}},
        ArtsBackKnightMood:{Puppet:FakePuppet},
        ArtsBackPixelRig:{hash:() => .5, mix, TAU},
        ArtsBackSound:{play(){}},
        sound:() => {}
    };

    sb.window = sb;
    vm.createContext(sb);
    vm.runInContext(read("engine/story/SkyBattle.js"), sb, {filename:"SkyBattle.js"});

    const Sky = sb.ArtsBackSkyBattle;
    check("SkyBattle загрузился", Boolean(Sky));
    if(!Sky)return;

    const makeBattle = quit => {
        const B = Sky.create({max:1000, hearts:6, sword:0, quit:quit || (() => {})});

        B.think = null;
        return B;
    };

    function runTransition(shouldDone){
        let frames = 0;
        const titles = new Set();
        let sawCine = false, sawSlow = false;

        while(frames < 3000){
            Sky.update(DT);
            const s = Sky.state;

            if(s.title)titles.add(s.title.a);
            if(s.cine > 0)sawCine = true;
            if(s.slow > 0)sawSlow = true;
            frames++;
            if(shouldDone(s))break;
        }

        return {frames, titles, sawCine, sawSlow};
    }

    /* пауза и выход в меню */
    {
        let quitCalled = false;
        const B = makeBattle(() => { quitCalled = true; });

        Sky.key("Escape", true, false);
        check("ESC в бою ставит паузу", B.pause === true);
        Sky.key("KeyM", true, false);
        check("M в паузе зовёт quit (выход в меню работает)", quitCalled === true);
    }

    /* фаза 0 -> 1 */
    {
        const B = makeBattle();

        B.hp = .66;
        B.turn = true;
        const r = runTransition(s => s.phase === 1 && !s.calm);

        console.log("  break1: " + r.frames + " кадров, титулы: " + [...r.titles].join(" | "));
        check("фаза 1 достигнута", B.phase === 1);
        check("breakdown — катсцена 2..12 сек", r.frames > 120 && r.frames < 720);
        check("титул ЧЕРЕП ТРЕСНУЛ", r.titles.has("ЧЕРЕП ТРЕСНУЛ"));
        check("леттербокс был", r.sawCine);
        check("слоу-мо было", r.sawSlow);
        check("cine вернулся в 0", B.cine === 0);
        check("чекпоинт на фазе 1", B.checkpoint.phase === 1);
    }

    /* фаза 1 -> 2 */
    {
        const B = makeBattle();

        B.phase = 1;
        B.c.damage = 1;
        B.checkpoint = {phase:1, hp:.66};
        B.hp = .33;
        B.turn = true;
        const r = runTransition(s => s.phase === 2 && !s.calm);

        console.log("  break2: " + r.frames + " кадров, титулы: " + [...r.titles].join(" | "));
        check("фаза 2 достигнута", B.phase === 2);
        check("титул СЕРДЦЕ ОТКРЫТО", r.titles.has("СЕРДЦЕ ОТКРЫТО"));
    }

    /* финал третьей фазы */
    {
        const B = makeBattle();

        B.phase = 2;
        B.c.damage = 2;
        B.hp = 0;
        B.turn = true;
        const r = runTransition(s => s.done === true);

        console.log("  finish: " + r.frames + " кадров, титулы: " + [...r.titles].join(" | "));
        check("finish завершается done", B.done === true);
        check("finish дольше обычной смены фазы (>3 сек)", r.frames > 180);
        check("титул ОН УПАЛ", r.titles.has("ОН УПАЛ"));
        check("леттербокс в финале был", r.sawCine);
        check("рыцарь подлетел к павшему черепу", Math.abs(B.p.x - (B.c.x + 54)) < 26);
    }

    /* пропуск перехода по ESC с сохранением всех эффектов */
    {
        const B = makeBattle();

        B.p.hp = 4;
        B.hp = .66;
        B.turn = true;
        for(let i = 0; i < 70; i++)Sky.update(DT);
        check("переход идёт перед скипом", !!B.trans && B.phase === 1);
        Sky.key("Escape", true, false);
        check("ESC ставит пропуск перехода", Boolean(B.trans && B.trans.skip));
        const r = runTransition(s => !s.calm);

        console.log("  skip: " + r.frames + " кадров после ESC");
        check("после скипа переход доигран быстро (<1.5 сек)", r.frames < 90);
        check("фаза и чекпоинт применены", B.phase === 1 && B.checkpoint.phase === 1);
        check("лечение применено (4 -> 6)", B.p.hp === 6);
        check("титул не потерялся при скипе", r.titles.has("ЧЕРЕП ТРЕСНУЛ"));
    }
}

/* ============================================================
   3) FINALBATTLE
   ============================================================ */

function testFinalBattle(){
    console.log("\n== FINALBATTLE ==");

    let capturedShow = null;

    const fakeT = {
        px(){}, glow(){}, soft, clamp, mix,
        layer(w, h){ const q = makeCtx(); q.canvas = {width:w, height:h}; return Object.assign(q, {lw:w, lh:h}); },
        film(old, w, h){ return this.layer(w, h); },
        blit(){}, held:new Set(), music:"", battle:false,
        wait(time){ let t = 0; return dt => (t += dt) >= time; },
        tween(time, fn){ let t = 0; return dt => { t = Math.min(time, t + dt); fn(t / time, dt); return t >= time; }; },
        until(fn){ return () => Boolean(fn()); },
        sfx(){},
        start(show){ capturedShow = show; },
        stop(){}
    };

    class FakeColossus{
        constructor(w, h){
            this.w = 170; this.h = 150; this.x = w; this.y = 62; this.t = 0;
            this.damage = 0; this.heart = 1; this.cage = .3; this.eyes = 1;
            this.fire = 0; this.jaw = 0; this.spread = 1; this.flash = 0; this.beat = 0;
            this.dead = 0; this.tilt = 0; this.look = [0, 0];
            this.core = [this.x, this.y + 88];
            this.hands = [-1, 1].map(s => ({side:s, x:this.x + s * 60, y:this.y + 70, pose:"open", rot:0, flash:0}));
        }
        update(dt){ this.t += dt; }
        draw(){}
    }

    class FakePuppet{
        constructor(x, y){ this.x = x; this.y = y; this.face = 1; this.angle = 0; this.aloft = false; this.hurt = 0; this.swing = 0; this.mood = {}; }
        update(){} draw(){} act(){ return this; } eyes(){} slash(){ this.swing = .2; }
    }

    class FakeCastle{
        constructor(){ this.towers = []; this.t = 0; }
        update(){} draw(){}
    }

    const sb = {
        console, VW:800, VH:450, mouse:{x:400, y:200},
        ArtsBackTheatre:fakeT,
        ArtsBackFallenCastle:{
            sky:() => ({width:800, height:450}), disc(){}, clouds(){}, Castle:FakeCastle
        },
        ArtsBackSkyBattle:{end(){}},
        ArtsBackColossus:{Colossus:FakeColossus},
        ArtsBackWings:{draw(){}},
        ArtsBackKnightMood:{Puppet:FakePuppet},
        ArtsBackBones:{Bones:class { act(){ return this; } update(){} draw(){} }},
        ArtsBackFarewell:{due:() => false, obtained:false, lost:false},
        ArtsBackPixelRig:{hash:(a, b) => ((a * 31 + b * 17) % 100) / 100, mix, TAU},
        ArtsBackSound:{play(){}},
        sound:() => {}
    };

    sb.window = sb;
    vm.createContext(sb);
    vm.runInContext(read("engine/story/FinalBattle.js"), sb, {filename:"FinalBattle.js"});

    const FB = sb.ArtsBackFinalBattle;
    check("FinalBattle загрузился", Boolean(FB));
    if(!FB)return;

    let roadCalled = false;

    FB.begin(() => { roadCalled = true; }, {sword:0});
    check("T.start вызван со сценой", Boolean(capturedShow && capturedShow.update));
    if(!capturedShow)return;

    const seenStages = [];
    let maxFreeze = 0, maxParts = 0, sawZoomKick = false;
    let frames = 0;
    const MAX = 30000;

    function step(){
        capturedShow.update(DT);
        frames++;
        const S = FB.state;

        if(!S)return;
        if(!seenStages.includes(S.stage))seenStages.push(S.stage);
        maxFreeze = Math.max(maxFreeze, S.freezeT || 0);
        maxParts = Math.max(maxParts, S.parts.length);
        if(S.zoomKick > .05)sawZoomKick = true;
    }

    function runUntil(pred, cap){
        let n = 0;

        while(n < (cap || MAX)){
            step();
            n++;
            const S = FB.state;

            if(!S || pred(S))break;
        }

        return n;
    }

    runUntil(S => S.stage === "qte");
    check("этапы arrival..aftermath пройдены, дошли до QTE", FB.state && FB.state.stage === "qte");
    check("заморозка срабатывала на ударах", maxFreeze > 0);
    check("толчок зума срабатывал", sawZoomKick);
    check("тлеющие угли в воздухе были", maxParts > 0);

    const key = code => capturedShow.key(code, true, false);

    /* QTE 1: тап */
    for(let i = 0; i < 24 && FB.state && FB.state.stage === "qte"; i++){
        key("Space");
        keyupReset();
        framesStep(3);
    }

    function keyupReset(){ capturedShow.key("Space", false, false); }
    function framesStep(n){ for(let i = 0; i < n; i++)step(); }

    /* QTE 2: последовательность */
    for(const code of ["Space", "KeyF", "ArrowLeft", "KeyE", "Mouse0"]){
        if(!FB.state || FB.state.stage !== "qte")break;
        key(code);
        framesStep(3);
    }

    /* QTE 3: удержание */
    fakeT.held.add("Space");
    runUntil(S => S.stage === "victory", 3000);
    fakeT.held.delete("Space");
    check("QTE пройден до победы", FB.state && FB.state.stage === "victory");

    runUntil(S => S.done, 20000);
    const S = FB.state;

    check("сцена дошла до curtain/done", Boolean(S && (S.done || S.stage === "curtain")));
    check("все этапы по порядку", ["arrival", "push", "chase", "building", "aftermath", "qte", "victory", "strike", "souls", "cameo", "curtain"].every((st, i, arr) => seenStages.indexOf(st) === arr.indexOf(st) && seenStages.indexOf(st) >= 0));
    console.log("  этапы: " + seenStages.join(" -> ") + " за " + frames + " кадров");

    if(S && S.done){
        capturedShow.end();
        check("end() чистит состояние и зовёт road", FB.state === null && roadCalled === true);
    }else{
        check("end() чистит состояние и зовёт road", false);
    }
}

/* ============================================================ */

testTheatre();
testSkyBattle();
testFinalBattle();

console.log("\n" + (failed ? ("FAILURES: " + failed) : "ALL CINEMATIC TESTS PASS"));
process.exit(failed ? 1 : 0);
