"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const P = file => path.join(ROOT, file);

const exists = file => fs.existsSync(P(file));

const read = file => fs.readFileSync(P(file), "utf8");

function write(file, data) {
    fs.mkdirSync(path.dirname(P(file)), {
        recursive: true
    });

    fs.writeFileSync(P(file), data, "utf8");
}

function serialize(fn) {
    return "(" + fn.toString() + ")();\n";
}

function check(source, name) {
    new vm.Script(source, {
        filename: name
    });
}

function inject(source, regex, addition, label) {
    const match = regex.exec(source);

    if (!match) {
        throw new Error(
            "Не найдена точка подключения: " + label
        );
    }

    return (
        source.slice(0, match.index) +
        "\n" + addition + "\n" +
        source.slice(match.index)
    );
}

/* ======================================================
   ELECTRON LOCAL SERVER MANAGER
====================================================== */

function localServerManager015() {

    "use strict";

    const { ipcMain } = require("electron");

    const http015 = require("node:http");

    const path015 = require("node:path");

    const url015 = require("node:url");

    const fs015 = require("node:fs");

    let pending015 = null;

    let started015 = false;

    const expected015 = url015.pathToFileURL(
        path015.join(
            __dirname,
            "game",
            "index.html"
        )
    ).href;

    function checkHealth015() {

        return new Promise(resolve => {

            let completed = false;

            function finish(value) {

                if (completed) return;

                completed = true;

                resolve(value);
            }

            const request = http015.get(
                {
                    hostname: "127.0.0.1",
                    port: 8080,
                    path: "/health",
                    timeout: 650
                },

                response => {

                    let body = "";

                    response.setEncoding("utf8");

                    response.on("data", chunk => {

                        body += chunk;

                        if (body.length > 8192) {
                            request.destroy();
                            finish(false);
                        }
                    });

                    response.on("end", () => {

                        try {

                            const data = JSON.parse(body);

                            finish(
                                response.statusCode === 200 &&
                                data.online === true &&
                                typeof data.version === "string"
                            );

                        } catch {

                            finish(false);
                        }
                    });

                    response.on("error", () => {
                        finish(false);
                    });
                }
            );

            request.on("timeout", () => {
                request.destroy();
                finish(false);
            });

            request.on("error", () => {
                finish(false);
            });
        });
    }

    async function startServer015() {

        if (await checkHealth015()) {

            return {
                ok: true,
                existing: true,
                address: "ws://127.0.0.1:8080"
            };
        }

        const filename = path015.join(
            __dirname,
            "server",
            "server.cjs"
        );

        if (!fs015.existsSync(filename)) {

            throw new Error(
                "Файл локального сервера отсутствует."
            );
        }

        if (!started015) {

            const oldHost = process.env.HOST;
            const oldPort = process.env.PORT;

            try {

                process.env.HOST = "127.0.0.1";
                process.env.PORT = "8080";

                require(filename);

                started015 = true;

            } finally {

                if (oldHost === undefined) {
                    delete process.env.HOST;
                } else {
                    process.env.HOST = oldHost;
                }

                if (oldPort === undefined) {
                    delete process.env.PORT;
                } else {
                    process.env.PORT = oldPort;
                }
            }
        }

        for (let i = 0; i < 32; i++) {

            await new Promise(resolve => {
                setTimeout(resolve, 110);
            });

            if (await checkHealth015()) {

                return {
                    ok: true,
                    existing: false,
                    address: "ws://127.0.0.1:8080"
                };
            }
        }

        throw new Error(
            "Сервер не ответил. Проверь порт 8080."
        );
    }

    ipcMain.handle(
        "artsback:server:start",

        async event => {

            const frame = event.senderFrame;

            if (
                !frame ||
                frame !== event.sender.mainFrame ||
                frame.url !== expected015
            ) {

                return {
                    ok: false,
                    error: "Недопустимый источник запроса."
                };
            }

            try {

                if (!pending015) {

                    pending015 = startServer015()
                        .finally(() => {
                            pending015 = null;
                        });
                }

                return await pending015;

            } catch (error) {

                return {
                    ok: false,
                    error: error.message
                };
            }
        }
    );

    console.log(
        "[ARTSBACK] Local server manager ready."
    );
}

/* ======================================================
   PRELOAD
====================================================== */

function preload015() {

    "use strict";

    const {
        contextBridge,
        ipcRenderer
    } = require("electron");

    contextBridge.exposeInMainWorld(
        "ArtsBackHost",

        Object.freeze({

            startLocalServer() {

                return ipcRenderer.invoke(
                    "artsback:server:start"
                );
            }

        })
    );
}

