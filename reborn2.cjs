"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const P = name => path.join(ROOT, name);

const exists = name =>
    fs.existsSync(P(name));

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

function validate(source, filename) {

    new vm.Script(source, {
        filename
    });
}

/* ======================================================
   ENGINE KERNEL
====================================================== */

function engineKernel017() {

    "use strict";

    if (window.ArtsBackEngine2) return;

    const errors = [];

    const engine = {

        version: "2.0.0-stage.1",

        gameVersion: "0.17.0-alpha.1",

        startedAt: performance.now(),

        enabled: true,

        errors,

        modules: new Map(),

        config: {

            newKnight: true,

            combatEffects: true,

            afterImages: true
        },

        fail(module, error) {

            const item = {

                module,

                message:
                    error?.message ||
                    String(error),

                stack:
                    error?.stack || "",

                time:
                    performance.now()
            };

            errors.push(item);

            if (errors.length > 20) {
                errors.shift();
            }

            console.error(
                "[ARTSBACK ENGINE 2]",
                module,
                error
            );
        },

        clamp(value, min, max) {

            return Math.max(
                min,
                Math.min(max, value)
            );
        },

        lerp(a, b, f) {

            return a + (b - a) * f;
        },

        ease(current, target, speed, dt) {

            return current +
                (target - current) *
                (
                    1 -
                    Math.exp(-speed * dt)
                );
        }
    };

    window.ArtsBackEngine2 = engine;

    console.info(
        "[REBORN II] Engine Kernel ready"
    );
}

/* ======================================================
   MODULE REGISTRY
====================================================== */

function moduleRegistry017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    E.register = function (
        name,
        module,
        version = "1.0"
    ) {

        if (E.modules.has(name)) {

            throw new Error(
                "Duplicate module: " + name
            );
        }

        E.modules.set(name, {

            name,

            version,

            module,

            calls: 0,

            failures: 0,

            disabled: false,

            lastCall: 0,

            totalTime: 0
        });

        console.info(
            "[REBORN II] Registered:",
            name
        );

        return module;
    };

    E.get = function (name) {

        return E.modules.get(name)
            ?.module;
    };

    E.invoke = function (
        name,
        method,
        ...args
    ) {

        const record =
            E.modules.get(name);

        if (
            !record ||
            record.disabled
        ) return undefined;

        const fn =
            record.module[method];

        if (typeof fn !== "function") {

            return undefined;
        }

        const start =
            performance.now();

        try {

            const result = fn.apply(
                record.module,
                args
            );

            record.calls++;

            record.lastCall = start;

            return result;

        } catch (error) {

            record.failures++;

            E.fail(
                name + "." + method,
                error
            );

            if (record.failures >= 3) {

                record.disabled = true;
            }

            return undefined;

        } finally {

            record.totalTime +=
                performance.now() - start;
        }
    };

    E.resetModule = function (name) {

        const record =
            E.modules.get(name);

        if (!record) return false;

        record.disabled = false;

        record.failures = 0;

        return true;
    };

    console.info(
        "[REBORN II] Module Registry ready"
    );
}

/* ======================================================
   RENDER PIPELINE
====================================================== */

function renderPipeline017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    const counters = {

        frames: 0,

        originalFallbacks: 0,

        knightFrames: 0,

        outdoorFrames: 0,

        castleFrames: 0,

        transformedFrames: 0,

        jumpFallbacks: 0,

        combatFrames: 0
    };

    const pipeline = {

        counters,

        drawCharacter(ctx, data) {

            if (
                !E.enabled ||
                !E.config.newKnight
            ) {

                counters.originalFallbacks++;

                return false;
            }

            if (data.transformed) {

                counters.transformedFrames++;

                return false;
            }

            if (
                data.castle &&
                data.jumping
            ) {

                counters.jumpFallbacks++;

                return false;
            }

            if (
                !Number.isFinite(data.x) ||
                !Number.isFinite(data.y)
            ) {

                counters.originalFallbacks++;

                return false;
            }

            const pose = E.invoke(
                "KnightAnimator",
                "pose",
                data
            );

            if (!pose) {

                counters.originalFallbacks++;

                return false;
            }

            const rendered = E.invoke(

                "KnightRenderer",

                "draw",

                ctx,

                data,

                pose
            );

            if (rendered !== true) {

                counters.originalFallbacks++;

                return false;
            }

            counters.knightFrames++;

            if (data.castle) {

                counters.castleFrames++;

            } else {

                counters.outdoorFrames++;
            }

            return true;
        },

        update(data, dt) {

            if (!E.enabled) return;

            E.invoke(

                "KnightAnimator",

                "update",

                data,

                dt
            );

            E.invoke(

                "CombatRenderer",

                "update",

                dt
            );
        },

        drawEffects(ctx, cameraData) {

            counters.frames++;

            if (
                !E.enabled ||
                !E.config.combatEffects
            ) return;

            E.invoke(

                "CombatRenderer",

                "draw",

                ctx,

                cameraData
            );

            counters.combatFrames++;
        }
    };

    E.pipeline = pipeline;

    E.register(
        "RenderPipeline",
        pipeline
    );
}

/* ======================================================
   KNIGHT ANIMATOR
====================================================== */

