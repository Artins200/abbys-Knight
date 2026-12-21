"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const P = name => path.join(ROOT, name);

const exists = name => fs.existsSync(P(name));

const read = name =>
    fs.readFileSync(P(name), "utf8");

function write(name, text) {

    fs.mkdirSync(
        path.dirname(P(name)),
        { recursive: true }
    );

    fs.writeFileSync(
        P(name),
        text,
        "utf8"
    );
}

function serialize(fn) {
    return "\n;(" + fn.toString() + ")();\n";
}

function check(source, name) {

    new vm.Script(source, {
        filename: name
    });
}

/* ======================================================
   INTERFACE RECOVERY
====================================================== */

function interfaceRecovery016() {

    "use strict";

    const VERSION016_INTERFACE = true;

    let repairs = 0;

    let lastRepair = null;

    let wasTransforming = false;

    let lastError = null;

    let pendingRepair = false;

    const originalMenu = menu;

    const previousFrame =
        window.realmFrame07;

    const originalFinish =
        finishTransformation011;

    function getOverlay016() {

        return document.getElementById(
            "overlay"
        );
    }

    function getWindow016() {

        return document.getElementById(
            "window"
        );
    }

    function arsenalVisible016() {

        const host =
            document.getElementById(
                "artsback-arsenal-012"
            );

        const screen = host
            ?.shadowRoot
            ?.getElementById("screen");

        return Boolean(
            screen && !screen.hidden
        );
    }

    function recover016(reason, force = false) {

        try {

            if (
                transforming011 ||
                transition07
            ) return false;

            if (arsenalVisible016()) {

                return false;
            }

            if (mode !== "menu") {

                return false;
            }

            if (
                panel === "arsenal012" ||
                panel === "transformation011" ||
                panel === "travel07"
            ) {

                return false;
            }

            const overlay = getOverlay016();

            const box = getWindow016();

            if (!overlay || !box) {

                return false;
            }

            if (
                !box.childElementCount &&
                !box.textContent.trim()
            ) {

                return false;
            }

            const overlayStyle =
                getComputedStyle(overlay);

            const boxStyle =
                getComputedStyle(box);

            const broken =
                overlay.hidden ||
                box.hidden ||
                overlayStyle.display === "none" ||
                boxStyle.display === "none" ||
                overlayStyle.visibility === "hidden" ||
                boxStyle.visibility === "hidden" ||
                overlayStyle.opacity === "0" ||
                boxStyle.opacity === "0";

            if (!broken && !force) {

                return false;
            }

            overlay.hidden = false;

            box.hidden = false;

            overlay.style.removeProperty(
                "display"
            );

            box.style.removeProperty(
                "display"
            );

            overlay.style.removeProperty(
                "visibility"
            );

            box.style.removeProperty(
                "visibility"
            );

            overlay.style.removeProperty(
                "opacity"
            );

            box.style.removeProperty(
                "opacity"
            );

            if (
                getComputedStyle(overlay)
                    .display === "none"
            ) {

                overlay.style.display = "flex";
            }

            if (
                getComputedStyle(box)
                    .display === "none"
            ) {

                box.style.display = "block";
            }

            if (
                getComputedStyle(overlay)
                    .visibility === "hidden"
            ) {

                overlay.style.visibility =
                    "visible";
            }

            if (
                getComputedStyle(box)
                    .visibility === "hidden"
            ) {

                box.style.visibility =
                    "visible";
            }

            if (
                getComputedStyle(overlay)
                    .opacity === "0"
            ) {

                overlay.style.opacity = "1";
            }

            if (
                getComputedStyle(box)
                    .opacity === "0"
            ) {

                box.style.opacity = "1";
            }

            overlay.style.pointerEvents =
                "auto";

            repairs++;

            lastRepair = {

                reason,

                panel,

                time: Date.now()
            };

            return true;

        } catch (error) {

            lastError = error.message;

            console.warn(
                "[ECLIPSE] UI recovery:",
                error
            );

            return false;
        }
    }

    function scheduleRecovery016(reason) {

        if (pendingRepair) return;

        pendingRepair = true;

        requestAnimationFrame(() => {

            pendingRepair = false;

            recover016(reason);
        });
    }

    menu = function (...args) {

        const result =
            originalMenu.apply(this, args);

        scheduleRecovery016(
            "menu-open"
        );

        return result;
    };

    finishTransformation011 =
        function (...args) {

            const result =
                originalFinish.apply(
                    this,
                    args
                );

            wasTransforming = false;

            if (mode === "menu") {

                scheduleRecovery016(
                    "transformation-finished"
                );
            }

            return result;
        };

    let previousMode016 = mode;

    let previousPanel016 = panel;

    window.realmFrame07 =
        function (...args) {

            const result =
                previousFrame.apply(
                    this,
                    args
                );

            if (transforming011) {

                wasTransforming = true;

            } else if (wasTransforming) {

                wasTransforming = false;

                if (mode === "menu") {

                    scheduleRecovery016(
                        "transformation-exit"
                    );
                }
            }

            if (
                mode === "menu" &&
                (
                    previousMode016 !== mode ||
                    previousPanel016 !== panel
                )
            ) {

                scheduleRecovery016(
                    "state-change"
                );
            }

            previousMode016 = mode;

            previousPanel016 = panel;

            return result;
        };

    window.abFixUI016 = () =>
        recover016("manual", true);

    window.abUI016 = () => {

        const overlay =
            getOverlay016();

        const box =
            getWindow016();

        return {

            mode,

            panel,

            transforming:
                Boolean(transforming011),

            transformed:
                Boolean(form011),

            repairs,

            lastRepair,

            lastError,

            arsenalVisible:
                arsenalVisible016(),

            overlayHidden:
                overlay?.hidden,

            overlayDisplay:
                overlay
                    ? getComputedStyle(
                        overlay
                    ).display
                    : null,

            windowDisplay:
                box
                    ? getComputedStyle(
                        box
                    ).display
                    : null
        };
    };

    console.info(
        "[ARTSBACK] Interface Recovery 0.16"
    );
}