/* ======================================================
   SERVER ABILITIES
====================================================== */

function serverAbilities015() {

    "use strict";

    let nextEffectId = 1;

    function getAbilities(p) {

        if (!p.ab015) {

            p.ab015 = {

                waveCD: 0,

                jumpCD: 0,

                rageCD: 0,

                rage: 0,

                jump: 0,

                jumpDuration: .78,

                jumpX: p.x,
                jumpY: p.y,

                originX: p.x,
                originY: p.y,

                requestedWave: false,
                requestedJump: false,
                requestedRage: false
            };
        }

        return p.ab015;
    }

    function getWorld(room) {

        if (!room.abilities015) {

            room.abilities015 = {

                projectiles: [],
                effects: []
            };
        }

        return room.abilities015;
    }

    function effect015(
        room,
        type,
        x,
        y,
        color,
        radius,
        duration
    ) {

        const world = getWorld(room);

        if (world.effects.length >= 60) {
            world.effects.shift();
        }

        world.effects.push({

            id: nextEffectId++,

            type,
            x,
            y,
            color,
            radius,

            life: duration,

            duration
        });
    }

    function clamp015(value, min, max) {

        return Math.max(
            min,
            Math.min(max, value)
        );
    }

    function deal015(
        room,
        attacker,
        target,
        amount
    ) {

        if (target.hp <= 0) return;

        if (room.mode === "coop") {

            target.hp = Math.max(
                0,
                target.hp - amount
            );

            target.hit = .13;

            return;
        }

        if (getAbilities(target).jump > 0) {
            return;
        }

        damage(
            room,
            target,
            amount,
            attacker
        );
    }

    function targets015(room, attacker) {

        if (room.mode === "coop") {

            return room.boss
                ? [room.boss]
                : [];
        }

        return room.players.filter(
            p => p.id !== attacker.id
        );
    }

    function wave015(room, p) {

        const a = getAbilities(p);

        if (
            a.waveCD > 0 ||
            a.jump > 0 ||
            p.stamina < 22 ||
            p.stun > 0 ||
            p.dash > 0 ||
            p.parry > 0 ||
            p.hp <= 0
        ) return;

        a.waveCD = 3.8;

        p.stamina -= 22;

        const angle = p.angle;

        const world = getWorld(room);

        world.projectiles.push({

            id: nextEffectId++,

            owner: p.id,

            x: p.x + Math.cos(angle) * 18,

            y: p.y + Math.sin(angle) * 18,

            vx: Math.cos(angle) * 310,

            vy: Math.sin(angle) * 310,

            angle,

            radius: 11,

            life: 1.6,

            color: p.id === 0
                ? "#68d9ff"
                : "#ff9462"
        });

        effect015(
            room,
            "cast",
            p.x,
            p.y,
            "#b6e7ff",
            29,
            .25
        );
    }

    function jump015(room, p) {

        const a = getAbilities(p);

        if (
            a.jumpCD > 0 ||
            a.jump > 0 ||
            p.stun > 0 ||
            p.dash > 0 ||
            p.parry > 0 ||
            p.stamina < 30 ||
            p.hp <= 0
        ) return;

        p.stamina -= 30;

        a.jumpCD = 8.5;

        a.jump = a.jumpDuration;

        a.originX = p.x;
        a.originY = p.y;

        a.jumpX = clamp015(
            p.x + Math.cos(p.angle) * 125,
            38,
            602
        );

        a.jumpY = clamp015(
            p.y + Math.sin(p.angle) * 125,
            72,
            323
        );

        p.inv = Math.max(
            p.inv,
            a.jumpDuration + .12
        );

        effect015(
            room,
            "takeoff",
            p.x,
            p.y,
            "#edcc8a",
            32,
            .33
        );
    }

    function rage015(room, p) {

        const a = getAbilities(p);

        if (
            a.rageCD > 0 ||
            a.jump > 0 ||
            p.hp <= 0 ||
            p.stun > 0
        ) return;

        a.rage = 5;

        a.rageCD = 30;

        p.stamina = 100;

        a.waveCD = 0;

        effect015(
            room,
            "rage",
            p.x,
            p.y,
            "#ff632e",
            72,
            .62
        );
    }

    function updateAbilities015(room, dt) {

        const world = getWorld(room);

        if (room.state !== "playing") {

            world.projectiles.length = 0;
            world.effects.length = 0;

            return;
        }

        for (const p of room.players) {

            const a = getAbilities(p);

            a.waveCD = Math.max(
                0,
                a.waveCD - dt
            );

            a.jumpCD = Math.max(
                0,
                a.jumpCD - dt
            );

            a.rageCD = Math.max(
                0,
                a.rageCD - dt
            );

            a.rage = Math.max(
                0,
                a.rage - dt
            );

            if (p.hp <= 0) {

                a.jump = 0;

                a.requestedWave = false;
                a.requestedJump = false;
                a.requestedRage = false;

                continue;
            }

            if (a.requestedRage) {
                rage015(room, p);
            }

            if (a.requestedJump) {
                jump015(room, p);
            }

            if (a.requestedWave) {
                wave015(room, p);
            }

            a.requestedWave = false;
            a.requestedJump = false;
            a.requestedRage = false;

            if (a.rage > 0) {

                p.stamina = Math.min(
                    100,
                    p.stamina + dt * 22
                );

                p.cd = Math.max(
                    0,
                    p.cd - dt * .5
                );
            }

            if (a.jump > 0) {

                a.jump = Math.max(
                    0,
                    a.jump - dt
                );

                const progress =
                    1 - a.jump / a.jumpDuration;

                p.x = a.originX +
                    (a.jumpX - a.originX) *
                    progress;

                p.y = a.originY +
                    (a.jumpY - a.originY) *
                    progress;

                p.requestAttack = false;
                p.requestDash = false;
                p.requestParry = false;

                p.inv = Math.max(
                    p.inv,
                    .14
                );

                if (a.jump <= 0) {

                    p.x = a.jumpX;
                    p.y = a.jumpY;

                    effect015(
                        room,
                        "impact",
                        p.x,
                        p.y,
                        "#ffe0a0",
                        59,
                        .56
                    );

                    for (
                        const target of
                        targets015(room, p)
                    ) {

                        if (
                            Math.hypot(
                                target.x - p.x,
                                target.y - p.y
                            ) <= 59
                        ) {

                            deal015(
                                room,

                                p,

                                target,

                                room.mode === "coop"
                                    ? 17
                                    : 2
                            );
                        }
                    }
                }
            }
        }

        for (const shot of world.projectiles) {

            shot.life -= dt;

            shot.x += shot.vx * dt;
            shot.y += shot.vy * dt;

            const owner = room.players.find(
                p => p.id === shot.owner
            );

            if (!owner || owner.hp <= 0) {

                shot.life = 0;
                continue;
            }

            if (
                shot.x < 30 ||
                shot.x > 610 ||
                shot.y < 60 ||
                shot.y > 332
            ) {

                shot.life = 0;

                effect015(
                    room,
                    "spark",
                    shot.x,
                    shot.y,
                    shot.color,
                    21,
                    .26
                );

                continue;
            }

            for (
                const target of
                targets015(room, owner)
            ) {

                if (target.hp <= 0) continue;

                if (
                    room.mode !== "coop" &&
                    getAbilities(target).jump > 0
                ) continue;

                const radius =
                    room.mode === "coop"
                        ? 31
                        : 20;

                if (
                    Math.hypot(
                        target.x - shot.x,
                        target.y - shot.y
                    ) < radius
                ) {

                    deal015(
                        room,

                        owner,

                        target,

                        room.mode === "coop"
                            ? 10
                            : 2
                    );

                    shot.life = 0;

                    effect015(
                        room,
                        "spark",
                        shot.x,
                        shot.y,
                        shot.color,
                        34,
                        .34
                    );

                    break;
                }
            }
        }

        world.projectiles =
            world.projectiles.filter(
                shot => shot.life > 0
            );

        for (const effect of world.effects) {

            effect.life -= dt;
        }

        world.effects = world.effects.filter(
            effect => effect.life > 0
        );
    }

    function snapshot015(room) {

        const world = getWorld(room);

        return {

            players: room.players.map(p => {

                const a = getAbilities(p);

                return {

                    id: p.id,

                    waveCD: a.waveCD,

                    jumpCD: a.jumpCD,

                    rageCD: a.rageCD,

                    rage: a.rage,

                    jump: a.jump,

                    jumpDuration: a.jumpDuration,

                    jumpX: a.jumpX,

                    jumpY: a.jumpY
                };
            }),

            projectiles: world.projectiles,

            effects: world.effects
        };
    }

    wss.on("connection", socket => {

        let lastAbility015 = 0;

        socket.on("message", raw => {

            try {

                const packet = JSON.parse(
                    raw.toString()
                );

                if (packet.t !== "ability015") {
                    return;
                }

                const now = Date.now();

                if (now - lastAbility015 < 55) {
                    return;
                }

                lastAbility015 = now;

                const room = socket.room;

                if (
                    !room ||
                    room.state !== "playing"
                ) return;

                const p = room.players.find(
                    player =>
                        player.id === socket.playerId
                );

                if (!p || p.hp <= 0) return;

                const a = getAbilities(p);

                switch (packet.ability) {

                    case "wave":
                        a.requestedWave = true;
                        break;

                    case "jump":
                        a.requestedJump = true;
                        break;

                    case "rage":
                        a.requestedRage = true;
                        break;
                }

            } catch {}
        });
    });

    UpdateAbilities015 = updateAbilities015;

    SnapshotAbilities015 = snapshot015;

    console.log(
        "[ARTSBACK] Server abilities 0.15 ready."
    );
}