function knightAnimator017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    const animation = {

        time: 0,

        phase: 0,

        movement: 0,

        lean: 0,

        velocity: 0,

        cloth: 0,

        clothSpeed: 0,

        swing: 0,

        swingDirection: 1,

        attackCount: 0,

        previousSwing: 0,

        hurt: 0,

        previousHP: null,

        oldX: null,

        oldY: null,

        map: null,

        afterImages: [],

        trailTimer: 0
    };

    const animator = {

        animation,

        reset(data) {

            animation.oldX = data.worldX;

            animation.oldY = data.worldY;

            animation.map = data.map;

            animation.velocity = 0;

            animation.movement = 0;

            animation.lean = 0;

            animation.cloth = 0;

            animation.clothSpeed = 0;

            animation.swing = 0;

            animation.previousSwing = 0;

            animation.previousHP = data.hp;

            animation.hurt = 0;

            animation.afterImages.length = 0;
        },

        update(data, dt) {

            if (
                !Number.isFinite(dt) ||
                dt <= 0
            ) return;

            dt = Math.min(.05, dt);

            const a = animation;

            if (
                a.map !== data.map ||
                a.oldX === null
            ) {

                this.reset(data);
            }

            a.time += dt;

            let dx =
                data.worldX - a.oldX;

            let dy =
                data.worldY - a.oldY;

            a.oldX = data.worldX;

            a.oldY = data.worldY;

            if (
                Math.abs(dx) > 55 ||
                Math.abs(dy) > 55
            ) {

                dx = 0;
                dy = 0;
            }

            const vx =
                dx / Math.max(.001, dt);

            const vy = data.castle
                ? dy / Math.max(.001, dt)
                : 0;

            const speed =
                Math.hypot(vx, vy);

            a.velocity = E.ease(

                a.velocity,

                vx,

                18,

                dt
            );

            a.movement = E.ease(

                a.movement,

                E.clamp(speed / 105, 0, 1),

                14,

                dt
            );

            a.phase +=

                dt *

                (
                    6.5 +
                    a.movement * 9
                );

            a.lean = E.ease(

                a.lean,

                E.clamp(

                    a.velocity / 65,

                    -3,

                    3
                ),

                12,

                dt
            );

            const clothTarget =

                -data.facing * 3 -

                E.clamp(

                    a.velocity / 14,

                    -13,

                    13
                ) +

                Math.sin(a.time * 2.8) *
                1.2;

            a.clothSpeed +=

                (
                    (clothTarget - a.cloth) *
                    86 -

                    a.clothSpeed * 13
                ) * dt;

            a.cloth +=
                a.clothSpeed * dt;

            a.cloth = E.clamp(

                a.cloth,

                -22,

                22
            );

            if (
                data.swing >
                a.previousSwing + .018
            ) {

                a.swing = .235;

                a.attackCount++;

                a.swingDirection =
                    a.attackCount % 2
                        ? 1
                        : -1;
            }

            a.previousSwing =
                data.swing;

            a.swing = Math.max(
                0,
                a.swing - dt
            );

            if (
                a.previousHP !== null &&
                data.hp < a.previousHP
            ) {

                a.hurt = .17;
            }

            a.previousHP = data.hp;

            a.hurt = Math.max(
                0,
                a.hurt - dt
            );

            a.trailTimer -= dt;

            if (
                data.dash > 0 &&
                a.trailTimer <= 0 &&
                E.config.afterImages &&
                !data.transformed
            ) {

                a.trailTimer = .026;

                a.afterImages.push({

                    worldX: data.worldX,

                    worldY: data.worldY,

                    facing: data.facing,

                    life: .17
                });

                const limit =
                    [2, 3, 5, 7][data.quality]
                    || 3;

                if (
                    a.afterImages.length >
                    limit
                ) {

                    a.afterImages.shift();
                }
            }

            for (
                let i =
                    a.afterImages.length - 1;

                i >= 0;

                i--
            ) {

                const image =
                    a.afterImages[i];

                image.life -= dt;

                if (image.life <= 0) {

                    a.afterImages.splice(i, 1);
                }
            }
        },

        pose(data) {

            const a = animation;

            const stride =
                Math.sin(a.phase) *
                a.movement;

            const breath =
                Math.sin(a.time * 2.9) *
                .78;

            const bob =

                -Math.abs(stride) * 2 +

                breath *

                (1 - a.movement);

            const progress = a.swing > 0
                ? 1 - a.swing / .235
                : 1;

            const eased =

                progress *
                progress *
                (3 - 2 * progress);

            const swingAngle =

                a.swing > 0

                    ?

                    (
                        eased * 2.6 -
                        1.3
                    ) *
                    a.swingDirection

                    :

                    0;

            return {

                time: a.time,

                bob,

                stride,

                lean:
                    a.lean +
                    (
                        data.dash > 0
                            ? data.facing * 4
                            : 0
                    ),

                movement: a.movement,

                cloth: a.cloth,

                swing: a.swing,

                swingAngle,

                swingDirection:
                    a.swingDirection,

                attackCount:
                    a.attackCount,

                attackProgress:
                    progress,

                hurt: a.hurt,

                breath,

                afterImages:
                    a.afterImages
            };
        }
    };

    E.register(
        "KnightAnimator",
        animator
    );
}

/* ======================================================
   NEW ORIGINAL KNIGHT RENDERER
====================================================== */

