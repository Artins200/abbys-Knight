
;(function knightRenderer017() {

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
})();
