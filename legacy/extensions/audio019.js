/* ============================================================
   ABYSS KNIGHT 0.19 — AUDIO LAYER
   ------------------------------------------------------------------
   Музыка (HTMLAudio, потоково, без раздувания памяти):
     · Pixel Path      — меню
     · Битва в замке   — игра
     · Final Boss Theme — боссы на земле
     · Финальный босс  — последний бой, когда рыцарь на крыльях
   Кроссфейд, приглушение на паузе, M — выключить/включить.
   SFX удара: сэмпл hard punch через биткрашер + высокий питч —
   звучит «пиксельно» и по-игрушечному.
   Всё в try/catch: если браузер не даёт WebAudio, игра работает как раньше.
   ============================================================ */
(function(){
    "use strict";

    const VERSION019_AUDIO = "0.19-audio";

    if(window.__abyssAudio019)return;
    window.__abyssAudio019 = true;

    const AC = window.AudioContext || window.webkitAudioContext;

    function basePrefix019(){
        try{
            const path = window.location.pathname;

            if(/\/game\/(index\.html)?$/.test(path))return "";

            if(/\/index\.html$/.test(path))return "";

            return "game/";
        }catch(error){
            return "";
        }
    }

    const MUSIC_SRC = {
        menu:["audio/menu.mp3", "game/audio/menu.mp3", "/game/audio/menu.mp3"],
        battle:["audio/battle.mp3", "game/audio/battle.mp3", "/game/audio/battle.mp3"],
        boss:["audio/boss.mp3", "game/audio/boss.mp3", "/game/audio/boss.mp3"],
        final:["audio/final.mp3", "game/audio/final.mp3", "/game/audio/final.mp3"]
    };

    const SFX_SRC = {
        hit:["audio/hit.mp3", "game/audio/hit.mp3", "/game/audio/hit.mp3"]
    };

    const VOLUME = {
        menu:.34,
        battle:.40,
        boss:.46,
        final:.5,
        duck:.35,
        sfx:.55
    };

    const audio019 = {
        ctx:null,
        sfxBus:null,
        buffers:{},
        errors:[],
        muted:false,
        started:false,
        track:"",
        wanted:"",
        ducked:false,
        lastHit:-1,
        elements:{}
    };

    window.artsAudio019 = audio019;
    audio019.open = ()=>context019();
    audio019.quiet = ()=>muted019();

    function fail019(where, error){
        if(audio019.errors.length < 8){
            audio019.errors.push(where + ": " + (error && error.message || error));
        }
    }

    /* ---------- WebAudio: только для эффектов ---------- */

    function context019(){
        if(audio019.ctx)return audio019.ctx;

        if(!AC)return null;

        try{
            const ctx = new AC();
            const sfx = ctx.createGain();

            sfx.gain.value = VOLUME.sfx;
            sfx.connect(ctx.destination);

            audio019.ctx = ctx;
            audio019.sfxBus = sfx;
        }catch(error){
            fail019("context", error);
        }

        return audio019.ctx;
    }

    function muted019(){
        let gameSound = true;

        try{
            gameSound = meta.sound !== false;
        }catch(error){}

        return audio019.muted || !gameSound;
    }

    function loadHitBuffer019(){
        const ctx = context019();

        if(!ctx || audio019.buffers.hit || audio019.pendingHit)return;

        const job = (async()=>{
            const preferred019 = basePrefix019() + "audio/hit.mp3";

            for(const url of [preferred019].concat(SFX_SRC.hit)){
                try{
                    const response = await fetch(url, {cache:"force-cache"});

                    if(!response.ok)continue;

                    const raw = await response.arrayBuffer();

                    const buffer = await new Promise((resolve, reject)=>{
                        const result = ctx.decodeAudioData(raw, resolve, reject);

                        if(result && result.then)result.then(resolve, reject);
                    });

                    audio019.buffers.hit = buffer;

                    return buffer;
                }catch(error){
                    fail019("load " + url, error);
                }
            }

            return null;
        })();

        audio019.pendingHit = job;
    }

    /* ---------- музыка ---------- */

    function elementFor019(name){
        if(audio019.elements[name])return audio019.elements[name];

        if(typeof Audio !== "function")return null;

        try{
            const el = new Audio();

            const preferred = basePrefix019() + "audio/" + name + ".mp3";

            el.src = preferred;

            MUSIC_SRC[name] = [preferred].concat(MUSIC_SRC[name]);
            el.loop = true;
            el.preload = "auto";
            el.volume = 0;

            el.addEventListener("error", ()=>{
                /* запасные пути, если корень сайта другой */
                const list = MUSIC_SRC[name];
                const current = el.getAttribute("src") || "";

                const index = list.findIndex(url=>current.indexOf(url) >= 0);

                if(index >= 0 && index + 1 < list.length){
                    el.src = list[index + 1];
                    el.load();

                    if(audio019.started)playElement019(el);
                }
            });

            audio019.elements[name] = el;

            return el;
        }catch(error){
            fail019("audio element " + name, error);

            return null;
        }
    }

    function playElement019(el){
        try{
            const promise = el.play();

            if(promise && promise.catch)promise.catch(error=>fail019("play", error));
        }catch(error){
            fail019("play sync", error);
        }
    }

    function musicTarget019(name){
        if(muted019())return 0;

        if(audio019.track !== name)return 0;

        const base = VOLUME[name] || .35;

        return audio019.ducked ? base * VOLUME.duck : base;
    }

    function tickMusic019(){
        elementFor019("menu");
        elementFor019("battle");

        Object.keys(audio019.elements).forEach(name=>{
            const el = audio019.elements[name];
            const target = musicTarget019(name);
            const next = el.volume + (target - el.volume) * (target > el.volume ? .3 : .2);

            try{
                el.volume = Math.max(0, Math.min(1, next < .006 ? 0 : next));

                /* темы боссов не крутятся вхолостую: затихли — встали на начало */
                if(el.volume === 0 && audio019.track !== name && (name === "boss" || name === "final") && !el.paused){
                    el.pause();
                    el.currentTime = 0;
                }
            }catch(error){}
        });
    }

    function setTrack019(name){
        if(!name || audio019.track === name)return;

        audio019.track = name;

        const el = name === "quiet" ? null : elementFor019(name);

        if(el && audio019.started)playElement019(el);
    }

    /* ---------- состояние игры ---------- */

    function gameMode019(){
        try{
            if(typeof mode !== "undefined" && mode)return mode;
        }catch(error){}

        return "menu";
    }

    function gamePanel019(){
        try{
            if(typeof panel !== "undefined" && panel)return panel;
        }catch(error){}

        return "";
    }

    /* живой босс в зале (спит он или уже дерётся) — играет тема босса */
    function bossNear019(){
        try{
            return !home07 && castleMode08() && enemies.some(e=>e.type === "boss" && !e.dead);
        }catch(error){
            return false;
        }
    }

    function sync019(){
        if(!audio019.started)return;

        const T = window.ArtsBackTheatre;
        const playing = gameMode019() === "play" || Boolean(T?.battle);
        /* сцена может заказать свою тему: "final", "boss", "menu", "quiet" */
        const scene = T?.active || T?.battle ? T?.music : "";

        setTrack019(scene || (playing || T?.active && !home07 ? bossNear019() ? "boss" : playing ? "battle" : "menu" : "menu"));

        audio019.ducked = playing && gamePanel019() !== "" && !window.ArtsBackTheatre?.battle;

        tickMusic019();
    }

    function unlock019(){
        const ctx = context019();

        if(ctx){
            try{
                if(ctx.state === "suspended")ctx.resume();
            }catch(error){
                fail019("resume", error);
            }
        }

        loadHitBuffer019();

        if(audio019.started)return;

        audio019.started = true;

        audio019.wanted = gameMode019() === "play" ? "battle" : "menu";

        audio019.track = audio019.wanted;

        ["menu", "battle"].forEach(name=>{
            const el = elementFor019(name);

            if(el)playElement019(el);
        });

        sync019();
    }

    ["pointerdown", "keydown", "touchstart"].forEach(type=>{
        window.addEventListener(type, unlock019, {passive:true});
    });

    document.addEventListener("visibilitychange", ()=>{
        const ctx = audio019.ctx;

        if(ctx){
            try{
                if(document.hidden)ctx.suspend();
                else ctx.resume();
            }catch(error){}
        }

        Object.values(audio019.elements).forEach(el=>{
            try{
                if(document.hidden)el.pause();
                else if(audio019.started && (el.volume > 0 || el === audio019.elements[audio019.track]))playElement019(el);
            }catch(error){}
        });
    });

    window.addEventListener("keydown", event=>{
        if(event.code !== "KeyM")return;

        if(event.ctrlKey || event.metaKey || event.altKey)return;

        audio019.muted = !audio019.muted;

        tickMusic019();

        try{
            if(typeof notice === "function"){
                notice(audio019.muted ? "Звук выключен (M)" : "Звук включён (M)", "#cbd6ea");
            }
        }catch(error){}
    });

    /* ---------- пиксельный удар ---------- */

    function crushCurve019(bits){
        const steps = Math.pow(2, Math.max(2, bits));
        const curve = new Float32Array(1024);

        for(let i = 0; i < 1024; i++){
            const x = (i / 1023) * 2 - 1;

            curve[i] = Math.round(x * steps) / steps;
        }

        return curve;
    }

    let CRUSH019 = null;

    function playHit019(power){
        const ctx = context019();

        if(!ctx || !audio019.buffers.hit || muted019())return;

        const now = ctx.currentTime;

        if(now - audio019.lastHit < .035)return;

        audio019.lastHit = now;

        try{
            const strength = Math.max(.35, Math.min(1.6, (power || 10) / 22));

            const source = ctx.createBufferSource();

            source.buffer = audio019.buffers.hit;

            /* «игрушечный» питч + лёгкий разброс */
            source.playbackRate.value = 1.45 + Math.random() * .35;

            if(!CRUSH019)CRUSH019 = crushCurve019(5);

            const crusher = ctx.createWaveShaper();

            crusher.curve = CRUSH019;
            crusher.oversample = "none";

            const low = ctx.createBiquadFilter();

            low.type = "lowpass";
            low.frequency.value = 3400 + Math.random() * 1200;
            low.Q.value = .7;

            const high = ctx.createBiquadFilter();

            high.type = "highpass";
            high.frequency.value = 180;

            const gain = ctx.createGain();
            const peak = Math.min(1, .42 * strength);

            gain.gain.setValueAtTime(.0001, now);
            gain.gain.exponentialRampToValueAtTime(peak, now + .006);
            gain.gain.exponentialRampToValueAtTime(.0001, now + .26);

            source.connect(crusher);
            crusher.connect(low);
            low.connect(high);
            high.connect(gain);
            gain.connect(audio019.sfxBus);

            source.start(now);
            source.stop(now + .3);
        }catch(error){
            fail019("hit", error);
        }
    }

    function noiseBuffer019(seconds){
        const ctx = context019();

        if(!ctx)return null;

        const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for(let i = 0; i < length; i++){
            data[i] = (Math.random() * 2 - 1) * (1 - i / length);
        }

        return buffer;
    }

    let NOISE019 = null;

    function playWhoosh019(up){
        const ctx = context019();

        if(!ctx || muted019())return;

        try{
            if(!NOISE019)NOISE019 = noiseBuffer019(.3);

            if(!NOISE019)return;

            const now = ctx.currentTime;
            const source = ctx.createBufferSource();
            const band = ctx.createBiquadFilter();
            const gain = ctx.createGain();

            source.buffer = NOISE019;

            band.type = "bandpass";
            band.Q.value = 1.1;
            band.frequency.setValueAtTime(up ? 420 : 900, now);
            band.frequency.exponentialRampToValueAtTime(up ? 1500 : 220, now + .22);

            gain.gain.setValueAtTime(.0001, now);
            gain.gain.exponentialRampToValueAtTime(up ? .11 : .09, now + .03);
            gain.gain.exponentialRampToValueAtTime(.0001, now + .24);

            source.connect(band);
            band.connect(gain);
            gain.connect(audio019.sfxBus);

            source.start(now);
            source.stop(now + .26);
        }catch(error){
            fail019("whoosh", error);
        }
    }

    function playLand019(){
        const ctx = context019();

        if(!ctx || muted019())return;

        try{
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "square";
            osc.frequency.setValueAtTime(190, now);
            osc.frequency.exponentialRampToValueAtTime(70, now + .16);

            gain.gain.setValueAtTime(.0001, now);
            gain.gain.exponentialRampToValueAtTime(.14, now + .008);
            gain.gain.exponentialRampToValueAtTime(.0001, now + .2);

            osc.connect(gain);
            gain.connect(audio019.sfxBus);

            osc.start(now);
            osc.stop(now + .22);
        }catch(error){
            fail019("land", error);
        }
    }

    /* ---------- хуки в игру ---------- */

    try{
        if(typeof hit === "function"){
            const OLD_HIT019 = hit;

            hit = function(e, value){

                try{
                    if(e && !e.dead && e.type !== "dummy"){
                        playHit019(value);
                    }
                }catch(error){}

                return OLD_HIT019.apply(this, arguments);
            };

            window.__OLD_HIT019 = OLD_HIT019;
        }
    }catch(error){
        fail019("hook hit", error);
    }

    window.artsBack019AudioPlayHit = playHit019;
    window.artsBack019AudioWhoosh = playWhoosh019;
    window.artsBack019AudioLand = playLand019;
    window.artsBack019AudioUnlock = unlock019;
    window.artsBack019AudioSync = sync019;
    window.artsBack019AudioMute = value=>{
        audio019.muted = value === undefined ? !audio019.muted : !!value;

        tickMusic019();
    };

    /* тик: плавная громкость + переключение трека */
    setInterval(()=>{
        try{
            sync019();
        }catch(error){
            fail019("sync", error);
        }
    }, 120);

    try{
        console.info("%c ABYSS AUDIO 0.19 ","background:#2a1b40;color:#ffd48a", VERSION019_AUDIO);
    }catch(error){}
})();
