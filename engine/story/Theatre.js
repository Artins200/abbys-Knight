/* ============================================================
   ARTSBACK ENGINE II — THEATRE
   ------------------------------------------------------------------
   Сцена для вступления и финала. Пока идёт представление, игра стоит:
   mode = "story", кадр рисует сценарий, а не мир.

   Сценарий — генератор. Каждый yield отдаёт функцию (dt) → готово?:

       function* script(){
           yield T.wait(1);
           yield T.tween(.5, k => { hero.x = 10 * k; });
           yield T.say("КУЗНЕЦ", "О, ты уже проснулся?");
       }

   Кинематографические инструменты (0.30, поверх кадров сцен):
       T.setCine(1)            — леттербокс плавно закрывается/открывается
       yield T.title(главная, подзаголовок, секунды)
                               — титульная карточка по центру кадра
       T.showCard(...)         — та же карточка без yield (для update-сцен)
       yield T.now(() => T.slow(0.3, 1.2))
                               — слоу-мо на 1.2 реальных секунды: сценарий,
                                 реплики и update идут медленнее, потом само отпускает
   ============================================================ */
;(function theatre024(){

    "use strict";

    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const soft = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

    let show = null;             /* {update, draw, key, end, skippable} */
    let curtain = null;          /* занавес поверх обычного кадра после сцены */
    let line = null;             /* текущая реплика */
    let held = new Set();
    let hint = 0;
    let cine = 0, cineTarget = 0;
    let card = null;             /* титульная карточка поверх кадра сцены */

    /* ---------- мелкий пиксельный инструмент ---------- */

    function px(q, x, y, w, h, col){
        q.fillStyle = col;
        q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
    }

    function layer(w, h){
        const cv = document.createElement("canvas");

        cv.width = Math.max(1, Math.round(w));
        cv.height = Math.max(1, Math.round(h));

        const q = cv.getContext("2d");

        q.imageSmoothingEnabled = false;

        return q;
    }

    /* ---------- кадр сцены в полной плотности холста ---------- */

    /* вернуть обычную систему координат (на холсте игры и на его копиях) */
    function base(q){
        q.setTransform(HD, 0, 0, HD, 0, 0);
        q.globalAlpha = 1;
        q.globalCompositeOperation = "source-over";
        q.imageSmoothingEnabled = false;

        return q;
    }

    /* запасной холст w×h в координатах игры; old — прошлый, если размер не менялся */
    function film(old, w, h){
        if(old && old.lw === w && old.lh === h)return base(old);

        const q = layer(w * HD, h * HD);

        q.lw = w;
        q.lh = h;

        return base(q);
    }

    /* снять готовый кадр игры */
    function grab(q){
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.drawImage(canvas, 0, 0);

        return base(q);
    }

    /* часть такого холста — в прямоугольник на экране */
    function blit(q, from, sx, sy, sw, sh, dx, dy, dw, dh){
        q.drawImage(from.canvas, sx * HD, sy * HD, sw * HD, sh * HD, dx, dy, dw, dh);
    }

    const spots = new Map();

    /* мягкое пятно света; ступенчатое, чтобы не спорить с пикселями */
    function glow(q, x, y, r, hex, alpha, sx, sy){
        let g = spots.get(hex);

        if(!g){
            const s = layer(96, 96);

            for(let i = 24; i > 0; i--){
                const k = i / 24;

                s.globalAlpha = .012 + (1 - k) * .075;
                s.fillStyle = hex;
                s.beginPath();
                s.arc(48, 48, 48 * k, 0, Math.PI * 2);
                s.fill();
            }

            g = s.canvas;
            spots.set(hex, g);
        }

        q.save();
        q.globalCompositeOperation = "lighter";
        q.globalAlpha *= clamp(alpha, 0, 1);
        q.drawImage(g, Math.round(x - r * (sx || 1)), Math.round(y - r * (sy || 1)), Math.round(r * 2 * (sx || 1)), Math.round(r * 2 * (sy || 1)));
        q.restore();
    }

    function wrap(q, text, width){
        const out = [];
        let row = "";

        for(const word of text.split(" ")){
            const next = row ? row + " " + word : word;

            if(q.measureText(next).width > width && row){
                out.push(row);
                row = word;
            }else row = next;
        }

        if(row)out.push(row);

        return out;
    }

    /* ---------- реплики ---------- */

    function press(){
        if(!line)return false;

        if(line.shown < line.text.length)line.shown = line.text.length;
        else if(line.t > .15)line.done = true;

        return true;
    }

    function say(who, text, options){
        let mine = null;

        return () => {
            if(!mine){
                mine = line = Object.assign({who, text, shown:0, t:0, tick:0, done:false, rest:0}, options);

                if(mine.start)mine.start();
            }

            if(!mine.done)return false;
            if(line === mine)line = null;

            return true;
        };
    }

    function tickLine(dt){
        if(!line)return;

        line.t += dt;

        const was = Math.floor(line.shown);

        line.shown = Math.min(line.text.length, line.shown + dt * (line.speed || 36));

        const now = Math.floor(line.shown);

        if(now > was && line.text[now - 1] !== " "){
            line.tick++;

            if(line.tick % 2 === 0){
                try{
                    sound((line.pitch || 105) + Math.random() * 34, .05, "square", .009, 84);
                }catch(error){}
            }
        }

        if(line.shown >= line.text.length){
            line.rest += dt;

            /* сцена не застрянет, если игрок просто смотрит */
            if(!line.hold && line.rest > 2.4 + line.text.length * .045)line.done = true;
        }
    }

    function drawLine(q){
        if(!line)return;

        const w = Math.min(VW - 40, 452), h = 56;
        const x = Math.round((VW - w) / 2);
        const pop = soft(line.t / .16);
        const y = Math.round(VH - h - (line.hold ? 5 : 12) + (1 - pop) * 10);

        q.save();
        q.globalAlpha = pop;
        px(q, x - 2, y - 2, w + 4, h + 4, "#05060f");
        px(q, x, y, w, h, "#7a5a34");
        px(q, x + 1, y + 1, w - 2, h - 2, "#d9a75c");
        px(q, x + 2, y + 2, w - 4, h - 4, "#1a1430");
        px(q, x + 3, y + 3, w - 6, h - 6, "#0e0b1f");

        for(const [a, b] of [[x - 1, y - 1], [x + w - 3, y - 1], [x - 1, y + h - 3], [x + w - 3, y + h - 3]]){
            px(q, a, b, 4, 4, "#05060f");
            px(q, a + 1, b + 1, 2, 2, "#ffe09a");
        }

        q.font = "bold 9px monospace";
        q.textAlign = "left";
        q.textBaseline = "top";

        if(line.who){
            const n = Math.ceil(q.measureText(line.who).width) + 14;

            px(q, x + 9, y - 10, n + 2, 15, "#05060f");
            px(q, x + 10, y - 9, n, 13, "#d9a75c");
            px(q, x + 11, y - 8, n - 2, 11, "#5a2136");
            q.fillStyle = "#ffe6ad";
            q.fillText(line.who, x + 17, y - 7);
        }

        q.font = "bold 10px monospace";

        const rows = line.rows || (line.rows = wrap(q, line.text, w - 34));
        let left = Math.floor(line.shown);

        rows.forEach((row, i) => {
            const part = row.slice(0, Math.max(0, left));

            left -= row.length + 1;

            if(!part)return;

            q.fillStyle = "#05060f";
            q.fillText(part, x + 17, y + 12 + i * 13);
            q.fillStyle = "#f4ecff";
            q.fillText(part, x + 16, y + 11 + i * 13);
        });

        if(line.shown >= line.text.length){
            const b = Math.round(Math.sin(line.t * 6) * 1.2);

            px(q, x + w - 18, y + h - 13 + b, 7, 2, "#ffe09a");
            px(q, x + w - 17, y + h - 11 + b, 5, 2, "#ffe09a");
            px(q, x + w - 15, y + h - 9 + b, 1, 2, "#ffe09a");
        }

        q.restore();
    }

    /* ---------- управление ---------- */

    function start(next){
        show = next;
        line = null;
        curtain = null;
        held.clear();
        hint = 0;
        show.time = 0;
        show.ff = false;
        show.slowF = 1;
        show.slowT = 0;
        cine = cineTarget = 0;
        card = null;
        /* по умолчанию сцена пропускается; непропускаемость — явно заданная
           skippable:false (бой, сцена с обязательным выбором), а не забытый флаг */
        if(show.skippable === undefined && !show.fastForward)show.skippable = true;
        show.run = next.script ? next.script() : null;
        show.wait = null;
        mode = "story";
        panel = "story";

        try{
            clearInput();
            document.getElementById("overlay").classList.add("hidden");
            document.body.classList.add("story024");
        }catch(error){}
    }

    /* ---------- пропуск и ускорение ----------
       Чистые катсцены (skippable не false) пропускаются клавишей ESC сразу:
       игрок не должен угадывать, сработает ли кнопка в этой сцене.
       Сцены с обязательным взаимодействием (выбор концовки) помечены
       skippable:false + fastForward:true — ESC не вырезает выбор, а гоняет
       сценарий в ×4 до интерактивного момента (show.interactive()), где
       ускорение само выключается. Сама драка не пропускается никогда:
       её сцена — skippable:false без fastForward, ESC там уходит в паузу. */

    function hardSkippable(s){
        return Boolean(s) && s.skippable !== false;
    }

    function ffable(s){
        return Boolean(s) && Boolean(s.fastForward) && !hardSkippable(s);
    }

    function interactiveNow(s){
        try{
            return Boolean(s && s.interactive && s.interactive());
        }catch(error){
            return false;
        }
    }

    function trySkip(){
        const s = show;

        if(!s || s.time <= .6)return false;

        if(hardSkippable(s))return stop(true);

        if(ffable(s) && interactiveNow(s)){
            /* выбор уже на экране: ускорение гасим сразу, а не следующим кадром */
            s.ff = false;
            return false;
        }

        if(ffable(s)){
            s.ff = !s.ff;

            try{
                sound(s.ff ? 660 : 440, .08, "square", .012, 660);
            }catch(error){}

            return true;
        }

        return false;
    }

    function stop(skipped){
        const old = show;

        if(!old)return false;

        /* Наружный skip не может обойти непропускаемую сцену (бой, выбор).
           stop(false) остаётся доступен для естественного завершения и ошибок. */
        if(skipped && !hardSkippable(old))return false;

        old.ff = false;
        card = null;
        cineTarget = 0;

        show = null;
        line = null;
        held.clear();
        document.body.classList.remove("story024");

        if(old.end)old.end(Boolean(skipped));

        return true;
    }

    function drop(color, time){
        curtain = {color:color || "#05060f", t:0, max:time || .9};
    }

    /* ---------- кинематографика поверх кадра ---------- */

    function setCine(v){
        cineTarget = clamp(Number(v) || 0, 0, 1);
    }

    function showCard(mainText, subText, time, o){
        card = {
            main:String(mainText || ""), sub:String(subText || ""),
            t:0, max:time || 2.4, mode:"auto",
            color:(o && o.color) || "#ffe9b0"
        };
    }

    /* шаг сценария: карточка живёт ровно столько, сколько шаг (ускорение и слоу-мо действуют как на wait) */
    function titleCard(mainText, subText, time, o){
        time = time || 2.4;

        let t = 0, born = false;

        return dt => {
            if(!born){
                born = true;
                card = {
                    main:String(mainText || ""), sub:String(subText || ""),
                    t:0, max:time, mode:"step",
                    color:(o && o.color) || "#ffe9b0"
                };
            }

            t += dt;

            if(card && card.mode === "step")card.t = t;

            if(t >= time){
                if(card && card.mode === "step")card = null;

                return true;
            }

            return false;
        };
    }

    /* включить слоу-мо на dur реальных секунд — сразу при вызове;
       возвращает шаг-пустышку, чтобы работало и как yield T.slow(...) */
    function slow(k, dur){
        if(show){
            show.slowF = clamp(Number(k) || 1, .05, 1);
            show.slowT = Math.max(0, Number(dur) || 0);
        }

        return () => true;
    }

    function drawCine(q){
        if(cine > .01){
            const bh = Math.round(26 * cine);

            px(q, 0, 0, VW, bh, "#05040a");
            px(q, 0, VH - bh, VW, bh, "#05040a");
        }

        if(!card)return;

        const k = soft(card.t / .35) * clamp((card.max - card.t) / .5, 0, 1);

        if(k <= 0)return;

        const y = Math.round(VH / 2);

        q.save();
        q.globalAlpha = k * .55;
        px(q, 0, y - 30, VW, 60, "#07040f");
        q.globalAlpha = k;
        q.textAlign = "center";
        q.textBaseline = "middle";
        q.font = "bold 24px Georgia,serif";
        q.fillStyle = "#05030a";
        q.fillText(card.main, VW / 2 + 2, y - 10);
        q.fillStyle = card.color;
        q.fillText(card.main, VW / 2, y - 12);

        const lw = Math.round(120 * k);

        px(q, Math.round(VW / 2 - lw), y + 2, lw * 2, 1, "#c88aff");

        if(card.sub){
            q.font = "bold 9px monospace";
            q.fillStyle = "#05030a";
            q.fillText(card.sub, VW / 2 + 1, y + 16);
            q.fillStyle = "#d8a0ff";
            q.fillText(card.sub, VW / 2, y + 15);
        }

        q.restore();
    }

    function drawSkipHint(q, s){
        const hard = hardSkippable(s);
        const ff = ffable(s);

        if(!hard && !ff)return;
        if(ff && interactiveNow(s))return;
        if(hint <= 1 && !s.ff)return;

        const label = s.ff ? "×4 · ESC — ОБЫЧНАЯ СКОРОСТЬ" : hard ? "ESC — ПРОПУСТИТЬ" : "ESC — УСКОРИТЬ";

        q.save();
        q.font = "bold 8px monospace";
        q.textAlign = "left";
        q.textBaseline = "top";

        const tw = q.measureText(label).width;
        const x = Math.round(VW - tw - 18), y = 24;
        const a = s.ff ? 1 : .62 * clamp(hint - 1, 0, 1);

        q.globalAlpha = a;
        px(q, x - 6, y - 4, tw + 12, 15, "#05060f");
        px(q, x - 5, y - 3, tw + 10, 13, s.ff ? "#8a4a10" : "#3a2a5c");
        px(q, x - 5, y - 3, tw + 10, 2, s.ff ? "#ffb84a" : "#8a6ad0");
        q.fillStyle = "#05060f";
        q.fillText(label, x + 1, y);
        q.fillStyle = s.ff ? "#ffe9b0" : "#e6dcff";
        q.fillText(label, x, y - 1);
        q.restore();
    }

    function frame(dt){
        const s = show;

        const rawDt = clamp(dt, 0, .05);

        dt = rawDt;
        s.time += dt;
        visualTime += dt;
        if(window.ArtsBackKnightBody)window.ArtsBackKnightBody.clock += dt;
        hint += dt;
        cine += (cineTarget - cine) * Math.min(1, rawDt * 5);

        if(card && card.mode === "auto"){
            card.t += rawDt;
            if(card.t >= card.max)card = null;
        }

        /* слоу-мо: окно в реальном времени, внутри — замедленный dt для всего */
        if(s.slowT > 0){
            s.slowT -= rawDt;

            if(s.slowT <= 0){
                s.slowT = 0;
                s.slowF = 1;
            }else dt *= s.slowF || 1;
        }

        /* ускорение: сценарий и update идут быстрее, счётчики сцены — как обычно.
           В интерактивный момент (выбор) ускорение гаснет само. */
        if(s.ff){
            if(interactiveNow(s))s.ff = false;
            else dt *= s.ffSpeed || 4;
        }

        tickLine(dt);

        /* несколько шагов сценария могут закончиться в одном кадре */
        for(let guard = 0; s.run && guard < 24; guard++){
            if(!s.wait){
                const step = s.run.next();

                if(step.done){
                    s.run = null;
                    stop(false);
                    return;
                }

                s.wait = step.value;
            }

            if(typeof s.wait === "function" && !s.wait(guard ? 0 : dt))break;

            s.wait = null;

            if(show !== s)return;
        }

        if(s.update)s.update(dt);
        if(show !== s)return;

        c.save();
        c.imageSmoothingEnabled = false;
        s.draw(c, dt);
        drawLine(c);

        drawSkipHint(c, s);
        drawCine(c);

        c.restore();
    }

    const frameBefore = window.realmFrame07;

    window.realmFrame07 = function(dt){
        if(show){
            try{
                return frame(dt);
            }catch(error){
                /* сцена не должна запирать игру: при ошибке сразу заканчиваем */
                console.error("[THEATRE 0.24]", error);
                /* Ошибка — не команда игрока пропустить финал. */
                stop(false);
                return undefined;
            }
        }

        const result = frameBefore.apply(this, arguments);

        if(curtain){
            curtain.t += dt;

            const k = 1 - curtain.t / curtain.max;

            if(k <= 0)curtain = null;
            else{
                c.save();
                c.globalAlpha = soft(k);
                c.fillStyle = curtain.color;
                c.fillRect(0, 0, VW, VH);
                c.restore();
            }
        }

        return result;
    };

    function key(e, down){
        if(!show)return false;
        if(down)held.add(e.code);
        else held.delete(e.code);
        if(show.key && show.key(e.code, down, e.repeat))return true;

        if(down && !e.repeat){
            /* сцены, которым ESC нужен самим (пауза боя, меню гибели), отвечают
               из show.key раньше; все остальные получают здесь пропуск/ускорение */
            if(e.code === "Escape")trySkip();
            else if(["Space", "Enter", "KeyF", "KeyE", "NumpadEnter"].includes(e.code))press();
        }

        return true;
    }

    /* Escape прежний код перехватывает раньше остальных клавиш */
    const castleBefore = window.castleKey08;

    window.castleKey08 = function(e){
        if(show){
            key(e, true);
            return true;
        }

        return castleBefore ? castleBefore.apply(this, arguments) : false;
    };

    window.addEventListener("keydown", e => {
        if(!show || e.code === "F11")return;

        key(e, true);
        e.preventDefault();
        e.stopImmediatePropagation();
    }, true);

    window.addEventListener("keyup", e => {
        if(show)key(e, false);
    }, true);

    canvas.addEventListener("mousedown", e => {
        if(!show)return;

        held.add("Mouse" + e.button);

        /* клик по плашке пропуска в правом верхнем углу — тот же skip, что ESC */
        if(e.button === 0 && hardSkippable(show) && show.time > .6 && hint > 1){
            try{
                const r = canvas.getBoundingClientRect();
                const mx = (e.clientX - r.left) / Math.max(1, r.width) * VW;
                const my = (e.clientY - r.top) / Math.max(1, r.height) * VH;

                if(mx > VW - 190 && my > 18 && my < 46){
                    stop(true);
                    return;
                }
            }catch(error){}
        }

        if(show.key && show.key("Mouse" + e.button, true))return;
        if(e.button === 0)press();
    });

    window.addEventListener("mouseup", e => {
        held.delete("Mouse" + e.button);

        if(show && show.key)show.key("Mouse" + e.button, false);
    });

    window.addEventListener("blur", () => {
        held.clear();

        if(show && show.blur)show.blur();
    });

    /* кнопки поверх холста в сцене не нужны */
    const css = document.createElement("style");

    css.textContent = "body.story024 #artsback-arsenal-012,body.story024 #artsback-network-014,body.story024 #fps091{display:none!important}";
    document.head.appendChild(css);

    window.ArtsBackTheatre = {
        version:"0.24",
        px, layer, base, film, grab, blit, glow, soft, clamp, say,
        start, stop, drop, trySkip,
        setCine, showCard, title:titleCard, slow,
        held,
        /* музыка боя вместо музыки меню (audio019) */
        battle:false,
        get active(){ return Boolean(show); },
        get line(){ return line; },
        get cine(){ return cine; },
        wait(time){
            let t = 0;

            return dt => (t += dt) >= time;
        },
        tween(time, fn){
            let t = 0;

            return dt => {
                t = Math.min(time, t + dt);
                fn(t / time, dt);

                return t >= time;
            };
        },
        sfx(name, o){
            try{ window.ArtsBackSound.play(name, o); }catch(error){}
        },
        /* ждать, пока не случится */
        until:fn => dt => Boolean(fn(dt)),
        now(fn){
            return () => { fn(); return true; };
        }
    };

    console.info("[THEATRE 0.24] сцена готова");
})();
