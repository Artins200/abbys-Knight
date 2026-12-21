(function fallenSovereign010() {

"use strict";

const VERSION010_DESKTOP = true;

/* =========================================================
   ABYSS KNIGHT 0.10
   THE FALLEN SOVEREIGN
   ========================================================= */

const old010 = {

    regent: drawRegent05,

    reward: openReward08,

    interaction: castleInteraction08,

    main: mainMenu,

    saveReward: window.takeHallReward08
};

const techniqueCache010 = new Map();

const ink010 = "#0a1022";

const gold010 = "#d79c4e";

const paleGold010 = "#ffe3a0";

const metal010 = "#7187a6";

const darkMetal010 = "#29354d";

let pendingReward010 = null;

let bossClock010 = 0;

/* =========================================================
   PIXEL ART HELPERS
   ========================================================= */

function painter010(ctx) {

    function b(x, y, w, h, color) {

        if (w <= 0 || h <= 0) return;

        ctx.fillStyle = color;

        ctx.fillRect(

            Math.round(x),

            Math.round(y),

            Math.round(w),

            Math.round(h)
        );
    }

    function l(x1, y1, x2, y2, color, size = 1) {

        const steps = Math.max(

            1,

            Math.ceil(

                Math.max(

                    Math.abs(x2 - x1),

                    Math.abs(y2 - y1)
                )
            )
        );

        for (let i = 0; i <= steps; i++) {

            const f = i / steps;

            b(

                x1 + (x2 - x1) * f,

                y1 + (y2 - y1) * f,

                size,

                size,

                color
            );
        }
    }

    function disk(x, y, radius, color) {

        radius = Math.max(

            0,

            Math.round(radius)
        );

        for (

            let dy = -radius;

            dy <= radius;

            dy++

        ) {

            const width = Math.floor(

                Math.sqrt(

                    Math.max(

                        0,

                        radius * radius - dy * dy
                    )
                )
            );

            b(

                x - width,

                y + dy,

                width * 2 + 1,

                1,

                color
            );
        }
    }

    function gem(x, y, w, h, color) {

        for (let i = -h; i <= h; i++) {

            const width = Math.floor(

                w * (1 - Math.abs(i) / h)
            );

            b(

                x - width,

                y + i,

                width * 2 + 1,

                1,

                color
            );
        }
    }

    function star(x, y, r, color) {

        b(x - r, y, r * 2 + 1, 1, color);

        b(x, y - r, 1, r * 2 + 1, color);

        b(x, y, 1, 1, "#ffffff");
    }

    function ring(x, y, r, color) {

        for (let i = 0; i < 48; i++) {

            const a = i / 48 * Math.PI * 2;

            b(

                x + Math.cos(a) * r,

                y + Math.sin(a) * r,

                1, 1,

                color
            );
        }
    }

    function polygon(points, color) {

        ctx.beginPath();

        ctx.moveTo(

            points[0],

            points[1]
        );

        for (

            let i = 2;

            i < points.length;

            i += 2

        ) {

            ctx.lineTo(

                points[i],

                points[i + 1]
            );
        }

        ctx.closePath();

        ctx.fillStyle = color;

        ctx.fill();
    }

    return {

        b,

        l,

        disk,

        gem,

        star,

        ring,

        polygon
    };
}

function glow010(ctx, x, y, r, color) {

    const gradient = ctx.createRadialGradient(

        x, y, 0,

        x, y, r
    );

    gradient.addColorStop(

        0,

        color + "75"
    );

    gradient.addColorStop(

        1,

        color + "00"
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(

        x - r,

        y - r,

        r * 2,

        r * 2
    );
}

/* =========================================================
   THE BLIND REGENT
   ========================================================= */

function drawBlindRegent010(e, x, y) {

    const t = visualTime;

    const phase =

        e.phase >= 2 ||

        e.hp <= e.max * .5;

    const energy = phase

        ? "#ff3459"

        : "#56dfff";

    const light = phase

        ? "#ffc7a3"

        : "#c7ffff";

    const armor = phase

        ? "#49334b"

        : "#374865";

    const rim = phase

        ? "#a16a77"

        : "#728cae";

    const K = "#090e20";

    const D = "#1c263e";

    const G = "#b9783d";

    const Y = "#ffce74";

    const cape = phase

        ? "#b0203e"

        : "#781c39";

    const { b, l, disk, gem, star, polygon } =

        painter010(c);

    const breathe = Math.sin(t * 2.3) * 1.1;

    const move = Math.hypot(

        e.vx || 0,

        e.vy || 0
    );

    const walk = move > 8

        ? Math.sin(t * 9) * 2

        : 0;

    const warning = e.warn > 0;

    const hurtFlash = (e.hit || 0) > 0;

    c.save();

    try {

        c.translate(

            Math.round(x),

            Math.round(y)
        );

        c.imageSmoothingEnabled = false;

        /* Тень */

        c.save();

        c.globalAlpha *= .52;

        c.fillStyle = "#080d20";

        c.beginPath();

        c.ellipse(

            0, 0,

            27, 8,

            0, 0,

            Math.PI * 2
        );

        c.fill();

        c.restore();

        /* Аура */

        glow010(

            c,

            0, -33,

            phase ? 42 : 31,

            energy
        );

        /* Осколки короны */

        for (let i = 0; i < 8; i++) {

            const a =

                t * (phase ? .75 : .35) +

                i * Math.PI / 4;

            const xx = Math.cos(a) * 28;

            const yy =

                -40 +

                Math.sin(a) * 17;

            const size = phase ? 3 : 2;

            c.save();

            c.globalAlpha *=

                .48 +

                .24 * Math.sin(t * 3 + i);

            gem(xx, yy, size, size + 2, G);

            gem(xx, yy - 1, 1, size, Y);

            c.restore();
        }

        /* Плащ */

        for (const side of [-1, 1]) {

            for (let i = 0; i < 13; i++) {

                const f = i / 12;

                const waving =

                    Math.sin(

                        t * (phase ? 5 : 2.8) +

                        f * 4

                    ) * f * 3;

                const xx =

                    side * (9 + f * 13) +

                    waving;

                const top =

                    -43 + f * 8;

                const bottom =

                    -3 -

                    (i % 4) * 2 +

                    waving;

                b(

                    xx - 3,

                    top,

                    6,

                    bottom - top,

                    "#42152e"
                );

                b(

                    xx - 2,

                    top + 1,

                    4,

                    bottom - top - 2,

                    i % 3 === 0

                        ? "#a22a45"

                        : cape
                );

                if (i % 4 === 0) {

                    b(

                        xx,

                        top + 4,

                        1,

                        Math.max(

                            1,

                            bottom - top - 10
                        ),

                        "#db4053"
                    );
                }
            }

            l(

                side * 12,

                -39,

                side * 22,

                -8,

                G
            );
        }

        /* Броня ног */

        for (const side of [-1, 1]) {

            const xx = side * 8;

            const yy = side * walk;

            b(xx - 6, -21 + yy, 12, 20, K);

            b(xx - 5, -20 + yy, 10, 17, D);

            b(xx - 4, -18 + yy, 8, 13, armor);

            b(xx - 4, -17 + yy, 2, 12, rim);

            b(xx - 3, -17 + yy, 6, 2, G);

            b(xx - 3, -16 + yy, 5, 1, Y);

            b(xx - 6, -7 + yy, 13, 7, K);

            b(xx - 5, -6 + yy, 11, 5, armor);

            b(xx - 5, -6 + yy, 10, 1, rim);

            b(xx - 6, -2 + yy, 13, 2, D);

            gem(xx, -16 + yy, 4, 5, K);

            gem(xx, -16 + yy, 3, 4, rim);

            gem(xx, -16 + yy, 1, 2, G);
        }

        c.translate(0, Math.round(breathe));

        /* Корпус */

        polygon(

            [

                -14, -42,

                14, -42,

                16, -31,

                10, -15,

                -10, -15,

                -16, -31
            ],

            K
        );

        polygon(

            [

                -12, -40,

                12, -40,

                14, -31,

                8, -17,

                -8, -17,

                -14, -31
            ],

            armor
        );

        /* Боковые пластины */

        for (const side of [-1, 1]) {

            for (let i = 0; i < 4; i++) {

                const yy = -37 + i * 5;

                const w = 10 - i;

                const xx = side < 0

                    ? -13 + i

                    : 3;

                b(xx, yy, w, 5, K);

                b(xx, yy, w - 1, 4, armor);

                b(xx, yy, w - 1, 1, rim);

                b(xx, yy + 3, w - 1, 1, D);

                b(

                    side * (11 - i),

                    yy + 1,

                    1, 2,

                    G
                );
            }
        }

        /* Нагрудный золотой узор */

        for (const side of [-1, 1]) {

            l(

                side * 12, -40,

                side * 5, -32,

                K, 3
            );

            l(

                side * 12, -40,

                side * 5, -32,

                G, 2
            );

            l(

                side * 11, -40,

                side * 5, -34,

                Y
            );

            l(

                side * 11, -27,

                side * 4, -22,

                G, 2
            );
        }

        /* Сердце регента */

        glow010(c, 0, -32, 13, energy);

        gem(0, -32, 7, 9, K);

        gem(0, -32, 6, 8, G);

        gem(0, -32, 5, 7, D);

        gem(0, -32, 4, 6, energy);

        gem(-1, -34, 2, 3, light);

        star(0, -33, 2, "#ffffff");

        /* Пояс */

        b(-11, -20, 22, 6, K);

        b(-10, -19, 20, 4, "#694033");

        b(-10, -19, 20, 1, G);

        gem(0, -17, 4, 4, Y);

        gem(0, -17, 2, 2, "#873945");

        /* Наплечники */

        for (const side of [-1, 1]) {

            const sx = side * 17;

            const sy = -39;

            disk(sx, sy, 9, K);

            disk(sx, sy, 8, armor);

            disk(sx, sy - 1, 6, rim);

            disk(sx, sy, 5, D);

            b(sx - 7, sy, 15, 5, armor);

            b(sx - 7, sy, 15, 1, G);

            b(sx - 6, sy + 1, 13, 1, Y);

            gem(sx, sy + 2, 3, 4, K);

            gem(sx, sy + 2, 2, 3, gold010);

            gem(sx, sy + 1, 1, 2, energy);

            polygon(

                [

                    sx - 4, sy - 5,

                    sx + side * 4, sy - 15,

                    sx + 4, sy - 5
                ],

                K
            );

            polygon(

                [

                    sx - 3, sy - 5,

                    sx + side * 4, sy - 13,

                    sx + 3, sy - 5
                ],

                G
            );

            l(

                sx - 2, sy - 6,

                sx + side * 4, sy - 12,

                Y
            );

            /* Руки */

            b(sx - 4, -34, 9, 17, K);

            b(sx - 3, -33, 7, 15, armor);

            b(sx - 3, -32, 2, 12, rim);

            for (let j = 0; j < 3; j++) {

                b(

                    sx - 4,

                    -31 + j * 4,

                    9, 1,

                    D
                );
            }

            b(sx - 5, -23, 11, 7, K);

            b(sx - 4, -22, 9, 5, armor);

            b(sx - 4, -22, 9, 1, G);
        }

        /* Голова */

        b(-10, -56, 20, 17, K);

        b(-8, -58, 16, 4, K);

        b(-9, -54, 18, 14, armor);

        b(-7, -56, 14, 5, rim);

        b(-8, -53, 3, 12, rim);

        b(6, -53, 3, 12, D);

        b(-8, -51, 16, 6, K);

        glow010(c, 0, -48, 10, energy);

        b(-7, -49, 14, 2, energy);

        b(-5, -49, 10, 1, light);

        b(-1, -50, 2, 4, "#ffffff");

        b(-7, -45, 14, 5, darkMetal010);

        for (let i = 0; i < 5; i++) {

            b(

                -6 + i * 3,

                -44,

                1, 4,

                K
            );
        }

        b(-1, -54, 2, 13, G);

        b(-1, -54, 1, 8, Y);

        /* Королевская корона */

        b(-12, -60, 24, 6, K);

        b(-11, -59, 22, 4, G);

        b(-10, -59, 20, 1, Y);

        for (let i = 0; i < 5; i++) {

            const xx = -10 + i * 5;

            let height =

                i === 2 ? 10 :

                i % 2 ? 5 : 8;

            if (phase && i === 3) {

                height = 3;
            }

            const offset =

                phase && i !== 2

                    ? Math.sin(t * 4 + i) * 2

                    : 0;

            polygon(

                [

                    xx - 3, -58,

                    xx, -58 - height + offset,

                    xx + 3, -58
                ],

                K
            );

            polygon(

                [

                    xx - 2, -58,

                    xx, -57 - height + offset,

                    xx + 2, -58
                ],

                G
            );

            l(

                xx - 1, -59,

                xx, -57 - height + offset,

                Y
            );
        }

        gem(0, -58, 3, 4, K);

        gem(0, -58, 2, 3, energy);

        gem(0, -59, 1, 1, light);

        /* Огромный королевский меч */

        c.save();

        c.translate(19, -21);

        c.rotate(

            -.17 +

            Math.sin(t * 2) * .065 +

            (warning ? -.42 : 0)
        );

        b(-2, -5, 5, 18, K);

        b(-1, -4, 3, 16, "#77433a");

        for (let i = 0; i < 4; i++) {

            b(-1, i * 3, 3, 1, G);
        }

        gem(0, 13, 4, 5, K);

        gem(0, 13, 3, 4, G);

        gem(0, 13, 1, 2, energy);

        b(-10, -6, 21, 5, K);

        b(-9, -5, 19, 3, G);

        b(-8, -5, 17, 1, Y);

        gem(-9, -4, 3, 4, Y);

        gem(9, -4, 3, 4, Y);

        polygon(

            [

                -6, -6,

                -6, -39,

                0, -50,

                6, -39,

                6, -6
            ],

            K
        );

        polygon(

            [

                -5, -7,

                -5, -38,

                0, -48,

                5, -38,

                5, -7
            ],

            "#788dab"
        );

        polygon(

            [

                -4, -8,

                -4, -38,

                0, -46,

                0, -8
            ],

            "#c2dce9"
        );

        l(-4, -37, 0, -46, "#edfaff");

        b(-4, -37, 1, 29, "#e0f5ff");

        b(0, -41, 2, 32, D);

        b(0, -39, 1, 29, energy);

        for (let i = 0; i < 4; i++) {

            gem(

                0, -13 - i * 6,

                2, 3,

                energy
            );
        }

        if (warning || phase) {

            glow010(c, 0, -30, 16, energy);

            b(0, -37, 1, 25, light);
        }

        c.restore();

        /* Трещины второй фазы */

        if (phase) {

            for (const side of [-1, 1]) {

                l(

                    side * 7, -38,

                    side * 9, -34,

                    energy
                );

                l(

                    side * 9, -34,

                    side * 6, -30,

                    energy
                );

                l(

                    side * 6, -30,

                    side * 10, -26,

                    light
                );
            }

            for (let i = 0; i < 13; i++) {

                const f =

                    (t * .48 + i * .137) % 1;

                const xx =

                    Math.sin(i * 4 + t) *

                    (17 + i % 8);

                const yy = -5 - f * 55;

                b(

                    xx,

                    yy,

                    1,

                    i % 3 === 0 ? 3 : 1,

                    i % 2 === 0

                        ? energy

                        : "#ffb45d"
                );
            }
        }

        if (hurtFlash) {

            c.save();

            c.globalAlpha *= .3;

            gem(0, -33, 13, 23, "#ffffff");

            c.restore();
        }

    } finally {

        c.restore();
    }
}

drawRegent05 = function(e, x, y, ...args) {

    const id = Number(

        e?.bossID06 ??

        (typeof biome !== "undefined" ? biome : 0)
    );

    if (

        id !== 0 ||

        !Number.isFinite(x) ||

        !Number.isFinite(y)

    ) {

        return old010.regent.call(

            this, e, x, y, ...args
        );
    }

    return drawBlindRegent010(

        e, x, y
    );
};

/* =========================================================
   INDEPENDENT ROOM REWARDS
   ========================================================= */

function canReward010() {

    if (!castleMode08()) return false;

    if (!roomCleared) return false;

    if (hall08 === bossHall08()) return false;

    const data = hallData08();

    if (!data) return false;

    return !data.reward;
}

function rewardPool010(data, count) {

    const key = hallKey08();

    const random010 = generator(

        hash(

            worldSeed07 +

            ":independent-reward-010:" +

            key
        )
    );

    const pool = Array.from(

        new Set(

            itemPool().filter(

                id =>

                    Number.isInteger(id) &&

                    id >= 0 &&

                    id < ITEMS.length
            )
        )
    );

    const result = [];

    const stored = Array.isArray(data.choices)

        ? data.choices

        : [];

    for (const id of stored) {

        if (result.length >= count) break;

        if (!pool.includes(id)) continue;

        if (result.includes(id)) continue;

        result.push(id);
    }

    const available = pool.filter(

        id => !result.includes(id)
    );

    while (

        result.length < count &&

        available.length > 0

    ) {

        const index = Math.floor(

            random010() * available.length
        );

        result.push(

            available.splice(index, 1)[0]
        );
    }

    data.choices = result.slice();

    return result;
}

function escape010(text) {

    return String(text)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#39;");
}

function rewardCard010(id, index) {

    const item = ITEMS[id];

    const name = escape010(item[0]);

    const description = escape010(item[1]);

    const rawColor = String(item[2] || "");

    const color =

        /^#[0-9a-f]{6}$/i.test(rawColor)

            ? rawColor

            : "#bce7ff";

    return `

        <button
            class="reward010"
            style="--r010:${color}"
            onclick="takeHallReward08(${index})"
        >

            <span class="rewardNumber010">
                ${index + 1}
            </span>

            <div class="rewardIcon010">

                <canvas
                    width="32"
                    height="32"
                    data-reward010="${id}"
                ></canvas>

            </div>

            <strong>${name}</strong>

            <small>${description}</small>

        </button>
    `;
}

openReward08 = function() {

    if (!canReward010()) return;

    const key = hallKey08();

    const data = hallData08();

    const side = hall08 >= 100;

    const choices = rewardPool010(

        data,

        side ? 3 : 2
    );

    const money = side ? 38 : 18;

    rewardChoices08 = choices.slice();

    pendingReward010 = {

        key,

        region: region07,

        hall: hall08,

        choices: choices.slice(),

        money,

        claimed: false
    };

    commit08();

    menu(

        "НАСЛЕДИЕ ПАВШИХ",

        `

        <div class="rewardGrid010">

            ${choices.map(rewardCard010).join("")}

        </div>

        <div class="rewardActions010">

            <button onclick="takeHallReward08(-1)">

                ЗАБРАТЬ ${money} ЗОЛОТА

            </button>

            <button onclick="leaveReward010()">

                ПОЗЖЕ

            </button>

        </div>

        `,

        "hallReward08"
    );

    document.querySelectorAll(

        "canvas[data-reward010]"

    ).forEach(canvas => {

        drawRelic09(

            canvas,

            Number(canvas.dataset.reward010)
        );
    });
};

window.leaveReward010 = function() {

    pendingReward010 = null;

    commit08();

    resume();
};

window.takeHallReward08 = function(index) {

    const session = pendingReward010;

    if (!session) return;

    if (session.claimed) return;

    if (panel !== "hallReward08") return;

    if (!canReward010()) return;

    if (session.key !== hallKey08()) return;

    if (session.region !== region07) return;

    if (session.hall !== hall08) return;

    if (!Number.isInteger(index)) return;

    if (

        index < -1 ||

        index >= session.choices.length

    ) return;

    const data = hallData08();

    if (data.reward) return;

    const id = index >= 0

        ? session.choices[index]

        : -1;

    if (

        index >= 0 &&

        (!Number.isInteger(id) || !ITEMS[id])

    ) return;

    session.claimed = true;

    data.reward = true;

    data.rewardClaim010 = {

        type: index === -1 ? "gold" : "relic",

        id,

        amount: index === -1

            ? session.money

            : 0,

        hall: hall08,

        region: region07
    };

    try {

        if (index === -1) {

            currentGold += session.money;

        } else {

            giveItem(id);
        }

        pendingReward010 = null;

        rewardChoices08 = [];

        rewardNear08 = false;

        commit08(true);

        resume();

    } catch (error) {

        /*
           Не выдаём предмет второй раз автоматически,
           если предыдущий обработчик завершился
           с ошибкой после частичного изменения состояния.
        */

        console.error(

            "Reward processing error:",

            error
        );

        throw error;
    }
};

castleInteraction08 = function(...args) {

    const result = old010.interaction.apply(

        this, args
    );

    if (!castleMode08()) return result;

    if (!canReward010()) {

        rewardNear08 = false;

        return result;
    }

    const dx = player.x - worldW / 2;

    const dy = player.y - worldH / 2;

    if (dx * dx + dy * dy < 46 * 46) {

        rewardNear08 = true;

        nearDoor08 = null;
    }

    return result;
};

/*
   Устанавливаем независимую проверку
   вместо возможной общей проверки версии 0.9.
*/

try {

    if (typeof rewardAvailable08 === "function") {

        rewardAvailable08 = canReward010;
    }

} catch (error) {

    console.warn(

        "Reward condition is read-only.",

        error
    );
}

/* =========================================================
   TECHNIQUES
   ========================================================= */

const techniqueInfo010 = [

    ["Искра", "fireSword", "#ff8048"],

    ["Иней", "ice", "#82e7ff"],

    ["Разряд", "bolt", "#ffe47c"],

    ["Толчок", "push", "#a0dafa"],

    ["Тяжесть", "hammer", "#d1dfed"],

    ["Двойник", "echo", "#c48aff"],

    ["Ядовитый след", "poison", "#82df70"],

    ["Пепельная дуга", "flameArc", "#ff754c"],

    ["Цепь", "chain", "#ffe378"],

    ["Стальная воля", "shield", "#92c8eb"],

    ["Кольцо", "bladeRing", "#91e4ff"],

    ["Эхо удара", "doubleSlash", "#bd90ff"],

    ["Вихрь", "vortex", "#76d9ff"],

    ["Ледяной раскол", "iceBreak", "#87edff"],

    ["Жар", "heat", "#ff7545"],

    ["Разлом", "rift", "#c079ff"],

    ["Удар грома", "thunder", "#ffdc66"],

    ["Разрыв", "rupture", "#ff7592"],

    ["Ядовитая жатва", "harvest", "#75e68c"],

    ["Призрачное лезвие", "ghost", "#ce92ff"],

    ["Лунная защита", "moon", "#9dbaff"],

    ["Сокрушение", "crush", "#ffc87e"],

    ["Пламя суда", "judgment", "#ff7951"],

    ["Шторм", "storm", "#88d9ff"],

    ["Метеорит", "meteor", "#ff7445"],

    ["Пустота", "void", "#c473ff"],

    ["Казнь", "execution", "#ff5278"],

    ["Северный ветер", "north", "#a1f6ff"],

    ["Танец смерти", "dance", "#ef7fac"],

    ["Небесный суд", "heaven", "#ffdd84"]
];

function techniqueIcon010(id) {

    if (techniqueCache010.has(id)) {

        return techniqueCache010.get(id);
    }

    const info = techniqueInfo010[id];

    if (!info) return null;

    const [name, type, color] = info;

    const tile = document.createElement("canvas");

    tile.width = 32;

    tile.height = 32;

    const ctx = tile.getContext("2d");

    ctx.imageSmoothingEnabled = false;

    const {

        b, l, disk, gem, star, ring, polygon

    } = painter010(ctx);

    const K = "#0b1024";

    const W = "#f2faff";

    const S = "#7b91b2";

    const G = "#db9e50";

    const Y = "#ffe4a1";

    /* Подложка */

    b(3, 1, 26, 30, K);

    b(1, 3, 30, 26, K);

    b(3, 3, 26, 26, "#28324e");

    b(4, 4, 24, 24, "#141c35");

    b(5, 5, 22, 22, "#192342");

    glow010(ctx, 16, 16, 14, color);

    function sword(x1, y1, x2, y2, col) {

        l(x1, y1, x2, y2, K, 4);

        l(x1, y1, x2, y2, S, 3);

        l(x1, y1, x2, y2, col, 2);

        l(x1, y1, x2, y2, W);

        l(

            x1 - 2, y1 - 5,

            x1 + 5, y1 + 2,

            G, 2
        );

        gem(x1, y1, 2, 2, Y);
    }

    function lightning(x, y, col) {

        const path = [

            [x + 4, y - 9],

            [x - 3, y - 1],

            [x + 2, y],

            [x - 5, y + 10]
        ];

        for (let i = 0; i < path.length - 1; i++) {

            l(

                path[i][0],

                path[i][1],

                path[i + 1][0],

                path[i + 1][1],

                col,

                3
            );

            l(

                path[i][0],

                path[i][1],

                path[i + 1][0],

                path[i + 1][1],

                W
            );
        }
    }

    function flame(x, y) {

        polygon(

            [

                x - 6, y + 6,

                x - 8, y,

                x - 4, y - 5,

                x - 3, y,

                x + 2, y - 10,

                x + 3, y - 3,

                x + 7, y,

                x + 5, y + 6

            ],

            "#e74639"
        );

        gem(x, y + 2, 5, 7, color);

        gem(x, y + 3, 3, 4, "#ffcb65");

        gem(x, y + 3, 1, 3, "#fff1bb");
    }

    function snowflake(x, y, radius) {

        for (let i = 0; i < 6; i++) {

            const a = i * Math.PI / 3;

            const dx = Math.cos(a);

            const dy = Math.sin(a);

            const xx = x + dx * radius;

            const yy = y + dy * radius;

            l(x, y, xx, yy, color, 2);

            l(x, y, xx, yy, W);

            gem(xx, yy, 1, 2, color);
        }

        gem(x, y, 3, 4, W);
    }

    function shield(x, y) {

        polygon(

            [

                x - 8, y - 7,

                x, y - 10,

                x + 8, y - 7,

                x + 7, y + 3,

                x, y + 10,

                x - 7, y + 3

            ],

            G
        );

        polygon(

            [

                x - 6, y - 6,

                x, y - 8,

                x + 6, y - 6,

                x + 5, y + 2,

                x, y + 7,

                x - 5, y + 2

            ],

            "#375379"
        );

        b(x - 1, y - 6, 3, 12, color);

        b(x - 5, y - 2, 11, 3, color);

        b(x, y - 5, 1, 10, W);
    }

    function arcBlade(x, y, r, angle, length) {

        for (let i = 0; i <= 24; i++) {

            const f = i / 24;

            const a = angle + length * f;

            const w = Math.max(

                1,

                Math.round(

                    Math.sin(f * Math.PI) * 3
                )
            );

            b(

                x + Math.cos(a) * r,

                y + Math.sin(a) * r,

                w, w,

                color
            );

            b(

                x + Math.cos(a) * (r + 1),

                y + Math.sin(a) * (r + 1),

                1, 1,

                W
            );
        }
    }

    function hammer(x, y) {

        l(

            x - 7, y + 9,

            x + 5, y - 6,

            "#6f402f", 3
        );

        l(

            x - 7, y + 9,

            x + 5, y - 6,

            Y
        );

        polygon(

            [

                x - 4, y - 7,

                x + 1, y - 11,

                x + 10, y - 3,

                x + 5, y + 2

            ],

            S
        );

        l(

            x - 4, y - 7,

            x + 5, y + 2,

            W, 2
        );

        l(

            x, y - 8,

            x + 7, y - 2,

            color, 2
        );
    }

    switch (type) {

        case "fireSword":

            flame(15, 16);

            sword(8, 23, 23, 7, color);

            break;

        case "ice":

            gem(16, 16, 7, 11, color);

            gem(15, 15, 4, 8, "#baf7ff");

            gem(14, 13, 2, 5, W);

            star(23, 9, 2, W);

            break;

        case "bolt":

            lightning(16, 15, color);

            star(22, 7, 2, Y);

            break;

        case "push":

            for (let i = 0; i < 3; i++) {

                const x = 7 + i * 6;

                l(x, 9, x + 5, 16, color, 2);

                l(x + 5, 16, x, 23, W, 2);
            }

            break;

        case "hammer":

            hammer(16, 16);

            break;

        case "echo":

            ctx.globalAlpha = .5;

            sword(12, 24, 25, 10, color);

            ctx.globalAlpha = 1;

            sword(7, 21, 20, 7, color);

            break;

        case "poison":

            gem(16, 15, 6, 10, color);

            disk(16, 19, 6, "#65b950");

            disk(14, 16, 2, "#d9ff99");

            disk(23, 8, 2, color);

            disk(8, 20, 2, color);

            break;

        case "flameArc":

            flame(14, 15);

            arcBlade(15, 17, 9, -.8, 3.6);

            break;

        case "chain":

            lightning(11, 15, color);

            lightning(20, 15, color);

            b(11, 15, 10, 2, W);

            break;

        case "shield":

            shield(16, 16);

            break;

        case "bladeRing":

            ring(16, 16, 9, color);

            for (let i = 0; i < 8; i++) {

                const a = i * Math.PI / 4;

                gem(

                    16 + Math.cos(a) * 9,

                    16 + Math.sin(a) * 9,

                    2, 3,

                    W
                );
            }

            break;

        case "doubleSlash":

            arcBlade(12, 17, 8, -1.6, 2.8);

            arcBlade(18, 17, 8, -1.6, 2.8);

            break;

        case "vortex":

            for (let i = 0; i < 3; i++) {

                arcBlade(

                    16, 16,

                    4 + i * 3,

                    i * 1.2,

                    3.5
                );
            }

            break;

        case "iceBreak":

            for (let i = 0; i < 3; i++) {

                gem(

                    9 + i * 7,

                    16 + (i % 2) * 4,

                    3,

                    i === 1 ? 9 : 6,

                    color
                );
            }

            l(16, 6, 12, 15, W, 2);

            l(12, 15, 19, 20, W, 2);

            break;

        case "heat":

            flame(16, 16);

            star(8, 8, 2, Y);

            star(24, 15, 2, Y);

            break;

        case "rift":

            gem(16, 16, 8, 11, color);

            gem(16, 16, 6, 9, "#17122e");

            gem(16, 16, 2, 7, "#dd98ff");

            star(16, 16, 3, W);

            break;

        case "thunder":

            hammer(15, 16);

            lightning(19, 15, color);

            break;

        case "rupture":

            l(8, 5, 16, 14, color, 3);

            l(16, 14, 11, 17, W, 2);

            l(11, 17, 22, 26, color, 3);

            l(23, 7, 15, 18, W);

            break;

        case "harvest":

            l(8, 25, 21, 8, Y, 2);

            arcBlade(15, 16, 10, 3.6, 2.8);

            disk(20, 22, 3, color);

            break;

        case "ghost":

            sword(7, 23, 23, 6, color);

            arcBlade(11, 16, 8, 1.2, 2.8);

            star(23, 20, 2, W);

            break;

        case "moon":

            shield(16, 16);

            disk(17, 14, 6, W);

            disk(20, 12, 5, "#375379");

            break;

        case "crush":

            hammer(16, 15);

            l(6, 25, 13, 22, color, 2);

            l(13, 22, 17, 26, W, 2);

            l(17, 26, 25, 22, color, 2);

            break;

        case "judgment":

            flame(16, 16);

            b(15, 5, 3, 21, W);

            b(9, 11, 15, 3, Y);

            break;

        case "storm":

            arcBlade(16, 16, 10, 0, 4.1);

            lightning(16, 15, color);

            break;

        case "meteor":

            l(8, 22, 22, 5, color, 4);

            l(11, 24, 25, 10, Y, 2);

            disk(12, 20, 7, "#b94938");

            disk(12, 20, 5, color);

            disk(11, 18, 3, Y);

            break;

        case "void":

            disk(16, 16, 10, color);

            disk(16, 16, 8, "#09091b");

            ring(16, 16, 6, "#663696");

            star(22, 9, 2, W);

            break;

        case "execution":

            sword(7, 24, 23, 7, color);

            sword(23, 24, 7, 7, color);

            gem(16, 17, 3, 5, "#ff3759");

            break;

        case "north":

            snowflake(15, 16, 8);

            arcBlade(16, 16, 10, 2.7, 3);

            break;

        case "dance":

            arcBlade(16, 16, 9, 0, 2.6);

            arcBlade(16, 16, 9, 3.2, 2.6);

            sword(10, 21, 21, 10, color);

            break;

        case "heaven":

            disk(16, 16, 8, "#b28142");

            b(14, 5, 5, 22, Y);

            b(7, 11, 19, 4, W);

            b(16, 6, 1, 20, W);

            star(16, 13, 5, "#ffffff");

            star(7, 7, 2, Y);

            star(25, 7, 2, Y);

            break;
    }

    /* Рамка */

    b(4, 2, 24, 1, "#8190b1");

    b(4, 29, 24, 1, "#40506e");

    b(2, 4, 1, 24, "#8394b6");

    b(29, 4, 1, 24, "#45516b");

    for (const x of [3, 27]) {

        for (const y of [3, 27]) {

            b(x - 1, y - 1, 4, 4, K);

            b(x, y, 2, 2, G);

            b(x, y, 1, 1, Y);
        }
    }

    const slot = Math.floor(id / 6);

    for (let i = 0; i <= slot; i++) {

        const xx =

            16 -

            slot * 2 +

            i * 4;

        b(xx, 28, 2, 2, color);
    }

    techniqueCache010.set(id, tile);

    return tile;
}

function paintTechnique010(canvas, id) {

    const image = techniqueIcon010(id);

    if (!image) return;

    canvas.width = 32;

    canvas.height = 32;

    const ctx = canvas.getContext("2d");

    ctx.imageSmoothingEnabled = false;

    ctx.drawImage(image, 0, 0);
}

function isLearned010(id) {

    if (Array.isArray(learned)) {

        return learned.includes(id);
    }

    if (learned instanceof Set) {

        return learned.has(id);
    }

    return false;
}

/* =========================================================
   TECHNIQUE CODEX
   ========================================================= */

window.techniqueCodex010 = function() {

    let html = "";

    let count = 0;

    for (let slot = 0; slot < 5; slot++) {

        html += `

            <div class="techSlot010">

                ЗВЕНО ${["I","II","III","IV","V"][slot]}

            </div>

            <div class="techGrid010">
        `;

        for (let i = 0; i < 6; i++) {

            const id = slot * 6 + i;

            const info = techniqueInfo010[id];

            const unlocked = isLearned010(id);

            const active =

                Array.isArray(equipped) &&

                equipped[slot] === id;

            if (unlocked) count++;

            html += `

                <div
                    class="
                        techCard010
                        ${unlocked ? "" : "techLocked010"}
                        ${active ? "techEquipped010" : ""}
                    "
                    style="--techColor010:${info[2]}"
                >

                    <canvas
                        width="32"
                        height="32"
                        data-tech010="${id}"
                    ></canvas>

                    <strong>

                        ${escape010(info[0])}

                    </strong>

                    <small>

                        ${active

                            ? "В КОМПЛЕКТЕ"

                            : unlocked

                                ? "ИЗУЧЕНО"

                                : "ЗАКРЫТО"
                        }

                    </small>

                </div>
            `;
        }

        html += "</div>";
    }

    menu(

        "КОДЕКС ТЕХНИК",

        `

        <div class="techCounter010">

            ИЗУЧЕНО ${count} / 30

        </div>

        <div class="techScroll010">

            ${html}

        </div>

        <div class="rewardActions010">

            <button onclick="openCombo010()">

                КОМБИНАЦИИ

            </button>

            <button onclick="closeCodex010()">

                ВЕРНУТЬСЯ

            </button>

        </div>

        `,

        "techCodex010"
    );

    document.querySelectorAll(

        "canvas[data-tech010]"

    ).forEach(canvas => {

        paintTechnique010(

            canvas,

            Number(canvas.dataset.tech010)
        );
    });
};

window.closeCodex010 = function() {

    resume();
};

window.openCombo010 = function() {

    comboMenu();
};

/* =========================================================
   EXISTING COMBO MENU ICONS
   ========================================================= */

function decorateCombo010() {

    const root = document.getElementById("window");

    if (!root || mode !== "menu") return;

    if (panel === "techCodex010") return;

    if (

        panel !== "combo" &&

        !/комбин|звено|техник/i.test(

            root.querySelector("h1,h2,h3")

                ?.textContent || ""
        )

    ) return;

    const walker = document.createTreeWalker(

        root,

        NodeFilter.SHOW_TEXT
    );

    const nodes = [];

    while (walker.nextNode()) {

        nodes.push(walker.currentNode);
    }

    for (const node of nodes) {

        const parent = node.parentElement;

        if (!parent) continue;

        if (parent.closest("canvas,style,script")) continue;

        if (parent.dataset.techDecorated010) continue;

        const value = node.textContent.trim();

        if (!value || value.length > 85) continue;

        let id = techniqueInfo010.findIndex(

            info =>

                value.toLowerCase() ===

                info[0].toLowerCase()
        );

        if (id < 0) {

            id = techniqueInfo010.findIndex(

                info => {

                    const text = info[0].toLowerCase();

                    const original = value.toLowerCase();

                    return (

                        original.startsWith(text + " —") ||

                        original.startsWith(text + " ·") ||

                        original.endsWith(" " + text)

                    );
                }
            );
        }

        if (id < 0) continue;

        const canvas = document.createElement("canvas");

        canvas.className = "techInline010";

        canvas.title = techniqueInfo010[id][0];

        paintTechnique010(canvas, id);

        parent.insertBefore(canvas, node);

        parent.dataset.techDecorated010 = "1";
    }

    if (

        panel === "combo" &&

        !root.querySelector("#codexLink010")

    ) {

        const button = document.createElement("button");

        button.id = "codexLink010";

        button.type = "button";

        button.textContent = "КОДЕКС ТЕХНИК";

        button.onclick = window.techniqueCodex010;

        root.appendChild(button);
    }
}

let decorationQueued010 = false;

const menuRoot010 = document.getElementById("window");

if (menuRoot010) {

    const observer = new MutationObserver(() => {

        if (decorationQueued010) return;

        decorationQueued010 = true;

        requestAnimationFrame(() => {

            decorationQueued010 = false;

            decorateCombo010();
        });
    });

    observer.observe(menuRoot010, {

        childList: true,

        subtree: true
    });
}

/* =========================================================
   SAVE MIGRATION
   ========================================================= */

const saveKeys010 = [

    "artsback_hollow_04",

    "artsback_between_worlds_08",

    "artsback_shattered_realm_07",

    "artsback_graphics_091",

    "artsback_graphics_095",

    "artsback_smooth_camera_09"
];

window.exportSave010 = function() {

    if (

        !home07 &&

        runType === "normal" &&

        !training

    ) {

        commit08();
    }

    const content = {

        format: "ARTSBACK_ABYSS_SAVE",

        version: 1,

        date: new Date().toISOString(),

        storage: {}
    };

    for (const key of saveKeys010) {

        const value = localStorage.getItem(key);

        if (value !== null) {

            content.storage[key] = value;
        }
    }

    const blob = new Blob(

        [JSON.stringify(content, null, 2)],

        {

            type: "application/json"
        }
    );

    const link = document.createElement("a");

    const url = URL.createObjectURL(blob);

    link.href = url;

    link.download = "Abyss-Knight-Save.json";

    link.click();

    setTimeout(

        () => URL.revokeObjectURL(url),

        30000
    );
};

function validSave010(key, value) {

    if (typeof value !== "string") return false;

    if (value.length > 8000000) return false;

    if (key === "artsback_smooth_camera_09") {

        return value === "0" || value === "1";
    }

    if (key === "artsback_graphics_095") {

        return /^[0-3]$/.test(value);
    }

    const data = JSON.parse(value);

    if (

        !data ||

        typeof data !== "object" ||

        Array.isArray(data)

    ) return false;

    if (key === "artsback_between_worlds_08") {

        return (

            data.version === 8 &&

            Number.isInteger(data.region) &&

            data.region >= 0 &&

            data.region <= 4 &&

            data.player &&

            typeof data.player === "object" &&

            Array.isArray(data.held) &&

            Array.isArray(data.learned) &&

            Array.isArray(data.equipped)
        );
    }

    if (key === "artsback_shattered_realm_07") {

        return data.version === 7;
    }

    if (key === "artsback_hollow_04") {

        return (

            Array.isArray(data.stats) &&

            data.stats.length === 4 &&

            Array.isArray(data.unlocked)
        );
    }

    return true;
}

window.importSave010 = function() {

    if (!home07) {

        alert(

            "Импорт доступен только из главного меню."
        );

        return;
    }

    const input = document.createElement("input");

    input.type = "file";

    input.accept = ".json,application/json";

    input.onchange = async () => {

        const file = input.files[0];

        if (!file) return;

        if (file.size > 12000000) {

            alert("Файл сохранения слишком большой.");

            return;
        }

        try {

            const data = JSON.parse(

                await file.text()
            );

            if (

                data.format !== "ARTSBACK_ABYSS_SAVE" ||

                data.version !== 1 ||

                !data.storage ||

                typeof data.storage !== "object"

            ) {

                throw new Error(

                    "Неизвестный формат сохранения."
                );
            }

            const entries = [];

            for (const key of saveKeys010) {

                if (

                    !Object.prototype.hasOwnProperty.call(

                        data.storage,

                        key
                    )

                ) continue;

                const value = data.storage[key];

                if (!validSave010(key, value)) {

                    throw new Error(

                        "Неверная структура: " + key
                    );
                }

                entries.push([key, value]);
            }

            if (!entries.length) {

                throw new Error(

                    "Нет данных для импорта."
                );
            }

            if (!confirm(

                "Заменить соответствующие сохранения?\n\n" +

                "Рекомендуется сначала экспортировать " +

                "текущий прогресс."

            )) return;

            const backup = new Map();

            for (const [key] of entries) {

                backup.set(

                    key,

                    localStorage.getItem(key)
                );
            }

            try {

                for (const [key, value] of entries) {

                    localStorage.setItem(key, value);
                }

            } catch (error) {

                for (const [key, value] of backup) {

                    if (value === null) {

                        localStorage.removeItem(key);

                    } else {

                        localStorage.setItem(key, value);
                    }
                }

                throw error;
            }

            alert(

                "Сохранение импортировано.\n" +

                "Игра будет перезапущена."
            );

            location.reload();

        } catch (error) {

            alert(

                "Ошибка импорта:\n" +

                error.message
            );
        }
    };

    input.click();
};

window.saveManager010 = function() {

    menu(

        "ХРАНИЛИЩЕ ПРОГРЕССА",

        `

        <div class="saveManager010">

            <div>

                <button onclick="exportSave010()">

                    ЭКСПОРТИРОВАТЬ СОХРАНЕНИЕ

                </button>

                <button
                    onclick="importSave010()"
                    ${home07 ? "" : "disabled"}
                >

                    ИМПОРТИРОВАТЬ СОХРАНЕНИЕ

                </button>

                <p>

                    Импорт доступен в главном меню.

                </p>

                <button onclick="closeSaveManager010()">

                    ВЕРНУТЬСЯ

                </button>

            </div>

        </div>

        `,

        "saveManager010",

        home07
    );
};

window.closeSaveManager010 = function() {

    if (home07) {

        mainMenu();

    } else {

        pauseMenu();
    }
};

/* =========================================================
   KEYBOARD
   ========================================================= */

window.addEventListener(

    "keydown",

    function(e) {

        if (

            e.target instanceof HTMLInputElement ||

            e.target instanceof HTMLTextAreaElement

        ) return;

        if (e.repeat || transition07) return;

        if (

            e.code === "F8" &&

            (

                mode === "play" ||

                panel === "main" ||

                panel === "pause"

            )

        ) {

            e.preventDefault();

            e.stopImmediatePropagation();

            window.saveManager010();

            return;
        }

        if (

            mode === "play" &&

            e.code === "KeyK"

        ) {

            e.preventDefault();

            e.stopImmediatePropagation();

            window.techniqueCodex010();

            return;
        }

        if (

            panel === "techCodex010" &&

            (

                e.code === "KeyK" ||

                e.code === "Escape"

            )

        ) {

            e.preventDefault();

            e.stopImmediatePropagation();

            window.closeCodex010();

            return;
        }

        if (

            panel === "saveManager010" &&

            e.code === "Escape"

        ) {

            e.preventDefault();

            e.stopImmediatePropagation();

            window.closeSaveManager010();

            return;
        }

        if (

            panel === "hallReward08" &&

            pendingReward010

        ) {

            const index = [

                "Digit1",

                "Digit2",

                "Digit3"

            ].indexOf(e.code);

            if (index >= 0) {

                e.preventDefault();

                e.stopImmediatePropagation();

                window.takeHallReward08(index);
            }
        }
    },

    true
);

/* =========================================================
   GAME UI
   ========================================================= */

const style010 = document.createElement("style");

style010.id = "artsback-desktop-010";

style010.textContent = `

#window canvas[data-tech010],
#window canvas[data-reward010],
#window canvas.techInline010 {

    position:static!important;

    inset:auto!important;

    display:inline-block!important;

    image-rendering:pixelated!important;

    background:transparent!important;

    border:none!important;

    pointer-events:none!important;

    max-width:none!important;

    max-height:none!important;

    transform:none!important;

    flex-shrink:0;
}

#window canvas.techInline010 {

    width:43px!important;

    height:43px!important;

    margin:0 10px 0 0!important;

    vertical-align:middle;
}

#window:has(.techScroll010) {

    width:min(1100px,95vw)!important;

    max-width:95vw!important;

    max-height:94vh!important;

    overflow:auto;
}

.techScroll010 {

    max-height:64vh;

    overflow:auto;

    padding:10px 15px;

    scrollbar-width:thin;

    scrollbar-color:#b48e57 #12192e;
}

.techCounter010 {

    text-align:center;

    color:#efcf8f;

    font-size:13px;

    letter-spacing:2px;

    padding:10px;
}

.techSlot010 {

    font-size:13px;

    font-weight:bold;

    letter-spacing:3px;

    color:#e6c38a;

    border-bottom:1px solid #4c5876;

    margin:18px 0 13px;

    padding:10px;
}

.techGrid010 {

    display:grid;

    grid-template-columns:

        repeat(6,minmax(0,1fr));

    gap:12px;
}

.techCard010 {

    position:relative;

    display:flex;

    flex-direction:column;

    align-items:center;

    justify-content:start;

    min-height:154px;

    padding:13px 5px;

    gap:9px;

    background:

        radial-gradient(

            ellipse at 50% 20%,

            #374363,

            #1b243d
        );

    border:2px solid #0d1429;

    box-shadow:

        inset 0 0 0 2px #4c5a79,

        0 4px #0e1427;

    text-align:center;

    transition:

        filter .15s,

        transform .15s;
}

.techCard010:hover {

    transform:translateY(-3px);

    filter:brightness(1.17);
}

#window .techCard010 canvas {

    width:68px!important;

    height:68px!important;
}

.techCard010 strong {

    font-size:12px;

    line-height:1.35;

    color:var(--techColor010);
}

.techCard010 small {

    margin-top:auto;

    font-size:9px;

    color:#9bcfaa;

    letter-spacing:.5px;
}

.techLocked010 {

    background:#171f35;
}

.techLocked010 canvas {

    filter:grayscale(.85) brightness(.55);
}

.techLocked010 strong {

    color:#8e9cba;
}

.techLocked010 small {

    color:#ae7f8c;
}

.techEquipped010 {

    outline:2px solid #f4c373;

    box-shadow:

        inset 0 0 0 2px #8b6745,

        0 0 20px #ffb95c25;
}

#codexLink010 {

    margin-top:15px!important;

    width:100%!important;
}

.rewardGrid010 {

    display:grid;

    grid-template-columns:

        repeat(auto-fit,minmax(min(185px,100%),1fr));

    gap:17px;

    padding:15px 5px;
}

#window button.reward010 {

    position:relative;

    display:flex!important;

    flex-direction:column;

    align-items:center;

    justify-content:flex-start;

    min-height:260px!important;

    padding:24px 15px!important;

    white-space:normal!important;

    background:

        radial-gradient(

            ellipse at 50% 25%,

            #374667,

            #1a213c

        )!important;

    border:3px solid #11182c!important;

    box-shadow:

        inset 0 0 0 2px var(--r010),

        0 5px #0a1226!important;

    animation:rewardReveal010 .28s ease-out;
}

#window button.reward010:hover {

    transform:translateY(-5px);

    filter:brightness(1.15);
}

.rewardIcon010 {

    width:100px;

    height:100px;

    display:grid;

    place-items:center;

    margin:8px 0 18px;

    background:#11182f;

    border:2px solid var(--r010);

    box-shadow:

        0 0 0 4px #10172b,

        0 0 0 5px #536382;
}

#window .rewardIcon010 canvas {

    width:82px!important;

    height:82px!important;

    animation:rewardFloat010 2.7s ease-in-out infinite;
}

.reward010 strong {

    color:var(--r010);

    font-size:16px;

    text-align:center;
}

.reward010 small {

    font-size:12px;

    color:#c1cde5;

    margin-top:14px;

    text-align:center;

    line-height:1.55;
}

.rewardNumber010 {

    position:absolute;

    right:10px;

    top:8px;

    color:#b5c1dc;

    font-size:12px;
}

.rewardActions010 {

    display:flex;

    justify-content:center;

    flex-wrap:wrap;

    gap:12px;

    padding:12px 0;
}

.rewardActions010 button {

    flex:1;

    min-width:145px;
}

.saveManager010 {

    padding:16px;

    background:#151e35;

    border:2px solid #475675;
}

.saveManager010 button {

    width:100%;

    margin:8px 0;
}

.saveManager010 p {

    font-size:12px;

    color:#97adcf;

    text-align:center;
}

@keyframes rewardReveal010 {

    from {

        opacity:0;

        transform:translateY(12px);
    }

    to {

        opacity:1;

        transform:translateY(0);
    }
}

@keyframes rewardFloat010 {

    0%,100% {

        translate:0 0;
    }

    50% {

        translate:0 -4px;
    }
}

@media(max-width:850px) {

    .techGrid010 {

        grid-template-columns:repeat(3,minmax(0,1fr));
    }
}

@media(max-width:500px) {

    .techGrid010 {

        grid-template-columns:repeat(2,minmax(0,1fr));
    }
}

@media(prefers-reduced-motion:reduce) {

    .reward010,

    .rewardIcon010 canvas {

        animation:none!important;
    }
}

`;

document.head.appendChild(style010);

/* =========================================================
   MAIN MENU
   ========================================================= */

mainMenu = function(...args) {

    const result = old010.main.apply(

        this, args
    );

    const subtitle = document.querySelector(

        ".subtitle06"
    );

    const version = document.querySelector(

        ".version06"
    );

    if (subtitle) {

        subtitle.textContent =

            "THE FALLEN SOVEREIGN";
    }

    if (version) {

        version.textContent =

            "ARTSBACK · 0.10";
    }

    return result;
};

/* =========================================================
   DEVELOPMENT DIAGNOSTICS
   ========================================================= */

window.artsBack010 = function() {

    return {

        version: "0.10",

        region: region07,

        inside: inside07,

        hall: castleMode08() ? hall08 : null,

        reward: castleMode08()

            ? {

                key: hallKey08(),

                cleared: roomCleared,

                claimed: !!hallData08().reward,

                available: canReward010(),

                near: rewardNear08
            }

            : null,

        rewardSession: pendingReward010,

        cachedTechniqueIcons: techniqueCache010.size,

        learnedTechniques: Array.isArray(learned)

            ? learned.length

            : 0
    };
};

console.info(

    "%c ABYSS KNIGHT 0.10 — THE FALLEN SOVEREIGN ",

    "background:#212946;color:#ffda87;padding:14px"
);

})();