/* ======================================================
   CLIENT AUTOMATIC SERVER START
====================================================== */

function autoHostClient015() {

    "use strict";

    if (!embedded) return;

    if (!window.ArtsBackHost) return;

    let busy = false;

    let replay = false;

    async function requestStart(event) {

        if (replay) return;

        const address =
            $("address").value.trim();

        if (
            !/^ws:\/\/(?:127\.0\.0\.1|localhost):8080\/?$/i
                .test(address)
        ) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        if (busy) return;

        busy = true;

        const button = event.currentTarget;

        const oldText = button.textContent;

        button.disabled = true;

        button.textContent =
            "СОЗДАНИЕ МИРА...";

        try {

            const result =
                await window.ArtsBackHost
                    .startLocalServer();

            if (!result || !result.ok) {

                throw new Error(
                    result?.error ||
                    "Локальный сервер недоступен."
                );
            }

            $("address").value =
                result.address;

            button.disabled = false;

            replay = true;

            button.click();

        } catch (error) {

            $("message").textContent =
                error.message;

        } finally {

            replay = false;

            busy = false;

            button.disabled = false;

            button.textContent = oldText;
        }
    }

    $("coop").addEventListener(
        "click",
        requestStart,
        true
    );

    $("pvp").addEventListener(
        "click",
        requestStart,
        true
    );

    window.abHost015 = () => ({
        automatic: true,
        busy
    });
}