/* ======================================================
   ECLIPSE COMBAT GRAPHICS
====================================================== */

function eclipseCombat016() {

    "use strict";

    const VERSION016_ECLIPSE = true;

    const TAU016 = Math.PI * 2;

    const original = {

        update,

        drawWorld,

        hit,

        kill,

        hurt,

        sword,

        drawPlayer,

        drawHero07,

        drawEnemy,

        drawMob07,

        initialize07,

        loadMap07
    };

    const particles = [];

    const rings = [];

    const slashes = [];

    const lights = [];

    const trails = [];

    const impulses = new WeakMap();

    const gradients = new Map();

    let time016 = 0;

    let quality016 = 3;

    let lastMap016 = "";

    let previousX = NaN;

    let previousY = NaN;

    let speedX = 0;

    let speedY = 0;

    let clothX = 0;

    let clothVelocity = 0;

    let dustTimer = 0;

    let trailTimer = 0;

    let attackIndex = 0;

    let attackDirection = 1;

    let attackPulse = 0;

    let hurtPulse = 0;

    let lastHitTime = -10;

    let lastGraphicsError = null;

    let errors = 0;

    let active = true;

    let hitsTotal = 0;

    let deathsTotal = 0;

    let slashesTotal = 0;

    const THEMES = [

        {

            name: "Steel",

            core: "#f5fbff",

            edge: "#a5dcff",

            glow: "#559fee",

            dark: "#44688d",

            debris: "#bdcedc"
        },

        {

            name: "Crown",

            core: "#fff7cf",

            edge: "#ffda72",

            glow: "#ed9e25",

            dark: "#986128",

            debris: "#efb551"
        },

        {

            name: "Decay",

            core: "#defecb",

            edge: "#8fe96a",

            glow: "#2fc65a",

            dark: "#286439",

            debris: "#60ca61"
        },

        {

            name: "Executioner",

            core: "#fff0c0",

            edge: "#ff9b47",

            glow: "#f34423",

            dark: "#9b251e",

            debris: "#ff6930"
        },

        {

            name: "Winter",

            core: "#f1ffff",

            edge: "#84eeff",

            glow: "#408fff",

            dark: "#335fb5",

            debris: "#a0eaff"
        },

        {

            name: "Black Sun",

            core: "#f7dcff",

            edge: "#d888ff",

            glow: "#9638fa",

            dark: "#51219e",

            debris: "#bc69ff"
        }
    ];

    const LIMITS = [

        {
            particles: 85,
            factor: .40,
            trails: 3,
            lights: 5
        },

        {
            particles: 165,
            factor: .65,
            trails: 6,
            lights: 8
        },

        {
            particles: 300,
            factor: .85,
            trails: 9,
            lights: 13
        },

        {
            particles: 460,
            factor: 1,
            trails: 13,
            lights: 18
        }
    ];

    function clamp016(value, min, max) {

        return Math.max(
            min,
            Math.min(max, value)
        );
    }

    function random016(min, max) {

        return min +
            Math.random() *
            (max - min);
    }

    function theme016() {

        try {

            const data = state011();

            const id = Number(data.sword);

            return THEMES[id] || THEMES[0];

        } catch {

            return THEMES[0];
        }
    }

    function reportError016(error) {

        errors++;

        if (
            lastGraphicsError !==
            error.message
        ) {

            lastGraphicsError =
                error.message;

            console.warn(
                "[ECLIPSE 016]",
                error
            );
        }

        if (errors > 25) {

            active = false;
        }
    }

    function position016(x, y, z = 0) {

        return project(x, y, z);
    }

    function heroPosition016() {

        if (
            typeof playerPoint011 ===
            "function"
        ) {

            const point = playerPoint011();

            if (
                point &&
                Number.isFinite(point.x) &&
                Number.isFinite(point.y)
            ) {

                return point;
            }
        }

        return position016(
            player.x,
            player.y,
            0
        );
    }

    function pixel016(x, y, w, h, color) {

        c.fillStyle = color;

        c.fillRect(
            Math.round(x),
            Math.round(y),
            w,
            h
        );
    }

    function segment016(
        x1,
        y1,
        x2,
        y2,
        color,
        width = 1
    ) {

        c.strokeStyle = color;

        c.lineWidth = width;

        c.beginPath();

        c.moveTo(x1, y1);

        c.lineTo(x2, y2);

        c.stroke();
    }

    function gradient016(color) {

        if (gradients.has(color)) {

            return gradients.get(color);
        }

        const buffer =
            document.createElement("canvas");

        buffer.width = 80;

        buffer.height = 80;

        const ctx =
            buffer.getContext("2d");

        const gradient =
            ctx.createRadialGradient(
                40, 40, 0,
                40, 40, 40
            );

        gradient.addColorStop(
            0,
            color
        );

        gradient.addColorStop(
            .35,
            color + "82"
        );

        gradient.addColorStop(
            1,
            color + "00"
        );

        ctx.fillStyle = gradient;

        ctx.fillRect(
            0,
            0,
            80,
            80
        );

        gradients.set(
            color,
            buffer
        );

        return buffer;
    }

    function glow016(
        x,
        y,
        radius,
        color,
        alpha
    ) {

        if (
            radius <= 0 ||
            alpha <= 0
        ) return;

        c.save();

        c.globalCompositeOperation =
            "lighter";

        c.globalAlpha *= clamp016(
            alpha,
            0,
            1
        );

        c.drawImage(

            gradient016(color),

            x - radius,

            y - radius,

            radius * 2,

            radius * 2
        );

        c.restore();
    }

    function addParticle016(data) {

        if (
            particles.length >=
            LIMITS[quality016].particles
        ) {

            return;
        }

        particles.push({

            x: data.x,

            y: data.y,

            z: data.z || 0,

            vx: data.vx || 0,

            vy: data.vy || 0,

            vz: data.vz || 0,

            gravity: data.gravity ?? 90,

            drag: data.drag ?? 2,

            size: data.size || 1,

            color:
                data.color || "#ffffff",

            life:
                data.life || .4,

            max:
                data.life || .4,

            type:
                data.type || "spark",

            additive:
                data.additive !== false,

            rotation:
                random016(0, TAU016),

            spin:
                random016(-12, 12)
        });
    }

    function addLight016(
        x,
        y,
        z,
        radius,
        color,
        alpha,
        life
    ) {

        if (
            lights.length >=
            LIMITS[quality016].lights
        ) {

            lights.shift();
        }

        lights.push({

            x, y, z,

            radius,

            color,

            alpha,

            life,

            max: life
        });
    }

    function addRing016(
        x,
        y,
        z,
        radius,
        color,
        life
    ) {

        if (rings.length >= 24) {

            rings.shift();
        }

        rings.push({

            x, y, z,

            radius,

            color,

            life,

            max: life
        });
    }

    function sparks016(
        x,
        y,
        z,
        angle,
        amount,
        power,
        theme
    ) {

        const count = Math.ceil(

            amount *
            LIMITS[quality016].factor
        );

        for (let i = 0; i < count; i++) {

            const direction =
                angle +
                random016(-1.1, 1.1);

            const speed =
                random016(25, 115) *
                power;

            addParticle016({

                x,

                y,

                z:
                    z + random016(-3, 5),

                vx:
                    Math.cos(direction) *
                    speed,

                vy:
                    Math.sin(direction) *
                    speed,

                vz:
                    random016(5, 65) *
                    power,

                gravity: 175,

                drag: 3.1,

                life: random016(.14, .48),

                size: i % 6 === 0 ? 2 : 1,

                color:
                    i % 4 === 0
                        ? theme.core
                        : theme.edge,

                type: "spark"
            });
        }
    }

    function dust016(
        x,
        y,
        direction,
        amount
    ) {

        const count = Math.ceil(
            amount *
            LIMITS[quality016].factor
        );

        for (let i = 0; i < count; i++) {

            addParticle016({

                x: x + random016(-3, 3),

                y: y + random016(-2, 2),

                z: random016(0, 3),

                vx:
                    direction *
                    random016(8, 37),

                vy:
                    random016(-12, 12),

                vz:
                    random016(7, 25),

                gravity: 32,

                drag: 2.7,

                size:
                    random016(1, 2.4),

                life:
                    random016(.23, .52),

                color:
                    i % 2
                        ? "#b69e86"
                        : "#756f78",

                type: "dust",

                additive: false
            });
        }
    }

    function fragments016(
        enemy,
        angle,
        power,
        theme
    ) {

        const boss =
            enemy.type === "boss";

        const count = Math.ceil(

            (boss ? 62 : 18) *

            LIMITS[quality016].factor
        );

        const colors = [

            "#171828",

            "#28263a",

            "#474557",

            "#706679",

            theme.dark,

            theme.debris
        ];

        for (let i = 0; i < count; i++) {

            const a =
                angle +
                random016(-1.35, 1.35);

            const speed =
                random016(20, 92) *
                power;

            addParticle016({

                x:
                    enemy.x +
                    random016(-5, 5),

                y:
                    enemy.y +
                    random016(-4, 4),

                z:
                    random016(4, 20),

                vx:
                    Math.cos(a) * speed,

                vy:
                    Math.sin(a) * speed,

                vz:
                    random016(22, 96),

                gravity: 226,

                drag: 1.5,

                life:
                    random016(.33, .8),

                size:
                    random016(1.5, 3.4),

                color:
                    colors[
                        i % colors.length
                    ],

                type: "fragment",

                additive: false
            });
        }
    }

    function clear016() {

        particles.length = 0;

        rings.length = 0;

        slashes.length = 0;

        trails.length = 0;

        lights.length = 0;

        previousX = NaN;

        previousY = NaN;

        speedX = 0;

        speedY = 0;

        clothX = 0;

        clothVelocity = 0;

        attackPulse = 0;

        hurtPulse = 0;
    }

    function attack016() {

        if (
            !active ||
            home07 ||
            transforming011 ||
            form011
        ) return;

        const theme = theme016();

        const angle =
            Number.isFinite(player.angle)
                ? player.angle
                : 0;

        attackIndex++;

        attackDirection =
            attackIndex % 2 ? 1 : -1;

        attackPulse = .21;

        slashesTotal++;

        if (slashes.length >= 8) {

            slashes.shift();
        }

        slashes.push({

            x: player.x,

            y: player.y,

            z: 13,

            angle,

            direction: attackDirection,

            life: .21,

            max: .21,

            radius:
                attackIndex % 3 === 0
                    ? 42
                    : 38,

            theme
        });

        const count = Math.ceil(

            8 *
            LIMITS[quality016].factor
        );

        for (let i = 0; i < count; i++) {

            const a =
                angle +
                random016(-.92, .92);

            const r =
                random016(20, 35);

            addParticle016({

                x:
                    player.x +
                    Math.cos(a) * r,

                y:
                    player.y +
                    Math.sin(a) * r,

                z: 13,

                vx:
                    Math.cos(a) *
                    random016(7, 24),

                vy:
                    Math.sin(a) *
                    random016(7, 24),

                vz:
                    random016(-5, 15),

                gravity: 20,

                drag: 4,

                life:
                    random016(.09, .23),

                color: theme.edge,

                type: "spark"
            });
        }

        addLight016(

            player.x +
                Math.cos(angle) * 22,

            player.y +
                Math.sin(angle) * 22,

            13,

            39,

            theme.glow,

            .23,

            .16
        );
    }

    sword = function (...args) {

        const before =
            Number(player.swordCD) || 0;

        const swingBefore =
            Number(player.swing) || 0;

        const result =
            original.sword.apply(
                this,
                args
            );

        try {

            if (
                player.swordCD > before + .01 ||
                player.swing > swingBefore + .01
            ) {

                attack016();
            }

        } catch (error) {

            reportError016(error);
        }

        return result;
    };

    hit = function (
        enemy,
        value,
        kind,
        knock,
        angle,
        ...rest
    ) {

        const before =
            Number(enemy?.hp);

        const result =
            original.hit.call(

                this,

                enemy,

                value,

                kind,

                knock,

                angle,

                ...rest
            );

        if (
            !active ||
            home07 ||
            !enemy ||
            !Number.isFinite(before) ||
            enemy.hp >= before
        ) {

            return result;
        }

        try {

            const amount =
                Math.max(
                    0,
                    before - enemy.hp
                );

            const theme = theme016();

            const direction =
                Number.isFinite(angle)
                    ? angle
                    : Math.atan2(
                        enemy.y - player.y,
                        enemy.x - player.x
                    );

            const power = clamp016(

                .72 + amount / 36,

                .8,

                2.1
            );

            hitsTotal++;

            lastHitTime = time016;

            const boss =
                enemy.type === "boss";

            const distance =
                boss
                    ? 1.65
                    : enemy.elite
                        ? 3.2
                        : 5.7;

            impulses.set(enemy, {

                x:
                    Math.cos(direction) *
                    distance *
                    power,

                y:
                    Math.sin(direction) *
                    distance *
                    power,

                time: time016,

                duration: .16
            });

            sparks016(

                enemy.x,

                enemy.y,

                boss ? 21 : 11,

                direction,

                amount > 27
                    ? 19
                    : 10,

                power,

                theme
            );

            addLight016(

                enemy.x,

                enemy.y,

                boss ? 20 : 12,

                24 + power * 10,

                theme.glow,

                .42,

                .13
            );

            if (
                amount > 26 ||
                kind !== 0
            ) {

                addRing016(

                    enemy.x,

                    enemy.y,

                    11,

                    15 + power * 7,

                    theme.edge,

                    .23
                );
            }

        } catch (error) {

            reportError016(error);
        }

        return result;
    };

    kill = function (enemy, ...args) {

        const alive =
            enemy && !enemy.dead;

        const result =
            original.kill.call(
                this,
                enemy,
                ...args
            );

        if (
            !active ||
            home07 ||
            !alive ||
            !enemy.dead ||
            enemy.type === "dummy"
        ) {

            return result;
        }

        try {

            deathsTotal++;

            const theme = theme016();

            const boss =
                enemy.type === "boss";

            const angle =
                Math.atan2(

                    enemy.y - player.y,

                    enemy.x - player.x
                );

            fragments016(

                enemy,

                angle,

                boss ? 1.5 : 1,

                theme
            );

            sparks016(

                enemy.x,

                enemy.y,

                boss ? 25 : 11,

                angle,

                boss ? 47 : 16,

                boss ? 2 : 1.2,

                theme
            );

            dust016(

                enemy.x,

                enemy.y,

                Math.cos(angle),

                boss ? 18 : 7
            );

            addRing016(

                enemy.x,

                enemy.y,

                8,

                boss ? 83 : 27,

                theme.edge,

                boss ? .74 : .34
            );

            addLight016(

                enemy.x,

                enemy.y,

                12,

                boss ? 92 : 39,

                theme.glow,

                boss ? .6 : .28,

                boss ? .53 : .23
            );

            if (boss) {

                addRing016(

                    enemy.x,

                    enemy.y,

                    4,

                    116,

                    "#ffe5a4",

                    .93
                );
            }

        } catch (error) {

            reportError016(error);
        }

        return result;
    };

    hurt = function (...args) {

        const hp =
            Number(player.hp);

        const result =
            original.hurt.apply(
                this,
                args
            );

        if (
            active &&
            player.hp < hp
        ) {

            hurtPulse = .27;

            sparks016(

                player.x,

                player.y,

                14,

                random016(0, TAU016),

                12,

                1,

                THEMES[0]
            );

            addLight016(

                player.x,

                player.y,

                15,

                36,

                "#ff384c",

                .35,

                .19
            );
        }

        return result;
    };

    function updateMovement016(dt) {

        if (
            !Number.isFinite(previousX) ||
            !Number.isFinite(previousY)
        ) {

            previousX = player.x;

            previousY = player.y;
        }

        const dx =
            player.x - previousX;

        const dy =
            player.y - previousY;

        previousX = player.x;

        previousY = player.y;

        if (
            Math.abs(dx) > 45 ||
            Math.abs(dy) > 45
        ) {

            speedX = 0;

            speedY = 0;

            return;
        }

        const smoothing =
            1 - Math.exp(-15 * dt);

        speedX += (

            dx / Math.max(.001, dt) -

            speedX

        ) * smoothing;

        speedY += (

            dy / Math.max(.001, dt) -

            speedY

        ) * smoothing;

        const facing =
            player.facing === -1
                ? -1
                : 1;

        const target =

            -facing * 3 -

            clamp016(
                speedX / 24,
                -10,
                10
            ) +

            Math.sin(time016 * 3.1) *
            1.1;

        clothVelocity += (

            (target - clothX) * 95 -

            clothVelocity * 13

        ) * dt;

        clothX +=
            clothVelocity * dt;

        clothX = clamp016(
            clothX,
            -21,
            21
        );

        dustTimer -= dt;

        trailTimer -= dt;

        const speed =
            Math.hypot(speedX, speedY);

        const airborne =

            typeof castleMode08 ===
                "function" &&

            castleMode08()

                ? player.jump > 0

                : typeof grounded07 !==
                    "undefined" &&
                    !grounded07;

        if (
            speed > 48 &&
            dustTimer <= 0 &&
            !airborne &&
            !form011
        ) {

            dustTimer =
                player.dash > 0
                    ? .034
                    : .117;

            dust016(

                player.x,

                player.y,

                speedX > 0 ? -1 : 1,

                player.dash > 0 ? 4 : 1
            );
        }

        if (
            player.dash > 0 &&
            trailTimer <= 0 &&
            !form011
        ) {

            trailTimer = .019;

            if (
                trails.length >=
                LIMITS[quality016].trails
            ) {

                trails.shift();
            }

            trails.push({

                x: player.x,

                y: player.y,

                vx: speedX,

                vy: speedY,

                life: .18,

                max: .18,

                theme: theme016()
            });
        }
    }

    function tick016(dt) {

        if (
            !active ||
            home07 ||
            !Number.isFinite(dt)
        ) return;

        dt = clamp016(dt, 0, .05);

        time016 += dt;

        try {

            if (
                typeof quality013 ===
                "function"
            ) {

                const quality =
                    Number(quality013());

                if (Number.isFinite(quality)) {

                    quality016 = clamp016(
                        Math.round(quality),
                        0,
                        3
                    );
                }
            }

        } catch {}

        if (
            String(mapID07) !== lastMap016
        ) {

            clear016();

            lastMap016 =
                String(mapID07);
        }

        attackPulse =
            Math.max(0, attackPulse - dt);

        hurtPulse =
            Math.max(0, hurtPulse - dt);

        updateMovement016(dt);

        for (
            let i = particles.length - 1;
            i >= 0;
            i--
        ) {

            const p = particles[i];

            p.life -= dt;

            if (p.life <= 0) {

                particles.splice(i, 1);

                continue;
            }

            p.x += p.vx * dt;

            p.y += p.vy * dt;

            p.z += p.vz * dt;

            p.vz -= p.gravity * dt;

            const drag =
                Math.exp(-p.drag * dt);

            p.vx *= drag;

            p.vy *= drag;

            p.rotation +=
                p.spin * dt;

            if (p.z < 0) {

                p.z = 0;

                if (
                    p.type === "fragment" &&
                    p.vz < -16
                ) {

                    p.vz *= -.27;

                    p.vx *= .66;

                    p.vy *= .66;

                } else {

                    p.vz = 0;
                }
            }
        }

        for (const collection of [

            rings,
            lights,
            trails,
            slashes

        ]) {

            for (
                let i = collection.length - 1;
                i >= 0;
                i--
            ) {

                collection[i].life -= dt;

                if (
                    collection[i].life <= 0
                ) {

                    collection.splice(i, 1);
                }
            }
        }
    }

    function drawCloth016() {

        if (
            !active ||
            home07 ||
            form011 ||
            transforming011 ||
            player.hp <= 0 ||
            player.jump > 0
        ) return;

        const s = heroPosition016();

        const x = s.x;

        const y = s.y;

        const facing =
            player.facing === -1
                ? -1
                : 1;

        const dash =
            player.dash > 0;

        const extra =
            dash ? 8 : 0;

        const length =
            14 + extra;

        const speed =
            Math.min(
                1,
                Math.abs(speedX) / 150
            );

        c.save();

        for (let i = 0; i < length; i++) {

            const f = i / length;

            const wave =

                Math.sin(
                    time016 * 7 -
                    f * 6
                ) *

                f *

                (1.7 + speed * 1.8);

            const bend =

                clothX *

                f *

                1.33;

            const posX =

                x -

                facing * 3 +

                bend +

                wave;

            const posY =

                y -

                21 +

                f * 18 -

                speed * f * 5 -

                (dash ? f * 6 : 0);

            const width =
                Math.max(
                    2,
                    Math.round(5 + f * 3)
                );

            pixel016(

                posX - width / 2,

                posY,

                width,

                2,

                "#330f23"
            );

            pixel016(

                posX - width / 2 + 1,

                posY,

                Math.max(1, width - 2),

                1,

                i % 4 === 0
                    ? "#a93443"
                    : "#792238"
            );

            if (i % 3 !== 0) {

                pixel016(

                    posX - facing * 2,

                    posY,

                    1,

                    1,

                    "#d04a49"
                );
            }
        }

        c.restore();
    }

    function drawArmorLight016() {

        if (
            !active ||
            home07 ||
            form011 ||
            transforming011 ||
            player.hp <= 0 ||
            player.jump > 0
        ) return;

        const s = heroPosition016();

        const x = s.x;

        const y = s.y;

        const theme = theme016();

        const phase =
            (time016 % 4.6) / 4.6;

        if (phase < .17) {

            const f =
                phase / .17;

            c.save();

            c.globalCompositeOperation =
                "lighter";

            c.globalAlpha =
                Math.sin(
                    f * Math.PI
                ) * .55;

            const px =
                x - 6 + f * 10;

            for (let i = 0; i < 5; i++) {

                pixel016(

                    px - i * .5,

                    y - 29 + i,

                    1,

                    1,

                    "#b9d8f3"
                );
            }

            c.restore();
        }

        if (attackPulse > 0) {

            const angle =
                player.angle || 0;

            glow016(

                x + Math.cos(angle) * 12,

                y - 13 +
                    Math.sin(angle) * 9,

                19,

                theme.glow,

                attackPulse * .41
            );
        }

        if (hurtPulse > 0) {

            glow016(

                x,

                y - 16,

                22,

                "#ff334d",

                hurtPulse * .85
            );
        }
    }

    function heroLayer016(
        fn,
        context,
        args
    ) {

        const enabled =
            active &&
            !home07 &&
            !form011 &&
            !transforming011;

        if (enabled) {

            c.save();

            try {

                drawCloth016();

            } catch (error) {

                reportError016(error);

            } finally {

                c.restore();
            }
        }

        const result =
            fn.apply(context, args);

        if (enabled) {

            c.save();

            try {

                drawArmorLight016();

            } catch (error) {

                reportError016(error);

            } finally {

                c.restore();
            }
        }

        return result;
    }

    drawPlayer = function (...args) {

        return heroLayer016(

            original.drawPlayer,

            this,

            args
        );
    };

    drawHero07 = function (...args) {

        return heroLayer016(

            original.drawHero07,

            this,

            args
        );
    };

    function enemyLayer016(
        fn,
        context,
        args
    ) {

        const enemy = args[0];

        if (
            !active ||
            !enemy ||
            typeof enemy !== "object"
        ) {

            return fn.apply(
                context,
                args
            );
        }

        const impulse =
            impulses.get(enemy);

        if (!impulse) {

            return fn.apply(
                context,
                args
            );
        }

        const progress =

            (time016 - impulse.time) /

            impulse.duration;

        if (
            progress >= 1 ||
            progress < 0
        ) {

            impulses.delete(enemy);

            return fn.apply(
                context,
                args
            );
        }

        const curve =

            Math.sin(
                Math.pow(progress, .65) *
                Math.PI
            ) *

            (1 - progress);

        c.save();

        try {

            c.translate(

                impulse.x * curve,

                impulse.y * curve -

                Math.sin(
                    progress * Math.PI
                ) * 1.5
            );

            return fn.apply(
                context,
                args
            );

        } finally {

            c.restore();
        }
    }

    drawEnemy = function (...args) {

        return enemyLayer016(

            original.drawEnemy,

            this,

            args
        );
    };

    drawMob07 = function (...args) {

        return enemyLayer016(

            original.drawMob07,

            this,

            args
        );
    };

    function renderSlashes016() {

        for (const slash of slashes) {

            const progress =
                1 - slash.life / slash.max;

            const center =
                position016(

                    slash.x,

                    slash.y,

                    slash.z
                );

            const start =
                slash.angle -

                slash.direction * 1.18;

            const end =
                start +

                slash.direction *

                2.36 *

                Math.min(
                    1,
                    progress * 1.83
                );

            const tail =
                Math.max(
                    0,
                    progress * 1.8 - .8
                );

            const a0 =
                start +
                (end - start) * tail;

            const opacity =
                Math.sin(
                    progress * Math.PI
                );

            c.save();

            c.translate(
                center.x,
                center.y
            );

            c.globalCompositeOperation =
                "lighter";

            const layers = [

                {
                    r: -5,
                    width: 7,
                    alpha: .12,
                    color: slash.theme.glow
                },

                {
                    r: -2,
                    width: 4,
                    alpha: .26,
                    color: slash.theme.glow
                },

                {
                    r: 0,
                    width: 2,
                    alpha: .86,
                    color: slash.theme.edge
                },

                {
                    r: 1,
                    width: 1,
                    alpha: .97,
                    color: slash.theme.core
                }
            ];

            for (const layer of layers) {

                c.globalAlpha =
                    opacity * layer.alpha;

                c.lineWidth =
                    layer.width;

                c.strokeStyle =
                    layer.color;

                c.beginPath();

                c.arc(

                    0,

                    0,

                    slash.radius +
                        layer.r,

                    a0,

                    end,

                    slash.direction < 0
                );

                c.stroke();
            }

            const ex =
                Math.cos(end) *
                slash.radius;

            const ey =
                Math.sin(end) *
                slash.radius;

            glow016(

                ex,

                ey,

                16,

                slash.theme.edge,

                opacity * .65
            );

            c.restore();
        }
    }

    function renderEffects016() {

        if (
            !active ||
            home07
        ) return;

        c.save();

        try {

            for (const trail of trails) {

                const s =
                    position016(
                        trail.x,
                        trail.y
                    );

                const alpha =
                    trail.life /
                    trail.max;

                const direction =
                    Math.atan2(
                        trail.vy,
                        trail.vx
                    );

                c.save();

                c.globalCompositeOperation =
                    "lighter";

                c.globalAlpha =
                    alpha * .29;

                for (let i = 0; i < 4; i++) {

                    const length =
                        9 + i * 4;

                    segment016(

                        s.x,

                        s.y - 5 - i * 5,

                        s.x -
                            Math.cos(direction) *
                            length,

                        s.y - 5 - i * 5 -
                            Math.sin(direction) *
                            length,

                        trail.theme.edge,

                        i === 2 ? 2 : 1
                    );
                }

                c.restore();
            }

            for (const light of lights) {

                const s =
                    position016(
                        light.x,
                        light.y,
                        light.z
                    );

                glow016(

                    s.x,

                    s.y,

                    light.radius,

                    light.color,

                    light.alpha *
                        light.life /
                        light.max
                );
            }

            renderSlashes016();

            for (const ring of rings) {

                const s =
                    position016(

                        ring.x,

                        ring.y,

                        ring.z
                    );

                const progress =
                    1 - ring.life / ring.max;

                const radius =
                    ring.radius *
                    Math.pow(progress, .68);

                c.save();

                c.globalCompositeOperation =
                    "lighter";

                c.globalAlpha =
                    .75 * (1 - progress);

                c.strokeStyle =
                    ring.color;

                c.lineWidth =
                    1.8 - progress;

                c.beginPath();

                c.ellipse(

                    s.x,

                    s.y,

                    Math.max(.1, radius),

                    Math.max(.1, radius * .72),

                    0,

                    0,

                    TAU016
                );

                c.stroke();

                c.restore();
            }

            let previousBlend = "";

            for (const p of particles) {

                const s =
                    position016(
                        p.x,
                        p.y,
                        p.z
                    );

                if (
                    s.x < -18 ||
                    s.y < -18 ||
                    s.x > VW + 18 ||
                    s.y > VH + 18
                ) continue;

                const blend =
                    p.additive
                        ? "lighter"
                        : "source-over";

                if (blend !== previousBlend) {

                    c.globalCompositeOperation =
                        blend;

                    previousBlend = blend;
                }

                const f =
                    p.life / p.max;

                c.globalAlpha =
                    Math.min(1, f * 1.65);

                if (p.type === "spark") {

                    segment016(

                        s.x,

                        s.y,

                        s.x - p.vx * .026,

                        s.y -
                            p.vy * .026 +
                            p.vz * .019,

                        p.color,

                        p.size
                    );

                } else if (
                    p.type === "fragment"
                ) {

                    const size =
                        Math.max(
                            1,
                            Math.round(p.size)
                        );

                    const x =
                        Math.cos(p.rotation) *
                        size;

                    const y =
                        Math.sin(p.rotation) *
                        size;

                    segment016(

                        s.x,

                        s.y,

                        s.x + x,

                        s.y + y,

                        p.color,

                        size > 2 ? 2 : 1
                    );

                } else {

                    c.globalAlpha =
                        f * .44;

                    const size =
                        Math.max(
                            1,
                            Math.round(
                                p.size *
                                (1.3 - f * .3)
                            )
                        );

                    pixel016(

                        s.x,

                        s.y,

                        size,

                        size,

                        p.color
                    );
                }
            }

        } finally {

            c.restore();
        }
    }

    update = function (dt, ...args) {

        const result =
            original.update.call(
                this,
                dt,
                ...args
            );

        if (active) {

            try {

                tick016(dt);

            } catch (error) {

                reportError016(error);
            }
        }

        return result;
    };

    drawWorld = function (...args) {

        const result =
            original.drawWorld.apply(
                this,
                args
            );

        if (active) {

            try {

                renderEffects016();

            } catch (error) {

                reportError016(error);
            }
        }

        return result;
    };

    initialize07 = function (...args) {

        clear016();

        return original.initialize07.apply(
            this,
            args
        );
    };

    loadMap07 = function (...args) {

        clear016();

        return original.loadMap07.apply(
            this,
            args
        );
    };

    window.abEclipse016 = () => ({

        version: "0.16.0-alpha.1",

        active,

        quality: quality016,

        particles: particles.length,

        particleLimit:
            LIMITS[quality016].particles,

        slashes: slashes.length,

        rings: rings.length,

        lights: lights.length,

        trails: trails.length,

        sword:
            home07
                ? null
                : theme016().name,

        speedX:
            Math.round(speedX),

        speedY:
            Math.round(speedY),

        cloth:
            Math.round(clothX * 100) /
            100,

        hitsTotal,

        deathsTotal,

        slashesTotal,

        lastHitTime,

        errors,

        lastGraphicsError
    });

    window.abToggleEclipse016 =
        function (enabled = true) {

            active = Boolean(enabled);

            if (!active) {

                clear016();

            } else {

                errors = 0;
            }

            return active;
        };

    window.abTestEffects016 =
        function () {

            if (
                home07 ||
                !training
            ) {

                return "Только на полигоне";
            }

            const theme = theme016();

            const x = player.x + 36;

            const y = player.y;

            sparks016(

                x,
                y,
                14,
                0,
                35,
                1.6,
                theme
            );

            addRing016(

                x,
                y,
                10,
                42,
                theme.edge,
                .48
            );

            addLight016(

                x,
                y,
                12,
                54,
                theme.glow,
                .55,
                .35
            );

            attack016();

            return "ECLIPSE FX TEST";
        };

    console.info(
        "[ARTSBACK] ECLIPSE COMBAT 0.16"
    );
}

