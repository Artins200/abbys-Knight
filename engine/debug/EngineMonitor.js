
;(function engineMonitor017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    const report = () => {

        const modules = {};

        for (
            const [name, item] of
            E.modules
        ) {

            modules[name] = {

                calls: item.calls,

                failures: item.failures,

                disabled: item.disabled,

                averageMs:
                    item.calls > 0

                        ? Number(

                            (
                                item.totalTime /
                                item.calls
                            ).toFixed(4)
                        )

                        : 0
            };
        }

        return {

            engine: E.version,

            game: E.gameVersion,

            enabled: E.enabled,

            config: { ...E.config },

            pipeline: {
                ...E.pipeline.counters
            },

            combat:
                E.get(
                    "CombatRenderer"
                )?.stats(),

            modules,

            errors: E.errors.slice(-5)
        };
    };

    window.abEngine2 = report;

    window.abKnight017 =
        function (enabled = true) {

            E.config.newKnight =
                Boolean(enabled);

            return E.config.newKnight;
        };

    window.abEngineToggle =
        function (enabled = true) {

            E.enabled =
                Boolean(enabled);

            return E.enabled;
        };

    let panel = null;

    function toggle() {

        if (panel) {

            panel.remove();

            panel = null;

            return;
        }

        panel =
            document.createElement("pre");

        panel.id =
            "artsback-engine2-monitor";

        panel.style.cssText = `

            position:fixed;

            z-index:2147483647;

            top:12px;

            right:12px;

            width:min(470px,90vw);

            max-height:88vh;

            overflow:auto;

            padding:18px;

            margin:0;

            background:#080d19f2;

            border:1px solid #b28a53;

            box-shadow:
                0 15px 60px #0009;

            color:#c5d3e5;

            font:12px/1.55 Consolas,monospace;

            white-space:pre-wrap;

            pointer-events:auto;
        `;

        document.body.appendChild(
            panel
        );

        refresh();
    }

    function refresh() {

        if (!panel) return;

        const data = report();

        const lines = [

            "ARTSBACK ENGINE II",

            "TINY KNIGHT 0.17.3",

            "",

            "ENGINE: " +
            (E.enabled ? "ACTIVE" : "OFF"),

            "KNIGHT: " +
            (
                E.config.newKnight
                    ? "NEW"
                    : "LEGACY"
            ),

            "",

            "WORLD FRAMES: " +
            data.pipeline.frames,

            "KNIGHT FRAMES: " +
            data.pipeline.knightFrames,

            "CASTLE FRAMES: " +
            data.pipeline.castleFrames,

            "OUTDOOR FRAMES: " +
            data.pipeline.outdoorFrames,

            "LEGACY FALLBACKS: " +
            data.pipeline.originalFallbacks,

            "HIT EFFECTS: " +
            (data.combat?.total || 0),

            "",

            "MODULES",

            ""
        ];

        for (
            const [name, info] of
            Object.entries(data.modules)
        ) {

            lines.push(

                name +
                " : " +

                (
                    info.disabled
                        ? "DISABLED"
                        : info.failures
                            ? "WARNING"
                            : "READY"
                )
            );

            lines.push(

                "Calls: " +
                info.calls +

                " | Failures: " +
                info.failures
            );

            lines.push("");
        }

        lines.push(
            "ERRORS: " +
            data.errors.length
        );

        for (const error of data.errors) {

            lines.push(

                error.module +

                ": " +

                error.message
            );
        }

        panel.textContent =
            lines.join("\n");
    }

    window.addEventListener(

        "keydown",

        event => {

            if (
                event.code === "F6" &&
                !event.repeat
            ) {

                event.preventDefault();

                toggle();
            }
        },

        true
    );

    setInterval(refresh, 500);

    console.info(
        "[REBORN II] Engine Monitor F6"
    );
})();