function knightRenderer017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    const swords = [

        {
            length: 23,
            width: 3,
            core: "#effaff",
            edge: "#93b7db",
            dark: "#435677",
            jewel: "#6bcaff"
        },

        {
            length: 26,
            width: 3,
            core: "#fff3ba",
            edge: "#ecc25e",
            dark: "#825028",
            jewel: "#ffeb80"
        },

        {
            length: 24,
            width: 3,
            core: "#e1ffc4",
            edge: "#65d77a",
            dark: "#23594b",
            jewel: "#8aff65"
        },

        {
            length: 28,
            width: 5,
            core: "#ffd99b",
            edge: "#f66a32",
            dark: "#6d2130",
            jewel: "#ff4e26"
        },

        {
            length: 27,
            width: 3,
            core: "#edffff",
            edge: "#72daff",
            dark: "#375eb4",
            jewel: "#a7ffff"
        },

        {
            length: 27,
            width: 4,
            core: "#eac9ff",
            edge: "#ae64f5",
            dark: "#482369",
            jewel: "#ee94ff"
        }
    ];

    const helmet = [

        "....OOOOOO....",
        "..OODMMMMDOO..",
        ".ODMLLLLLHMDO.",
        ".OMLLHHLLLMDO.",
        "ODMLLLLLLMMDO.",
        "OMMLMLLMLMMDO.",
        "OGGGGGGGGGGGO.",
        "ODBBBBBBBBBDO.",
        "OMDCEEBBEECMO.",
        "ODMBBMHMBBMDO.",
        ".ODMMLHLMMDO..",
        ".ODDMLHLMDGO..",
        "..ODDDGDDDO...",
        "....OOOOO....."
    ];

    const torso = [

        "..OOOOOOOOOO..",
        ".ODMLGGGLMDO..",
        "ODMLLHHLLMMDO.",
        "OMLLLHHLLLMMO.",
        "OMMLLGGLLMMDO.",
        "ODMMGHHGMMDDO.",
        ".ODMLGGLLMDO..",
        ".ODDMMLMMDDO..",
        ".ORRRRGGRRRO..",
        "..ODDDDDDDO...",
        "...OOOOOOO...."
    ];

    const shield = [

        "...GGGGG...",
        ".GGMMMMMGG.",
        "GMDLLLLLDMG",
        "GMDMRRRMDMG",
        "GMMRRGGRMMG",
        "GDMRGHGRMDG",
        "GDMRRGGRMDG",
        "GDDMRRRMDGG",
        ".GDDMMMDDG.",
        ".GDDDMDDDG.",
        "..GDDMDDG..",
        "...GDDDG...",
        "....GGG...."
    ];

    const palette = {

        O: "#101426",

        B: "#151728",

        D: "#35405c",

        M: "#687e9c",

        L: "#a6bfd4",

        H: "#ecf5f5",

        G: "#e4ad50",

        R: "#802c39",

        C: "#e6ac4a",

        E: "#fff5ad"
    };

    function rect(
        ctx,
        x,
        y,
        w,
        h,
        color
    ) {

        ctx.fillStyle = color;

        ctx.fillRect(

            Math.round(x),

            Math.round(y),

            Math.max(1, Math.round(w)),

            Math.max(1, Math.round(h))
        );
    }

    function line(
        ctx,
        x1,
        y1,
        x2,
        y2,
        color,
        width = 1
    ) {

        ctx.strokeStyle = color;

        ctx.lineWidth = width;

        ctx.beginPath();

        ctx.moveTo(
            Math.round(x1),
            Math.round(y1)
        );

        ctx.lineTo(
            Math.round(x2),
            Math.round(y2)
        );

        ctx.stroke();
    }

    const cache = new Map();

    function sprite(map, id) {

        if (cache.has(id)) {

            return cache.get(id);
        }

        const canvas =
            document.createElement("canvas");

        canvas.width =
            Math.max(
                ...map.map(row => row.length)
            );

        canvas.height = map.length;

        const ctx =
            canvas.getContext("2d");

        for (let y = 0; y < map.length; y++) {

            const row = map[y];

            for (let x = 0; x < row.length; x++) {

                const color =
                    palette[row[x]];

                if (!color) continue;

                rect(
                    ctx,
                    x,
                    y,
                    1,
                    1,
                    color
                );
            }
        }

        cache.set(id, canvas);

        return canvas;
    }

    function cape(ctx, data, pose) {

        const wind = pose.cloth;

        const movement = pose.movement;

        const dash = data.dash > 0;

        for (let i = 0; i < 21; i++) {

            const t = i / 20;

            const wave =

                Math.sin(

                    pose.time * 6.8 -

                    t * 6.2

                ) *

                t *

                (1.2 + movement * 2);

            const bend =

                wind *
                Math.pow(t, 1.3);

            const x =

                -data.facing * 2 +

                bend +

                wave;

            const y =

                -25 +

                i -

                t * movement * 4 -

                (dash ? t * 8 : 0);

            const width =

                9 +

                Math.round(
                    t * 5
                );

            rect(

                ctx,

                x - width / 2,

                y,

                width,

                2,

                "#2d1227"
            );

            rect(

                ctx,

                x - width / 2 + 1,

                y,

                width - 2,

                1,

                "#691c35"
            );

            rect(

                ctx,

                x - width / 2 + 2,

                y,

                3,

                1,

                "#a82e41"
            );

            rect(

                ctx,

                x + 1,

                y,

                2,

                1,

                "#8d2435"
            );

            if (i % 3 !== 0) {

                rect(

                    ctx,

                    x - width / 2 + 1,

                    y,

                    1,

                    1,

                    "#df4c49"
                );
            }

            if (i === 19) {

                rect(

                    ctx,

                    x - width / 2 + 1,

                    y,

                    width - 2,

                    1,

                    "#c08a43"
                );
            }
        }
    }

    function feather(ctx, pose) {

        const sway =

            Math.sin(pose.time * 4.1) *
            1.3 +

            pose.movement * 2;

        for (let i = 0; i < 11; i++) {

            const f = i / 10;

            const x =

                -1 -

                f * (7 + sway) +

                Math.sin(
                    pose.time * 5 - f * 3
                ) * f;

            const y =

                -37 -

                Math.sin(f * Math.PI) * 4 +

                f * 3;

            rect(

                ctx,

                x,

                y,

                3,

                3,

                "#4c142a"
            );

            rect(

                ctx,

                x + 1,

                y,

                2,

                2,

                "#c03241"
            );

            rect(

                ctx,

                x + 1,

                y - 1,

                1,

                1,

                "#fb6859"
            );
        }

        rect(
            ctx,
            -2,
            -36,
            4,
            3,
            "#bc8641"
        );
    }

    function leg(
        ctx,
        x,
        stride,
        front,
        dash
    ) {

        const foot =
            stride * 3;

        const lift =
            Math.max(
                0,
                stride
            ) * 2.5;

        const fx =
            x + foot +
            (dash ? -2 : 0);

        const fy = -lift;

        const metal = front
            ? "#90a9c2"
            : "#5c708e";

        line(
            ctx,
            x,
            -12,
            fx,
            fy - 4,
            "#131a2b",
            5
        );

        line(
            ctx,
            x,
            -12,
            fx,
            fy - 4,
            "#485773",
            3
        );

        rect(
            ctx,
            fx - 2,
            fy - 8,
            4,
            3,
            metal
        );

        rect(
            ctx,
            fx - 2,
            fy - 7,
            4,
            1,
            "#d1dce7"
        );

        rect(
            ctx,
            fx - 2,
            fy - 5,
            4,
            4,
            "#34435f"
        );

        rect(
            ctx,
            fx - 2,
            fy - 3,
            6,
            3,
            "#15192b"
        );

        rect(
            ctx,
            fx - 1,
            fy - 3,
            4,
            1,
            metal
        );
    }

    function shoulder(
        ctx,
        x,
        y,
        front
    ) {

        rect(
            ctx,
            x - 4,
            y - 2,
            9,
            6,
            "#111829"
        );

        rect(
            ctx,
            x - 3,
            y - 3,
            7,
            6,
            "#465875"
        );

        rect(
            ctx,
            x - 2,
            y - 3,
            5,
            3,
            front
                ? "#bdcfde"
                : "#899db7"
        );

        rect(
            ctx,
            x - 1,
            y - 3,
            3,
            1,
            "#fff2ca"
        );

        rect(
            ctx,
            x - 3,
            y + 2,
            7,
            1,
            "#d3a34f"
        );
    }

    function sword(
        ctx,
        data,
        pose
    ) {

        const weapon =
            swords[data.sword] ||
            swords[0];

        const angle =
            data.angle +
            pose.swingAngle;

        const arm =

            pose.swing > 0
                ? 7
                : 4;

        const px =
            Math.cos(angle) * arm;

        const py =

            -16 +

            Math.sin(angle) * arm;

        ctx.save();

        ctx.translate(
            Math.round(px),
            Math.round(py)
        );

        ctx.rotate(angle);

        rect(
            ctx,
            -1,
            -2,
            8,
            5,
            "#151b2b"
        );

        rect(
            ctx,
            0,
            -1,
            6,
            3,
            "#7c93ae"
        );

        rect(
            ctx,
            3,
            -1,
            5,
            3,
            "#68412c"
        );

        rect(
            ctx,
            7,
            -5,
            2,
            11,
            "#79552d"
        );

        rect(
            ctx,
            8,
            -5,
            2,
            10,
            "#e3b862"
        );

        rect(
            ctx,
            8,
            -1,
            3,
            3,
            weapon.jewel
        );

        const h =
            weapon.width;

        rect(
            ctx,
            10,
            -h / 2 - 1,
            weapon.length,
            h + 2,
            weapon.dark
        );

        rect(
            ctx,
            10,
            -h / 2,
            weapon.length,
            h,
            weapon.edge
        );

        rect(
            ctx,
            10,
            -h / 2,
            weapon.length,
            1,
            weapon.core
        );

        rect(
            ctx,
            12,
            0,
            weapon.length - 4,
            1,
            weapon.dark
        );

        for (let i = 0; i < 4; i++) {

            const width = Math.max(
                1,
                h - i
            );

            rect(

                ctx,

                10 + weapon.length + i,

                -width / 2,

                1,

                width,

                i > 1
                    ? weapon.core
                    : weapon.edge
            );
        }

        if (data.sword === 1) {

            rect(
                ctx,
                13,
                -4,
                4,
                2,
                "#ffdd74"
            );

            rect(
                ctx,
                13,
                3,
                4,
                2,
                "#ffdd74"
            );
        }

        if (data.sword === 2) {

            for (let i = 0; i < 4; i++) {

                rect(

                    ctx,

                    15 + i * 5,

                    2,

                    2,

                    2,

                    "#67dc83"
                );
            }
        }

        if (data.sword === 3) {

            for (let i = 0; i < 5; i++) {

                rect(

                    ctx,

                    12 + i * 5,

                    -3,

                    3,

                    1,

                    "#ff9b3c"
                );
            }
        }

        if (data.sword === 4) {

            for (let i = 0; i < 3; i++) {

                rect(

                    ctx,

                    16 + i * 6,

                    -3,

                    2,

                    2,

                    "#b9ffff"
                );
            }
        }

        if (data.sword === 5) {

            rect(
                ctx,
                12,
                -1,
                weapon.length - 1,
                2,
                "#281b3c"
            );

            rect(
                ctx,
                15,
                0,
                weapon.length - 5,
                1,
                "#df82ff"
            );
        }

        ctx.restore();
    }

    function silhouette(
        ctx,
        x,
        y,
        facing,
        alpha
    ) {

        ctx.save();

        ctx.translate(
            Math.round(x),
            Math.round(y)
        );

        ctx.scale(facing, 1);

        ctx.globalAlpha *= alpha;

        ctx.globalCompositeOperation =
            "lighter";

        rect(
            ctx,
            -7,
            -34,
            13,
            12,
            "#70a9de"
        );

        rect(
            ctx,
            -8,
            -23,
            15,
            14,
            "#587cc0"
        );

        rect(
            ctx,
            -5,
            -10,
            4,
            9,
            "#6e93d2"
        );

        rect(
            ctx,
            2,
            -10,
            4,
            9,
            "#6e93d2"
        );

        rect(
            ctx,
            -12,
            -23,
            5,
            18,
            "#6d559d"
        );

        ctx.restore();
    }

    const renderer = {

        sprites: {

            helmet:
                sprite(helmet, "helmet"),

            torso:
                sprite(torso, "torso"),

            shield:
                sprite(shield, "shield")
        },

        draw(ctx, data, pose) {

            if (
                !ctx ||
                !data ||
                data.hp <= 0
            ) return false;

            ctx.save();

            try {

                ctx.imageSmoothingEnabled =
                    false;

                if (
                    E.config.afterImages &&
                    data.project
                ) {

                    for (
                        const image of
                        pose.afterImages
                    ) {

                        const point =
                            data.project(

                                image.worldX,

                                image.worldY,

                                0
                            );

                        silhouette(

                            ctx,

                            point.x,

                            point.y,

                            image.facing,

                            image.life *
                                1.15
                        );
                    }
                }

                ctx.translate(

                    Math.round(data.x),

                    Math.round(data.y)
                );

                if (
                    data.inv > 0 &&
                    Math.floor(
                        pose.time * 18
                    ) % 2
                ) {

                    ctx.globalAlpha *= .76;
                }

                ctx.fillStyle =
                    "#070b165f";

                ctx.beginPath();

                ctx.ellipse(
                    0,
                    0,
                    12,
                    4,
                    0,
                    0,
                    Math.PI * 2
                );

                ctx.fill();

                cape(
                    ctx,
                    data,
                    pose
                );

                ctx.save();

                ctx.scale(
                    data.facing,
                    1
                );

                leg(
                    ctx,
                    -3,
                    -pose.stride,
                    false,
                    data.dash > 0
                );

                leg(
                    ctx,
                    3,
                    pose.stride,
                    true,
                    data.dash > 0
                );

                ctx.restore();

                ctx.translate(

                    Math.round(pose.lean),

                    Math.round(pose.bob)
                );

                const behind =
                    Math.sin(
                        data.angle +
                        pose.swingAngle
                    ) < -.25;

                if (behind) {

                    sword(
                        ctx,
                        data,
                        pose
                    );
                }

                ctx.save();

                ctx.scale(
                    data.facing,
                    1
                );

                shoulder(
                    ctx,
                    -7,
                    -21,
                    false
                );

                ctx.drawImage(

                    this.sprites.torso,

                    -7,

                    -23
                );

                rect(
                    ctx,
                    -6,
                    -13,
                    12,
                    2,
                    "#4c3029"
                );

                rect(
                    ctx,
                    -2,
                    -14,
                    4,
                    3,
                    "#e3ad55"
                );

                rect(
                    ctx,
                    -1,
                    -13,
                    2,
                    1,
                    "#8a5932"
                );

                shoulder(
                    ctx,
                    7,
                    -21,
                    true
                );

                feather(
                    ctx,
                    pose
                );

                ctx.drawImage(

                    this.sprites.helmet,

                    -7,

                    -35
                );

                ctx.drawImage(

                    this.sprites.shield,

                    -13,

                    -21 +
                    Math.round(
                        pose.stride
                    )
                );

                const blink =
                    Math.sin(
                        pose.time * 3.1
                    );

                ctx.globalCompositeOperation =
                    "lighter";

                ctx.globalAlpha *=

                    .24 +

                    (blink + 1) * .12;

                rect(
                    ctx,
                    -3,
                    -27,
                    7,
                    1,
                    "#ffcd5b"
                );

                ctx.restore();

                if (!behind) {

                    sword(
                        ctx,
                        data,
                        pose
                    );
                }

                if (pose.hurt > 0) {

                    ctx.save();

                    ctx.globalCompositeOperation =
                        "lighter";

                    ctx.globalAlpha =
                        pose.hurt * 1.8;

                    ctx.drawImage(

                        this.sprites.helmet,

                        -7,

                        -35
                    );

                    ctx.drawImage(

                        this.sprites.torso,

                        -7,

                        -23
                    );

                    ctx.restore();
                }

                return true;

            } finally {

                ctx.restore();
            }
        }
    };

    E.register(
        "KnightRenderer",
        renderer
    );
}

