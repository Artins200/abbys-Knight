/* ============================================================
   ARTSBACK ENGINE II — FATE
   ------------------------------------------------------------------
   Гибель рыцаря — короткая сцена вместо плашки меню.

   Поход при этом не теряется: он сохранён, и рыцарь встаёт у
   последнего зажжённого костра со всем, что нашёл, купил и выковал.
   Но земля, где он пал, забывает его победы: босс, стражи и твари
   возвращаются со всеми силами (reset).
   Само возрождение — прежнее (revive07 в base.html), здесь только
   постановка: удар, меч выпал из руки, темнота, огонёк костра.

   Любая кнопка ускоряет сцену, после надписи — возвращает в бой.
   ============================================================ */
;(function fate026(){

"use strict";

const T = window.ArtsBackTheatre;
const mood = window.ArtsBackKnightMood;
const Sky = window.ArtsBackSkyBattle;

if(!T || !mood)return;

const {px, glow, soft, clamp, layer, wait, tween} = T;
const mix = (a, b, k) => a + (b - a) * k;
const fx = (...a) => { try{ sound(...a); }catch(error){} };
const text = Sky && Sky.text ? Sky.text : (q, s, x, y, size, col, align) => {
    q.font = "bold " + size + "px monospace";
    q.textAlign = align || "center";
    q.textBaseline = "middle";
    q.fillStyle = col;
    q.fillText(s, x, y);
};

/* ============================================================
   ГИБЕЛЬ
   ============================================================ */

let S = null;
let copy = null;

/* мир без рыцаря: его место займёт рыцарь сцены */
function photo(){
    const a = drawHero07, b = drawPlayer;

    try{
        drawHero07 = drawPlayer = () => {};
        c.save();
        drawWorld();
        c.restore();
    }catch(error){
        /* нет снимка — будет просто темнота */
    }finally{
        drawHero07 = a;
        drawPlayer = b;
    }

    const shot = T.grab(T.film(null, VW, VH));

    return shot.canvas;
}

function fallen(reason){
    const cause = String(reason || "Неизвестная опасность");
    const at = project(player.x, player.y);

    let sword = 0;

    try{ sword = Number(state011().sword) || 0; }catch(error){}

    const hero = new mood.Puppet(at.x, at.y, {sword, face:Math.cos(player.angle || 0) < 0 ? -1 : 1, angle:player.angle || 0, hp:1, max:player.max});

    S = {
        t:0, rate:1, dark:0, zoom:0, shake:0, flash:1, hero, at,
        world:photo(), embers:[], title:0, ready:false, blink:0, out:0, fire:0, cause, fast:false
    };

    let choice = "again";

    /* ---------- сценарий ---------- */

    /* пауза, которую любая кнопка сокращает */
    function* rest(sec){
        const t0 = S.t;

        yield T.until(() => S.fast || S.t - t0 >= sec);
    }

    function* script(){
        /* удар: мир застывает */
        hero.act("fall", {k:1}).eyes("hurt");
        S.rate = .12;
        S.shake = 1.2;
        fx(125, .7, "sawtooth", .06, 30);
        fx(900, .09, "square", .03, 200);
        yield* rest(.28);

        S.rate = .7;
        yield tween(S.fast ? .3 : .65, k => {
            S.zoom = soft(k) * .8;
            S.dark = soft(k) * .72;
        });

        /* колени ударили о камень */
        S.shake = 1;
        S.rate = 1;
        fx(70, .3, "triangle", .08, 34);
        fx(1500, .12, "triangle", .018, 620);
        dust(12);
        yield* rest(.25);

        yield tween(S.fast ? .3 : .7, k => {
            S.zoom = .8 + soft(k) * .2;
            S.dark = .72 + soft(k) * .28;
        });
        hero.eyes("closed");

        /* свет уходит из доспеха… */
        fx(300, 1.4, "sine", .04, 1200);
        yield tween(S.fast ? .3 : .9, (k, dt) => {
            for(let i = 0; i < 3; i++)if(Math.random() < dt * 34)ember();
            S.title = soft(k * 1.4);
        });
        S.title = 1;

        /* …и собирается в огонёк: костёр помнит */
        yield tween(S.fast ? .2 : .5, k => {
            S.out = soft(k);
            S.fire = soft(k);
        });
        S.ready = true;
        yield T.until(() => S.done);
    }

    function press(){
        if(S.ready){
            S.done = true;
            fx(330, .25, "sine", .04, 660);
        }else S.fast = true;
    }

    T.start({
        skippable:false, script,
        update(dt){
            S.t += dt;
            S.shake = Math.max(0, S.shake - dt * 3);
            S.flash = Math.max(0, S.flash - dt * 6);
            S.blink += dt;
            hero.update(dt * S.rate);

            for(const e of S.embers){
                e.t += dt;
                e.vx += Math.sin(e.t * 3 + e.k) * dt * 26;
                e.x += e.vx * dt;
                e.y += e.vy * dt;
                e.vy += e.g * dt;
            }

            S.embers = S.embers.filter(e => e.t < e.max);
            if(S.t > 2.4 && Math.random() < dt * 5)S.embers.push({x:Math.random() * VW, y:VH + 4, vx:0, vy:-14 - Math.random() * 16, g:0, t:0, max:7, k:Math.random() * 9, s:1, far:true});
        },
        draw:paint,
        key(code, down, repeat){
            if(!down || repeat)return true;

            if(code === "Escape"){
                if(S.ready){
                    choice = "menu";
                    S.done = true;
                }else S.fast = true;
            }else if(["Space", "Enter", "NumpadEnter", "KeyF", "KeyE", "Mouse0"].includes(code))press();

            return true;
        },
        end(){
            S = null;
            T.battle = false;
            redFlash = shake = 0;
            mode = "menu";
            panel = "dead07";
            T.drop("#05050d", .9);

            if(choice === "menu")returnHome07();
            else revive07();
        }
    });
}

function dust(n){
    for(let i = 0; i < n; i++){
        const s = i % 2 ? 1 : -1;

        S.embers.push({x:S.at.x + s * (3 + Math.random() * 5), y:S.at.y - 1, vx:s * (14 + Math.random() * 34), vy:-8 - Math.random() * 16, g:46, t:0, max:.7, k:0, s:1 + (i % 3 ? 0 : 1), col:"#8d86a6"});
    }
}

function ember(){
    S.embers.push({
        x:S.at.x + (Math.random() - .5) * 13, y:S.at.y - Math.random() * 18, vx:(Math.random() - .5) * 12, vy:-12 - Math.random() * 22, g:-13,
        t:0, max:1.5 + Math.random() * 1.6, k:Math.random() * 9, s:Math.random() < .3 ? 2 : 1
    });
}

function paint(q){
    const w = VW, h = VH;

    /* поля вокруг кадра: рыцарь мог погибнуть у самого края */
    const M = 90;

    copy = T.film(copy, w + M * 2, h + M * 2);
    T.base(q);

    const m = copy;

    m.translate(M, M);
    px(m, -M, -M, w + M * 2, h + M * 2, "#05050d");

    if(S.world && S.dark < 1)m.drawImage(S.world, 0, 0, w, h);

    if(S.dark > 0){
        m.globalAlpha = S.dark;
        px(m, -M, -M, w + M * 2, h + M * 2, "#05050d");
        m.globalAlpha = 1;
    }

    /* последний свет держится на рыцаре */
    const life = 1 - S.out;

    if(S.dark > .2){
        glow(m, S.at.x, S.at.y - 8, 58, "#3b4c86", S.dark * .6 * life);
        glow(m, S.at.x, S.at.y - 6, 26, "#ffb45a", S.dark * .34 * life);
    }

    S.hero.draw(m, S.at.x, S.at.y);

    for(const e of S.embers){
        if(e.far)continue;
        m.globalAlpha = clamp((e.max - e.t) / e.max * 1.6, 0, 1);
        px(m, e.x, e.y, e.s, e.s, e.col || (e.t < .5 ? "#fff3c0" : e.t < 1.2 ? "#ffc25a" : "#d8683a"));
    }

    m.globalAlpha = 1;

    /* ---------- камера ---------- */

    const z = 1 + S.zoom, vw = w / z, vh = h / z;
    const near = clamp(S.zoom * 1.4, 0, 1), free = soft((S.dark - .74) / .24);
    const wx = S.at.x - vw / 2, wy = S.at.y - vh * .66;
    /* пока зал виден, край кадра не показываем; в темноте рыцарь встаёт в середину */
    const cx = mix(0, mix(clamp(wx, 0, w - vw), wx, free), near), cy = mix(0, mix(clamp(wy, 0, h - vh), wy, free), near);
    const sx = Math.round(Math.sin(S.t * 83) * S.shake * 4), sy = Math.round(Math.sin(S.t * 61) * S.shake * 3);

    q.imageSmoothingEnabled = false;
    px(q, 0, 0, w, h, "#05050d");
    T.blit(q, m, cx + M, cy + M, vw, vh, sx, sy, w, h);

    if(S.flash > 0){
        q.globalAlpha = S.flash;
        px(q, 0, 0, w, h, "#fff0f0");
        q.globalAlpha = 1;
    }

    for(const e of S.embers){
        if(!e.far)continue;
        q.globalAlpha = .4 * Math.sin(clamp(e.t / e.max, 0, 1) * Math.PI);
        px(q, e.x, e.y, 1, 1, "#ffc25a");
    }

    q.globalAlpha = 1;

    /* ---------- надпись ---------- */

    if(S.title > 0){
        const k = S.title, up = mix(0, -10, S.out), y = 62 + up;

        q.globalAlpha = k;
        glow(q, w / 2, y, 120, "#7a2030", .34 * k);
        text(q, "РЫЦАРЬ ПАЛ", w / 2, y - (1 - k) * 7, 27, "#f2dcc4", "center", "Georgia,serif");
        px(q, w / 2 - 104 * k, y + 18, 208 * k, 1, "#b4474e");
        text(q, S.cause.toUpperCase(), w / 2, y + 28, 8, "#e0868a");
        q.globalAlpha = 1;
    }

    /* костёр разгорается под надписью */
    if(S.fire > 0){
        const x = w / 2, y = 176, k = S.fire, f = Math.sin(S.t * 11) * .5 + Math.sin(S.t * 17.3) * .5;

        q.globalAlpha = k;
        glow(q, x, y - 6, 62 + f * 4, "#ff8a3c", .42 * k);
        glow(q, x, y - 6, 24 + f * 2, "#ffe08a", .5 * k);
        for(const [dx, dy, dw, col] of [[-15, 2, 12, "#2c181c"], [3, 2, 12, "#2c181c"], [-11, 0, 9, "#4a2a24"], [2, 0, 10, "#4a2a24"], [-6, -2, 12, "#6b3d2a"]])px(q, x + dx, y + dy, dw, 3, col);

        for(let i = 0; i < 22; i++){
            const u = (S.t * 1.35 + i / 22) % 1, r = (1 - u) * 8, z = Math.max(1, Math.round(5 - u * 5));

            px(q, x - z / 2 + Math.sin(i * 2.4 + S.t * 6) * r, y - 2 - u * 31 * k, z, z + 1, u < .24 ? "#fff3c0" : u < .55 ? "#ffc25a" : u < .8 ? "#f0803c" : "#c2462e");
        }

        q.globalAlpha = 1;
    }

    if(!S.ready && S.t > .5){
        q.globalAlpha = .45;
        text(q, "ЛЮБАЯ КЛАВИША — БЫСТРЕЕ", w / 2, 246, 7, "#8f88ae");
        q.globalAlpha = 1;
    }

    if(S.ready){
        q.globalAlpha = .62 + .38 * Math.sin(S.blink * 4.4);
        text(q, "ПРОБЕЛ — ВЕРНУТЬСЯ К КОСТРУ", w / 2, 212, 9, "#ffe9b0");
        q.globalAlpha = .7;
        text(q, "ESC — ГЛАВНОЕ МЕНЮ, ПОХОД СОХРАНЁН", w / 2, 229, 7, "#8f88ae");
        q.globalAlpha = .8;
        text(q, "ВРАГИ И БОСС ЭТИХ ЗЕМЕЛЬ СНОВА В СТРОЮ", w / 2, 246, 7, "#d8747a");
        q.globalAlpha = 1;
    }
}

/* ============================================================
   ЗЕМЛЯ ЗАБЫВАЕТ ПОБЕДЫ
   ============================================================ */

/* враги, босс, засады и залы этой земли — как в первый раз; сундуки,
   подобранное, карта и награды остаются: дважды их не выдают */
function reset(r){
    const mine = k => k.startsWith("outside" + r + ":") || k.startsWith("road08:" + r + ":") || k.startsWith("castle08:" + r + ":");

    for(const k of Object.keys(defeated07))if(mine(k))delete defeated07[k];

    delete picked07["pending08:" + r];

    for(const k of Object.keys(picked07)){
        const hall = picked07[k];

        if(!k.startsWith("castle08:" + r + ":") || !hall || typeof hall !== "object")continue;

        hall.cleared = false;
        hall.risen027 = true;
        hall.enemies = null;
        hall.zones = null;
        hall.obstacles = null;
        delete hall.nextID;
        delete hall.challengeHits;
        delete hall.challengeTime;
    }

    bosses07 = bosses07.filter(v => v !== r);
    encounter08 = null;
    bossHazards06 = [];

    /* снимок зала больше не нужен: иначе раненый босс вернулся бы из него */
    hallReady08 = false;
    enemies = [];
    persist07();
}

const dieBefore = die;

die = function(){
    if(training || T.active)return T.active && !training ? undefined : dieBefore.apply(this, arguments);
    if(mode !== "play")return undefined;

    /* летопись, сохранение и точка возрождения — прежние; плашку меню заменяет сцена */
    const reason = deathReason, menuBefore = menu;

    try{
        menu = () => {};
        dieBefore.apply(this, arguments);
    }finally{
        menu = menuBefore;
    }

    fallen(reason);

    try{
        reset(region07);
    }catch(error){
        console.warn("[FATE 0.27] сброс земли", error);
    }

    return undefined;
};

window.ArtsBackFate = {
    version:"0.27",
    reset,
    get state(){ return S; }
};

console.info("[FATE 0.26] гибель и возвращение к костру");

})();
