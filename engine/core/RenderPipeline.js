
;(function renderPipeline017() {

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
})();