/* ======================================================
   COMBAT RENDERER
====================================================== */

function combatRenderer017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    const effects = [];

    let total = 0;

    const palettes = [

        ["#ffffff", "#8ec7ff"],

        ["#fff7ca", "#ffbc47"],

        ["#edffcd", "#55e68c"],

        ["#fff2b0", "#ff6229"],

        ["#e3ffff", "#63d4ff"],

        ["#f7deff", "#c866ff"]
    ];

    const module = {

        effects,

        impact(data) {

            if (!E.enabled) return;

            if (!E.config.combatEffects) {
                return;
            }

            total++;

            const palette =
                palettes[data.sword] ||
                palettes[0];

            const strong =
                data.amount >= 28;

            const duration =
                strong ? .25 : .18;

            effects.push({

                x: data.x,

                y: data.y,

                z: data.boss ? 20 : 11,

                angle: data.angle,

                color: palette[1],

                core: palette[0],

                strong,

                life: duration,

                max: duration,

                seed: total * 1.717
            });

            if (effects.length > 40) {

                effects.shift();
            }
        },

        update(dt) {

            for (
                let i = effects.length - 1;
                i >= 0;
                i--
            ) {

                effects[i].life -= dt;

                if (effects[i].life <= 0) {

                    effects.splice(i, 1);
                }
            }
        },

        reset() {

            effects.length = 0;
        },

        draw(ctx, data) {

            if (!effects.length) return;

            ctx.save();

            try {

                ctx.globalCompositeOperation =
                    "lighter";

                for (const fx of effects) {

                    const point =
                        data.project(
                            fx.x,
                            fx.y,
                            fx.z
                        );

                    const progress =
                        1 - fx.life / fx.max;

                    const alpha =
                        1 - progress;

                    const radius =
                        (
                            fx.strong
                                ? 27
                                : 18
                        ) *

                        Math.pow(progress, .45);

                    ctx.save();

                    ctx.translate(
                        point.x,
                        point.y
                    );

                    ctx.rotate(
                        fx.angle - .52
                    );

                    for (let j = 0; j < 4; j++) {

                        ctx.globalAlpha =
                            alpha *
                            (1 - j * .17);

                        ctx.strokeStyle =
                            j === 0
                                ? fx.core
                                : fx.color;

                        ctx.lineWidth =
                            j === 0
                                ? 1.8
                                : 1;

                        ctx.beginPath();

                        ctx.moveTo(
                            -radius * .5,
                            -j
                        );

                        ctx.lineTo(
                            radius * 1.4,
                            j
                        );

                        ctx.stroke();

                        ctx.rotate(
                            Math.PI / 2
                        );
                    }

                    ctx.restore();

                    const count =
                        fx.strong ? 15 : 8;

                    for (
                        let i = 0;
                        i < count;
                        i++
                    ) {

                        const angle =

                            fx.angle +

                            Math.sin(
                                i * 8 + fx.seed
                            ) * 1.12;

                        const distance =

                            radius *

                            (
                                .55 +
                                (i % 7) * .18
                            );

                        const x =

                            point.x +

                            Math.cos(angle) *
                            distance;

                        const y =

                            point.y +

                            Math.sin(angle) *
                            distance -

                            Math.sin(
                                progress *
                                Math.PI
                            ) * (i % 10);

                        ctx.strokeStyle =

                            i % 3 === 0
                                ? fx.core
                                : fx.color;

                        ctx.globalAlpha =
                            alpha * .88;

                        ctx.lineWidth = 1;

                        ctx.beginPath();

                        ctx.moveTo(x, y);

                        ctx.lineTo(

                            x +
                            Math.cos(angle) *
                            (3 + i % 5),

                            y +
                            Math.sin(angle) *
                            (3 + i % 5)
                        );

                        ctx.stroke();
                    }
                }

            } finally {

                ctx.restore();
            }
        },

        stats() {

            return {

                total,

                active: effects.length
            };
        }
    };

    E.register(
        "CombatRenderer",
        module
    );
}