/* ======================================================
   CLIENT ABILITIES AND ECLIPSE VFX
====================================================== */

function clientAbilities015() {

    "use strict";

    const TAU015 = Math.PI * 2;

    function active015() {

        return Boolean(
            online &&
            socket &&
            socket.readyState === WebSocket.OPEN &&
            state &&
            state.state === "playing"
        );
    }

    function cast015(ability) {

        if (!active015()) return;

        socket.send(JSON.stringify({
            t: "ability015",
            ability
        }));
    }

    const battle015 = $("battle");

    battle015.addEventListener(
        "contextmenu",

        event => {

            if (online) {
                event.preventDefault();
            }
        }
    );

    battle015.addEventListener(
        "mousedown",

        event => {

            if (
                event.button === 2 &&
                active015()
            ) {

                event.preventDefault();

                cast015("wave");
            }
        },

        true
    );

    window.addEventListener(
        "keydown",

        event => {

            if (
                !active015() ||
                event.repeat
            ) return;

            if (
                event.composedPath().some(
                    element =>
                        element?.tagName === "INPUT"
                )
            ) return;

            if (event.code === "Space") {

                event.preventDefault();

                cast015("jump");
            }

            if (event.code === "KeyR") {

                event.preventDefault();

                cast015("rage");
            }
        },

        true
    );

    function abilitiesFor015(id) {

        return state?.abilities015
            ?.players?.find(
                a => a.id === id
            );
    }

    function circle015(
        x,
        y,
        radius,
        color,
        width = 1
    ) {

        c.strokeStyle = color;

        c.lineWidth = width;

        c.beginPath();

        c.arc(
            x,
            y,
            Math.max(.1, radius),
            0,
            TAU015
        );

        c.stroke();
    }

    function light015(
        x,
        y,
        radius,
        color,
        alpha
    ) {

        c.save();

        c.globalCompositeOperation = "lighter";

        c.globalAlpha *= alpha;

        const gradient =
            c.createRadialGradient(
                x, y, 0,
                x, y, radius
            );

        gradient.addColorStop(0, color);

        gradient.addColorStop(
            1,
            color + "00"
        );

        c.fillStyle = gradient;

        c.fillRect(
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        );

        c.restore();
    }

    function seal015(
        x,
        y,
        radius,
        t,
        color
    ) {

        c.save();

        c.translate(x, y);

        c.rotate(t * .7);

        c.globalAlpha *= .83;

        circle015(
            0, 0,
            radius,
            color,
            1
        );

        circle015(
            0, 0,
            radius - 5,
            color,
            .7
        );

        for (let i = 0; i < 12; i++) {

            const angle =
                i / 12 * TAU015;

            c.save();

            c.rotate(angle);

            c.fillStyle = color;

            c.fillRect(
                radius - 4,
                -1,
                4,
                2
            );

            c.restore();
        }

        for (let i = 0; i < 3; i++) {

            c.rotate(
                Math.PI / 3
            );

            c.strokeStyle = color;

            c.lineWidth = .7;

            c.beginPath();

            for (let j = 0; j < 3; j++) {

                const angle =
                    j / 3 * TAU015;

                const px =
                    Math.cos(angle) *
                    (radius - 8);

                const py =
                    Math.sin(angle) *
                    (radius - 8);

                if (j === 0) {
                    c.moveTo(px, py);
                } else {
                    c.lineTo(px, py);
                }
            }

            c.closePath();

            c.stroke();
        }

        c.restore();
    }

    function drawProjectile015(shot) {

        c.save();

        c.translate(
            shot.x,
            shot.y - 9
        );

        c.rotate(shot.angle);

        c.globalCompositeOperation =
            "lighter";

        light015(
            0,
            0,
            34,
            shot.color,
            .4
        );

        for (let j = 0; j < 6; j++) {

            c.globalAlpha =
                1 - j / 6;

            c.lineWidth =
                j === 0 ? 2 : 1.5;

            c.strokeStyle =
                j === 0
                    ? "#e6fbff"
                    : shot.color;

            c.beginPath();

            c.arc(
                -10 - j * 3,
                0,
                16,
                -1.17,
                1.17
            );

            c.stroke();
        }

        c.restore();
    }

    function drawEffect015(effect) {

        const progress =
            1 - effect.life / effect.duration;

        const amount =
            effect.type === "impact"
                ? 42
                : 22;

        c.save();

        c.globalCompositeOperation =
            "lighter";

        c.globalAlpha =
            Math.max(
                0,
                1 - progress
            );

        const radius =
            effect.radius *
            Math.pow(progress, .65);

        circle015(
            effect.x,
            effect.y,
            radius,
            effect.color,
            2
        );

        circle015(
            effect.x,
            effect.y,
            radius * .78,
            "#fff0bc",
            1
        );

        light015(
            effect.x,
            effect.y,
            effect.radius,
            effect.color,
            .3
        );

        for (let i = 0; i < amount; i++) {

            const angle =
                i * 2.399963 +
                effect.id * .291;

            const variation =
                .45 +
                ((i * 37) % 100) / 100;

            const distance =
                radius * variation;

            const x =
                effect.x +
                Math.cos(angle) * distance;

            const y =
                effect.y +
                Math.sin(angle) * distance -
                Math.sin(progress * Math.PI) *
                (7 + i % 19);

            c.fillStyle =
                i % 3 === 0
                    ? "#fff2c3"
                    : effect.color;

            const size =
                i % 4 === 0
                    ? 2
                    : 1;

            c.fillRect(
                Math.round(x),
                Math.round(y),
                size,
                size
            );
        }

        c.restore();
    }

    function drawWorld015(t) {

        const data = state?.abilities015;

        if (!data) return;

        for (const p of state.players) {

            const a = abilitiesFor015(p.id);

            if (!a || p.hp <= 0) continue;

            if (a.jump > 0) {

                c.save();

                c.globalAlpha = .65;

                seal015(
                    a.jumpX,
                    a.jumpY,
                    59,
                    t * 2,
                    "#ffd086"
                );

                c.restore();

                light015(
                    a.jumpX,
                    a.jumpY,
                    72,
                    "#ffad51",
                    .15
                );

                c.fillStyle = "#04091399";

                c.beginPath();

                c.ellipse(
                    p.x,
                    p.y,
                    10,
                    4,
                    0,
                    0,
                    TAU015
                );

                c.fill();
            }

            if (a.rage > 0) {

                light015(
                    p.x,
                    p.y - 15,
                    42,
                    "#ff481f",
                    .41
                );

                for (let i = 0; i < 12; i++) {

                    const phase =
                        (t * 1.4 + i * .183) % 1;

                    const x =
                        p.x +
                        Math.sin(
                            i * 3.34 + t
                        ) * 13;

                    const y =
                        p.y - phase * 42;

                    c.fillStyle =
                        i % 2
                            ? "#ff7a29"
                            : "#ffdb71";

                    c.fillRect(
                        Math.round(x),
                        Math.round(y),
                        1,
                        2
                    );
                }
            }
        }

        for (const shot of data.projectiles) {
            drawProjectile015(shot);
        }

        for (const effect of data.effects) {
            drawEffect015(effect);
        }
    }

    function playerHeight015(id) {

        const a = abilitiesFor015(id);

        if (!a || a.jump <= 0) {
            return 0;
        }

        const f =
            1 - a.jump / a.jumpDuration;

        return Math.sin(
            f * Math.PI
        ) * 57;
    }

    function drawHUD015() {

        const a = abilitiesFor015(myId);

        if (!a) return;

        const skills = [

            {
                name: "ПКМ",
                cd: a.waveCD,
                max: 3.8,
                color: "#76d7ff"
            },

            {
                name: "SPACE",
                cd: a.jumpCD,
                max: 8.5,
                color: "#ffda8c"
            },

            {
                name: "R",
                cd: a.rageCD,
                max: 30,
                color: "#ff774c"
            }
        ];

        c.save();

        c.textAlign = "center";

        c.textBaseline = "middle";

        c.font = "bold 8px monospace";

        for (let i = 0; i < skills.length; i++) {

            const skill = skills[i];

            const x = 247 + i * 50;

            const y = 337;

            c.fillStyle = "#09101ddd";

            c.fillRect(
                x,
                y,
                46,
                20
            );

            c.strokeStyle =
                skill.cd <= 0
                    ? skill.color
                    : "#45516a";

            c.strokeRect(
                x + .5,
                y + .5,
                45,
                19
            );

            const progress =
                1 - skill.cd / skill.max;

            c.fillStyle = skill.color;

            c.fillRect(
                x + 2,
                y + 17,
                42 * Math.max(
                    0,
                    Math.min(1, progress)
                ),
                2
            );

            c.fillStyle =
                skill.cd <= 0
                    ? skill.color
                    : "#bac4d3";

            c.fillText(
                skill.cd <= 0
                    ? skill.name
                    : skill.cd.toFixed(1),

                x + 23,
                y + 9
            );
        }

        c.restore();
    }

    window.ArtsBackAbilities015 = {

        drawWorld: drawWorld015,

        drawHUD: drawHUD015,

        height: playerHeight015,

        report() {

            return {

                active: active015(),

                player:
                    abilitiesFor015(myId) ||
                    null,

                synchronized:
                    Boolean(state?.abilities015),

                projectiles:
                    state?.abilities015
                        ?.projectiles?.length || 0
            };
        }
    };

    window.abAbilities015 = () =>
        window.ArtsBackAbilities015.report();
}

