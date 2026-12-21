"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const P = file => path.join(ROOT, file);

const exists = file => fs.existsSync(P(file));

const read = file =>
    fs.readFileSync(P(file), "utf8");

function write(file, text) {

    fs.mkdirSync(path.dirname(P(file)), {
        recursive: true
    });

    fs.writeFileSync(P(file), text, "utf8");
}

/* ======================================================
   BLACKHELM CHARACTER RENDERER
====================================================== */

function blackhelm0171() {

    "use strict";

    const E = window.ArtsBackEngine2;

    if (!E) {
        throw new Error(
            "ARTSBACK ENGINE II is unavailable."
        );
    }

    const previousRenderer =
        E.get("KnightRenderer");

    if (!previousRenderer) {
        throw new Error(
            "Original KnightRenderer not registered."
        );
    }

    const PI = Math.PI;

    const palette = {

        O: "#0b0e19",
        K: "#111522",
        X: "#192033",

        D: "#232c40",
        M: "#39475e",
        S: "#526780",
        L: "#8299ae",
        H: "#b9cdd9",
        W: "#e4edf0",

        B: "#56361f",
        G: "#a3753d",
        Y: "#d1a75a",
        A: "#f8d78b",

        R: "#4b1025",
        C: "#801b32",
        V: "#ad2639",
        F: "#e44b44",

        E: "#ffb849",
        Z: "#fff0a2",

        T: "#3b2930",
        P: "#684233"
    };

    const steel = {

        shadow: "#0b0e19",
        dark: "#1a2233",
        mid: "#36465d",
        edge: "#6f869e",
        light: "#adbfcc",
        gold: "#b68c4d"
    };

    const weapons = [

        {
            name: "Рыцарский клинок",
            length: 23,
            width: 3,
            edge: "#a7c5da",
            core: "#e4f2f8",
            dark: "#43536b",
            fuller: "#657c94",
            gem: "#69bfff"
        },

        {
            name: "Клинок павшей короны",
            length: 26,
            width: 3,
            edge: "#e3b85e",
            core: "#fff3bf",
            dark: "#835330",
            fuller: "#a6753a",
            gem: "#ffcc5a"
        },

        {
            name: "Шип разложения",
            length: 25,
            width: 3,
            edge: "#70bd86",
            core: "#cef6b9",
            dark: "#214b42",
            fuller: "#396a56",
            gem: "#79ee84"
        },

        {
            name: "Палач королей",
            length: 27,
            width: 6,
            edge: "#c95630",
            core: "#ffcc85",
            dark: "#53202a",
            fuller: "#7d292a",
            gem: "#ff5a24"
        },

        {
            name: "Последняя метель",
            length: 26,
            width: 4,
            edge: "#79d9f6",
            core: "#e5ffff",
            dark: "#324c87",
            fuller: "#427fa8",
            gem: "#a5ffff"
        },

        {
            name: "Чёрное солнце",
            length: 27,
            width: 5,
            edge: "#ae6ce0",
            core: "#edccff",
            dark: "#241630",
            fuller: "#4c2764",
            gem: "#df7cff"
        }
    ];

    /* ==================================================
       PIXEL ART
    ================================================== */

    const HELMET = [

        ".......OO.......",
        "......OGYO......",
        ".....ODMLOO.....",
        "...OODMSHSMO....",
        "..ODMSLLHLSMO...",
        ".ODMSLLSHSMMDO..",
        ".ODMSMSLHSMDDO..",
        "ODDMSLLLHSMDDDO.",
        "ODDMSSMLHMMDDDO.",
        "ODMMLLLLHSMLLMO.",
        "ODGGYYYYYYYYGGO.",
        ".OXKKKKKKKKKKOO.",
        ".ODDEEEEZZZZEO..",
        ".ODMKKKKKKKMDO..",
        ".ODDMMSHSSMDO...",
        "..ODXMSHSMDO....",
        "..ODDMMLMMDO....",
        "...ODDMGMDO.....",
        "....ODDGOO......",
        ".....OOO........"
    ];

    const BREASTPLATE = [

        ".....OOOOOO.....",
        "...OODMMMMDOO...",
        "..ODMSLLHLSMDO..",
        ".ODMSLHHWHLSMDO.",
        ".ODMMLLSHSLMMDO.",
        "ODDMMSSSHSSMMDDO",
        "ODDMMLSLHSLMMDDO",
        "OXDDMMSYYSMMDXKO",
        ".ODDMMGYAGMMDDO.",
        ".OXDDMMYYMMDDXO.",
        "..ODDMSLLSMDKO..",
        "..OXDDMSSMDDXO..",
        "..ODXDDMMDDXDO..",
        "...ODDDGGDDDO...",
        "....OOOOOOOO...."
    ];

    const LEFT_PAULDRON = [

        "....OOO.....",
        "...OGYGO....",
        "..ODMLLOO...",
        ".ODSLHHLMO..",
        "ODMSLLLLSMO.",
        "ODMMSSMMSMO.",
        "ODDDMMMMDDO.",
        "OGGGYYYYGGO.",
        ".ODDMMDDDO..",
        ".OXDDMMDO...",
        "..OGGGGO....",
        "...OOO......"
    ];

    const RIGHT_PAULDRON = [

        "...OOOO...",
        "..ODLLMO..",
        ".ODSLHSMO.",
        "ODMMSSMDO.",
        "ODDDMMMDO.",
        ".OGGGYGO..",
        "..ODDDO...",
        "...OOO...."
    ];

    const KNEE = [

        ".OOO.",
        "OMLMO",
        "ODSMO",
        "ODGDO",
        ".OOO."
    ];

    const BOOT = [

        ".ODMMO..",
        ".ODMDO..",
        ".ODDDOO.",
        "OXDDMMMO",
        "OKKKKKKO",
        ".OOOOOO."
    ];

    const cache = new Map();

    function sprite(id, map) {

        if (cache.has(id)) {
            return cache.get(id);
        }

        const canvas =
            document.createElement("canvas");

        canvas.width = Math.max(
            ...map.map(row => row.length)
        );

        canvas.height = map.length;

        const ctx = canvas.getContext("2d");

        for (let y = 0; y < map.length; y++) {

            for (let x = 0; x < map[y].length; x++) {

                const color =
                    palette[map[y][x]];

                if (!color) continue;

                ctx.fillStyle = color;

                ctx.fillRect(x, y, 1, 1);
            }
        }

        cache.set(id, canvas);

        return canvas;
    }

    const sprites = {

        helmet: sprite("helmet", HELMET),

        torso: sprite("torso", BREASTPLATE),

        left: sprite("left", LEFT_PAULDRON),

        right: sprite("right", RIGHT_PAULDRON),

        knee: sprite("knee", KNEE),

        boot: sprite("boot", BOOT)
    };

    /* ==================================================
       DRAWING HELPERS
    ================================================== */

    function box(
        ctx, x, y, w, h, color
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

    function polygon(ctx, points, color) {

        ctx.fillStyle = color;

        ctx.beginPath();

        for (let i = 0; i < points.length; i++) {

            const x = Math.round(
                points[i][0]
            );

            const y = Math.round(
                points[i][1]
            );

            if (i === 0) {

                ctx.moveTo(x, y);

            } else {

                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();

        ctx.fill();
    }

    const glowCache = new Map();

    function glow(
        ctx,
        x,
        y,
        radius,
        color,
        alpha
    ) {

        if (alpha <= 0) return;

        let buffer =
            glowCache.get(color);

        if (!buffer) {

            buffer =
                document.createElement("canvas");

            buffer.width = 64;
            buffer.height = 64;

            const g =
                buffer.getContext("2d");

            const gradient =
                g.createRadialGradient(
                    32, 32, 0,
                    32, 32, 32
                );

            gradient.addColorStop(
                0, color
            );

            gradient.addColorStop(
                .35, color + "70"
            );

            gradient.addColorStop(
                1, color + "00"
            );

            g.fillStyle = gradient;

            g.fillRect(0, 0, 64, 64);

            glowCache.set(color, buffer);
        }

        ctx.save();

        ctx.globalAlpha *= alpha;

        ctx.globalCompositeOperation =
            "lighter";

        ctx.drawImage(

            buffer,

            x - radius,

            y - radius,

            radius * 2,

            radius * 2
        );

        ctx.restore();
    }

    /* ==================================================
       CLOTH SIMULATION
    ================================================== */

    const clothSegments = [];

    for (let i = 0; i < 13; i++) {

        clothSegments.push({

            offset: 0,

            velocity: 0
        });
    }

    let lastClothTime = -1;

    function updateCloth(data, pose) {

        const now = pose.time;

        if (lastClothTime === now) {
            return;
        }

        const dt =

            lastClothTime < 0

                ? 1 / 60

                : Math.min(
                    .04,
                    Math.max(
                        0,
                        now - lastClothTime
                    )
                );

        lastClothTime = now;

        for (
            let i = 0;
            i < clothSegments.length;
            i++
        ) {

            const node = clothSegments[i];

            const f = i / 12;

            const target =

                pose.cloth *

                Math.pow(f, 1.35) *

                1.18 +

                Math.sin(
                    pose.time * 4.4 -
                    f * 4.8
                ) *

                f *

                (1.2 + pose.movement * 1.7);

            const spring =

                115 - f * 42;

            const damping =

                15 - f * 3;

            node.velocity +=

                (
                    (target - node.offset) *
                    spring -

                    node.velocity *
                    damping
                ) * dt;

            node.offset +=
                node.velocity * dt;

            if (i > 0) {

                const previous =
                    clothSegments[i - 1];

                node.offset = E.clamp(

                    node.offset,

                    previous.offset - 4,

                    previous.offset + 4
                );
            }
        }
    }

    function drawCape(
        ctx,
        data,
        pose
    ) {

        updateCloth(
            data,
            pose
        );

        const facing = data.facing;

        const dash =
            data.dash > 0;

        const layers = [

            {
                offset: -5,
                length: 26,
                width: 7,
                dark: "#2b0d21",
                mid: "#5e142b",
                light: "#932135"
            },

            {
                offset: 0,
                length: 30,
                width: 8,
                dark: "#370e24",
                mid: "#74182f",
                light: "#bb3040"
            },

            {
                offset: 5,
                length: 23,
                width: 6,
                dark: "#280e22",
                mid: "#551328",
                light: "#8d2235"
            }
        ];

        for (let layerIndex = 0;
            layerIndex < layers.length;
            layerIndex++
        ) {

            const layer =
                layers[layerIndex];

            for (
                let i = 0;
                i < layer.length;
                i++
            ) {

                const f =
                    i / layer.length;

                const index =
                    Math.min(
                        12,
                        Math.floor(f * 12)
                    );

                const segment =
                    clothSegments[index];

                const flutter =

                    Math.sin(

                        pose.time * 6.7 -

                        f * 7 +

                        layerIndex * 1.9

                    ) *

                    f *

                    (
                        1.3 +
                        pose.movement * 1.8
                    );

                const x =

                    segment.offset +

                    layer.offset *

                    (
                        .8 +
                        f * .33
                    ) -

                    facing * 2 +

                    flutter;

                const y =

                    -31 +

                    i -

                    f * pose.movement * 6 -

                    (dash ? f * 11 : 0) +

                    Math.sin(
                        pose.time * 3 +
                        layerIndex
                    ) * f;

                const width =

                    layer.width +

                    Math.round(f * 2);

                box(

                    ctx,

                    x - width / 2,

                    y,

                    width,

                    2,

                    layer.dark
                );

                box(

                    ctx,

                    x - width / 2 + 1,

                    y,

                    width - 2,

                    1,

                    layer.mid
                );

                box(

                    ctx,

                    x - width / 2 + 1,

                    y,

                    1,

                    1,

                    layer.light
                );

                if (
                    i > 5 &&
                    i % 4 !== 0
                ) {

                    box(

                        ctx,

                        x + 1,

                        y,

                        1,

                        1,

                        "#521326"
                    );
                }

                if (
                    i === layer.length - 3
                ) {

                    box(

                        ctx,

                        x - width / 2 + 1,

                        y,

                        width - 2,

                        1,

                        "#9d6037"
                    );
                }
            }

            const end =
                clothSegments[12];

            for (let j = 0; j < 3; j++) {

                const x =

                    end.offset +

                    layer.offset -

                    facing * 2 +

                    j * 2;

                const y =

                    -31 +

                    layer.length -

                    pose.movement * 6 -

                    (dash ? 11 : 0);

                box(

                    ctx,

                    x,

                    y,

                    1,

                    1 + j % 3,

                    layer.dark
                );
            }
        }
    }

    /* ==================================================
       GOTHIC HELMET AND PLUME
    ================================================== */

    function drawPlume(ctx, pose) {

        const sway =

            Math.sin(pose.time * 3.7) *

            1.4;

        const speed =
            pose.movement;

        for (let i = 0; i < 17; i++) {

            const f = i / 16;

            const x =

                -1 -

                f *

                (
                    11 +
                    speed * 6
                ) +

                Math.sin(
                    pose.time * 4 -
                    f * 4
                ) * f;

            const y =

                -43 -

                Math.sin(f * PI) * 4 +

                f * (4 + sway) -

                speed * f * 4;

            const thickness =
                Math.max(
                    1,
                    Math.round(
                        4 - f * 3
                    )
                );

            box(

                ctx,

                x - 1,

                y,

                thickness + 1,

                3,

                "#330d21"
            );

            box(

                ctx,

                x,

                y,

                thickness,

                2,

                "#8d1d32"
            );

            box(

                ctx,

                x,

                y,

                1,

                1,

                i % 3 === 0

                    ? "#fb6550"

                    : "#c43342"
            );
        }

        box(

            ctx,

            -2,

            -44,

            4,

            3,

            "#9f713b"
        );

        box(

            ctx,

            -1,

            -44,

            2,

            1,

            "#f1c26b"
        );
    }

    function drawHelmet(
        ctx,
        pose
    ) {

        const headBob =

            Math.round(

                Math.sin(
                    pose.time * 2.9
                ) * .45
            );

        ctx.save();

        ctx.translate(
            0,
            headBob
        );

        drawPlume(
            ctx,
            pose
        );

        ctx.drawImage(

            sprites.helmet,

            -8,

            -44
        );

        /* Visor illumination */

        const light =

            .15 +

            (
                Math.sin(
                    pose.time * 3.4
                ) + 1
            ) * .055;

        glow(

            ctx,

            2,

            -31,

            9,

            "#ff9e35",

            light
        );

        box(

            ctx,

            2,

            -32,

            3,

            1,

            "#ffe89a"
        );

        box(

            ctx,

            5,

            -32,

            1,

            1,

            "#fff7ca"
        );

        /* Scratches */

        box(
            ctx,
            -4,
            -37,
            1,
            2,
            "#34445e"
        );

        box(
            ctx,
            -3,
            -38,
            1,
            1,
            "#96aabc"
        );

        box(
            ctx,
            4,
            -29,
            1,
            1,
            "#53637a"
        );

        /* Moving metallic highlight */

        const phase =
            (pose.time % 5.2) / 5.2;

        if (phase < .13) {

            const f =
                phase / .13;

            ctx.save();

            ctx.globalCompositeOperation =
                "lighter";

            ctx.globalAlpha *=

                Math.sin(
                    f * PI
                ) * .68;

            const x =
                -5 + f * 10;

            for (let i = 0; i < 5; i++) {

                box(

                    ctx,

                    x - i * .45,

                    -40 + i,

                    1,

                    1,

                    "#a3cde8"
                );
            }

            ctx.restore();
        }

        ctx.restore();
    }

    /* ==================================================
       ARTICULATED LEGS
    ================================================== */

    function drawLeg(
        ctx,
        side,
        stride,
        front,
        dash
    ) {

        const hipX =
            side * 3;

        const kneeX =

            hipX +

            stride * 2.5 +

            (dash ? 2 : 0);

        const footX =

            hipX +

            stride * 4.1 -

            (dash ? 3 : 0);

        const lift = Math.max(
            0,
            stride
        ) * 3.2;

        const kneeY =

            -9 -

            Math.max(
                0,
                stride
            ) * 1.5;

        const footY =

            -lift -

            (dash ? 1 : 0);

        line(

            ctx,

            hipX,

            -15,

            kneeX,

            kneeY,

            steel.shadow,

            6
        );

        line(

            ctx,

            hipX,

            -15,

            kneeX,

            kneeY,

            front
                ? steel.mid
                : steel.dark,

            4
        );

        line(

            ctx,

            kneeX,

            kneeY,

            footX,

            footY - 3,

            steel.shadow,

            6
        );

        line(

            ctx,

            kneeX,

            kneeY,

            footX,

            footY - 3,

            front
                ? "#4a607b"
                : "#2b374c",

            4
        );

        line(

            ctx,

            kneeX + 1,

            kneeY,

            footX + 1,

            footY - 3,

            front
                ? "#90a6bb"
                : "#52647d",

            1
        );

        ctx.drawImage(

            sprites.knee,

            Math.round(kneeX - 2),

            Math.round(kneeY - 2)
        );

        ctx.drawImage(

            sprites.boot,

            Math.round(footX - 3),

            Math.round(footY - 5)
        );
    }

    /* ==================================================
       BELT, TABARD AND BODY
    ================================================== */

    function drawTabard(ctx, pose) {

        const sway =

            Math.sin(
                pose.time * 5
            ) *

            (
                .5 +
                pose.movement
            );

        polygon(

            ctx,

            [

                [-4, -16],

                [4, -16],

                [4 + sway, -8],

                [sway, -4],

                [-4 + sway, -8]
            ],

            "#2d1020"
        );

        polygon(

            ctx,

            [

                [-3, -15],

                [3, -15],

                [3 + sway, -9],

                [sway, -6],

                [-3 + sway, -9]
            ],

            "#821e32"
        );

        box(

            ctx,

            sway,

            -13,

            1,

            5,

            "#bf8a49"
        );

        box(

            ctx,

            sway - 1,

            -12,

            3,

            1,

            "#ddb365"
        );
    }

    function drawBody(
        ctx,
        pose,
        action
    ) {

        ctx.drawImage(

            sprites.torso,

            -8,

            -29
        );

        /* Leather harness */

        line(

            ctx,

            -5,

            -26,

            5,

            -17,

            "#241923",

            3
        );

        line(

            ctx,

            -5,

            -26,

            5,

            -17,

            "#795034",

            1
        );

        /* Harness buckle */

        box(
            ctx,
            -1,
            -23,
            3,
            3,
            "#ae8248"
        );

        box(
            ctx,
            0,
            -22,
            1,
            1,
            "#403022"
        );

        /* Belt */

        box(
            ctx,
            -7,
            -17,
            14,
            4,
            "#161421"
        );

        box(
            ctx,
            -6,
            -16,
            12,
            2,
            "#67412c"
        );

        box(
            ctx,
            -2,
            -17,
            5,
            4,
            "#b88b4a"
        );

        box(
            ctx,
            -1,
            -16,
            3,
            2,
            "#4a3025"
        );

        box(
            ctx,
            0,
            -16,
            1,
            2,
            "#ffd486"
        );

        /* Hanging utility pouch */

        box(
            ctx,
            -8,
            -16,
            4,
            6,
            "#261922"
        );

        box(
            ctx,
            -7,
            -15,
            3,
            4,
            "#62402d"
        );

        box(
            ctx,
            -7,
            -14,
            3,
            1,
            "#a27a45"
        );

        /* Shoulder armour */

        ctx.drawImage(

            sprites.left,

            -14,

            -30 +
            Math.round(
                pose.stride * .7
            )
        );

        ctx.drawImage(

            sprites.right,

            4,

            -27 -
            Math.round(
                action.tension * 1.5
            )
        );

        /* Scarf */

        box(
            ctx,
            -7,
            -28,
            13,
            3,
            "#531229"
        );

        box(
            ctx,
            -5,
            -28,
            10,
            1,
            "#b22b3a"
        );

        /* Left arm */

        line(

            ctx,

            -9,

            -22,

            -9 -
            pose.stride * 1.5,

            -16,

            "#101426",

            5
        );

        line(

            ctx,

            -9,

            -22,

            -9 -
            pose.stride * 1.5,

            -16,

            "#455a73",

            3
        );

        box(

            ctx,

            -11 -
            pose.stride * 1.5,

            -18,

            5,

            4,

            "#243044"
        );
    }

    /* ==================================================
       FIVE VISUAL ATTACK STYLES
    ================================================== */

    function attackPose(
        data,
        pose
    ) {

        const weapon =
            weapons[data.sword] ||
            weapons[0];

        const active =
            pose.swing > 0;

        const index =

            Math.max(
                0,
                pose.attackCount - 1
            ) % 5;

        const progress =
            E.clamp(
                pose.attackProgress,
                0,
                1
            );

        const bell =
            Math.sin(progress * PI);

        let delta = 0;

        let reach = 0;

        let body = 0;

        if (active) {

            const sweep =

                progress *
                progress *
                (3 - 2 * progress);

            switch (index) {

                case 0:

                    delta =
                        (-1.15 + sweep * 2.3) *
                        data.facing;

                    reach = bell * 3;

                    body = bell * 1.4;

                    break;

                case 1:

                    delta =
                        (1.08 - sweep * 2.16) *
                        data.facing;

                    reach = bell * 3;

                    body = bell * 1.2;

                    break;

                case 2:

                    delta =

                        Math.sin(
                            progress * PI
                        ) * .09;

                    reach =

                        Math.sin(
                            progress * PI
                        ) * 8;

                    body = bell * 3;

                    break;

                case 3:

                    delta =
                        (1.37 - sweep * 2.74) *
                        data.facing;

                    reach = bell * 4;

                    body = bell * 1.7;

                    break;

                case 4:

                    delta =
                        (-1.52 + sweep * 3.04) *
                        data.facing;

                    reach = bell * 5;

                    body = bell * 2.7;

                    break;
            }

        } else {

            delta =

                Math.sin(
                    pose.time * 2.3
                ) * .025;
        }

        return {

            weapon,

            index,

            active,

            progress,

            tension:
                active ? bell : 0,

            angle:
                data.angle + delta,

            reach,

            body
        };
    }

    /* ==================================================
       WEAPON RENDERER
    ================================================== */

    function drawWeapon(
        ctx,
        data,
        pose,
        action
    ) {

        const w = action.weapon;

        const angle = action.angle;

        const reach =

            5 +

            action.reach;

        const x =

            Math.cos(angle) *
            reach;

        const y =

            -20 +

            Math.sin(angle) *
            reach +

            Math.sin(
                pose.time * 2.8
            ) * .6;

        const shoulderX =
            data.facing * 6;

        /* Articulated sword arm */

        line(

            ctx,

            shoulderX,

            -23,

            x,

            y,

            "#0c101c",

            6
        );

        line(

            ctx,

            shoulderX,

            -23,

            x,

            y,

            "#43546e",

            4
        );

        line(

            ctx,

            shoulderX,

            -24,

            x,

            y - 1,

            "#8499ac",

            1
        );

        ctx.save();

        ctx.translate(

            Math.round(x),

            Math.round(y)
        );

        ctx.rotate(angle);

        /* Grip */

        box(
            ctx,
            -4,
            -1,
            12,
            3,
            "#181522"
        );

        box(
            ctx,
            -3,
            0,
            10,
            1,
            "#946039"
        );

        /* Pommel */

        box(
            ctx,
            -5,
            -2,
            3,
            5,
            "#604125"
        );

        box(
            ctx,
            -5,
            -1,
            2,
            3,
            "#d4a355"
        );

        /* Gauntlet */

        box(
            ctx,
            -1,
            -2,
            5,
            5,
            "#172033"
        );

        box(
            ctx,
            0,
            -2,
            4,
            3,
            "#677e95"
        );

        box(
            ctx,
            0,
            -2,
            3,
            1,
            "#b7cbd8"
        );

        /* Blade */

        const length = w.length;

        const width = w.width;

        const half =
            Math.floor(width / 2);

        for (let i = 0; i < length; i++) {

            let thickness = width;

            if (
                i > length - 6
            ) {

                thickness = Math.max(

                    1,

                    Math.round(

                        width *

                        (length - i) / 6
                    )
                );
            }

            const h =
                Math.floor(thickness / 2);

            const offset =

                data.sword === 2

                    ? Math.round(
                        Math.sin(
                            i / length * PI
                        ) * 1.4
                    )

                    : 0;

            box(

                ctx,

                8 + i,

                -h - 1 + offset,

                1,

                thickness + 2,

                w.dark
            );

            box(

                ctx,

                8 + i,

                -h + offset,

                1,

                thickness,

                w.edge
            );

            box(

                ctx,

                8 + i,

                -h + offset,

                1,

                1,

                w.core
            );

            if (
                thickness >= 3 &&
                i > 2 &&
                i < length - 5
            ) {

                box(

                    ctx,

                    8 + i,

                    offset,

                    1,

                    1,

                    w.fuller
                );
            }
        }

        /* Crossguard */

        box(
            ctx,
            6,
            -6,
            3,
            13,
            "#483024"
        );

        box(
            ctx,
            7,
            -6,
            2,
            12,
            "#b9904c"
        );

        box(
            ctx,
            7,
            -5,
            1,
            10,
            "#f1d18c"
        );

        for (const side of [-1, 1]) {

            box(

                ctx,

                5,

                side * 5,

                3,

                2,

                "#b78a46"
            );

            box(

                ctx,

                4,

                side * 6,

                2,

                1,

                "#efc875"
            );
        }

        box(
            ctx,
            6,
            -1,
            4,
            3,
            "#5b3d26"
        );

        box(
            ctx,
            7,
            -1,
            2,
            2,
            w.gem
        );

        if (data.sword === 1) {

            for (const side of [-1, 1]) {

                box(

                    ctx,

                    9,

                    side * 3,

                    4,

                    1,

                    "#f1c86b"
                );
            }
        }

        if (data.sword === 2) {

            for (let i = 0; i < 4; i++) {

                box(

                    ctx,

                    13 + i * 4,

                    half + 1,

                    2,

                    2,

                    "#70c683"
                );
            }
        }

        if (data.sword === 3) {

            for (let i = 0; i < 6; i++) {

                box(

                    ctx,

                    11 + i * 3,

                    -1 + i % 2,

                    2,

                    1,

                    "#ff8638"
                );
            }

            box(
                ctx,
                11,
                half,
                4,
                2,
                "#71302c"
            );
        }

        if (data.sword === 4) {

            for (let i = 0; i < 4; i++) {

                box(

                    ctx,

                    12 + i * 5,

                    -half - 1,

                    2,

                    1,

                    "#baf8ff"
                );
            }
        }

        if (data.sword === 5) {

            box(
                ctx,
                12,
                -1,
                length - 10,
                2,
                "#170f26"
            );

            box(
                ctx,
                13,
                0,
                length - 12,
                1,
                "#dc80ff"
            );
        }

        if (
            action.active &&
            data.quality >= 1
        ) {

            glow(

                ctx,

                length + 4,

                0,

                11,

                w.gem,

                action.tension * .47
            );
        }

        ctx.restore();
    }

    /* ==================================================
       DASH AFTERIMAGES
    ================================================== */

    function drawAfterImages(
        ctx,
        data,
        pose
    ) {

        if (
            !data.project ||
            !E.config.afterImages
        ) return;

        for (const image of pose.afterImages) {

            const point = data.project(

                image.worldX,

                image.worldY,

                0
            );

            ctx.save();

            ctx.translate(

                Math.round(point.x),

                Math.round(point.y)
            );

            ctx.scale(
                image.facing,
                1
            );

            ctx.globalCompositeOperation =
                "lighter";

            ctx.globalAlpha *=

                image.life * 1.3;

            ctx.drawImage(

                sprites.helmet,

                -8,

                -44
            );

            ctx.drawImage(

                sprites.torso,

                -8,

                -29
            );

            ctx.drawImage(

                sprites.left,

                -14,

                -30
            );

            line(

                ctx,

                -3,

                -15,

                -5,

                -2,

                "#5168a8",

                4
            );

            line(

                ctx,

                3,

                -15,

                5,

                -2,

                "#5168a8",

                4
            );

            ctx.restore();
        }
    }

    /* ==================================================
       FINAL MODEL
    ================================================== */

    let frames = 0;

    let currentAttack = 0;

    let enabled = true;

    let modelScale = 1;

    const renderer = {

        draw(ctx, data, pose) {

            if (!enabled) {

                return previousRenderer.draw(
                    ctx,
                    data,
                    pose
                );
            }

            if (
                !data ||
                !pose ||
                !ctx ||
                data.hp <= 0
            ) {

                return false;
            }

            const action =
                attackPose(data, pose);

            currentAttack =
                action.index + 1;

            ctx.save();

            try {

                ctx.imageSmoothingEnabled =
                    false;

                drawAfterImages(

                    ctx,

                    data,

                    pose
                );

                ctx.translate(

                    Math.round(data.x),

                    Math.round(data.y)
                );

                ctx.scale(
                    modelScale,
                    modelScale
                );

                /* Ground shadow */

                ctx.fillStyle =
                    "#05081171";

                ctx.beginPath();

                ctx.ellipse(

                    0,

                    0,

                    12,

                    4,

                    0,

                    0,

                    PI * 2
                );

                ctx.fill();

                if (
                    data.inv > 0 &&
                    Math.floor(
                        pose.time * 16
                    ) % 2
                ) {

                    ctx.globalAlpha *= .72;
                }

                /* Cloth behind body */

                drawCape(

                    ctx,

                    data,

                    pose
                );

                /* Legs */

                ctx.save();

                ctx.scale(
                    data.facing,
                    1
                );

                drawLeg(

                    ctx,

                    -1,

                    -pose.stride,

                    false,

                    data.dash > 0
                );

                drawLeg(

                    ctx,

                    1,

                    pose.stride,

                    true,

                    data.dash > 0
                );

                drawTabard(
                    ctx,
                    pose
                );

                ctx.restore();

                /* Torso position */

                const lean =

                    pose.lean * .75 +

                    Math.cos(data.angle) *
                    action.body;

                const bob =

                    pose.bob -

                    action.tension * .55;

                ctx.translate(

                    Math.round(lean),

                    Math.round(bob)
                );

                const behind =

                    Math.sin(
                        action.angle
                    ) < -.34;

                if (behind) {

                    drawWeapon(

                        ctx,

                        data,

                        pose,

                        action
                    );
                }

                ctx.save();

                ctx.scale(
                    data.facing,
                    1
                );

                drawBody(

                    ctx,

                    pose,

                    action
                );

                drawHelmet(

                    ctx,

                    pose
                );

                if (pose.hurt > 0) {

                    ctx.save();

                    ctx.globalCompositeOperation =
                        "lighter";

                    ctx.globalAlpha *=

                        Math.min(
                            .8,
                            pose.hurt * 3
                        );

                    ctx.drawImage(

                        sprites.helmet,

                        -8,

                        -44
                    );

                    ctx.drawImage(

                        sprites.torso,

                        -8,

                        -29
                    );

                    ctx.restore();
                }

                ctx.restore();

                if (!behind) {

                    drawWeapon(

                        ctx,

                        data,

                        pose,

                        action
                    );
                }

                frames++;

                return true;

            } finally {

                ctx.restore();
            }
        }
    };

    /* Replace only registered renderer */

    const record =
        E.modules.get("KnightRenderer");

    record.module = renderer;

    record.version =
        "0.17.1-BLACKHELM";

    record.calls = 0;

    record.failures = 0;

    record.disabled = false;

    record.totalTime = 0;

    E.gameVersion =
        "0.17.1-alpha.1";

    window.abBlackhelm0171 =
        function (value) {

            if (
                typeof value === "boolean"
            ) {

                enabled = value;
            }

            return {

                enabled,

                frames,

                model: "BLACKHELM",

                attack: currentAttack,

                clothSegments:
                    clothSegments.length,

                spriteCache:
                    cache.size,

                scale:
                    modelScale,

                renderer:
                    record.version
            };
        };

    window.abKnightScale0171 =
        function (value) {

            const n = Number(value);

            if (Number.isFinite(n)) {

                modelScale = E.clamp(

                    n,

                    .75,

                    1.3
                );
            }

            return modelScale;
        };

    console.info(
        "[ARTSBACK] BLACKHELM 0.17.1 READY"
    );
}

/* ======================================================
   INSTALLATION
====================================================== */

const rendererFile =
    "engine/graphics/characters/KnightRenderer.js";

const originalFile =
    "engine/graphics/characters/KnightRenderer017.js";

const files = [

    rendererFile,

    originalFile,

    "config/engine2.json",

    "package.json",

    "game/index.html",

    "game/build.json"
];

const originals = new Map();

const backupRoot =

    "backups/before-blackhelm-" +

    Date.now();

try {

    console.log("");
    console.log("======================================");
    console.log("           ARTSBACK ENGINE II");
    console.log("          ABYSS KNIGHT 0.17.1");
    console.log("              BLACKHELM");
    console.log("======================================");
    console.log("");

    for (const file of [

        rendererFile,

        "engine/core/EngineKernel.js",

        "engine/core/ModuleRegistry.js",

        "engine/core/RenderPipeline.js",

        "engine/animation/KnightAnimator.js",

        "integration/LegacyAdapter.js",

        "config/engine2.json",

        "tools/build.cjs",

        "package.json"

    ]) {

        if (!exists(file)) {

            throw new Error(

                "Required file missing: " +

                file
            );
        }
    }

    const current =
        read(rendererFile);

    if (
        current.includes(
            "function blackhelm0171"
        )
    ) {

        throw new Error(
            "BLACKHELM already installed."
        );
    }

    if (
        !current.includes(
            "knightRenderer017"
        )
    ) {

        throw new Error(
            "Unknown original knight renderer."
        );
    }

    if (exists(originalFile)) {

        throw new Error(

            "Previous renderer backup already exists: " +

            originalFile
        );
    }

    const config = JSON.parse(
        read("config/engine2.json")
    );

    const pkg = JSON.parse(
        read("package.json")
    );

    if (!config.enabled) {

        throw new Error(
            "Engine II is disabled."
        );
    }

    const index =
        config.core.indexOf(
            rendererFile
        );

    if (index < 0) {

        throw new Error(
            "KnightRenderer missing from engine2.json."
        );
    }

    for (const file of files) {

        const source =
            exists(file)
                ? read(file)
                : null;

        originals.set(
            file,
            source
        );

        if (source !== null) {

            write(

                backupRoot + "/" + file,

                source
            );
        }
    }

    console.log("[OK] Backup created");

    const source =

        "\n;(" +

        blackhelm0171.toString() +

        ")();\n";

    new vm.Script(source, {

        filename:
            "KnightRenderer.js"
    });

    write(
        originalFile,
        current
    );

    write(
        rendererFile,
        source
    );

    /*
       Keep 0.17 renderer registered first.
       BLACKHELM replaces its registry entry
       after the original initialization.
    */

    config.core.splice(

        index,

        0,

        originalFile
    );

    config.version =
        "0.17.1-alpha.1";

    pkg.version =
        "0.17.1-alpha.1";

    write(

        "config/engine2.json",

        JSON.stringify(
            config,
            null,
            2
        ) + "\n"
    );

    write(

        "package.json",

        JSON.stringify(
            pkg,
            null,
            2
        ) + "\n"
    );

    console.log(
        "[OK] Gothic helmet"
    );

    console.log(
        "[OK] Articulated legs"
    );

    console.log(
        "[OK] Layered armour"
    );

    console.log(
        "[OK] Dynamic cloth"
    );

    console.log(
        "[OK] Six weapon designs"
    );

    console.log(
        "[OK] Five swing animations"
    );

    console.log("");
    console.log("[BUILD] Compiling...");
    console.log("");

    const result = cp.spawnSync(

        process.execPath,

        ["tools/build.cjs"],

        {

            cwd: ROOT,

            encoding: "utf8",

            maxBuffer:
                32 * 1024 * 1024
        }
    );

    if (result.stdout) {

        console.log(result.stdout);
    }

    if (result.error) {

        throw result.error;
    }

    if (result.status !== 0) {

        throw new Error(

            result.stderr ||

            "Build failed."
        );
    }

    const html =
        read("game/index.html");

    for (const marker of [

        "function knightRenderer017",

        "function blackhelm0171",

        "abBlackhelm0171",

        "abKnightScale0171",

        "0.17.1-BLACKHELM"

    ]) {

        if (!html.includes(marker)) {

            throw new Error(

                "Missing marker: " +

                marker
            );
        }
    }

    const oldIndex =
        html.indexOf(
            "function knightRenderer017"
        );

    const newIndex =
        html.indexOf(
            "function blackhelm0171"
        );

    if (oldIndex >= newIndex) {

        throw new Error(
            "Incorrect renderer loading order."
        );
    }

    console.log("");
    console.log("======================================");
    console.log("       BLACKHELM 0.17.1 READY");
    console.log("======================================");
    console.log("");

    console.log(
        "Save data: NOT MODIFIED"
    );

    console.log(
        "Combat balance: NOT MODIFIED"
    );

    console.log(
        "Network server: NOT MODIFIED"
    );

    console.log(
        "Original renderer: PRESERVED"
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
        "BLACKHELM INSTALLATION FAILED"
    );

    console.error("");

    console.error(
        error.stack ||
        error.message
    );

    for (
        const [file, source] of
        originals
    ) {

        try {

            if (source === null) {

                if (exists(file)) {

                    fs.unlinkSync(
                        P(file)
                    );
                }

            } else {

                write(
                    file,
                    source
                );
            }

        } catch (restoreError) {

            console.error(

                "Restore error:",

                file,

                restoreError.message
            );
        }
    }

    process.exitCode = 1;
}