/* ======================================================
   LEGACY ADAPTER
====================================================== */

function legacyAdapter017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    if (!E?.pipeline) {

        throw new Error(
            "RenderPipeline is unavailable."
        );
    }

    const old = {

        drawPlayer,

        drawHero07,

        update,

        hit,

        drawWorld,

        initialize07,

        loadMap07
    };

    let quality = 3;

    let qualityTimer = 0;

    function getData() {

        const point =
            project(
                player.x,
                player.y,
                0
            );

        const castle =
            castleMode08();

        let swordID = 0;

        try {

            swordID =
                Number(
                    state011().sword
                ) || 0;

        } catch {}

        const facing =

            Number.isFinite(player.angle)

                ?

                (
                    Math.cos(
                        player.angle
                    ) >= 0
                        ? 1
                        : -1
                )

                :

                (
                    player.facing === -1
                        ? -1
                        : 1
                );

        return {

            x: point.x,

            y: point.y,

            worldX: player.x,

            worldY: player.y,

            hp: player.hp,

            max: player.max,

            angle: player.angle || 0,

            facing,

            swing: player.swing || 0,

            dash: player.dash || 0,

            inv: player.inv || 0,

            sword: swordID,

            quality,

            castle,

            map: String(mapID07),

            jumping:
                castle &&
                player.jump > 0,

            transformed:
                Boolean(
                    form011 ||
                    transforming011
                ),

            project: (x, y, z = 0) =>
                project(x, y, z)
        };
    }

    function render(
        original,
        context,
        args
    ) {

        if (
            !E.enabled ||
            home07 ||
            !player ||
            player.hp <= 0
        ) {

            return original.apply(
                context,
                args
            );
        }

        try {

            const data = getData();

            const rendered =
                E.pipeline.drawCharacter(
                    c,
                    data
                );

            if (rendered) {

                return;
            }

        } catch (error) {

            E.fail(
                "LegacyAdapter.render",
                error
            );
        }

        return original.apply(
            context,
            args
        );
    }

    drawPlayer = function (...args) {

        return render(
            old.drawPlayer,
            this,
            args
        );
    };

    drawHero07 = function (...args) {

        return render(
            old.drawHero07,
            this,
            args
        );
    };

    update = function (dt, ...args) {

        const result =
            old.update.call(
                this,
                dt,
                ...args
            );

        if (
            E.enabled &&
            !home07 &&
            player &&
            Number.isFinite(dt)
        ) {

            try {

                qualityTimer -= dt;

                if (qualityTimer <= 0) {

                    qualityTimer = 1;

                    if (
                        typeof quality013 ===
                        "function"
                    ) {

                        const q =
                            Number(quality013());

                        if (
                            Number.isFinite(q)
                        ) {

                            quality =
                                E.clamp(
                                    Math.round(q),
                                    0,
                                    3
                                );
                        }
                    }
                }

                E.pipeline.update(

                    getData(),

                    dt
                );

            } catch (error) {

                E.fail(
                    "LegacyAdapter.update",
                    error
                );
            }
        }

        return result;
    };

    hit = function (
        enemy,
        value,
        kind,
        knock,
        angle,
        ...args
    ) {

        const before =
            Number(enemy?.hp);

        const result =
            old.hit.call(

                this,

                enemy,

                value,

                kind,

                knock,

                angle,

                ...args
            );

        if (
            E.enabled &&
            !home07 &&
            enemy &&
            Number.isFinite(before) &&
            enemy.hp < before
        ) {

            try {

                E.invoke(

                    "CombatRenderer",

                    "impact",

                    {

                        x: enemy.x,

                        y: enemy.y,

                        boss:
                            enemy.type ===
                            "boss",

                        amount:
                            before - enemy.hp,

                        angle:

                            Number.isFinite(angle)

                                ? angle

                                : Math.atan2(

                                    enemy.y -
                                    player.y,

                                    enemy.x -
                                    player.x
                                ),

                        sword:
                            Number(
                                state011().sword
                            ) || 0
                    }
                );

            } catch (error) {

                E.fail(
                    "LegacyAdapter.hit",
                    error
                );
            }
        }

        return result;
    };

    drawWorld = function (...args) {

        const result =
            old.drawWorld.apply(
                this,
                args
            );

        if (
            E.enabled &&
            !home07
        ) {

            try {

                E.pipeline.drawEffects(

                    c,

                    {

                        project:
                            (
                                x,
                                y,
                                z = 0
                            ) => project(
                                x,
                                y,
                                z
                            )
                    }
                );

            } catch (error) {

                E.fail(
                    "LegacyAdapter.effects",
                    error
                );
            }
        }

        return result;
    };

    function reset() {

        E.invoke(
            "CombatRenderer",
            "reset"
        );

        try {

            E.invoke(

                "KnightAnimator",

                "reset",

                getData()
            );

        } catch {}
    }

    initialize07 = function (...args) {

        const result =
            old.initialize07.apply(
                this,
                args
            );

        reset();

        return result;
    };

    loadMap07 = function (...args) {

        const result =
            old.loadMap07.apply(
                this,
                args
            );

        reset();

        return result;
    };

    E.register(

        "LegacyAdapter",

        {

            data: getData,

            reset,

            quality() {
                return quality;
            }
        }
    );

    console.info(
        "[REBORN II] Legacy Adapter connected"
    );
}