/* ======================================================
   INSTALLATION
====================================================== */

const targets = [

    "main.cjs",

    "preload015.cjs",

    "server/server.cjs",

    "multiplayer/client/NetworkClient.js",

    "package.json",

    "game/index.html",

    "game/build.json"
];

const previous = new Map();

try {

    console.log("");
    console.log("========================================");
    console.log("          ARTSBACK ENGINE");
    console.log("       ABYSS KNIGHT 0.15");
    console.log("       SOULBOUND ALPHA 1");
    console.log("========================================");
    console.log("");

    for (const file of [

        "main.cjs",

        "server/server.cjs",

        "multiplayer/client/NetworkClient.js",

        "tools/build.cjs",

        "package.json"

    ]) {

        if (!exists(file)) {

            throw new Error(
                "Отсутствует файл: " + file
            );
        }
    }

    let main = read("main.cjs");

    let server = read("server/server.cjs");

    let client = read(
        "multiplayer/client/NetworkClient.js"
    );

    const pkg = JSON.parse(
        read("package.json")
    );

    if (
        main.includes("localServerManager015") ||
        client.includes("clientAbilities015") ||
        server.includes("serverAbilities015")
    ) {

        throw new Error(
            "Обновление 0.15 уже установлено."
        );
    }

    if (
        /preload\s*:/.test(main)
    ) {

        throw new Error(
            "Обнаружен существующий preload. " +
            "Нужно объединить его с preload015."
        );
    }

    for (const file of targets) {

        previous.set(
            file,
            exists(file)
                ? read(file)
                : null
        );

        if (exists(file)) {

            const backup =
                "backups/before-015/" +
                file;

            if (!exists(backup)) {
                write(backup, read(file));
            }
        }
    }

    console.log("[OK] Backup created");

    /* ELECTRON */

    const prefsPattern =
        /webPreferences\s*:\s*\{/;

    if (!prefsPattern.test(main)) {

        throw new Error(
            "Не найден webPreferences."
        );
    }

    main = main.replace(
        prefsPattern,

        match => match + `

            preload: require("node:path").join(
                __dirname,
                "preload015.cjs"
            ),

        `
    );

    main += "\n;\n" +
        serialize(localServerManager015);

    console.log("[OK] Automatic server host");

    /* SERVER */

    const updatePattern =
        /function\s+updateRoom\s*\(\s*room\s*,\s*dt\s*\)\s*\{/;

    if (!updatePattern.test(server)) {

        throw new Error(
            "Не найден updateRoom(room,dt)."
        );
    }

    server = server.replace(
        updatePattern,

        match => match + `

            if (UpdateAbilities015) {
                UpdateAbilities015(room, dt);
            }

        `
    );

    const statePattern =
        /\bt\s*:\s*["']state["']\s*,/;

    if (!statePattern.test(server)) {

        throw new Error(
            "Не найден сетевой snapshot."
        );
    }

    server = server.replace(
        statePattern,

        match => match + `

            abilities015:
                SnapshotAbilities015
                    ? SnapshotAbilities015(room)
                    : null,

        `
    );

    const playerUpdatePattern =
        /function\s+updatePlayer\s*\(\s*room\s*,\s*p\s*,\s*dt\s*\)\s*\{/;

    if (!playerUpdatePattern.test(server)) {

        throw new Error(
            "Не найден updatePlayer(room,p,dt)."
        );
    }

    server = server.replace(
        playerUpdatePattern,

        match => match + `

            if (p.ab015?.jump > 0) {

                p.requestAttack = false;
                p.requestDash = false;
                p.requestParry = false;

                return;
            }

        `
    );

    server = inject(
        server,

        /(?:const|let)\s+wss\s*=\s*new\s+WebSocketServer/,

        `
        let UpdateAbilities015 = null;
        let SnapshotAbilities015 = null;
        `,

        "WebSocket server declarations"
    );

    const listenPattern =
        /\bserver\.listen\s*\(/;

    server = inject(
        server,

        listenPattern,

        serialize(serverAbilities015) +

        `

        server.on("error", error => {

            console.error(
                "[ARTSBACK SERVER]",
                error.message
            );
        });

        `,

        "Server startup"
    );

    if (
        !server.includes(
            "function serverAbilities015"
        )
    ) {

        throw new Error(
            "Не подключены способности."
        );
    }

    console.log("[OK] Server abilities");

    /* CLIENT */

    client = inject(
        client,

        /window\.abNetwork014\s*=/,

        serialize(autoHostClient015) +

        "\n" +

        serialize(clientAbilities015),

        "Network client modules"
    );

    const environmentPattern =
        /environment\s*\(\s*t\s*\)\s*;/;

    if (!environmentPattern.test(client)) {

        throw new Error(
            "Не найдена отрисовка арены."
        );
    }

    client = client.replace(
        environmentPattern,

        match => match + `

            window.ArtsBackAbilities015
                ?.drawWorld(t);

        `
    );

    const knightPattern =
        /function\s+knight\s*\(\s*p\s*,\s*x\s*,\s*y\s*,\s*t\s*\)\s*\{/;

    if (!knightPattern.test(client)) {

        throw new Error(
            "Не найдена функция knight."
        );
    }

    client = client.replace(
        knightPattern,

        match => match + `

            y -= window.ArtsBackAbilities015
                ?.height(p.id) || 0;

        `
    );

    const hudPattern =
        /function\s+(?:hud|drawHUD|drawHud)\s*\(\s*[^)]*\)\s*\{/;

    if (hudPattern.test(client)) {

        client = client.replace(
            hudPattern,

            match => match + `

                window.ArtsBackAbilities015
                    ?.drawHUD();

            `
        );

    } else {

        client = client.replace(
            environmentPattern,

            match => match + `

                window.ArtsBackAbilities015
                    ?.drawHUD();

            `
        );

        console.log(
            "[INFO] HUD fallback connected."
        );
    }

    /*
       The old client can stop key propagation.
       Route new abilities before its own
       stopImmediatePropagation.
    */

    const keyboardPattern =
        /(?:window\.)?addEventListener\s*\(\s*["']keydown["']\s*,\s*(?:\(\s*)?([A-Za-z_$][\w$]*)(?:\s*\))?\s*=>\s*\{/;

    const keyboardMatch =
        keyboardPattern.exec(client);

    if (keyboardMatch) {

        const eventName = keyboardMatch[1];

        client = client.replace(
            keyboardPattern,

            match => match + `

                if (
                    online &&
                    state?.state === "playing" &&
                    !${eventName}.repeat &&
                    (
                        ${eventName}.code === "Space" ||
                        ${eventName}.code === "KeyR"
                    )
                ) {

                    ${eventName}.preventDefault();

                    if (
                        socket?.readyState ===
                        WebSocket.OPEN
                    ) {

                        socket.send(JSON.stringify({

                            t: "ability015",

                            ability:
                                ${eventName}.code === "Space"
                                    ? "jump"
                                    : "rage"
                        }));
                    }

                    ${eventName}.stopImmediatePropagation();

                    return;
                }

            `
        );
    }

    console.log("[OK] Client ability renderer");

    console.log("[OK] Eclipse visual effects");

    /* PACKAGE */

    pkg.version = "0.15.0-alpha.1";

    pkg.build = pkg.build || {};

    pkg.build.files = pkg.build.files || [

        "main.cjs",

        "game/**/*",

        "package.json"
    ];

    for (const file of [

        "preload015.cjs",

        "server/**/*",

        "multiplayer/client/**/*",

        "config/network.json"

    ]) {

        if (!pkg.build.files.includes(file)) {

            pkg.build.files.push(file);
        }
    }

    if (
        !pkg.dependencies?.ws &&
        pkg.devDependencies?.ws
    ) {

        pkg.dependencies =
            pkg.dependencies || {};

        pkg.dependencies.ws =
            pkg.devDependencies.ws;

        delete pkg.devDependencies.ws;
    }

    if (!pkg.dependencies?.ws) {

        throw new Error(
            "ws отсутствует в dependencies. " +
            "Выполни npm install ws."
        );
    }

    /* VALIDATION */

    const preload = serialize(preload015);

    check(main, "main.cjs");

    check(preload, "preload015.cjs");

    check(server, "server/server.cjs");

    check(client, "NetworkClient.js");

    console.log("[OK] JavaScript syntax");

    write("main.cjs", main);

    write("preload015.cjs", preload);

    write("server/server.cjs", server);

    write(
        "multiplayer/client/NetworkClient.js",
        client
    );

    write(
        "package.json",
        JSON.stringify(pkg, null, 2) + "\n"
    );

    const build = cp.spawnSync(
        process.execPath,

        ["tools/build.cjs"],

        {
            cwd: ROOT,

            encoding: "utf8",

            maxBuffer: 30 * 1024 * 1024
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

    const html = read("game/index.html");

    for (const marker of [

        "clientAbilities015",

        "ArtsBackAbilities015",

        "autoHostClient015",

        "abNetwork014"

    ]) {

        if (!html.includes(marker)) {

            throw new Error(
                "Модуль не встроен: " +
                marker
            );
        }
    }

    console.log("");
    console.log("========================================");
    console.log("     SOULBOUND ALPHA 1 INSTALLED");
    console.log("========================================");
    console.log("");
    console.log("Automatic host: INSTALLED");
    console.log("Energy wave: INSTALLED");
    console.log("Sky strike: INSTALLED");
    console.log("Rage: INSTALLED");
    console.log("Eclipse FX: INSTALLED");
    console.log("");
    console.log("Backup: backups/before-015");
    console.log("");
    console.log("Start: npm run dev");
    console.log("");

} catch (error) {

    console.error("");
    console.error("INSTALLATION FAILED");
    console.error("");
    console.error(error.stack || error.message);

    for (const [file, contents] of previous) {

        try {

            if (contents === null) {

                if (exists(file)) {

                    fs.unlinkSync(P(file));
                }

            } else {

                write(file, contents);
            }

        } catch (restoreError) {

            console.error(
                "Restore error:",
                file,
                restoreError.message
            );
        }
    }

    console.error("");
    console.error(
        "Existing files restored where possible."
    );

    process.exitCode = 1;
}