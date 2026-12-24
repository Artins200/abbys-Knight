
;(function legacyAdapter017() {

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

    /* 0.21: состояние полёта для позы «клинок вниз» и приземления */
    const airState019 = {

        air:false,

        airT:0,

        landT:0,

        fall:false,

        airY:0,

        prevVy:0
    };

    window.__airState019 = airState019;

    function getData() {
        /* Прыжок-телепорт: считаем визуальную точку так же,
           как это делал старый drawPlayer, чтобы новый рыцарь
           реально летел по дуге, а не стоял на месте. */
        let jumpX = player.x;
        let jumpY = player.y;
        let jumpZ = 0;
        let jumpT = 0;
        if (
            player.jump > 0 &&
            Number.isFinite(player.jx) &&
            Number.isFinite(player.tx)
        ) {
            jumpT = 1 - player.jump / .76;
            jumpX =
                player.jx +
                (player.tx - player.jx) * jumpT;
            jumpY =
                player.jy +
                (player.ty - player.jy) * jumpT;
            jumpZ = Math.sin(jumpT * Math.PI) * 100;
        }
        const point =
            project(
                jumpX,
                jumpY,
                jumpZ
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

        /* 0.24: характер рыцаря (engine/animation/KnightMood.js) */
        const mood = window.ArtsBackKnightMood?.current || null;

        return {

            x: point.x,
            y: point.y,
            worldX: jumpX,
            worldY: jumpY,

            hp: player.hp,

            max: player.max,

            angle: player.angle || 0,

            facing: mood?.face || facing,

            mood,

            swing: player.swing || 0,

            dash: player.dash || 0,

            /* 0.25: рывок относительно взгляда, полёт, блок и близкий враг */
            dashX:
                (Number(player.dx) || 0) *
                facing,

            air:
                !castle &&
                !grounded07 &&
                !(player.jump > 0),

            strike:
                Number(skyStrike07) > 0
                    ? 1 - skyStrike07 / (Number(skyStrikeMax07) || .75)
                    : 0,

            block: Number(player.guard025) || 0,

            threat: enemies.some(e =>
                !e.dead &&
                e.type !== "dummy" &&
                Math.abs(e.x - player.x) < 150 &&
                Math.abs(e.y - player.y) < 90
            ),

            vy: player.vy || 0,
            vx: player.vx || 0,

            inv: window.ArtsBackMythic?.active ? 0 : player.inv || 0,

            sword: swordID,

            quality,

            castle,

            map: String(mapID07),

            jumping: player.jump > 0,
            jump: player.jump || 0,
            jumpT,
            jumpZ,
            physicsJump:
                !(player.jump > 0) &&
                !castle &&
                player.vy < -90,

            airT: airState019.airT,

            landT: airState019.landT,

            falling: airState019.fall,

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

                /* 0.22: поза полёта — только способность (Ws/пробел).
                   Вход в прыжок: сильный импульс вверх (vy <= -290),
                   выход: возврат на исходную высоту. Ходьба вверх/вниз
                   больше не переключает позу и не меняет меч. */
                const vy019 = Number(player.vy) || 0;

                const impulse019 =

                    vy019 <= -300 &&

                    vy019 < (Number(airState019.prevVy) || 0) - 120;

                airState019.prevVy = vy019;

                if (!airState019.air) {

                    if (impulse019) {

                        airState019.air = true;

                        airState019.airY = player.y;

                        airState019.airT = 0;

                        airState019.landT = 0;

                        airState019.fall = false;
                    }

                } else {

                    airState019.airT += dt;

                    airState019.fall = vy019 > 80;

                    const back =

                        vy019 > 0 &&

                        Math.abs(player.y - airState019.airY) < 14;

                    if (back || airState019.airT > 1.6) {

                        airState019.air = false;

                        airState019.airT = 0;

                        airState019.fall = false;

                        airState019.landT = .3;
                    }
                }

                if (airState019.landT > 0) {

                    airState019.landT = Math.max(

                        0,

                        airState019.landT - dt
                    );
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
})();
