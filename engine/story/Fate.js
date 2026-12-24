/* ============================================================
   ARTSBACK ENGINE II — FATE
   ------------------------------------------------------------------
   Смерть окончательна.

   · рыцарь погиб — поход стёрт сразу, ещё до сцены: закрыть игру и
     вернуться к костру нельзя;
   · сбрасывается всё, что было куплено, найдено и выковано: золото,
     характеристики, техники, снаряжение, мечи, реликвии, мифики;
   · новая игра из меню начинается с тех же чистых значений;
   · остаются только настройки, рекорды, бестиарий и летопись походов —
     на силу рыцаря они не влияют.

   Испытание и полигон к походу не относятся и его не трогают.
   ============================================================ */
;(function fate025(){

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

/* поход закончен: сохранять больше нечего, пока не начат новый */
let gone = false;

/* ============================================================
   СБРОС
   ============================================================ */

function forget(){
    meta.gold = 0;
    meta.stats = [0, 0, 0, 0];
    meta.unlocked = [];
    meta.set = [-1, -1, -1, -1, -1];

    try{
        for(const key of [CAMPAIGN07, OLD_CAMPAIGN_KEY08, "artsback_before_cycle_013"])localStorage.removeItem(key);
    }catch(error){}

    campaignExists07 = false;
    save();
}

const sum = list => (Array.isArray(list) ? list : []).reduce((a, b) => a + (Number(b) || 0), 0);
const size = list => Array.isArray(list) ? list.length : 0;

/* что рыцарь теряет: [название, было, стало] */
function ledger(){
    const d = picked07 && picked07.__divinity011 || {};
    const rows = [
        ["УРОВЕНЬ", Number(player.level) || 1, 1],
        ["ЗОЛОТО", (Number(meta.gold) || 0) + (Number(currentGold) || 0), 0],
        ["ХАРАКТЕРИСТИКИ", sum(meta.stats), 0],
        ["ЗАКАЛКА СНАРЯЖЕНИЯ", sum(d.gear) + (Number(weaponLevel) || 0), 0],
        ["МЕЧИ", Math.max(1, size(d.swords)), 1],
        ["РЕЛИКВИИ И РУНЫ", size(d.owned) + size(d.mythics) + size(d.runes) + size(held), 0],
        ["ТЕХНИКИ", size(learned), 0],
        ["ЗАМКИ", size(bosses07), 0]
    ];

    return rows.filter((r, i) => i < 2 || r[1] !== r[2]);
}

const persistBefore = persist07;

persist07 = function(){
    if(gone)return undefined;

    return persistBefore.apply(this, arguments);
};

const initializeBefore = initialize07;

initialize07 = function(type = "normal", customSeed = null, continued = null){
    if(type === "normal" && !continued)forget();

    gone = false;

    return initializeBefore.apply(this, arguments);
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

    const shot = layer(VW, VH);

    shot.setTransform(1, 0, 0, 1, 0, 0);
    shot.drawImage(canvas, 0, 0);

    return shot.canvas;
}

function fallen(reason, sky){
    const campaign = runType === "normal";
    const rows = campaign ? ledger() : [["УРОВЕНЬ", Number(player.level) || 1, 1], ["ПОБЕЖДЕНО ВРАГОВ", runKills, 0]];
    const cause = String(reason || "Неизвестная опасность");
    const at = sky ? {x:VW / 2, y:VH / 2 + 26} : project(player.x, player.y);
    const type = runType, run = worldSeed07;

    meta.history.unshift({room, seed:worldSeed07, reason:cause, kills:runKills});
    meta.history = meta.history.slice(0, 12);

    if(campaign){
        gone = true;
        forget();
    }else save();

    let sword = 0;

    try{ sword = Number(state011().sword) || 0; }catch(error){}

    const hero = new mood.Puppet(at.x, at.y, {sword, face:Math.cos(player.angle || 0) < 0 ? -1 : 1, angle:player.angle || 0, hp:1, max:player.max});

    S = {
        t:0, rate:1, dark:sky ? 1 : 0, zoom:0, shake:0, flash:sky ? 0 : 1, red:0, hero, at,
        world:sky ? null : photo(), embers:[], title:0, rows, shown:0, ready:false, blink:0, out:0, cause, fast:false
    };

    let choice = "again";

    /* ---------- сценарий ---------- */

    function* script(){
        /* удар: мир застывает */
        hero.act("fall", {k:1}).eyes("shock");
        S.rate = .12;
        S.shake = 1.2;
        fx(125, .7, "sawtooth", .06, 30);
        fx(900, .09, "square", .03, 200);
        yield wait(.3);

        S.rate = .62;
        yield tween(.75, k => {
            S.zoom = soft(k) * .8;
            S.dark = Math.max(S.dark, soft(k) * .72);
        });

        /* колени ударили о камень */
        S.shake = 1;
        S.rate = 1;
        fx(70, .3, "triangle", .08, 34);
        fx(1500, .12, "triangle", .018, 620);
        dust(12);
        hero.eyes("hurt");
        yield wait(.3);
        fx(2100, .2, "triangle", .012, 1250);

        yield tween(.9, k => {
            S.zoom = .8 + soft(k) * .2;
            S.dark = Math.max(S.dark, .72 + soft(k) * .28);
        });
        hero.eyes("closed");

        /* свет уходит */
        fx(300, 1.6, "sine", .04, 1200);
        yield tween(1.35, (k, dt) => {
            for(let i = 0; i < 3; i++)if(Math.random() < dt * 34)ember();
            S.title = soft((k - .45) / .55);
        });
        S.title = 1;
        yield tween(.55, k => { S.out = soft(k); });

        /* счёт потерь */
        for(let i = 0; i < rows.length; i++){
            S.shown = i + 1;
            rows[i].t = 0;
            fx(240 - i * 14, .07, "square", .014, 170);
            yield wait(S.fast ? .03 : .3);
        }

        yield wait(S.fast ? .1 : .45);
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

            for(const r of rows)if(r.t !== undefined)r.t += dt;
            for(const e of S.embers){
                e.t += dt;
                e.vx += Math.sin(e.t * 3 + e.k) * dt * 26;
                e.x += e.vx * dt;
                e.y += e.vy * dt;
                e.vy += e.g * dt;
            }

            S.embers = S.embers.filter(e => e.t < e.max);
            if(S.t > 4 && Math.random() < dt * 5)S.embers.push({x:Math.random() * VW, y:VH + 4, vx:0, vy:-14 - Math.random() * 16, g:0, t:0, max:7, k:Math.random() * 9, s:1, far:true});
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

            if(choice === "menu"){
                home07 = true;
                training = false;
                mainMenu();
                return;
            }

            /* с самого первого уровня; испытание — с того же зерна */
            home07 = true;
            mode = "menu";
            panel = "dead07";

            T.drop("#05050d", 1.1);
            travel07(() => {
                initialize07(type, type === "normal" ? null : run);
                resume();
                player.inv = 1.6;
            }, REGION07[0].name);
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

    if(!copy || copy.canvas.width !== w + M * 2 || copy.canvas.height !== h + M * 2)copy = layer(w + M * 2, h + M * 2);

    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalAlpha = 1;
    q.globalCompositeOperation = "source-over";

    const m = copy;

    m.setTransform(1, 0, 0, 1, M, M);
    m.globalAlpha = 1;
    m.globalCompositeOperation = "source-over";
    m.imageSmoothingEnabled = false;
    px(m, -M, -M, w + M * 2, h + M * 2, "#05050d");

    if(S.world && S.dark < 1)m.drawImage(S.world, 0, 0);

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
    q.drawImage(m.canvas, cx + M, cy + M, vw, vh, sx, sy, w, h);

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

    if(S.shown > 0){
        const n = S.rows.length, step = 15, y0 = 112, x0 = w / 2 - 104, x1 = w / 2 + 104;

        for(let i = 0; i < S.shown; i++){
            const r = S.rows[i], t = r.t || 0, k = soft(t / .22), y = y0 + i * step;
            const f = soft((t - .3) / .55), value = Math.round(mix(r[1], r[2], f));

            q.globalAlpha = k;
            text(q, r[0], x0 - (1 - k) * 8, y, 8, "#a9a3c4", "left");

            for(let x = x0 + 118; x < x1 - 40; x += 5)px(q, x, y + 3, 1, 1, "#3c3858");

            text(q, String(value), x1, y, 9, f < 1 ? "#ffd27a" : "#e0686e", "right");
            q.globalAlpha = 1;
        }

        if(S.ready){
            const y = Math.max(238, y0 + n * step + 10);

            q.globalAlpha = .62 + .38 * Math.sin(S.blink * 4.4);
            text(q, "ПРОБЕЛ — НАЧАТЬ С ПЕРВОГО УРОВНЯ", w / 2, y, 9, "#ffe9b0");
            q.globalAlpha = .7;
            text(q, "ESC — ГЛАВНОЕ МЕНЮ", w / 2, y + 16, 7, "#8f88ae");
            q.globalAlpha = 1;
        }
    }
}

const dieBefore = die;

die = function(){
    if(mode !== "play" || training || T.active)return training ? dieBefore.apply(this, arguments) : undefined;

    player.hp = 0;
    fallen(deathReason, false);

    return undefined;
};

/* вопрос перед новой игрой: теперь честный */
const startBefore = start;

start = function(){
    const result = startBefore.apply(this, arguments);

    if(panel === "confirm07"){
        const p = document.querySelector("#window p");

        if(p)p.textContent = "Текущий поход будет стёрт полностью: золото, характеристики, техники, снаряжение и всё, что выковал кузнец. Рыцарь начнёт с самого первого уровня.";
    }

    return result;
};

window.ArtsBackFate = {
    version:"0.25",
    /* гибель вне обычного боя: финал в небе */
    lose(reason){ fallen(reason, true); },
    forget,
    get state(){ return S; }
};

console.info("[FATE 0.25] смерть окончательна");

})();