/* ======================================================
   ENGINE MONITOR
====================================================== */

function engineMonitor017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    const report = () => {

        const modules = {};

        for (
            const [name, item] of
            E.modules
        ) {

            modules[name] = {

                calls: item.calls,

                failures: item.failures,

                disabled: item.disabled,

                averageMs:
                    item.calls > 0

                        ? Number(

                            (
                                item.totalTime /
                                item.calls
                            ).toFixed(4)
                        )

                        : 0
            };
        }

        return {

            engine: E.version,

            game: E.gameVersion,

            enabled: E.enabled,

            config: { ...E.config },

            pipeline: {
                ...E.pipeline.counters
            },

            combat:
                E.get(
                    "CombatRenderer"
                )?.stats(),

            modules,

            errors: E.errors.slice(-5)
        };
    };

    window.abEngine2 = report;

    window.abKnight017 =
        function (enabled = true) {

            E.config.newKnight =
                Boolean(enabled);

            return E.config.newKnight;
        };

    window.abEngineToggle =
        function (enabled = true) {

            E.enabled =
                Boolean(enabled);

            return E.enabled;
        };

    let panel = null;

    function toggle() {

        if (panel) {

            panel.remove();

            panel = null;

            return;
        }

        panel =
            document.createElement("pre");

        panel.id =
            "artsback-engine2-monitor";

        panel.style.cssText = `

            position:fixed;

            z-index:2147483647;

            top:12px;

            right:12px;

            width:min(470px,90vw);

            max-height:88vh;

            overflow:auto;

            padding:18px;

            margin:0;

            background:#080d19f2;

            border:1px solid #b28a53;

            box-shadow:
                0 15px 60px #0009;

            color:#c5d3e5;

            font:12px/1.55 Consolas,monospace;

            white-space:pre-wrap;

            pointer-events:auto;
        `;

        document.body.appendChild(
            panel
        );

        refresh();
    }

    function refresh() {

        if (!panel) return;

        const data = report();

        const lines = [

            "ARTSBACK ENGINE II",

            "THE AWAKENING 0.17",

            "",

            "ENGINE: " +
            (E.enabled ? "ACTIVE" : "OFF"),

            "KNIGHT: " +
            (
                E.config.newKnight
                    ? "NEW"
                    : "LEGACY"
            ),

            "",

            "WORLD FRAMES: " +
            data.pipeline.frames,

            "KNIGHT FRAMES: " +
            data.pipeline.knightFrames,

            "CASTLE FRAMES: " +
            data.pipeline.castleFrames,

            "OUTDOOR FRAMES: " +
            data.pipeline.outdoorFrames,

            "LEGACY FALLBACKS: " +
            data.pipeline.originalFallbacks,

            "HIT EFFECTS: " +
            (data.combat?.total || 0),

            "",

            "MODULES",

            ""
        ];

        for (
            const [name, info] of
            Object.entries(data.modules)
        ) {

            lines.push(

                name +
                " : " +

                (
                    info.disabled
                        ? "DISABLED"
                        : info.failures
                            ? "WARNING"
                            : "READY"
                )
            );

            lines.push(

                "Calls: " +
                info.calls +

                " | Failures: " +
                info.failures
            );

            lines.push("");
        }

        lines.push(
            "ERRORS: " +
            data.errors.length
        );

        for (const error of data.errors) {

            lines.push(

                error.module +

                ": " +

                error.message
            );
        }

        panel.textContent =
            lines.join("\n");
    }

    window.addEventListener(

        "keydown",

        event => {

            if (
                event.code === "F6" &&
                !event.repeat
            ) {

                event.preventDefault();

                toggle();
            }
        },

        true
    );

    setInterval(refresh, 500);

    console.info(
        "[REBORN II] Engine Monitor F6"
    );
}

