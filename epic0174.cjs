"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;
const P = file => path.join(ROOT, file);
const exists = file => fs.existsSync(P(file));
const read = file => fs.readFileSync(P(file), "utf8");

function write(file, text) {
    const target = P(file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text, "utf8");
}

function serialize(fn) {
    return "\n;(" + fn.toString() + ")();\n";
}

function check(source, filename) {
    new vm.Script(source, { filename });
}

/* ======================================================
   PAYLOAD — EPIC FINALE 0.17.4
   Battles juice + final-boss victory cutscene (skippable,
   smooth, dt-based) + global menu/skip escapes + castle
   locations rework (per-region foreground architecture).
====================================================== */

function epicFinale0174() {

    "use strict";

    const VERSION0174_EPIC = true;

    if (window.__AB_EPIC_0174__) return;
    window.__AB_EPIC_0174__ = true;

    const TAU174 = Math.PI * 2;
    const TRANSFORM_SPEED174 = 1.45;
    const FINALE_DURATION174 = 9.8;

    /* ---------------- helpers ---------------- */

    function clamp174(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function lerp174(a, b, f) { return a + (b - a) * f; }
    function seg174(t, a, b) { return clamp174((t - a) / (b - a), 0, 1); }
    function easeOutCubic174(x) { x = clamp174(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
    function easeInOutCubic174(x) { x = clamp174(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function easeOutBack174(x) { x = clamp174(x, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
    function easeInQuad174(x) { x = clamp174(x, 0, 1); return x * x; }
    function smooth174(x) { x = clamp174(x, 0, 1); return x * x * (3 - 2 * x); }
    function gauss174(t, c0, s) { const d = (t - c0) / s; return Math.exp(-d * d); }
    function noise174(t) { return (Math.sin(t * 91.7) + Math.sin(t * 47.3 + 1.7) * .6) / 1.6; }
    function strHash174(str) { let h = 7; const s = String(str || ""); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
    function mulberry174(seed) {
        let a = seed >>> 0;
        return function () {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            let t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    function hexA174(hex, alpha) {
        const n = parseInt(String(hex).slice(1), 16);
        return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + clamp174(alpha, 0, 1) + ")";
    }
    function mix174(c1, c2, f) {
        const a = parseInt(String(c1).slice(1), 16), b = parseInt(String(c2).slice(1), 16);
        const r = Math.round(lerp174((a >> 16) & 255, (b >> 16) & 255, f));
        const g = Math.round(lerp174((a >> 8) & 255, (b >> 8) & 255, f));
        const bl = Math.round(lerp174(a & 255, b & 255, f));
        return "rgb(" + r + "," + g + "," + bl + ")";
    }
    function keysAt174(keys, t) {
        if (t <= keys[0][0]) return keys[0][1];
        for (let i = 1; i < keys.length; i++) {
            if (t <= keys[i][0]) {
                const a = keys[i - 1], b = keys[i];
                const f = (t - a[0]) / Math.max(.0001, b[0] - a[0]);
                return lerp174(a[1], b[1], easeInOutCubic174(f));
            }
        }
        return keys[keys.length - 1][1];
    }

    /* ---------------- state ---------------- */

    let active174 = true;
    let errors174 = 0;
    let lastErr174 = "";
    let clock174 = 0;
    let hitStop174 = 0;
    let lastHitStopT174 = -10;
    let killSlow174 = 0;
    let shake174 = 0;
    let hurtFlash174 = 0;
    let bigFlash174 = 0;
    let attackDir174 = 1;
    let lastBoss174 = null;
    let vigGrad174 = null;
    let vigKey174 = "";

    const dmgNums174 = [];
    const slashes174 = [];
    const ghosts174 = [];
    const rings174 = [];
    const bossBand174 = new WeakMap();
    const phaseFx174 = { t: 99, max: 1.5, text: "", color: "#ffb36b" };

    const finale174 = {
        active: false, ended: false, time: 0,
        seed: 1, bossName: "", phasesSeen: 0,
        sparks: [], ash: [], embers: [], petals: [], shards: []
    };

    function err174(e) {
        errors174++;
        const m = (e && e.message) || String(e);
        if (m !== lastErr174) {
            lastErr174 = m;
            try { console.warn("[EPIC 0174]", e); } catch (ignore) {}
        }
        if (errors174 > 40) active174 = false;
    }
    function safe174(fn) {
        try { return fn(); } catch (e) { err174(e); return undefined; }
    }
    function isFn174(f) { return typeof f === "function"; }

    /* ---------------- captured originals ---------------- */

    const old174 = {
        update: typeof update === "function" ? update : null,
        drawWorld: typeof drawWorld === "function" ? drawWorld : null,
        hit: typeof hit === "function" ? hit : null,
        kill: typeof kill === "function" ? kill : null,
        hurt: typeof hurt === "function" ? hurt : null,
        sword: typeof sword === "function" ? sword : null,
        ending: typeof ending07 === "function" ? ending07 : null,
        frame: typeof window.realmFrame07 === "function" ? window.realmFrame07 : null,
        initialize: typeof initialize07 === "function" ? initialize07 : null,
        loadMap: typeof loadMap07 === "function" ? loadMap07 : null,
        mainMenu: typeof mainMenu === "function" ? mainMenu : null,
        resume: typeof resume === "function" ? resume : null
    };

    /* ---------------- small game-state helpers ---------------- */

    function gol174(name) {
        try {
            if (name === "home") return typeof home07 !== "undefined" ? Boolean(home07) : false;
            if (name === "training") return typeof training !== "undefined" ? Boolean(training) : false;
            if (name === "mode") return typeof mode !== "undefined" ? mode : "";
            if (name === "panel") return typeof panel !== "undefined" ? panel : "";
            if (name === "region") return typeof region07 !== "undefined" && Number.isFinite(region07) ? region07 : 0;
            if (name === "hall") return typeof hall08 !== "undefined" && Number.isFinite(hall08) ? hall08 : 0;
            if (name === "transforming") return typeof transforming011 !== "undefined" ? transforming011 : null;
        } catch (e) { return null; }
        return null;
    }

    function isCastle174() {
        return safe174(function () {
            return typeof castleMode08 === "function" && Boolean(castleMode08());
        }) || false;
    }

    function isBossHall174() {
        return safe174(function () {
            if (typeof bossHall08 !== "function") return false;
            return gol174("hall") === bossHall08();
        }) || false;
    }

    function quality174() {
        const q = safe174(function () {
            if (typeof quality013 === "function") return Number(quality013());
            return 3;
        });
        return Number.isFinite(q) ? clamp174(Math.round(q), 0, 3) : 3;
    }

    function swordColor174() {
        const id = safe174(function () {
            return typeof state011 === "function" ? Number(state011().sword) || 0 : 0;
        });
        const cols = ["#a5dcff", "#ffda72", "#8fe96a", "#ff9b47", "#84eeff", "#d888ff"];
        return cols[clamp174(id || 0, 0, 5)] || cols[0];
    }

    function project174(x, y, z) {
        return safe174(function () { return project(x, y, z || 0); }) || { x: x || 0, y: y || 0 };
    }

    function bossName174() {
        const n = safe174(function () {
            if (typeof BOSSES06 !== "undefined" && BOSSES06 && BOSSES06[4] && BOSSES06[4].name) return BOSSES06[4].name;
            return "";
        });
        return n || "ПОСЛЕДНИЙ ПРАВИТЕЛЬ";
    }

    /* ---------------- Theatre (0.24+) integration ----------------
       The story theatre owns the finale on 0.24+ trees: its scenes are
       skippable:false by design and there is no menu button inside a
       scene. We do NOT replace that finale; we only add an explicit
       user-controlled escape: force-skip the current scene or bail to
       the main menu. Theatre.stop() honours window.__AB_EPIC_FORCE_*
       flags (patched by this installer into engine/story/Theatre.js);
       on trees without the patch, stop(false) still ends the scene. */

    function theatre174() {
        try {
            return (typeof window !== "undefined" && window.ArtsBackTheatre) ? window.ArtsBackTheatre : null;
        } catch (e) { return null; }
    }

    function theatreActive174() {
        const T = theatre174();
        if (!T) return false;
        try { return Boolean(T.active); } catch (e) { return false; }
    }

    function theatreFinalePresent174() {
        try { return Boolean(window.ArtsBackTheatre && window.ArtsBackFinale); }
        catch (e) { return false; }
    }

    function skipTheatre174() {
        const T = theatre174();
        if (!T || !theatreActive174()) return false;
        safe174(function () { window.__AB_EPIC_FORCE_SKIP__ = true; });
        let ok = false;
        safe174(function () { ok = T.stop(true) !== false; });
        safe174(function () { window.__AB_EPIC_FORCE_SKIP__ = false; });
        if (!ok) safe174(function () { T.stop(false); });
        return true;
    }

    function menuFromTheatre174() {
        const T = theatre174();
        safe174(function () { window.__AB_EPIC_FORCE_MENU__ = true; });
        if (T && theatreActive174()) safe174(function () { T.stop(true); });
        safe174(function () { window.__AB_EPIC_FORCE_MENU__ = false; });
        menuFromCutscene174();
    }

    function epicMenuButton174() {
        if (theatreActive174()) { menuFromTheatre174(); return; }
        menuFromCutscene174();
    }

    /* ---------------- DOM: buttons & pause ---------------- */

    const ui174 = { host: null, skip: null, menu: null, pause: null, last: "" };

    function setBtns174(showCut, showPause) {
        const key = (showCut ? "c" : "-") + (showPause ? "p" : "-");
        if (ui174.last === key || !ui174.host) return;
        ui174.last = key;
        safe174(function () {
            ui174.skip.style.display = showCut ? "" : "none";
            ui174.menu.style.display = showCut ? "" : "none";
            ui174.pause.style.display = showPause ? "" : "none";
            ui174.host.style.display = (showCut || showPause) ? "flex" : "none";
        });
    }

    function buildButtons174() {
        if (ui174.host || typeof document === "undefined" || !document.body) return;
        safe174(function () {
            const host = document.createElement("div");
            host.id = "abEpic174Bar";
            host.setAttribute("style", "position:fixed;right:14px;bottom:14px;z-index:99999;display:flex;gap:8px;font-family:Georgia,'Times New Roman',serif;");
            function mk(label, title) {
                const b = document.createElement("button");
                b.type = "button";
                b.textContent = label;
                b.title = title || "";
                b.setAttribute("style", "cursor:pointer;background:rgba(10,14,28,.90);color:#f3d9a4;border:1px solid #b38955;border-radius:10px;padding:9px 14px;font-size:14px;font-weight:700;letter-spacing:.03em;box-shadow:0 4px 18px rgba(0,0,0,.55);");
                return b;
            }
            ui174.skip = mk("⏭ Пропустить катсцену", "Esc / Enter — пропустить");
            ui174.skip.addEventListener("click", function () {
                if (finale174.active) finishFinale174(false);
                else if (theatreActive174()) skipTheatre174();
                else skipTransformation174();
            });
            ui174.menu = mk("☰ В главное меню", "M — в главное меню");
            ui174.menu.addEventListener("click", function () { epicMenuButton174(); });
            ui174.pause = mk("☰ Меню", "Esc / P — пауза");
            ui174.pause.addEventListener("click", function () { openPause174(); });
            host.appendChild(ui174.skip);
            host.appendChild(ui174.menu);
            host.appendChild(ui174.pause);
            document.body.appendChild(host);
            ui174.host = host;
            setBtns174(false, false);
        });
    }

    function openPause174() {
        if (finale174.active || gol174("transforming")) return;
        if (gol174("mode") !== "play") return;
        safe174(function () {
            if (typeof pauseMenu === "function") { pauseMenu(); return; }
            if (typeof menu === "function") {
                menu("ПАУЗА",
                    "<div class=\"box\"><p>Игра на паузе. Прогресс уже сохранён — можно спокойно вернуться в главное меню.</p></div>" +
                    "<button onclick=\"window.abEpicResume174()\">ПРОДОЛЖИТЬ</button>" +
                    "<button onclick=\"window.abEpicMenu174()\">ГЛАВНОЕ МЕНЮ</button>",
                    "pause");
            }
        });
    }

    function augmentPause174() {
        safe174(function () {
            if (typeof document === "undefined") return;
            const w = document.getElementById("window");
            if (!w || !w.querySelector) return;
            if (w.querySelector("[data-ab-epic-menu=\"1\"]")) return;
            const b = document.createElement("button");
            b.setAttribute("data-ab-epic-menu", "1");
            b.textContent = "☰  ГЛАВНОЕ МЕНЮ";
            b.addEventListener("click", function () { window.abEpicMenu174(); });
            w.appendChild(b);
        });
    }

    /* ---------------- skips & menu escapes ---------------- */

    function skipTransformation174() {
        const tr = gol174("transforming");
        if (!tr) return false;
        let ok = false;
        safe174(function () {
            if (typeof finishTransformation011 === "function") {
                finishTransformation011();
                ok = true;
            }
        });
        if (!ok) {
            safe174(function () { transforming011 = null; });
            safe174(function () { if (typeof resume === "function") resume(); });
        }
        return true;
    }

    function menuFromCutscene174() {
        finale174.active = false;
        safe174(function () { if (typeof transforming011 !== "undefined") transforming011 = null; });
        safe174(function () { if (typeof clearInput === "function") clearInput(); });
        safe174(function () {
            if (typeof mainMenu === "function") mainMenu();
            else if (typeof window !== "undefined" && old174.mainMenu) old174.mainMenu();
        });
        setBtns174(false, false);
    }

    function finishFinale174(toMenu) {
        if (!finale174.active) return;
        finale174.active = false;
        finale174.ended = true;
        safe174(function () { if (typeof clearInput === "function") clearInput(); });
        if (toMenu) {
            safe174(function () { if (typeof transforming011 !== "undefined") transforming011 = null; });
            safe174(function () {
                if (typeof mainMenu === "function") mainMenu();
                else if (old174.mainMenu) old174.mainMenu();
            });
            setBtns174(false, false);
            return;
        }
        let done = false;
        safe174(function () {
            if (old174.ending) { old174.ending(); done = true; }
        });
        if (!done) {
            safe174(function () { if (typeof mainMenu === "function") mainMenu(); });
        }
    }

    /* ---------------- keyboard ---------------- */

    safe174(function () {
        if (typeof window === "undefined" || !window.addEventListener) return;

        window.addEventListener("keydown", function (e) {
            if (!active174 || !e) return;
            try {
                if (typeof HTMLInputElement !== "undefined" && e.target instanceof HTMLInputElement) return;
                if (typeof HTMLTextAreaElement !== "undefined" && e.target instanceof HTMLTextAreaElement) return;
            } catch (ignore) {}

            if (finale174.active) {
                if (finale174.time < .35) return;
                if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
                    e.preventDefault();
                    try { e.stopImmediatePropagation(); } catch (ignore) {}
                    finishFinale174(false);
                } else if (e.code === "KeyM") {
                    e.preventDefault();
                    finishFinale174(true);
                }
                return;
            }

            if (gol174("transforming")) return; // 0.11 handler blocks keydown; keyup below still works

            if (gol174("mode") === "play" && (e.code === "Escape" || e.code === "KeyP")) {
                if (gol174("panel") === "pause") return;
                e.preventDefault();
                openPause174();
            }
        }, true);

        // keyup is NOT blocked by the 0.11 transformation handler nor by Theatre — keyboard escape during cinematics
        window.addEventListener("keyup", function (e) {
            if (!active174 || !e) return;
            if (finale174.active) {
                if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") finishFinale174(false);
                else if (e.code === "KeyM") finishFinale174(true);
                return;
            }
            if (theatreActive174()) {
                // Space/Enter advance theatre dialogue — do not hijack them on keyup
                if (e.code === "Escape") skipTheatre174();
                else if (e.code === "KeyM") menuFromTheatre174();
                return;
            }
            if (gol174("transforming")) {
                if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") skipTransformation174();
                else if (e.code === "KeyM") menuFromCutscene174();
            }
        });
    });

    /* ---------------- CASTLE REWORK ---------------- */

    const CASTLE174 = [
        { name: "Рассветный зал", banner: "#2b4a73", banner2: "#1a3252", trim: "#dcb96e", glow: "#ffcf96", mist: "#8fa8c8", mistA: .05, tint: "#5b84b8", emblem: "sword" },
        { name: "Королевский зал", banner: "#4a2a66", banner2: "#2e1a44", trim: "#e8c476", glow: "#ffb36b", mist: "#a583c4", mistA: .06, tint: "#7a4fae", emblem: "crown" },
        { name: "Затопленный зал", banner: "#1f4d3a", banner2: "#122f23", trim: "#cfe08a", glow: "#ffe6a3", mist: "#63b184", mistA: .13, tint: "#2f8563", emblem: "gem" },
        { name: "Пепельный зал", banner: "#6b2b21", banner2: "#431a13", trim: "#ffb36b", glow: "#ff9a55", mist: "#c08a63", mistA: .09, tint: "#a04a30", emblem: "flame" },
        { name: "Зал Бездны", banner: "#46204f", banner2: "#281130", trim: "#e8c476", glow: "#ff6d8a", mist: "#9a68ad", mistA: .11, tint: "#8a3572", emblem: "eye" }
    ];

    const dust174 = [];
    (function () {
        const rnd = mulberry174(174174);
        for (let i = 0; i < 42; i++) dust174.push({ fx: rnd(), fy: rnd(), r: .7 + rnd() * 1.5, sp: .5 + rnd() * 1.2, ph: rnd() * TAU174 });
    })();

    function torchFlame174(ctx, x, y, s, pal, t, seed) {
        const flick = .86 + .16 * Math.sin(t * 11 + seed * 3.1) + .08 * Math.sin(t * 23 + seed * 7.3);
        const h = 17 * s * flick;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const gr = 52 * s * (0.9 + .18 * Math.sin(t * 9 + seed));
        const g = ctx.createRadialGradient(x, y - h * .4, 2, x, y - h * .4, gr);
        g.addColorStop(0, hexA174(pal.glow, .5));
        g.addColorStop(.45, hexA174(pal.glow, .16));
        g.addColorStop(1, hexA174(pal.glow, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y - h * .4, gr, 0, TAU174); ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        // flame layers
        const layers = [["#ff7a26", 1, .85], ["#ffb347", .66, .95], ["#fff3b0", .38, 1]];
        for (let i = 0; i < layers.length; i++) {
            const lh = h * layers[i][1];
            const lw = 6.4 * s * layers[i][1] * (0.9 + .2 * Math.sin(t * 13 + seed + i));
            const lean = Math.sin(t * 7.3 + seed * 2 + i) * 1.8 * s;
            ctx.fillStyle = layers[i][0];
            ctx.globalAlpha = layers[i][2];
            ctx.beginPath();
            ctx.moveTo(x - lw, y);
            ctx.quadraticCurveTo(x - lw * .7 + lean * .3, y - lh * .7, x + lean, y - lh);
            ctx.quadraticCurveTo(x + lw * .7 + lean * .3, y - lh * .7, x + lw, y);
            ctx.closePath(); ctx.fill();
        }
        ctx.restore();
    }

    function drawColumn174(ctx, x, W, H, cw, pal, t, seed, bossHall, q, beamH) {
        const side = x < W / 2 ? 0 : 1;
        const innerX = side === 0 ? x + cw : x;
        const s = clamp174(H / 600, .7, 1.3);
        ctx.save();
        // body
        const g = ctx.createLinearGradient(x, 0, x + cw, 0);
        g.addColorStop(0, "rgba(10,13,24,.92)");
        g.addColorStop(side === 0 ? .72 : .28, "#39445e");
        g.addColorStop(1, "rgba(10,13,24,.92)");
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, cw, H);
        // fluting
        ctx.strokeStyle = "rgba(0,0,0,.28)";
        ctx.lineWidth = 1.4;
        for (let i = 1; i <= 3; i++) {
            const lx = x + cw * i / 4;
            ctx.beginPath(); ctx.moveTo(lx, beamH + 12); ctx.lineTo(lx, H - 26); ctx.stroke();
        }
        ctx.strokeStyle = hexA174(pal.tint, .22);
        ctx.beginPath(); ctx.moveTo(innerX + (side === 0 ? -3 : 3), beamH + 12); ctx.lineTo(innerX + (side === 0 ? -3 : 3), H - 26); ctx.stroke();
        // capital
        ctx.fillStyle = "#46536e";
        ctx.fillRect(x - 5, beamH, cw + 10, 13 * s);
        ctx.fillStyle = pal.trim;
        ctx.globalAlpha = .85;
        ctx.fillRect(x - 5, beamH + 13 * s, cw + 10, 2.5);
        ctx.globalAlpha = 1;
        // base plinth
        ctx.fillStyle = "#2b3448";
        ctx.fillRect(x - 5, H - 24 * s, cw + 10, 24 * s);
        ctx.fillStyle = pal.trim;
        ctx.globalAlpha = .7;
        ctx.fillRect(x - 5, H - 24 * s, cw + 10, 2);
        ctx.globalAlpha = 1;
        // wall torches on inner face
        if (q >= 1) {
            const out = side === 0 ? 7 : -7;
            const ys = bossHall ? [.30, .56] : [.34, .62];
            for (let i = 0; i < ys.length; i++) {
                const ty = H * ys[i];
                const fx = innerX + out;
                ctx.fillStyle = "#141a28";
                ctx.fillRect(innerX - 3, ty - 2, 6, 14 * s);
                ctx.fillStyle = "#6e5636";
                ctx.beginPath();
                ctx.moveTo(fx - 6 * s, ty - 4 * s); ctx.lineTo(fx + 6 * s, ty - 4 * s);
                ctx.lineTo(fx + 3 * s, ty + 2 * s); ctx.lineTo(fx - 3 * s, ty + 2 * s);
                ctx.closePath(); ctx.fill();
                torchFlame174(ctx, fx, ty - 3 * s, s * .9, pal, t, seed + side * 17 + i * 5);
            }
            // brazier in boss hall, bottom inner corner
            if (bossHall) {
                const bx = innerX + out * 1.6;
                const by = H - 30 * s;
                ctx.fillStyle = "#1a2233";
                ctx.fillRect(bx - 3 * s, by, 6 * s, 26 * s);
                ctx.fillStyle = "#7a5a34";
                ctx.beginPath();
                ctx.moveTo(bx - 14 * s, by - 3 * s); ctx.lineTo(bx + 14 * s, by - 3 * s);
                ctx.lineTo(bx + 8 * s, by + 5 * s); ctx.lineTo(bx - 8 * s, by + 5 * s);
                ctx.closePath(); ctx.fill();
                torchFlame174(ctx, bx, by - 4 * s, s * 1.7, pal, t, seed + side * 31 + 3);
            }
        }
        ctx.restore();
    }

    function drawEmblem174(ctx, cx, cy, size, pal, kind) {
        ctx.save();
        ctx.translate(cx, cy);
        const u = size / 40;
        if (kind === "sword") {
            ctx.fillStyle = "#e8f2ff";
            ctx.beginPath();
            ctx.moveTo(0, -20 * u); ctx.lineTo(3.4 * u, -6 * u); ctx.lineTo(3.4 * u, 8 * u);
            ctx.lineTo(-3.4 * u, 8 * u); ctx.lineTo(-3.4 * u, -6 * u);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = pal.trim;
            ctx.fillRect(-9 * u, 8 * u, 18 * u, 3.4 * u);
            ctx.fillStyle = "#5a3d26";
            ctx.fillRect(-1.8 * u, 11 * u, 3.6 * u, 7 * u);
            ctx.fillStyle = "#ff4d6a";
            ctx.beginPath(); ctx.arc(0, 20 * u, 3 * u, 0, TAU174); ctx.fill();
        } else if (kind === "crown") {
            ctx.fillStyle = pal.trim;
            ctx.beginPath();
            ctx.moveTo(-16 * u, 12 * u); ctx.lineTo(-16 * u, -4 * u); ctx.lineTo(-8 * u, 4 * u);
            ctx.lineTo(0, -12 * u); ctx.lineTo(8 * u, 4 * u); ctx.lineTo(16 * u, -4 * u);
            ctx.lineTo(16 * u, 12 * u);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#ff4d6a";
            ctx.beginPath(); ctx.arc(0, 2 * u, 3.2 * u, 0, TAU174); ctx.fill();
            ctx.fillStyle = "#7ae0ff";
            ctx.beginPath(); ctx.arc(-10 * u, 6 * u, 2 * u, 0, TAU174); ctx.arc(10 * u, 6 * u, 2 * u, 0, TAU174); ctx.fill();
        } else if (kind === "gem") {
            ctx.fillStyle = pal.trim;
            ctx.beginPath();
            ctx.moveTo(0, -16 * u); ctx.lineTo(12 * u, 0); ctx.lineTo(0, 16 * u); ctx.lineTo(-12 * u, 0);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = pal.banner2;
            ctx.beginPath();
            ctx.moveTo(0, -9 * u); ctx.lineTo(7 * u, 0); ctx.lineTo(0, 9 * u); ctx.lineTo(-7 * u, 0);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = "#bfffc9";
            ctx.beginPath();
            ctx.moveTo(0, -9 * u); ctx.lineTo(7 * u, 0); ctx.lineTo(0, 0);
            ctx.closePath(); ctx.fill();
        } else if (kind === "flame") {
            const cols = ["#ff5a26", "#ffa03c", "#ffe89a"];
            for (let i = 0; i < 3; i++) {
                const sc = 1 - i * .26;
                ctx.fillStyle = cols[i];
                ctx.beginPath();
                ctx.moveTo(0, -18 * u * sc);
                ctx.quadraticCurveTo(13 * u * sc, -2 * u, 9 * u * sc, 10 * u);
                ctx.quadraticCurveTo(5 * u * sc, 16 * u, 0, 16 * u);
                ctx.quadraticCurveTo(-5 * u * sc, 16 * u, -9 * u * sc, 10 * u);
                ctx.quadraticCurveTo(-13 * u * sc, -2 * u, 0, -18 * u * sc);
                ctx.fill();
            }
        } else { // eye
            ctx.strokeStyle = pal.trim;
            ctx.lineWidth = 2.4 * u;
            ctx.beginPath();
            ctx.moveTo(-17 * u, 0);
            ctx.quadraticCurveTo(0, -13 * u, 17 * u, 0);
            ctx.quadraticCurveTo(0, 13 * u, -17 * u, 0);
            ctx.stroke();
            ctx.fillStyle = "#ff4d6a";
            ctx.beginPath(); ctx.arc(0, 0, 6.4 * u, 0, TAU174); ctx.fill();
            ctx.fillStyle = "#160a20";
            ctx.beginPath(); ctx.arc(0, 0, 2.8 * u, 0, TAU174); ctx.fill();
        }
        ctx.restore();
    }

    function drawBanner174(ctx, x, y, w, h, pal, t, seed) {
        const sway = Math.sin(t * 1.25 + seed) * 4;
        const sway2 = Math.sin(t * 1.25 + seed + .6) * 2;
        ctx.save();
        // rod
        ctx.fillStyle = "#241a12";
        ctx.fillRect(x - 7, y - 5, w + 14, 5);
        ctx.fillStyle = pal.trim;
        ctx.beginPath(); ctx.arc(x - 8, y - 2.5, 3.4, 0, TAU174); ctx.arc(x + w + 8, y - 2.5, 3.4, 0, TAU174); ctx.fill();
        // cloth path with V notch
        function clothPath() {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + w, y);
            ctx.lineTo(x + w + sway2, y + h * .84);
            ctx.lineTo(x + w / 2 + sway, y + h * .70);
            ctx.lineTo(x + sway2, y + h * .84);
            ctx.closePath();
        }
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, pal.banner);
        g.addColorStop(1, pal.banner2);
        clothPath();
        ctx.fillStyle = g;
        ctx.fill();
        // moving wave shading
        ctx.save();
        clothPath(); ctx.clip();
        ctx.globalCompositeOperation = "overlay";
        for (let i = 0; i < 4; i++) {
            const wx = x + w * (i / 3) + Math.sin(t * 2 + i * 1.3 + seed) * w * .05;
            ctx.fillStyle = "rgba(255,255,255," + (.05 + .035 * Math.sin(t * 1.7 + i + seed)) + ")";
            ctx.fillRect(wx - w * .09, y, w * .18, h);
        }
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(0,0,0,.18)";
        ctx.fillRect(x, y + h * .8, w, h * .2);
        ctx.restore();
        // borders
        clothPath();
        ctx.strokeStyle = hexA174(pal.trim, .9);
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.save();
        clothPath(); ctx.clip();
        ctx.strokeStyle = hexA174(pal.trim, .4);
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 6, y + 6, w - 12, h - 18);
        ctx.restore();
        // fringe along V edges
        ctx.strokeStyle = hexA174(pal.trim, .85);
        ctx.lineWidth = 1.6;
        for (let i = 1; i < 6; i++) {
            const f = i / 6;
            const x1 = lerp174(x + w, x + w / 2 + sway, f), y1 = lerp174(y + h * .84, y + h * .70, f);
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + 1, y1 + 5); ctx.stroke();
            const x2 = lerp174(x + w / 2 + sway, x + sway2, f), y2 = lerp174(y + h * .70, y + h * .84, f);
            ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 1, y2 + 5); ctx.stroke();
        }
        drawEmblem174(ctx, x + w / 2 + sway * .5, y + h * .36, w * .52, pal, pal.emblem);
        ctx.restore();
    }

    function drawCastle174() {
        const ctx = c;
        const W = (typeof VW === "number" && VW > 0) ? VW : 960;
        const H = (typeof VH === "number" && VH > 0) ? VH : 540;
        const t = (typeof visualTime === "number" && Number.isFinite(visualTime)) ? visualTime : clock174;
        const region = clamp174(Math.round(gol174("region") || 0), 0, 4);
        const pal = CASTLE174[region] || CASTLE174[0];
        const bossHall = isBossHall174();
        const q = quality174();
        const hallNum = gol174("hall") || 0;
        const mapStr = safe174(function () { return typeof mapID07 !== "undefined" ? String(mapID07) : ""; }) || "";
        const seed = (region + 1) * 131 + hallNum * 17 + (strHash174(mapStr) % 89);
        const beamH = Math.max(22, H * .052);

        ctx.save();
        try {
            // warm wash from above
            let g = ctx.createLinearGradient(0, 0, 0, H * .45);
            g.addColorStop(0, hexA174(pal.glow, .13));
            g.addColorStop(1, hexA174(pal.glow, 0));
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H * .45);

            // light shafts
            if (q >= 2) {
                ctx.save();
                ctx.globalCompositeOperation = "lighter";
                for (let i = 0; i < 2; i++) {
                    const x0 = W * (.30 + .42 * i) + Math.sin(t * .13 + seed + i * 2.2) * W * .02;
                    ctx.save();
                    ctx.translate(x0, -H * .04);
                    ctx.rotate(.30);
                    const sg = ctx.createLinearGradient(0, 0, 0, H * .95);
                    sg.addColorStop(0, "rgba(255,244,200," + (.10 + .025 * Math.sin(t * .4 + i + seed)) + ")");
                    sg.addColorStop(1, "rgba(255,244,200,0)");
                    ctx.fillStyle = sg;
                    ctx.fillRect(-W * .035, 0, W * .07, H * .95);
                    ctx.restore();
                }
                ctx.restore();
            }

            // top beam
            const bg = ctx.createLinearGradient(0, 0, 0, beamH);
            bg.addColorStop(0, "#2c3549");
            bg.addColorStop(1, "#151c2c");
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, W, beamH);
            ctx.strokeStyle = "rgba(255,255,255,.07)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let bx = 0; bx <= W; bx += 44) { ctx.moveTo(bx, 0); ctx.lineTo(bx, beamH - 2); }
            ctx.moveTo(0, beamH * .52); ctx.lineTo(W, beamH * .52);
            ctx.stroke();
            ctx.fillStyle = hexA174(pal.trim, .85);
            ctx.fillRect(0, beamH - 2, W, 2);
            const shg = ctx.createLinearGradient(0, beamH, 0, beamH + 12);
            shg.addColorStop(0, "rgba(0,0,0,.4)");
            shg.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = shg;
            ctx.fillRect(0, beamH, W, 12);
            // corbels
            ctx.fillStyle = "#1d2537";
            for (let bx = 24; bx < W; bx += 92) ctx.fillRect(bx, beamH, 15, 8);

            // columns (subtle parallax sway with the hero)
            const cw = clamp174(W * .05, 30, 54);
            const px = safe174(function () { return player && Number.isFinite(player.x) ? player.x : 0; }) || 0;
            const sway = clamp174(Math.sin(px * .0016) * 6, -6, 6);
            drawColumn174(ctx, sway, W, H, cw, pal, t, seed, bossHall, q, beamH);
            drawColumn174(ctx, W - cw + sway * .6, W, H, cw, pal, t, seed + 101, bossHall, q, beamH);

            // banners
            let bw = clamp174(W * .085, 54, 98);
            if (bossHall) bw *= 1.3;
            const bh = beamH + bw * 1.85;
            if (bossHall) {
                drawBanner174(ctx, W * .185, beamH + 4, bw, bh, pal, t, seed + 3);
                drawBanner174(ctx, W * .815 - bw, beamH + 4, bw, bh, pal, t, seed + 9);
            } else {
                drawBanner174(ctx, cw + W * .04 + sway, beamH + 4, bw, bh, pal, t, seed + 3);
                drawBanner174(ctx, W - cw - bw - W * .04 + sway * .6, beamH + 4, bw, bh, pal, t, seed + 9);
            }

            // boss-hall carpet
            if (bossHall) {
                const topY = H * .68;
                ctx.save();
                ctx.globalAlpha = .5;
                ctx.fillStyle = pal.banner;
                ctx.beginPath();
                ctx.moveTo(W * .435, topY); ctx.lineTo(W * .565, topY);
                ctx.lineTo(W * .665, H); ctx.lineTo(W * .335, H);
                ctx.closePath(); ctx.fill();
                ctx.globalAlpha = .85;
                ctx.strokeStyle = pal.trim;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.moveTo(W * .435, topY); ctx.lineTo(W * .335, H);
                ctx.moveTo(W * .565, topY); ctx.lineTo(W * .665, H);
                ctx.stroke();
                ctx.globalAlpha = .2;
                ctx.strokeStyle = pal.trim;
                ctx.lineWidth = 1.4;
                for (let i = 0; i < 4; i++) {
                    const f = i / 3;
                    const cy = lerp174(topY + 12, H - 16, f);
                    const hw = lerp174(W * .028, W * .07, f);
                    ctx.beginPath();
                    ctx.moveTo(W / 2, cy - 9); ctx.lineTo(W / 2 + hw, cy);
                    ctx.lineTo(W / 2, cy + 9); ctx.lineTo(W / 2 - hw, cy);
                    ctx.closePath(); ctx.stroke();
                }
                ctx.restore();
            }

            // dust motes
            if (q >= 1) {
                ctx.save();
                for (let i = 0; i < dust174.length; i++) {
                    const d = dust174[i];
                    let dx = (d.fx * W + Math.sin(t * .22 * d.sp + d.ph) * 18) % W;
                    if (dx < 0) dx += W;
                    const dy = ((d.fy + t * .008 * d.sp) % 1) * H;
                    const a = .10 + .18 * (.5 + .5 * Math.sin(t * 1.3 + d.ph * 7));
                    ctx.fillStyle = hexA174(pal.glow, a);
                    ctx.beginPath(); ctx.arc(dx, dy, d.r, 0, TAU174); ctx.fill();
                }
                ctx.restore();
            }

            // low mist
            const mistA = pal.mistA * (0.8 + 0.3 * Math.sin(t * .4 + seed));
            let mg = ctx.createLinearGradient(0, H * .82, 0, H);
            mg.addColorStop(0, hexA174(pal.mist, 0));
            mg.addColorStop(1, hexA174(pal.mist, mistA * 2.2));
            ctx.fillStyle = mg;
            ctx.fillRect(0, H * .82, W, H * .18);

            // vignette (cached)
            const vkey = W + "x" + H;
            if (vigKey174 !== vkey || !vigGrad174) {
                vigKey174 = vkey;
                vigGrad174 = ctx.createRadialGradient(W / 2, H * .55, Math.max(W, H) * .32, W / 2, H * .55, Math.max(W, H) * .78);
                vigGrad174.addColorStop(0, "rgba(4,5,12,0)");
                vigGrad174.addColorStop(.62, "rgba(4,5,12,.06)");
                vigGrad174.addColorStop(1, "rgba(4,5,12,.40)");
            }
            ctx.fillStyle = vigGrad174;
            ctx.fillRect(0, 0, W, H);
        } catch (e) {
            err174(e);
        } finally {
            ctx.restore();
        }
    }

    /* ---------------- BATTLE JUICE ---------------- */

    function clearFx174() {
        dmgNums174.length = 0;
        slashes174.length = 0;
        ghosts174.length = 0;
        rings174.length = 0;
        phaseFx174.t = 99;
    }

    function pushRing174(x, y, r1, life, color, z) {
        rings174.push({ x: x, y: y, r1: r1, life: life, max: life, color: color, z: z || 4 });
        if (rings174.length > 24) rings174.shift();
    }

    function spawnSparks174(x, y, z, count, color, speed) {
        // lightweight local sparks stored as tiny rings + damage-style dots via slashes list is messy; use rings only for perf
        pushRing174(x, y, speed, .3, color, z);
        if (count > 14) pushRing174(x, y, speed * 1.7, .45, color, z);
    }

    function drawBattleFx174() {
        const ctx = c;
        const W = (typeof VW === "number" && VW > 0) ? VW : 960;
        const H = (typeof VH === "number" && VH > 0) ? VH : 540;
        const t = (typeof visualTime === "number" && Number.isFinite(visualTime)) ? visualTime : clock174;
        const q = quality174();
        const scale = clamp174(H / 540, .8, 1.4);

        ctx.save();
        try {
            // knight afterimages
            for (let i = ghosts174.length - 1; i >= 0; i--) {
                const gh = ghosts174[i];
                const f = gh.life / gh.max;
                const p = project174(gh.x, gh.y, 0);
                ctx.save();
                ctx.globalAlpha = .30 * f;
                ctx.translate(p.x, p.y);
                ctx.fillStyle = gh.color;
                ctx.beginPath();
                ctx.moveTo(-7 * scale, 0); ctx.lineTo(-4 * scale, -20 * scale);
                ctx.lineTo(4 * scale, -20 * scale); ctx.lineTo(7 * scale, 0);
                ctx.closePath(); ctx.fill();
                ctx.beginPath(); ctx.arc(0, -24 * scale, 4.4 * scale, 0, TAU174); ctx.fill();
                ctx.strokeStyle = gh.color;
                ctx.lineWidth = 2 * scale;
                ctx.beginPath();
                ctx.moveTo(4 * scale, -18 * scale);
                ctx.lineTo((4 + Math.cos(gh.angle) * 17) * scale, (-18 + Math.sin(gh.angle) * 17) * scale);
                ctx.stroke();
                ctx.restore();
            }

            // slash crescents
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            for (let i = slashes174.length - 1; i >= 0; i--) {
                const s = slashes174[i];
                const prog = 1 - s.life / s.max;
                const p = project174(s.x, s.y, 14);
                const r = (26 + 30 * easeOutCubic174(prog)) * scale;
                const a0 = s.angle - s.dir * 1.25;
                const a1 = a0 + s.dir * 2.1 * easeOutCubic174(prog);
                for (let k = 0; k < 3; k++) {
                    ctx.strokeStyle = hexA174(s.color, (1 - prog) * (.55 - k * .15));
                    ctx.lineWidth = (4.5 - k * 1.2) * scale * (1 - prog * .5);
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, r - k * 3 * scale, Math.min(a0, a1), Math.max(a0, a1));
                    ctx.stroke();
                }
            }
            ctx.restore();

            // shockwave rings
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            for (let i = rings174.length - 1; i >= 0; i--) {
                const r = rings174[i];
                const f = 1 - r.life / r.max;
                const p = project174(r.x, r.y, r.z);
                const rad = Math.max(1, r.r1 * easeOutCubic174(f));
                ctx.strokeStyle = hexA174(r.color, (1 - f) * .8);
                ctx.lineWidth = 2.4 * (1 - f * .6);
                ctx.beginPath();
                ctx.ellipse(p.x, p.y, rad, rad * .5, 0, 0, TAU174);
                ctx.stroke();
            }
            ctx.restore();

            // damage numbers
            for (let i = dmgNums174.length - 1; i >= 0; i--) {
                const d = dmgNums174[i];
                const f = 1 - d.life / d.max;
                const prog = clamp174(f, 0, 1);
                const p = project174(d.x, d.y, d.z);
                const pop = easeOutBack174(clamp174(f * 4, 0, 1));
                const size = (d.crit ? 17 : 12) * scale * (0.7 + .3 * pop);
                ctx.save();
                ctx.translate(p.x + d.drift * prog * 10, p.y - prog * 26 * scale);
                ctx.scale(pop, pop);
                ctx.font = "700 " + Math.round(size) + "px monospace";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.lineWidth = 3.5;
                ctx.strokeStyle = "rgba(5,5,12,.85)";
                const txt = String(d.amount);
                ctx.strokeText(txt, 0, 0);
                ctx.fillStyle = d.crit ? "#ffd76a" : (d.amount >= 20 ? "#ffb36b" : "#ffffff");
                ctx.fillText(txt, 0, 0);
                ctx.restore();
            }

            // boss phase banner
            if (phaseFx174.t < phaseFx174.max) {
                const f = phaseFx174.t / phaseFx174.max;
                const a = seg174(f, 0, .18) * (1 - seg174(f, .68, 1));
                if (a > .01) {
                    ctx.save();
                    ctx.globalAlpha = a;
                    try { ctx.letterSpacing = "7px"; } catch (ignore) {}
                    ctx.font = "700 " + Math.round(H * .042) + "px Georgia,'Times New Roman',serif";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.lineWidth = 5;
                    ctx.strokeStyle = "rgba(5,5,12,.8)";
                    ctx.strokeText(phaseFx174.text, W / 2, H * .21);
                    ctx.fillStyle = phaseFx174.color;
                    ctx.fillText(phaseFx174.text, W / 2, H * .21);
                    try { ctx.letterSpacing = "0px"; } catch (ignore) {}
                    ctx.restore();
                }
            }

            // hurt flash + low-hp pulse
            const lowHp = safe174(function () { return player && player.hp > 0 && player.max >= 4 && player.hp <= 2 && gol174("mode") === "play"; });
            const pulse = lowHp ? (.08 + .06 * Math.sin(t * 4.2)) : 0;
            const redA = clamp174(hurtFlash174 * .5 + pulse, 0, .55);
            if (redA > .01) {
                const rg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .36, W / 2, H / 2, Math.max(W, H) * .72);
                rg.addColorStop(0, "rgba(200,20,40,0)");
                rg.addColorStop(1, "rgba(200,20,40," + redA + ")");
                ctx.fillStyle = rg;
                ctx.fillRect(0, 0, W, H);
            }
            if (bigFlash174 > .01) {
                ctx.fillStyle = "rgba(255,244,214," + clamp174(bigFlash174 * .55, 0, .6) + ")";
                ctx.fillRect(0, 0, W, H);
            }
            void q;
        } catch (e) {
            err174(e);
        } finally {
            ctx.restore();
        }
    }

    function bossPhaseEvent174(e, ph) {
        const texts = ["", "ФАЗА II", "ФАЗА III — ОТЧАЯНИЕ"];
        const cols = ["#ffffff", "#ffb36b", "#ff5a6e"];
        phaseFx174.t = 0;
        phaseFx174.text = texts[clamp174(ph, 1, 2)] || "ФАЗА II";
        phaseFx174.color = cols[clamp174(ph, 1, 2)] || "#ffb36b";
        shake174 = Math.max(shake174, .45);
        hitStop174 = Math.max(hitStop174, .05);
        pushRing174(e.x, e.y, ph >= 2 ? 120 : 84, .7, ph >= 2 ? "#ff5a6e" : "#ffb36b", 18);
        pushRing174(e.x, e.y, ph >= 2 ? 70 : 48, .5, "#ffffff", 18);
        if (ph > (finale174.phasesSeen || 0)) finale174.phasesSeen = ph;
    }

    function watchBossPhases174() {
        safe174(function () {
            if (typeof enemies === "undefined" || !Array.isArray(enemies)) return;
            for (let i = 0; i < enemies.length; i++) {
                const e = enemies[i];
                if (!e || e.type !== "boss" || e.dead) continue;
                let band;
                if (Number.isFinite(e.phase)) band = clamp174(Math.round(e.phase), 0, 2);
                else if (Number.isFinite(e.hp) && Number.isFinite(e.max) && e.max > 0) {
                    const f = e.hp / e.max;
                    band = f <= .33 ? 2 : (f <= .66 ? 1 : 0);
                } else continue;
                const prev = bossBand174.get(e);
                bossBand174.set(e, band);
                if (prev !== undefined && band > prev) bossPhaseEvent174(e, band);
                if (band > (finale174.phasesSeen || 0)) finale174.phasesSeen = band;
            }
        });
    }

    /* ---------------- FINALE CUTSCENE ---------------- */

    const KNIGHT_X_KEYS = [[0, .30], [1.1, .30], [1.38, .515], [1.72, .43], [2.03, .54], [2.38, .395], [2.68, .555], [3.05, .33], [3.55, .47], [4.08, .615], [4.35, .60], [4.8, .545], [9.8, .545]];
    const KNIGHT_LIFT_KEYS = [[0, 0], [3.05, 0], [3.55, .085], [4.08, .012], [4.35, 0], [9.8, 0]];
    const KNIGHT_SWORD_KEYS = [[0, -.8], [1.15, -.8], [1.32, -2.25], [1.48, .78], [1.82, -.6], [1.98, -2.25], [2.14, .82], [2.48, -.7], [2.63, -2.35], [2.79, .85], [3.08, -1.2], [3.5, -2.55], [4.1, -2.85], [4.3, .95], [4.85, -1.35], [5.5, -1.12], [9.8, -1.12]];
    const BOSS_X_KEYS = [[0, .665], [1.3, .665], [1.44, .69], [1.8, .665], [2.09, .695], [2.42, .66], [2.74, .70], [3.12, .672], [4.05, .672], [4.32, .705], [5.2, .698], [9.8, .698]];
    const BOSS_KNEEL_KEYS = [[0, .85], [.9, .85], [1.38, 0], [3.1, 0], [3.6, .28], [4.05, .16], [4.65, .22], [5.25, 1], [9.8, 1]];
    const BOSS_ARM_KEYS = [[0, 1.15], [1.2, -2.15], [1.52, .65], [1.92, -2.15], [2.18, .65], [2.58, -2.2], [2.84, .75], [3.25, 1.0], [4.2, 1.28], [9.8, 1.38]];
    const CLASH174 = [
        { t: 1.38, x: .575, y: .52 },
        { t: 2.03, x: .605, y: .505 },
        { t: 2.68, x: .632, y: .525 }
    ];

    function knightXAt174(t) { return keysAt174(KNIGHT_X_KEYS, t); }
    function bossXAt174(t) { return keysAt174(BOSS_X_KEYS, t); }

    function buildFinaleParticles174() {
        const rnd = mulberry174((finale174.seed || 1) * 2654435761 >>> 0);
        finale174.sparks = [];
        finale174.ash = [];
        finale174.embers = [];
        finale174.petals = [];
        finale174.shards = [];
        for (let c = 0; c < CLASH174.length; c++) {
            for (let i = 0; i < 26; i++) {
                finale174.sparks.push({
                    ci: c, ang: rnd() * TAU174, spd: .12 + rnd() * .30,
                    len: .5 + rnd(), sz: .7 + rnd() * 1.3, gold: rnd() < .55
                });
            }
        }
        for (let i = 0; i < 80; i++) finale174.ash.push({ fx: (rnd() - .5) * .30, fy: rnd() * .5, sp: .5 + rnd(), ph: rnd() * TAU174, sz: .8 + rnd() * 1.8 });
        for (let i = 0; i < 30; i++) finale174.embers.push({ fx: (rnd() - .5) * .26, fy: rnd(), sp: .4 + rnd() * .9, ph: rnd() * TAU174, sz: .8 + rnd() * 1.6 });
        for (let i = 0; i < 36; i++) finale174.petals.push({ fx: rnd(), fy: rnd(), sp: .3 + rnd() * .7, ph: rnd() * TAU174, sz: 1 + rnd() * 2 });
        for (let i = 0; i < 18; i++) finale174.shards.push({ ang: -Math.PI / 2 + (rnd() - .5) * 2.4, spd: .18 + rnd() * .34, spin: (rnd() - .5) * 9, sz: 3 + rnd() * 6, delay: rnd() * .12 });
    }

    function isFinalEnd174() {
        return safe174(function () {
            if (gol174("home") || gol174("training")) return false;
            if (gol174("region") !== 4) return false;
            if (typeof bosses07 !== "undefined" && Array.isArray(bosses07)) return bosses07.includes(4);
            return false;
        }) || false;
    }

    function findBoss174() {
        let found = null;
        safe174(function () {
            if (typeof enemies !== "undefined" && Array.isArray(enemies)) {
                for (let i = 0; i < enemies.length; i++) {
                    if (enemies[i] && enemies[i].type === "boss") found = enemies[i];
                }
            }
        });
        return found;
    }

    function startFinale174() {
        if (finale174.active || finale174.ended) return false;
        const boss = findBoss174();
        finale174.seed = ((gol174("region") + 1) * 977 + (boss && Number.isFinite(boss.x) ? Math.round(boss.x) : 0) + 12345) >>> 0;
        finale174.bossName = bossName174();
        finale174.phasesSeen = finale174.phasesSeen || 0;
        buildFinaleParticles174();
        finale174.active = true;
        finale174.time = 0;
        safe174(function () { if (typeof persist07 === "function") persist07(true); });
        safe174(function () { if (typeof clearInput === "function") clearInput(); });
        safe174(function () { mode = "menu"; panel = "epicFinale0174"; });
        safe174(function () {
            if (typeof document !== "undefined") {
                const ov = document.getElementById("overlay");
                if (ov) ov.style.display = "none";
            }
        });
        safe174(function () {
            if (typeof sound === "function") {
                sound(70, 1.2, "sawtooth", .04, 26);
                sound(392, 1.4, "triangle", .03, 1240);
            }
        });
        buildButtons174();
        return true;
    }

    function drawKnightFigure174(ctx, x, gy, h, t, pose) {
        const u = h / 100;
        const alpha = clamp174(pose.alpha == null ? 1 : pose.alpha, 0, 1);
        if (alpha <= .01) return;
        const swordA = pose.swordA || 0;
        const crouch = pose.crouch || 0;
        const wave = Math.sin(t * 6.3);
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.translate(x, gy);
        ctx.scale(1, 1 - .07 * crouch);
        // aura
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const ag = ctx.createRadialGradient(0, -52 * u, 4, 0, -52 * u, 78 * u);
        ag.addColorStop(0, hexA174(pose.glow || "#ffd76a", .20 * alpha));
        ag.addColorStop(1, hexA174(pose.glow || "#ffd76a", 0));
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.arc(0, -52 * u, 78 * u, 0, TAU174); ctx.fill();
        ctx.restore();
        // shadow
        ctx.fillStyle = "rgba(0,0,0,.42)";
        ctx.beginPath(); ctx.ellipse(0, 2 * u, 23 * u, 5.5 * u, 0, 0, TAU174); ctx.fill();
        // cape
        const cg = ctx.createLinearGradient(0, -62 * u, 0, 0);
        cg.addColorStop(0, "#9c223e");
        cg.addColorStop(1, "#571224");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(-5 * u, -60 * u);
        ctx.quadraticCurveTo((-30 - wave * 3) * u, -34 * u, (-25 - wave * 4) * u, -3 * u);
        ctx.quadraticCurveTo((-13) * u, -16 * u, -7 * u, -20 * u);
        ctx.closePath(); ctx.fill();
        // legs
        ctx.strokeStyle = "#26334e";
        ctx.lineWidth = 5.6 * u;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(2 * u, -30 * u); ctx.lineTo(10 * u, -14 * u); ctx.lineTo(16 * u, -1 * u);
        ctx.moveTo(-2 * u, -30 * u); ctx.lineTo(-11 * u, -12 * u); ctx.lineTo(-15 * u, -1 * u);
        ctx.stroke();
        ctx.fillStyle = "#b38955";
        ctx.fillRect(12 * u, -3.4 * u, 8 * u, 3.2 * u);
        ctx.fillRect(-18 * u, -3.4 * u, 8 * u, 3.2 * u);
        // kite shield (left)
        ctx.fillStyle = "#31456b";
        ctx.beginPath();
        ctx.moveTo(-17 * u, -56 * u); ctx.lineTo(-8 * u, -56 * u); ctx.lineTo(-8.5 * u, -40 * u);
        ctx.lineTo(-12.5 * u, -33 * u); ctx.lineTo(-16.5 * u, -40 * u);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#dcb96e";
        ctx.lineWidth = 1.3 * u;
        ctx.stroke();
        // torso
        const tg = ctx.createLinearGradient(0, -62 * u, 0, -30 * u);
        tg.addColorStop(0, "#647fa8");
        tg.addColorStop(1, "#2b3c5c");
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(-13 * u, -60 * u); ctx.lineTo(13 * u, -60 * u);
        ctx.lineTo(8 * u, -33 * u); ctx.lineTo(-8 * u, -33 * u);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.20)";
        ctx.beginPath();
        ctx.moveTo(-13 * u, -60 * u); ctx.lineTo(-2 * u, -60 * u); ctx.lineTo(-4 * u, -33 * u); ctx.lineTo(-8 * u, -33 * u);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#dcb96e";
        ctx.beginPath();
        ctx.moveTo(0, -54 * u); ctx.lineTo(4.4 * u, -48 * u); ctx.lineTo(0, -42 * u); ctx.lineTo(-4.4 * u, -48 * u);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#6e4a2d";
        ctx.fillRect(-8.6 * u, -34.5 * u, 17.2 * u, 3.4 * u);
        // sword arm
        const shx = 11 * u, shy = -56 * u;
        const hx = shx + Math.cos(swordA) * 16 * u;
        const hy = shy + Math.sin(swordA) * 16 * u;
        ctx.strokeStyle = "#3d5478";
        ctx.lineWidth = 5 * u;
        ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(hx, hy); ctx.stroke();
        // sword
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(swordA);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = hexA174("#ffd76a", .30 * alpha);
        ctx.beginPath();
        ctx.moveTo(-2 * u, -3.4 * u); ctx.lineTo(36 * u, -1.4 * u); ctx.lineTo(41 * u, 0);
        ctx.lineTo(36 * u, 1.8 * u); ctx.lineTo(-2 * u, 3.8 * u);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        const bg2 = ctx.createLinearGradient(0, 0, 40 * u, 0);
        bg2.addColorStop(0, "#cfe2f2");
        bg2.addColorStop(.7, "#ffffff");
        bg2.addColorStop(1, "#ffd76a");
        ctx.fillStyle = bg2;
        ctx.beginPath();
        ctx.moveTo(0, -1.8 * u); ctx.lineTo(34 * u, -.7 * u); ctx.lineTo(39 * u, 0);
        ctx.lineTo(34 * u, .9 * u); ctx.lineTo(0, 2 * u);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(120,90,40,.8)";
        ctx.lineWidth = .8 * u;
        ctx.beginPath(); ctx.moveTo(2 * u, 0); ctx.lineTo(33 * u, 0); ctx.stroke();
        ctx.fillStyle = "#dcb96e";
        ctx.fillRect(-.8 * u, -5 * u, 2.4 * u, 10 * u);
        ctx.fillStyle = "#4a3421";
        ctx.fillRect(-6 * u, -1.3 * u, 5.4 * u, 2.6 * u);
        ctx.fillStyle = "#dcb96e";
        ctx.beginPath(); ctx.arc(-7 * u, 0, 2.1 * u, 0, TAU174); ctx.fill();
        ctx.restore();
        // head / helmet
        const hy2 = -70 * u + crouch * 3 * u;
        const hg = ctx.createLinearGradient(0, hy2 - 12 * u, 0, hy2 + 10 * u);
        hg.addColorStop(0, "#8aa5c4");
        hg.addColorStop(1, "#46597c");
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(1 * u, hy2, 10 * u, Math.PI, 0); ctx.lineTo(11 * u, hy2 + 6 * u); ctx.lineTo(-9 * u, hy2 + 6 * u); ctx.closePath(); ctx.fill();
        // plume
        ctx.fillStyle = "#c62b4a";
        ctx.beginPath();
        ctx.moveTo(1 * u, hy2 - 10 * u);
        ctx.quadraticCurveTo((-13 - wave * 2) * u, hy2 - 13 * u, (-20 - wave * 3) * u, hy2 - 4 * u);
        ctx.quadraticCurveTo((-11) * u, hy2 - 4 * u, (-6) * u, hy2 - 1 * u);
        ctx.closePath(); ctx.fill();
        // visor + eye glow
        ctx.fillStyle = "#101827";
        ctx.fillRect(-2 * u, hy2 - 1 * u, 12 * u, 3.4 * u);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = hexA174(pose.eye || "#ffe9a8", .95 * alpha);
        ctx.fillRect(3 * u, hy2 + .1 * u, 6 * u, 1.5 * u);
        ctx.restore();
        // scarf
        ctx.fillStyle = "#b32745";
        ctx.fillRect(-8 * u, hy2 + 6 * u, 17 * u, 4 * u);
        ctx.fillStyle = "#d53a55";
        const sw = Math.sin(t * 7.1) * 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(-8 * u, hy2 + 7 * u);
        ctx.lineTo((-24 - wave * 2) * u, hy2 + 12 * u + sw);
        ctx.lineTo((-9) * u, hy2 + 13 * u);
        ctx.closePath(); ctx.fill();
        ctx.restore();
    }

    const CRACKS174 = [
        [[-8, -78], [-2, -68], [-7, -58], [0, -48]],
        [[6, -80], [10, -70], [4, -60], [9, -50]],
        [[-2, -66], [6, -58], [2, -46], [8, -38]]
    ];

    function drawCrownHalf174(ctx, cx, cy, u, drop, side, tint) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(side * drop * drop * 1.1);
        ctx.scale(side, 1);
        ctx.fillStyle = "#dcb96e";
        ctx.fillRect(0, -3 * u, 16 * u, 6 * u);
        ctx.beginPath();
        ctx.moveTo(1 * u, -3 * u); ctx.lineTo(4 * u, -12 * u); ctx.lineTo(8 * u, -3 * u);
        ctx.lineTo(12 * u, -10 * u); ctx.lineTo(15 * u, -3 * u);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = tint;
        ctx.beginPath(); ctx.arc(7 * u, 0, 2.2 * u, 0, TAU174); ctx.fill();
        ctx.restore();
    }

    function drawBossFigure174(ctx, x, gy, h, t, pose) {
        const u = h / 100;
        const alpha = clamp174(pose.alpha == null ? 1 : pose.alpha, 0, 1);
        if (alpha <= .01) return;
        const kneel = pose.kneel || 0;
        const tint = pose.tint || "#c44dff";
        const wave = Math.sin(t * 2.2);
        const bow = kneel * 9 * u;
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.translate(x, gy);
        ctx.scale(1, 1 - .26 * kneel);
        // aura
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const ag = ctx.createRadialGradient(0, -55 * u, 4, 0, -55 * u, 92 * u);
        ag.addColorStop(0, hexA174(tint, (.20 + .05 * Math.sin(t * 2.4)) * alpha));
        ag.addColorStop(1, hexA174(tint, 0));
        ctx.fillStyle = ag;
        ctx.beginPath(); ctx.arc(0, -55 * u, 92 * u, 0, TAU174); ctx.fill();
        ctx.restore();
        // shadow
        ctx.fillStyle = "rgba(0,0,0,.48)";
        ctx.beginPath(); ctx.ellipse(0, 2 * u, 34 * u, 7 * u, 0, 0, TAU174); ctx.fill();
        // tattered cape wings
        const cg = ctx.createLinearGradient(0, -84 * u, 0, 0);
        cg.addColorStop(0, mix174(tint, "#120a20", .25));
        cg.addColorStop(1, "#0c0716");
        ctx.fillStyle = cg;
        for (let s = -1; s <= 1; s += 2) {
            const wv = Math.sin(t * 2.6 + s * 1.4) * 3 * u;
            ctx.beginPath();
            ctx.moveTo(s * 14 * u, -80 * u);
            ctx.lineTo(s * (54 + wave * 2) * u, (-26 + wv) * u);
            ctx.lineTo(s * 44 * u, -30 * u);
            ctx.lineTo(s * 40 * u, (-8 + wv) * u);
            ctx.lineTo(s * 28 * u, -14 * u);
            ctx.lineTo(s * 22 * u, -2 * u);
            ctx.lineTo(s * 12 * u, -16 * u);
            ctx.closePath(); ctx.fill();
        }
        // robe
        const rg = ctx.createLinearGradient(0, -88 * u, 0, 0);
        rg.addColorStop(0, mix174(tint, "#1c1030", .35));
        rg.addColorStop(.55, mix174(tint, "#140a22", .65));
        rg.addColorStop(1, "#0d0819");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(-23 * u, -84 * u);
        ctx.lineTo(23 * u, -84 * u);
        ctx.lineTo(28 * u, -40 * u);
        // jagged hem
        for (let i = 5; i >= 0; i--) {
            const hx = (-28 + i * 11) * u;
            const jag = (i % 2 === 0 ? -1 : 5) * u + Math.sin(t * 3 + i * 1.7) * 1.2 * u;
            ctx.lineTo(hx + 5 * u, jag - 2 * u + 0);
            ctx.lineTo(hx, jag);
        }
        ctx.lineTo(-28 * u, -40 * u);
        ctx.closePath(); ctx.fill();
        // armor bands
        ctx.strokeStyle = "rgba(255,255,255,.15)";
        ctx.lineWidth = 1.4 * u;
        for (let i = 0; i < 3; i++) {
            const yy = (-72 + i * 12) * u;
            ctx.beginPath();
            ctx.moveTo(-19 * u, yy); ctx.lineTo(19 * u, yy);
            ctx.stroke();
        }
        // glowing cracks
        if (pose.crack > .01) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(-28 * u, -90 * u, 56 * u, 96 * u * pose.crack);
            ctx.clip();
            ctx.globalCompositeOperation = "lighter";
            ctx.strokeStyle = hexA174("#ffb36b", .9 * alpha);
            ctx.lineWidth = 1.7 * u;
            ctx.lineJoin = "round";
            for (let i = 0; i < CRACKS174.length; i++) {
                const pts = CRACKS174[i];
                ctx.beginPath();
                ctx.moveTo(pts[0][0] * u, pts[0][1] * u);
                for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0] * u, pts[j][1] * u);
                ctx.stroke();
            }
            ctx.restore();
        }
        // chest gem
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = hexA174(tint, .9 * alpha);
        ctx.beginPath(); ctx.arc(0, -64 * u, 3.6 * u, 0, TAU174); ctx.fill();
        ctx.restore();
        // shoulder spikes
        ctx.fillStyle = "#1d142e";
        for (let s = -1; s <= 1; s += 2) {
            ctx.beginPath();
            ctx.moveTo(s * 18 * u, -84 * u);
            ctx.lineTo(s * 30 * u, -100 * u);
            ctx.lineTo(s * 27 * u, -80 * u);
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = hexA174(tint, .55);
            ctx.lineWidth = 1 * u;
            ctx.stroke();
        }
        // left claw arm
        ctx.strokeStyle = "#241738";
        ctx.lineWidth = 6 * u;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-20 * u, -76 * u);
        ctx.quadraticCurveTo(-30 * u, -56 * u, -26 * u, -38 * u);
        ctx.stroke();
        ctx.strokeStyle = "#cbb8d8";
        ctx.lineWidth = 1.6 * u;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(-26 * u, -38 * u);
            ctx.lineTo((-30 + i * 4) * u, (-31 - (i === 1 ? 2 : 0)) * u);
            ctx.stroke();
        }
        // right sword arm
        const armA = pose.armA == null ? 1.1 : pose.armA;
        const shx = 20 * u, shy = -76 * u;
        const hx = shx + Math.cos(armA) * 27 * u;
        const hy = shy + Math.sin(armA) * 27 * u;
        ctx.strokeStyle = "#241738";
        ctx.lineWidth = 6.4 * u;
        ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(hx, hy); ctx.stroke();
        // huge jagged sword
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(armA + .5);
        ctx.fillStyle = "#5a4a7a";
        ctx.fillRect(-8 * u, -2 * u, 8 * u, 4 * u);
        const sg = ctx.createLinearGradient(0, 0, 56 * u, 0);
        sg.addColorStop(0, "#8d9bb8");
        sg.addColorStop(.8, mix174(tint, "#8d9bb8", .4));
        sg.addColorStop(1, tint);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(0, -3 * u);
        for (let i = 0; i <= 6; i++) {
            const fx = i * 8 * u;
            const fy = (i % 2 === 0 ? -3.4 : -1.2) * u;
            ctx.lineTo(fx, fy);
        }
        ctx.lineTo(56 * u, 0);
        ctx.lineTo(0, 3 * u);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        // head + mask
        const headY = -97 * u + bow;
        const mg2 = ctx.createLinearGradient(0, headY - 13 * u, 0, headY + 13 * u);
        mg2.addColorStop(0, "#ddd2e6");
        mg2.addColorStop(1, "#776a8c");
        ctx.fillStyle = mg2;
        ctx.beginPath(); ctx.ellipse(0, headY, 9.5 * u, 12.5 * u, 0, 0, TAU174); ctx.fill();
        ctx.fillStyle = "#17102a";
        ctx.beginPath(); ctx.ellipse(-3.6 * u, headY - 1 * u, 2.4 * u, 1.6 * u, -.4, 0, TAU174); ctx.fill();
        ctx.beginPath(); ctx.ellipse(3.6 * u, headY - 1 * u, 2.4 * u, 1.6 * u, .4, 0, TAU174); ctx.fill();
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = hexA174(tint, .95 * alpha);
        ctx.fillRect(-5 * u, headY - 1.8 * u, 3.4 * u, 1.4 * u);
        ctx.fillRect(1.8 * u, headY - 1.8 * u, 3.4 * u, 1.4 * u);
        ctx.restore();
        ctx.fillStyle = "#2a1f3d";
        ctx.fillRect(-3 * u, headY + 6.5 * u, 6 * u, 1.4 * u);
        // hood
        ctx.strokeStyle = "#1c1230";
        ctx.lineWidth = 4.4 * u;
        ctx.beginPath();
        ctx.arc(0, headY - 2 * u, 12.5 * u, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
        // crown (whole or split & falling)
        const drop = pose.crownDrop || 0;
        const crownY = headY - 14 * u;
        if (drop <= .01) {
            ctx.save();
            ctx.translate(0, crownY);
            ctx.fillStyle = "#dcb96e";
            ctx.fillRect(-16 * u, -3 * u, 32 * u, 6 * u);
            ctx.beginPath();
            ctx.moveTo(-16 * u, -3 * u); ctx.lineTo(-16 * u, -12 * u); ctx.lineTo(-8 * u, -4 * u);
            ctx.lineTo(0, -15 * u); ctx.lineTo(8 * u, -4 * u); ctx.lineTo(16 * u, -12 * u);
            ctx.lineTo(16 * u, -3 * u);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = tint;
            ctx.beginPath(); ctx.arc(0, 0, 2.6 * u, 0, TAU174); ctx.fill();
            ctx.restore();
        } else {
            const fallY = drop * drop * 52 * u;
            drawCrownHalf174(ctx, -drop * 9 * u, crownY + fallY, u, drop, -1, tint);
            drawCrownHalf174(ctx, drop * 9 * u, crownY + fallY * .92, u, drop, 1, tint);
        }
        ctx.restore();
    }

    function finaleShake174(t) {
        let amp = 0;
        for (let i = 0; i < CLASH174.length; i++) amp = Math.max(amp, 5 * gauss174(t, CLASH174[i].t + .03, .09));
        amp = Math.max(amp, 11 * gauss174(t, 4.18, .16));
        amp = Math.max(amp, 6 * gauss174(t, 5.2, .12));
        return amp;
    }

    function drawCaption174(ctx, W, H, text, sub, alpha, yFrac, sizeFrac, main) {
        if (alpha <= .01) return;
        ctx.save();
        ctx.globalAlpha *= alpha;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        try { ctx.letterSpacing = main ? "10px" : "6px"; } catch (ignore) {}
        const size = Math.round(H * sizeFrac);
        ctx.font = "700 " + size + "px Georgia,'Times New Roman',serif";
        const y = H * yFrac;
        if (main) {
            const g = ctx.createLinearGradient(W / 2 - W * .25, y, W / 2 + W * .25, y);
            g.addColorStop(0, "#b38955");
            g.addColorStop(.5, "#ffe9b0");
            g.addColorStop(1, "#b38955");
            ctx.fillStyle = g;
            ctx.lineWidth = 6;
            ctx.strokeStyle = "rgba(5,5,12,.75)";
            ctx.strokeText(text, W / 2, y);
            ctx.fillText(text, W / 2, y);
            ctx.fillStyle = "#dcb96e";
            ctx.fillRect(W / 2 - W * .16, y + size * .85, W * .32, 2);
        } else {
            ctx.lineWidth = 5;
            ctx.strokeStyle = "rgba(5,5,12,.8)";
            ctx.strokeText(text, W / 2, y);
            ctx.fillStyle = "#f3e2bb";
            ctx.fillText(text, W / 2, y);
        }
        if (sub) {
            try { ctx.letterSpacing = "3px"; } catch (ignore) {}
            ctx.font = "600 " + Math.round(H * .026) + "px Georgia,'Times New Roman',serif";
            ctx.lineWidth = 4;
            ctx.strokeStyle = "rgba(5,5,12,.8)";
            ctx.strokeText(sub, W / 2, y + size * 1.15);
            ctx.fillStyle = "#cbb8d8";
            ctx.fillText(sub, W / 2, y + size * 1.15);
        }
        try { ctx.letterSpacing = "0px"; } catch (ignore) {}
        ctx.restore();
    }

    function drawFinale174() {
        const ctx = c;
        const W = (typeof VW === "number" && VW > 0) ? VW : 960;
        const H = (typeof VH === "number" && VH > 0) ? VH : 540;
        const t = finale174.time;
        const groundY = H * .82;

        ctx.save();
        try {
            const sh = finaleShake174(t);
            if (sh > .1) ctx.translate(noise174(t) * sh, noise174(t * 1.31 + 9) * sh * .7);

            // dim the frozen world
            ctx.fillStyle = "rgba(4,5,12," + (.62 * seg174(t, 0, .5)) + ")";
            ctx.fillRect(-24, -24, W + 48, H + 48);

            // dawn wash
            const dawn = seg174(t, 6.4, 7.6);
            if (dawn > .01) {
                ctx.save();
                ctx.globalCompositeOperation = "lighter";
                const dg = ctx.createLinearGradient(0, 0, 0, H * .8);
                dg.addColorStop(0, "rgba(255,196,110," + (.38 * dawn) + ")");
                dg.addColorStop(.6, "rgba(255,150,80," + (.14 * dawn) + ")");
                dg.addColorStop(1, "rgba(255,150,80,0)");
                ctx.fillStyle = dg;
                ctx.fillRect(-24, -24, W + 48, H * .85);
                // rays
                ctx.fillStyle = "rgba(255,220,150," + (.10 * dawn) + ")";
                for (let i = 0; i < 5; i++) {
                    const a = -1.1 + i * .55 + Math.sin(t * .25 + i) * .06;
                    ctx.save();
                    ctx.translate(W / 2, -H * .05);
                    ctx.rotate(a);
                    ctx.beginPath();
                    ctx.moveTo(-W * .012, 0); ctx.lineTo(W * .012, 0); ctx.lineTo(W * .05, H * .95); ctx.lineTo(-W * .05, H * .95);
                    ctx.closePath(); ctx.fill();
                    ctx.restore();
                }
                ctx.restore();
            }

            // ---- boss figure (pose by beat) ----
            const bossX = bossXAt174(t) * W;
            const kneel = keysAt174(BOSS_KNEEL_KEYS, t);
            const armA = keysAt174(BOSS_ARM_KEYS, t);
            const crack = easeOutCubic174(seg174(t, 4.05, 4.6));
            const crownDrop = seg174(t, 4.32, 5.2);
            const dissolve = 1 - seg174(t, 6.4, 8.2);
            let tint;
            if (t < 3.1) tint = mix174("#56dfff", "#c44dff", seg174(t, 1.2, 3.0));
            else if (t < 4.8) tint = mix174("#c44dff", "#ff3459", seg174(t, 3.2, 4.6));
            else tint = mix174("#ff3459", "#ffb36b", seg174(t, 5.2, 7.4));
            const bossH = H * .36;
            drawBossFigure174(ctx, bossX, groundY, bossH, t, {
                alpha: dissolve, kneel: kneel, crack: crack, tint: tint,
                armA: armA, crownDrop: crownDrop
            });

            // ---- clash effects (behind knight) ----
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            for (let ci = 0; ci < CLASH174.length; ci++) {
                const cl = CLASH174[ci];
                const age = t - cl.t;
                if (age < 0 || age > .5) continue;
                const ox = cl.x * W, oy = cl.y * H;
                const f = age / .5;
                // crescent
                const prog = easeOutCubic174(clamp174(age / .17, 0, 1));
                const rr = H * (.10 + .12 * prog);
                ctx.strokeStyle = "rgba(255,240,200," + (.85 * (1 - f)) + ")";
                ctx.lineWidth = H * .016 * (1 - f * .6);
                ctx.beginPath();
                ctx.arc(ox, oy, rr, -2.3 + 3.1 * prog, -2.3 + 3.1 * prog + .9);
                ctx.stroke();
                // flash core
                const fg = ctx.createRadialGradient(ox, oy, 1, ox, oy, H * .09);
                fg.addColorStop(0, "rgba(255,255,255," + (.8 * (1 - f)) + ")");
                fg.addColorStop(1, "rgba(255,255,255,0)");
                ctx.fillStyle = fg;
                ctx.beginPath(); ctx.arc(ox, oy, H * .09, 0, TAU174); ctx.fill();
                // sparks
                for (let i = 0; i < finale174.sparks.length; i++) {
                    const sp = finale174.sparks[i];
                    if (sp.ci !== ci) continue;
                    const dist = sp.spd * H * easeOutCubic174(clamp174(age / .4, 0, 1));
                    const sx = ox + Math.cos(sp.ang) * dist;
                    const sy = oy + Math.sin(sp.ang) * dist + age * age * H * .12;
                    const tl = sp.len * H * .035;
                    ctx.strokeStyle = sp.gold ? "rgba(255,214,106," + ((1 - f) * .9) + ")" : "rgba(170,230,255," + ((1 - f) * .9) + ")";
                    ctx.lineWidth = sp.sz * 1.6;
                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.lineTo(sx - Math.cos(sp.ang) * tl, sy - Math.sin(sp.ang) * tl);
                    ctx.stroke();
                }
                // ring
                const rad = H * .05 + H * .30 * easeOutCubic174(clamp174(age / .45, 0, 1));
                ctx.strokeStyle = "rgba(255,220,160," + (.5 * (1 - f)) + ")";
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.ellipse(ox, oy, rad, rad * .55, 0, 0, TAU174); ctx.stroke();
            }
            ctx.restore();

            // ---- knight figure ----
            const kx = knightXAt174(t) * W;
            const lift = keysAt174(KNIGHT_LIFT_KEYS, t) * H + Math.sin(Math.PI * seg174(t, 3.05, 4.18)) * H * .045;
            const swordA = keysAt174(KNIGHT_SWORD_KEYS, t);
            const knightH = H * .25;
            const kgy = groundY - lift;
            // afterimages while dashing
            const speedNow = Math.abs(knightXAt174(t) - knightXAt174(Math.max(0, t - .06))) * W / .06;
            if (speedNow > 170) {
                const lags = [.05, .10, .16];
                for (let i = 0; i < lags.length; i++) {
                    const lt = Math.max(0, t - lags[i]);
                    const gx = knightXAt174(lt) * W;
                    const gl = keysAt174(KNIGHT_LIFT_KEYS, lt) * H;
                    drawKnightFigure174(ctx, gx, groundY - gl, knightH, lt, {
                        alpha: .20 - i * .06, swordA: keysAt174(KNIGHT_SWORD_KEYS, lt), crouch: 0, glow: "#ffd76a", eye: "#ffe9a8"
                    });
                }
                // speed lines
                ctx.save();
                ctx.globalCompositeOperation = "lighter";
                ctx.strokeStyle = "rgba(200,230,255,.28)";
                ctx.lineWidth = 1.6;
                for (let i = 0; i < 4; i++) {
                    const ly = kgy - knightH * (.35 + i * .16);
                    const llen = Math.min(W * .16, speedNow * .10);
                    ctx.beginPath();
                    ctx.moveTo(kx - knightH * .2, ly);
                    ctx.lineTo(kx - knightH * .2 - llen, ly + Math.sin(t * 31 + i * 2.4) * 3);
                    ctx.stroke();
                }
                ctx.restore();
            }
            const landCrouch = seg174(t, 4.18, 4.3) * (1 - seg174(t, 4.3, 4.9));
            drawKnightFigure174(ctx, kx, kgy, knightH, t, {
                alpha: 1, swordA: swordA, crouch: landCrouch * .8, glow: "#ffd76a", eye: "#ffe9a8"
            });

            // ---- final blow crescent ----
            if (t > 3.85 && t < 4.45) {
                const prog = easeOutCubic174(seg174(t, 3.9, 4.32));
                const bx = bossX - bossH * .22, by = groundY - bossH * .60;
                const rr = H * (.14 + .26 * prog);
                ctx.save();
                ctx.globalCompositeOperation = "lighter";
                for (let k = 0; k < 3; k++) {
                    ctx.strokeStyle = "rgba(255,236,180," + (.8 - k * .22) * (1 - seg174(t, 4.3, 4.45)) + ")";
                    ctx.lineWidth = H * (.022 - k * .006) * (1 - prog * .4);
                    ctx.beginPath();
                    ctx.arc(bx, by, rr - k * 6, -2.5 + 3.7 * prog, -2.5 + 3.7 * prog + 1.15);
                    ctx.stroke();
                }
                ctx.restore();
            }

            // ---- crown shards burst ----
            if (t > 4.25 && t < 5.9) {
                const ox = bossX, oy = groundY - bossH * .97;
                ctx.save();
                ctx.globalCompositeOperation = "lighter";
                for (let i = 0; i < finale174.shards.length; i++) {
                    const s = finale174.shards[i];
                    const age = Math.max(0, t - 4.25 - s.delay);
                    if (age <= 0) continue;
                    const vx = Math.cos(s.ang) * s.spd * H;
                    const vy = Math.sin(s.ang) * s.spd * H;
                    let sx = ox + vx * age;
                    let sy = oy + vy * age + H * .55 * age * age;
                    const f = 1 - seg174(t, 5.2, 5.9);
                    if (f <= 0) continue;
                    ctx.save();
                    ctx.translate(sx, sy);
                    ctx.rotate(s.spin * age);
                    ctx.fillStyle = "rgba(240,200,110," + (.9 * f) + ")";
                    ctx.fillRect(-s.sz / 2, -s.sz / 4, s.sz, s.sz / 2);
                    ctx.restore();
                    void sy;
                }
                ctx.restore();
            }

            // ---- embers (intro) & ash (dissolve) & petals (dawn) ----
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            const bossBaseX = bossXAt174(6) * W;
            if (t < 1.6) {
                const aIn = 1 - seg174(t, .9, 1.6);
                for (let i = 0; i < finale174.embers.length; i++) {
                    const e = finale174.embers[i];
                    const rise = ((e.fy + t * .14 * e.sp) % 1);
                    const ex = bossXAt174(0) * W + e.fx * W + Math.sin(t * 2 + e.ph) * 8;
                    const ey = groundY - rise * H * .34;
                    ctx.fillStyle = "rgba(255,170,90," + (.75 * aIn * (1 - rise) * (.5 + .5 * Math.sin(t * 7 + e.ph * 9))) + ")";
                    ctx.beginPath(); ctx.arc(ex, ey, e.sz, 0, TAU174); ctx.fill();
                }
            }
            if (t > 6.2 && t < 8.6) {
                const aIn = seg174(t, 6.2, 6.7) * (1 - seg174(t, 7.8, 8.6));
                for (let i = 0; i < finale174.ash.length; i++) {
                    const e = finale174.ash[i];
                    const rise = clamp174((t - 6.4) * .16 * e.sp + e.fy * .4, 0, 1);
                    const ex = bossBaseX + e.fx * W + Math.sin(t * 1.4 + e.ph) * 14;
                    const ey = groundY - e.fy * H * .3 - rise * H * .42;
                    ctx.fillStyle = "rgba(255,214,150," + (.55 * aIn * (1 - rise * .6)) + ")";
                    ctx.beginPath(); ctx.arc(ex, ey, e.sz, 0, TAU174); ctx.fill();
                }
            }
            if (t > 6.4) {
                const aIn = seg174(t, 6.4, 7.2) * (1 - seg174(t, 9.0, 9.7));
                for (let i = 0; i < finale174.petals.length; i++) {
                    const e = finale174.petals[i];
                    let px = (e.fx * W + t * H * .012 * e.sp + Math.sin(t + e.ph) * 10) % (W + 20);
                    if (px < 0) px += W + 20;
                    const py = ((e.fy + t * .015 * e.sp) % 1) * H;
                    ctx.fillStyle = "rgba(255,222,150," + (.5 * aIn * (.5 + .5 * Math.sin(t * 2 + e.ph * 8))) + ")";
                    ctx.beginPath(); ctx.ellipse(px, py, e.sz * 1.8, e.sz, Math.sin(t + e.ph), 0, TAU174); ctx.fill();
                }
            }
            ctx.restore();

            // kneel shock ring
            if (t > 5.05 && t < 5.7) {
                const f = seg174(t, 5.05, 5.7);
                const rad = H * .06 + H * .34 * easeOutCubic174(f);
                ctx.save();
                ctx.globalCompositeOperation = "lighter";
                ctx.strokeStyle = "rgba(255,200,140," + (.55 * (1 - f)) + ")";
                ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.ellipse(bossX, groundY, rad, rad * .4, 0, 0, TAU174); ctx.stroke();
                ctx.restore();
            }

            // ---- captions ----
            const phasesLine = finale174.phasesSeen >= 2 ? "три фазы — позади" : finale174.bossName;
            drawCaption174(ctx, W, H, "ПОСЛЕДНИЙ ПРАВИТЕЛЬ ПАЛ", phasesLine,
                seg174(t, .55, .95) * (1 - seg174(t, 1.25, 1.6)), .30, .040, false);
            drawCaption174(ctx, W, H, "КОРОНА РАСКОЛОТА", null,
                seg174(t, 5.5, 5.9) * (1 - seg174(t, 6.25, 6.6)), .30, .040, false);
            drawCaption174(ctx, W, H, "РАССВЕТ НАД КОРОЛЕВСТВОМ", null,
                seg174(t, 7.1, 7.5) * (1 - seg174(t, 8.15, 8.5)), .30, .040, false);
            drawCaption174(ctx, W, H, "КОРОНА ВОЗВРАЩЕНА", "Пять правителей повержены",
                seg174(t, 8.55, 8.95) * (1 - seg174(t, 9.45, 9.75)) * .999, .46, .052, true);

            // ---- flashes ----
            let flash = .85 * gauss174(t, 4.18, .11);
            for (let i = 0; i < CLASH174.length; i++) flash = Math.max(flash, .4 * gauss174(t, CLASH174[i].t + .02, .07));
            if (flash > .01) {
                ctx.fillStyle = "rgba(255,248,226," + clamp174(flash, 0, .9) + ")";
                ctx.fillRect(-24, -24, W + 48, H + 48);
            }

            // ---- letterbox bars ----
            const barF = seg174(t, 0, .5) * (1 - seg174(t, 8.4, 9.3));
            if (barF > .01) {
                const bh = H * .115 * barF;
                ctx.fillStyle = "#04050c";
                ctx.fillRect(-24, -24, W + 48, bh + 24);
                ctx.fillRect(-24, H - bh, W + 48, bh + 24);
                ctx.fillStyle = "rgba(220,185,110,.5)";
                ctx.fillRect(-24, bh - 1, W + 48, 1.5);
                ctx.fillRect(-24, H - bh - 1, W + 48, 1.5);
            }

            // fade out at the very end
            const fade = seg174(t, 9.25, FINALE_DURATION174);
            if (fade > .01) {
                ctx.fillStyle = "rgba(2,2,6," + fade + ")";
                ctx.fillRect(-24, -24, W + 48, H + 48);
            }

            // hint
            if (t > .4 && t < 9.2) {
                ctx.save();
                ctx.globalAlpha = .55;
                ctx.font = "600 " + Math.round(H * .024) + "px monospace";
                ctx.textAlign = "left";
                ctx.textBaseline = "alphabetic";
                ctx.fillStyle = "#e8d9b8";
                ctx.fillText("Esc — пропустить катсцену  ·  M — в главное меню", 14, H - 12);
                ctx.restore();
            }
        } catch (e) {
            err174(e);
        } finally {
            ctx.restore();
        }
    }

    /* ---------------- UI tick (called every frame) ---------------- */

    function tickUi174() {
        safe174(function () {
            const tr = gol174("transforming");
            const theatre = theatreActive174();
            const cut = Boolean(finale174.active || tr || theatre);
            const inPlay = gol174("mode") === "play" && !gol174("home") && !tr && !finale174.active && !theatre;
            setBtns174(cut, inPlay);
            if (gol174("panel") === "pause") augmentPause174();
        });
    }

    /* ---------------- WRAPPERS ---------------- */

    // --- update: hit-stop / kill slow-mo time scaling + boss phase watch ---
    safe174(function () {
        if (!old174.update) return;
        const prev = old174.update;
        update = function (dt, ...args) {
            let raw = (typeof dt === "number" && Number.isFinite(dt)) ? dt : 0;
            raw = clamp174(raw, 0, .05);
            let scale = 1;
            if (killSlow174 > 0) { scale = .22; killSlow174 = Math.max(0, killSlow174 - raw); }
            else if (hitStop174 > 0) { scale = .07; hitStop174 = Math.max(0, hitStop174 - raw); }
            const result = prev.call(this, raw * scale, ...args);
            if (active174) watchBossPhases174();
            return result;
        };
    });

    // --- drawWorld: screen shake + castle decor + battle fx ---
    safe174(function () {
        if (!old174.drawWorld) return;
        const prev = old174.drawWorld;
        drawWorld = function (...args) {
            let result;
            const shamp = shake174 * 7;
            let shook = false;
            if (active174 && shamp > .15 && typeof c !== "undefined" && c && c.save && c.translate) {
                safe174(function () {
                    c.save();
                    c.translate(noise174(clock174 * 3.1) * shamp, noise174(clock174 * 4.3 + 7) * shamp * .7);
                    shook = true;
                });
            }
            try {
                result = prev.apply(this, args);
            } finally {
                if (shook) safe174(function () { c.restore(); });
            }
            if (active174 && !gol174("home")) {
                safe174(function () { if (isCastle174()) drawCastle174(); });
                safe174(function () { drawBattleFx174(); });
            }
            return result;
        };
    });

    // --- hit: damage numbers + hit-stop + sparks ---
    safe174(function () {
        if (!old174.hit) return;
        const prev = old174.hit;
        hit = function (enemy, value, kind, knock, angle, ...rest) {
            const before = enemy && Number.isFinite(enemy.hp) ? enemy.hp : null;
            const result = prev.call(this, enemy, value, kind, knock, angle, ...rest);
            if (!active174 || !enemy || before === null || !Number.isFinite(enemy.hp)) return result;
            const amount = Math.max(0, before - enemy.hp);
            if (amount <= 0) return result;
            safe174(function () {
                const boss = enemy.type === "boss";
                const crit = amount >= 28 || (Number.isFinite(enemy.max) && amount >= enemy.max * .14);
                dmgNums174.push({
                    x: enemy.x, y: enemy.y, z: boss ? 34 : 17,
                    amount: Math.round(amount), life: .75, max: .75,
                    crit: crit, drift: (Math.sin(clock174 * 39 + amount) * .8)
                });
                if (dmgNums174.length > 26) dmgNums174.shift();
                if (clock174 - lastHitStopT174 > .14) {
                    lastHitStopT174 = clock174;
                    hitStop174 = Math.max(hitStop174, boss ? .06 : (amount > 26 ? .045 : .024));
                }
                if (amount > 24 || boss) {
                    spawnSparks174(enemy.x, enemy.y, boss ? 18 : 10, boss ? 20 : 10, swordColor174(), boss ? 30 : 16);
                }
                if (boss) shake174 = Math.max(shake174, .18);
            });
            return result;
        };
    });

    // --- kill: slow-mo + rings + remember final boss ---
    safe174(function () {
        if (!old174.kill) return;
        const prev = old174.kill;
        kill = function (enemy, ...args) {
            const alive = Boolean(enemy && !enemy.dead);
            const wasBoss = Boolean(enemy && enemy.type === "boss");
            const wasElite = Boolean(enemy && enemy.elite);
            const result = prev.call(this, enemy, ...args);
            if (!active174 || !alive || !enemy || !enemy.dead) return result;
            safe174(function () {
                if (wasBoss) {
                    lastBoss174 = { x: enemy.x, y: enemy.y, phase: Number.isFinite(enemy.phase) ? enemy.phase : 0 };
                    killSlow174 = Math.max(killSlow174, .38);
                    shake174 = Math.max(shake174, .6);
                    bigFlash174 = Math.max(bigFlash174, .55);
                    pushRing174(enemy.x, enemy.y, 95, .8, "#ffd76a", 16);
                    pushRing174(enemy.x, enemy.y, 55, .55, "#ffffff", 16);
                    pushRing174(enemy.x, enemy.y, 140, 1.0, swordColor174(), 12);
                    if (Number.isFinite(enemy.phase) && enemy.phase > finale174.phasesSeen) finale174.phasesSeen = enemy.phase;
                } else if (wasElite) {
                    killSlow174 = Math.max(killSlow174, .16);
                    pushRing174(enemy.x, enemy.y, 44, .45, swordColor174(), 12);
                }
            });
            return result;
        };
    });

    // --- hurt: red flash + shake ---
    safe174(function () {
        if (!old174.hurt) return;
        const prev = old174.hurt;
        hurt = function (...args) {
            const hp0 = safe174(function () { return player && Number.isFinite(player.hp) ? player.hp : null; });
            const result = prev.apply(this, args);
            if (!active174 || hp0 === null) return result;
            safe174(function () {
                if (player && player.hp < hp0) {
                    hurtFlash174 = 1;
                    shake174 = Math.max(shake174, .32);
                }
            });
            return result;
        };
    });

    // --- sword: big crescent + knight afterimage ---
    safe174(function () {
        if (!old174.sword) return;
        const prev = old174.sword;
        sword = function (...args) {
            const cd0 = safe174(function () { return Number(player.swordCD) || 0; }) || 0;
            const sw0 = safe174(function () { return Number(player.swing) || 0; }) || 0;
            const result = prev.apply(this, args);
            if (!active174) return result;
            safe174(function () {
                const cd1 = Number(player.swordCD) || 0;
                const sw1 = Number(player.swing) || 0;
                if (cd1 > cd0 + .01 || sw1 > sw0 + .01) {
                    attackDir174 = -attackDir174;
                    const col = swordColor174();
                    slashes174.push({
                        x: player.x, y: player.y,
                        angle: Number.isFinite(player.angle) ? player.angle : 0,
                        dir: attackDir174, life: .18, max: .18, color: col
                    });
                    if (slashes174.length > 8) slashes174.shift();
                    ghosts174.push({ x: player.x, y: player.y, angle: Number.isFinite(player.angle) ? player.angle : 0, life: .3, max: .3, color: col });
                    if (ghosts174.length > 6) ghosts174.shift();
                }
            });
            return result;
        };
    });

    // --- initialize / loadMap: reset fx + re-arm the finale for a new run/map ---
    safe174(function () {
        if (old174.initialize) {
            const prev = old174.initialize;
            initialize07 = function (...args) {
                clearFx174();
                finale174.active = false;
                finale174.ended = false;
                finale174.phasesSeen = 0;
                return prev.apply(this, args);
            };
        }
        if (old174.loadMap) {
            const prev = old174.loadMap;
            loadMap07 = function (...args) {
                clearFx174();
                finale174.active = false;
                finale174.ended = false;
                finale174.phasesSeen = 0;
                const r = prev.apply(this, args);
                return r;
            };
        }
    });

    // --- mainMenu / resume: safety cancellations ---
    safe174(function () {
        if (old174.mainMenu) {
            const prev = old174.mainMenu;
            mainMenu = function (...args) {
                if (finale174.active) {
                    finale174.active = false;
                    finale174.ended = true;
                }
                setBtns174(false, false);
                return prev.apply(this, args);
            };
        }
        if (old174.resume) {
            const prev = old174.resume;
            resume = function (...args) {
                if (finale174.active) {
                    finale174.active = false;
                    finale174.ended = true;
                }
                return prev.apply(this, args);
            };
        }
    });

    // --- ending07: play the epic finale first (only when the Theatre finale system is absent) ---
    safe174(function () {
        if (!old174.ending) return;
        const prev = old174.ending;
        ending07 = function (...args) {
            if (finale174.active || finale174.ended) return prev.apply(this, args);
            if (theatreFinalePresent174()) return prev.apply(this, args);
            if (!isFinalEnd174()) return prev.apply(this, args);
            if (startFinale174()) return undefined;
            return prev.apply(this, args);
        };
    });

    // --- realmFrame07: drive finale + speed up transformation + decay timers + UI ---
    safe174(function () {
        if (!old174.frame) return;
        const prev = old174.frame;
        window.realmFrame07 = function (dt) {
            const raw = (typeof dt === "number" && Number.isFinite(dt)) ? dt : 0;
            const cdt = clamp174(raw, 0, .05);
            clock174 += cdt;
            hurtFlash174 = Math.max(0, hurtFlash174 - cdt * 2.6);
            bigFlash174 = Math.max(0, bigFlash174 - cdt * 1.9);
            shake174 = Math.max(0, shake174 - cdt * 2.1);
            phaseFx174.t += cdt;

            // age battle fx by real time (they are drawn in drawWorld)
            for (let i = slashes174.length - 1; i >= 0; i--) { slashes174[i].life -= cdt; if (slashes174[i].life <= 0) slashes174.splice(i, 1); }
            for (let i = ghosts174.length - 1; i >= 0; i--) { ghosts174[i].life -= cdt; if (ghosts174[i].life <= 0) ghosts174.splice(i, 1); }
            for (let i = rings174.length - 1; i >= 0; i--) { rings174[i].life -= cdt; if (rings174[i].life <= 0) rings174.splice(i, 1); }
            for (let i = dmgNums174.length - 1; i >= 0; i--) { dmgNums174[i].life -= cdt; if (dmgNums174[i].life <= 0) dmgNums174.splice(i, 1); }

            if (finale174.active) {
                finale174.time += cdt;
                safe174(function () { if (typeof drawWorld === "function") drawWorld(); });
                safe174(function () { drawFinale174(); });
                tickUi174();
                if (finale174.time >= FINALE_DURATION174) finishFinale174(false);
                return undefined;
            }

            if (theatreActive174()) {
                const tres = prev.call(this, dt);
                tickUi174();
                return tres;
            }

            const tr = gol174("transforming");
            if (tr && Number.isFinite(tr.time) && Number.isFinite(tr.duration)) {
                tr.time += cdt * TRANSFORM_SPEED174;
                const r = safe174(function () { return prev.call(this, 0); });
                tickUi174();
                return r;
            }

            const result = prev.call(this, dt);
            tickUi174();
            return result;
        };
    });

    /* ---------------- public API ---------------- */

    window.abEpicResume174 = function () {
        safe174(function () { if (typeof resume === "function") resume(); });
    };

    window.abEpicMenu174 = function () {
        if (finale174.active) { finishFinale174(true); return; }
        if (theatreActive174()) { menuFromTheatre174(); return; }
        if (gol174("transforming")) { menuFromCutscene174(); return; }
        safe174(function () {
            if (typeof mainMenu === "function") mainMenu();
            else if (old174.mainMenu) old174.mainMenu();
        });
    };

    window.abEpicSkip174 = function () {
        if (finale174.active) { finishFinale174(false); return true; }
        if (theatreActive174()) return skipTheatre174();
        return skipTransformation174();
    };

    window.abFinale174 = function () { return startFinale174(); };

    window.abEpic174 = function () {
        return {
            version: safe174(function () { return (window.AB_BUILD && window.AB_BUILD.version) || ""; }) || "0.28.1-alpha.1",
            active: active174,
            finale: { active: finale174.active, ended: finale174.ended, time: Math.round(finale174.time * 100) / 100, duration: FINALE_DURATION174 },
            theatre: { present: theatreFinalePresent174(), active: theatreActive174() },
            transforming: Boolean(gol174("transforming")),
            castle: isCastle174(),
            region: gol174("region"),
            castleName: (CASTLE174[clamp174(Math.round(gol174("region") || 0), 0, 4)] || {}).name || "",
            bossHall: isBossHall174(),
            fx: { dmg: dmgNums174.length, slashes: slashes174.length, ghosts: ghosts174.length, rings: rings174.length },
            hitStop: Math.round(hitStop174 * 1000) / 1000,
            killSlow: Math.round(killSlow174 * 1000) / 1000,
            lastBoss: lastBoss174,
            errors: errors174,
            lastError: lastErr174 || null
        };
    };

    buildButtons174();
    if (!ui174.host && typeof document !== "undefined" && document.addEventListener) {
        document.addEventListener("DOMContentLoaded", buildButtons174);
    }

    console.info("[ARTSBACK] EPIC FINALE READY");
}

