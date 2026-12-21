
;(function combatRenderer017() {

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
})();