/* ======================================================
   INSTALLATION
====================================================== */

const targets = [

    "tools/build.cjs",

    "engine/graphics/EclipseCombat.js",

    "engine/core/InterfaceRecovery.js",

    "package.json",

    "game/index.html",

    "game/build.json"
];

const originals = new Map();

const backupRoot =
    "backups/before-eclipse016-" +
    Date.now();

try {

    console.log("");
    console.log("======================================");
    console.log("         ARTSBACK PRESENTS");
    console.log("       ABYSS KNIGHT 0.16");
    console.log("             ECLIPSE");
    console.log("======================================");
    console.log("");

    for (const file of [

        "tools/build.cjs",

        "legacy/engine/base.html",

        "legacy/extensions/eternal.js",

        "legacy/extensions/divinity.js",

        "package.json"

    ]) {

        if (!exists(file)) {

            throw new Error(
                "Отсутствует файл: " +
                file
            );
        }
    }

    let builder =
        read("tools/build.cjs");

    if (
        builder.includes(
            "ARTSBACK_ECLIPSE_016"
        )
    ) {

        throw new Error(
            "Eclipse 0.16 уже установлен."
        );
    }

    for (const file of targets) {

        const data =
            exists(file)
                ? read(file)
                : null;

        originals.set(
            file,
            data
        );

        if (data !== null) {

            write(
                backupRoot + "/" + file,
                data
            );
        }
    }

    console.log(
        "[OK] Backup created"
    );

    const engine =
        read("legacy/engine/base.html");

    for (const name of [

        "drawHero07",

        "drawMob07",

        "drawPlayer",

        "drawEnemy",

        "drawWorld",

        "initialize07",

        "loadMap07",

        "realmFrame07",

        "transition07",

        "mapID07"

    ]) {

        if (!engine.includes(name)) {

            throw new Error(

                "Не найден API движка: " +
                name
            );
        }
    }

    const recovery =
        serialize(
            interfaceRecovery016
        );

    const eclipse =
        serialize(
            eclipseCombat016
        );

    check(
        recovery,
        "InterfaceRecovery.js"
    );

    check(
        eclipse,
        "EclipseCombat.js"
    );

    write(

        "engine/core/InterfaceRecovery.js",

        recovery
    );

    write(

        "engine/graphics/EclipseCombat.js",

        eclipse
    );

    console.log(
        "[OK] Interface recovery"
    );

    console.log(
        "[OK] Eclipse combat particles"
    );

    console.log(
        "[OK] Directional impacts"
    );

    console.log(
        "[OK] Animated cloth"
    );

    console.log(
        "[OK] Sword trails"
    );

    console.log(
        "[OK] Enemy fragments"
    );

    const injectionPoint =

        /arsenal\s*=\s*inject\s*\(\s*arsenal\s*,/;

    const match =
        injectionPoint.exec(
            builder
        );

    if (!match) {

        throw new Error(
            "Не найден загрузчик Eternal."
        );
    }

    const addition = String.raw`

        /* ARTSBACK_ECLIPSE_016 */

        {

            const recovery016 = read(
                "engine/core/InterfaceRecovery.js"
            );

            const combat016 = read(
                "engine/graphics/EclipseCombat.js"
            );

            check(
                recovery016,
                "InterfaceRecovery.js"
            );

            check(
                combat016,
                "EclipseCombat.js"
            );

            const point016 =
                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

            eternal = inject(

                eternal,

                point016,

                recovery016,

                "Interface Recovery 0.16"
            );

            eternal = inject(

                eternal,

                point016,

                combat016,

                "ECLIPSE Combat 0.16"
            );

            log(
                "Eclipse Graphics 0.16"
            );
        }

    `;

    builder =

        builder.slice(0, match.index) +

        addition +

        builder.slice(match.index);

    builder = builder.replace(

        /const\s+version\s*=\s*eternal\s*\?\s*["']0\.13\.0["']\s*:\s*["']0\.12\.0["']\s*;/,

        `const version = safe
            ? "0.12.0-safe"
            : JSON.parse(
                read("package.json")
            ).version;`
    );

    check(
        builder,
        "tools/build.cjs"
    );

    write(
        "tools/build.cjs",
        builder
    );

    const pkg = JSON.parse(
        read("package.json")
    );

    pkg.version =
        "0.16.0-alpha.1";

    write(

        "package.json",

        JSON.stringify(
            pkg,
            null,
            2
        ) + "\n"
    );

    console.log(
        "[OK] Builder integration"
    );

    const build = cp.spawnSync(

        process.execPath,

        ["tools/build.cjs"],

        {

            cwd: ROOT,

            encoding: "utf8",

            maxBuffer:
                32 * 1024 * 1024
        }
    );

    if (build.stdout) {

        console.log(build.stdout);
    }

    if (build.error) {

        throw build.error;
    }

    if (build.status !== 0) {

        throw new Error(

            build.stderr ||

            "Ошибка сборки."
        );
    }

    const result =
        read("game/index.html");

    for (const marker of [

        "VERSION016_INTERFACE",

        "VERSION016_ECLIPSE",

        "abEclipse016",

        "abUI016",

        "abFixUI016",

        "abTestEffects016"

    ]) {

        if (!result.includes(marker)) {

            throw new Error(

                "Модуль не подключён: " +

                marker
            );
        }
    }

    console.log("");
    console.log("======================================");
    console.log("         ECLIPSE INSTALLED");
    console.log("======================================");
    console.log("");

    console.log(
        "Backup: " + backupRoot
    );

    console.log(
        "Save data: NOT MODIFIED"
    );

    console.log(
        "Multiplayer: NOT MODIFIED"
    );

    console.log("");

    console.log(
        "Start: npm run dev"
    );

    console.log("");

} catch (error) {

    console.error("");
    console.error("INSTALLATION FAILED");
    console.error("");

    console.error(
        error.stack ||
        error.message
    );

    for (const [file, data] of originals) {

        try {

            if (data === null) {

                if (exists(file)) {

                    fs.unlinkSync(
                        P(file)
                    );
                }

            } else {

                write(file, data);
            }

        } catch (restoreError) {

            console.error(

                "Restore failed:",

                file,

                restoreError.message
            );
        }
    }

    console.error("");
    console.error(
        "Previous project files restored where possible."
    );

    process.exitCode = 1;
}