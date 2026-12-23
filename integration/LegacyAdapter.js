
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

        fall:false
    };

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

        return {

            x: point.x,
            y: point.y,
            worldX: jumpX,
            worldY: jumpY,

            hp: player.hp,

            max: player.max,

            angle: player.angle || 0,

            facing,

            swing: player.swing || 0,

            dash: player.dash || 0,
            vy: player.vy || 0,
            vx: player.vx || 0,

            inv: player.inv || 0,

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

                const vy019 = Number(player.vy) || 0;

                const teleport019 = Number(player.jump) > 0;

                const airborne019 = teleport019 || Math.abs(vy019) > 55;

                if (airborne019) {

                    airState019.air = true;

                    airState019.airT += dt;

                    airState019.landT = 0;

                    airState019.fall = vy019 > 110;

                } else {

                    if (airState019.air) {

                        airState019.landT = .3;
                    }

                    airState019.air = false;

                    airState019.airT = 0;

                    airState019.fall = false;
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
