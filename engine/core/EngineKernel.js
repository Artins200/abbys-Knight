
;(function engineKernel017() {

    "use strict";

    if (window.ArtsBackEngine2) return;

    const errors = [];

    const engine = {

        version: "2.0.0-stage.1",

        gameVersion: "0.19.0-alpha.1",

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
})();