/* ======================================================
   INSTALLER
====================================================== */

const moduleFile = "engine/graphics/EpicFinale174.js";

const targets = [
    "tools/build.cjs",
    moduleFile,
    "engine/story/Theatre.js",
    "package.json",
    "config/engine2.json",
    "game/index.html",
    "game/build.json"
];

const originals = new Map();

const backupRoot = "backups/before-epic-0174-" + Date.now();

try {
    console.log("");
    console.log("======================================");
    console.log("         ARTSBACK PRESENTS");
    console.log("       ABYSS KNIGHT — EPIC FINALE");
    console.log("======================================");
    console.log("");

    for (const file of [
        "tools/build.cjs",
        "legacy/engine/base.html",
        "legacy/extensions/eternal.js",
        "package.json"
    ]) {
        if (!exists(file)) {
            throw new Error("Missing file: " + file);
        }
    }

    let builder = read("tools/build.cjs");

    if (builder.includes("ARTSBACK_EPIC_0174")) {
        throw new Error("Epic Finale already installed.");
    }

    const engine = read("legacy/engine/base.html");
    for (const name of [
        "drawHero07",
        "drawPlayer",
        "drawWorld",
        "initialize07",
        "loadMap07",
        "realmFrame07",
        "transition07",
        "mapID07",
        "ending07",
        "castleMode08"
    ]) {
        if (!engine.includes(name)) {
            throw new Error("Engine API not found: " + name);
        }
    }

    const eternalSrc = read("legacy/extensions/eternal.js");
    if (!eternalSrc.includes("VERSION013_ETERNAL")) {
        throw new Error("Eternal 0.13 extension not found (VERSION013_ETERNAL).");
    }

    const pkg = JSON.parse(read("package.json"));
    const verMatch = /^0\.(\d+)\.(\d+)(?:-alpha\.(\d+))?$/.exec(pkg.version || "");
    if (!verMatch) {
        throw new Error("Unsupported package version: " + pkg.version);
    }
    const newVersion = "0." + verMatch[1] + "." + (Number(verMatch[2]) + 1) + "-alpha.1";
    console.log("[OK] Version " + pkg.version + " -> " + newVersion);

    for (const file of targets) {
        const data = exists(file) ? read(file) : null;
        originals.set(file, data);
        if (data !== null) {
            write(backupRoot + "/" + file, data);
        }
    }
    console.log("[OK] Backup created");

    const payload = serialize(epicFinale0174);
    check(payload, moduleFile);

    write(moduleFile, payload);
    console.log("[OK] Epic finale module written");

    const injectionPoint = /arsenal\s*=\s*inject\s*\(\s*arsenal\s*,/;
    const match = injectionPoint.exec(builder);
    if (!match) {
        throw new Error("Builder injection point (arsenal) not found.");
    }

    const addition = String.raw`

        /* ARTSBACK_EPIC_0174 */

        {

            const epic0174 = read(
                "engine/graphics/EpicFinale174.js"
            );

            check(
                epic0174,
                "EpicFinale174.js"
            );

            const point0174 =
                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

            eternal = inject(

                eternal,

                point0174,

                epic0174,

                "EPIC FINALE 0.17.4"
            );

            log(
                "Epic Finale & Castle"
            );
        }

    `;

    builder =
        builder.slice(0, match.index) +
        addition +
        builder.slice(match.index);

    check(builder, "tools/build.cjs");
    write("tools/build.cjs", builder);
    console.log("[OK] Builder integration");

    // Theatre (0.24+): explicit user buttons must be able to force-skip
    // a scene or bail to the menu even when skippable === false.
    const theatreFile = "engine/story/Theatre.js";
    if (exists(theatreFile)) {
        const theatreText = read(theatreFile);
        if (!theatreText.includes("__AB_EPIC_FORCE_SKIP__")) {
            const oldLine = "        if(skipped && old.skippable === false)return false;";
            const newLines = [
                "        if(window.__AB_EPIC_FORCE_MENU__){",
                "",
                "            window.__AB_EPIC_FORCE_MENU__ = false;",
                "            show = null;",
                "            line = null;",
                "            held.clear();",
                "            document.body.classList.remove(\"story024\");",
                "            return true;",
                "        }",
                "",
                "        if(skipped && old.skippable === false && !window.__AB_EPIC_FORCE_SKIP__)return false;",
                "",
                "        if(skipped)window.__AB_EPIC_FORCE_SKIP__ = false;"
            ];
            let patched = null;
            for (const eol of ["\n", "\r\n"]) {
                const o = oldLine.split("\n").join(eol);
                if (theatreText.includes(o)) {
                    patched = theatreText.replace(o, newLines.join(eol));
                    break;
                }
            }
            if (!patched) {
                throw new Error("Theatre.js: stop() guard snippet not found, cannot patch skip.");
            }
            check(patched, theatreFile);
            write(theatreFile, patched);
            console.log("[OK] Theatre force-skip/menu patched");
        } else {
            console.log("[OK] Theatre force-skip already patched");
        }
    }

    pkg.version = newVersion;
    write(
        "package.json",
        JSON.stringify(pkg, null, 2) + "\n"
    );

    if (exists("config/engine2.json")) {
        try {
            const cfg = JSON.parse(read("config/engine2.json"));
            if (typeof cfg.version === "string") {
                cfg.version = newVersion;
                write(
                    "config/engine2.json",
                    JSON.stringify(cfg, null, 2) + "\n"
                );
            }
        } catch (configError) {
            console.warn("[WARN] engine2 config version not updated:", configError.message);
        }
    }

    for (const file of [
        "engine/core/EngineKernel.js",
        "engine/debug/EngineMonitor.js"
    ]) {
        if (!exists(file)) continue;
        try {
            let text = read(file);
            const updated = text.replace(
                /0\.\d+\.\d+-alpha\.\d+/g,
                newVersion
            );
            if (updated !== text) {
                check(updated, file);
                originals.set(file, text);
                write(file, updated);
            }
        } catch (versionError) {
            console.warn("[WARN] version string not updated in " + file + ":", versionError.message);
        }
    }

    console.log("[OK] Finale cutscene (skippable, 9.8s, smooth dt beats)");
    console.log("[OK] Transformation speed-up + skip/menu escapes");
    console.log("[OK] Battle juice: hit-stop, slow-mo kills, damage numbers, phase banners");
    console.log("[OK] Castle rework: per-region banners, torches, shafts, mist, boss hall");

    const build = cp.spawnSync(
        process.execPath,
        ["tools/build.cjs"],
        {
            cwd: ROOT,
            encoding: "utf8",
            maxBuffer: 32 * 1024 * 1024
        }
    );

    if (build.stdout) console.log(build.stdout);
    if (build.error) throw build.error;
    if (build.status !== 0) {
        throw new Error(build.stderr || "Build failed");
    }

    const html = read("game/index.html");
    for (const marker of [
        "VERSION0174_EPIC",
        "epicFinale0174",
        "abEpic174",
        "abEpicSkip174"
    ]) {
        if (!html.includes(marker)) {
            throw new Error("Module not connected: " + marker);
        }
    }

    const epicIndex = html.indexOf("function epicFinale0174");
    const adapterIndex = html.indexOf("function legacyAdapter017");
    if (adapterIndex >= 0 && epicIndex <= adapterIndex) {
        throw new Error("Epic Finale must load after LegacyAdapter.");
    }

    console.log("");
    console.log("======================================");
    console.log("       EPIC FINALE INSTALLED");
    console.log("======================================");
    console.log("");
    console.log("Final boss victory: epic skippable cutscene (Esc / buttons).");
    console.log("Transformations: faster, Esc/Space or buttons to skip, M/menu to exit.");
    console.log("In game: Esc / P or the on-screen button opens pause with a main-menu button.");
    console.log("Debug: abEpic174(), abFinale174() in the console.");
    console.log("Backup: " + backupRoot);
    console.log("Save data: NOT MODIFIED");
    console.log("");
    console.log("Start: npm run dev");
    console.log("");

} catch (error) {

    console.error("");
    console.error("INSTALLATION FAILED");
    console.error("");
    console.error(error.stack || error.message);

    for (const [file, data] of originals) {
        try {
            if (data === null) {
                if (exists(file)) fs.unlinkSync(P(file));
            } else {
                write(file, data);
            }
        } catch (restoreError) {
            console.error("Restore failed:", file, restoreError.message);
        }
    }

    console.error("");
    console.error("Previous project files restored where possible.");
    process.exitCode = 1;
}