/* ======================================================
   INSTALLER
====================================================== */

const modules = {

    "engine/core/EngineKernel.js":
        engineKernel017,

    "engine/core/ModuleRegistry.js":
        moduleRegistry017,

    "engine/core/RenderPipeline.js":
        renderPipeline017,

    "engine/animation/KnightAnimator.js":
        knightAnimator017,

    "engine/graphics/characters/KnightRenderer.js":
        knightRenderer017,

    "engine/graphics/effects/CombatRenderer.js":
        combatRenderer017,

    "integration/LegacyAdapter.js":
        legacyAdapter017,

    "engine/debug/EngineMonitor.js":
        engineMonitor017
};

const changed = [

    ...Object.keys(modules),

    "config/engine2.json",

    "tools/build.cjs",

    "package.json",

    "game/index.html",

    "game/build.json"
];

const previous = new Map();

const backupRoot =
    "backups/before-reborn2-" +
    Date.now();

try {

    console.log("");
    console.log("========================================");
    console.log("          ARTSBACK ENGINE II");
    console.log("      ABYSS KNIGHT 0.17 ALPHA");
    console.log("          THE AWAKENING");
    console.log("========================================");
    console.log("");

    for (const file of [

        "tools/build.cjs",

        "legacy/engine/base.html",

        "legacy/extensions/eternal.js",

        "engine/graphics/EclipseCombat.js",

        "engine/core/InterfaceRecovery.js",

        "package.json"

    ]) {

        if (!exists(file)) {

            throw new Error(
                "Required file missing: " +
                file
            );
        }
    }

    let builder =
        read("tools/build.cjs");

    if (
        builder.includes(
            "ARTSBACK_ENGINE_2_STAGE_1"
        )
    ) {

        throw new Error(
            "REBORN II already installed."
        );
    }

    const currentPackage =
        JSON.parse(
            read("package.json")
        );

    if (
        !/^0\.16\./.test(
            currentPackage.version
        )
    ) {

        throw new Error(
            "Expected 0.16.x. Found: " +
            currentPackage.version
        );
    }

    for (const name of Object.keys(modules)) {

        if (exists(name)) {

            throw new Error(
                "New module already exists: " +
                name
            );
        }
    }

    for (const file of changed) {

        const content =
            exists(file)
                ? read(file)
                : null;

        previous.set(
            file,
            content
        );

        if (content !== null) {

            write(

                backupRoot + "/" + file,

                content
            );
        }
    }

    console.log(
        "[OK] Backup: " + backupRoot
    );

    write(

        backupRoot + "/manifest.json",

        JSON.stringify(

            {

                files: changed,

                created: changed.filter(
                    file =>
                        previous.get(file) === null
                )
            },

            null,

            2
        )
    );

    for (
        const [name, fn] of
        Object.entries(modules)
    ) {

        const source =
            serialize(fn);

        validate(source, name);

        write(name, source);

        console.log(
            "[MODULE] " + name
        );
    }

    const config = {

        architecture:
            "REBORN-II-STAGE-1",

        enabled: true,

        version: "0.17.0-alpha.1",

        core: [

            "engine/core/EngineKernel.js",

            "engine/core/ModuleRegistry.js",

            "engine/core/RenderPipeline.js",

            "engine/animation/KnightAnimator.js",

            "engine/graphics/characters/KnightRenderer.js",

            "engine/graphics/effects/CombatRenderer.js",

            "engine/debug/EngineMonitor.js"
        ],

        adapter:
            "integration/LegacyAdapter.js"
    };

    write(

        "config/engine2.json",

        JSON.stringify(
            config,
            null,
            2
        ) + "\n"
    );

    const adapterPoint =

        /arsenal\s*=\s*inject\s*\(\s*arsenal\s*,/;

    const adapterMatch =
        adapterPoint.exec(builder);

    if (!adapterMatch) {

        throw new Error(
            "Eternal injection point missing."
        );
    }

    const addition = String.raw`

        /* ARTSBACK_ENGINE_2_STAGE_1 */

        {

            const engineConfig017 =
                JSON.parse(
                    read("config/engine2.json")
                );

            if(engineConfig017.enabled){

                const bridge017 =
                    read(
                        engineConfig017.adapter
                    );

                check(
                    bridge017,
                    engineConfig017.adapter
                );

                const point017 =

                    /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

                eternal = inject(

                    eternal,

                    point017,

                    bridge017,

                    "REBORN II Legacy Adapter"
                );

                log(
                    "REBORN II bridge connected"
                );
            }
        }

    `;

    builder =

        builder.slice(
            0,
            adapterMatch.index
        ) +

        addition +

        builder.slice(
            adapterMatch.index
        );

    const renderPoint =

        /validateHTML\s*\(\s*base\s*\)\s*;/;

    const renderMatch =
        renderPoint.exec(builder);

    if (!renderMatch) {

        throw new Error(
            "HTML validation point missing."
        );
    }

    const loader = String.raw`

        /* ARTSBACK_ENGINE_2_CORE */

        if(!safe && config.enableEternal){

            const engineConfig017 =
                JSON.parse(
                    read("config/engine2.json")
                );

            if(engineConfig017.enabled){

                const modules017 =
                    engineConfig017.core.map(
                        filename => {

                            const source =
                                read(filename);

                            check(
                                source,
                                filename
                            );

                            return source;
                        }
                    );

                base = insertBeforeScript(

                    base,

                    modules017.join("\n;\n")
                );

                log(
                    "REBORN II modules: " +
                    modules017.length
                );
            }
        }

    `;

    builder =

        builder.slice(
            0,
            renderMatch.index
        ) +

        loader +

        builder.slice(
            renderMatch.index
        );

    validate(
        builder,
        "tools/build.cjs"
    );

    write(
        "tools/build.cjs",
        builder
    );

    currentPackage.version =
        "0.17.0-alpha.1";

    write(

        "package.json",

        JSON.stringify(
            currentPackage,
            null,
            2
        ) + "\n"
    );

    console.log("");
    console.log("[BUILD] Compiling REBORN II");
    console.log("");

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

            "Build failed."
        );
    }

    const html =
        read("game/index.html");

    for (const marker of [

        "engineKernel017",

        "moduleRegistry017",

        "renderPipeline017",

        "knightAnimator017",

        "knightRenderer017",

        "combatRenderer017",

        "legacyAdapter017",

        "engineMonitor017",

        "abKnight017",

        "abEngine2"

    ]) {

        if (!html.includes(marker)) {

            throw new Error(
                "Missing module: " +
                marker
            );
        }
    }

    const kernelIndex =
        html.indexOf(
            "function engineKernel017"
        );

    const adapterIndex =
        html.indexOf(
            "function legacyAdapter017"
        );

    if (
        kernelIndex < 0 ||
        adapterIndex < 0 ||
        kernelIndex > adapterIndex
    ) {

        throw new Error(
            "Incorrect engine load order."
        );
    }

    console.log("");
    console.log("========================================");
    console.log("       REBORN II STAGE 1 READY");
    console.log("========================================");
    console.log("");

    console.log(
        "Independent modules: 8"
    );

    console.log(
        "Knight Renderer: INSTALLED"
    );

    console.log(
        "Knight Animator: INSTALLED"
    );

    console.log(
        "Combat Renderer: INSTALLED"
    );

    console.log(
        "Engine Monitor: F6"
    );

    console.log(
        "Legacy systems: PRESERVED"
    );

    console.log(
        "Save files: NOT MODIFIED"
    );

    console.log(
        "Backup: " + backupRoot
    );

    console.log("");
    console.log("npm run dev");
    console.log("");

} catch (error) {

    console.error("");
    console.error(
        "REBORN II INSTALLATION FAILED"
    );

    console.error("");

    console.error(
        error.stack ||
        error.message
    );

    for (
        const [name, contents] of
        previous
    ) {

        try {

            if (contents === null) {

                if (exists(name)) {

                    fs.unlinkSync(
                        P(name)
                    );
                }

            } else {

                write(
                    name,
                    contents
                );
            }

        } catch (restoreError) {

            console.error(

                "Restore failed:",

                name,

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