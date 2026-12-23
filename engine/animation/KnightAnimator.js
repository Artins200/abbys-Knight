
;(function knightAnimator017() {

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
        swingReturn: 0,
        swingEnd: 0,
        swingDirection: 1,
        idle: 0,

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
            animation.swingReturn = 0;
            animation.swingEnd = 0;
            animation.previousSwing = 0;
            animation.idle = 0;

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
            const swingBefore =
                a.swing;
            a.swing = Math.max(
                0,
                a.swing - dt
            );
            /* Плавный возврат клинка вместо мгновенного щелчка */
            if (
                swingBefore > 0 &&
                a.swing <= 0
            ) {
                a.swingReturn = .16;
                a.swingEnd =
                    1.3 *
                    a.swingDirection;
            }
            a.swingReturn = Math.max(
                0,
                a.swingReturn - dt
            );
            /* Таймер простоя — для мелких деталей характера */
            const idleNow =
                data.movement < .08 &&
                !(data.dash > 0) &&
                !(data.swing > 0) &&
                data.hp > 0;
            a.idle = idleNow
                ? Math.min(30, a.idle + dt)
                : 0;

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

            let swingAngle = 0;
            if (a.swing > 0) {
                swingAngle =
                    (
                        eased * 2.6 -
                        1.3
                    ) *
                    a.swingDirection;
            } else if (a.swingReturn > 0) {
                const back = E.clamp(
                    1 - a.swingReturn / .16,
                    0, 1
                );
                const soften =
                    1 -
                    (1 - back) *
                    (1 - back) *
                    (1 - back);
                swingAngle =
                    a.swingEnd *
                    (1 - soften);
            }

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
                swingReturn: a.swingReturn,
                swingAngle,
                idle: a.idle,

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
})();
