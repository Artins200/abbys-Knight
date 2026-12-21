
;(function interfaceRecovery016() {

    "use strict";

    const VERSION016_INTERFACE = true;

    let repairs = 0;

    let lastRepair = null;

    let wasTransforming = false;

    let lastError = null;

    let pendingRepair = false;

    const originalMenu = menu;

    const previousFrame =
        window.realmFrame07;

    const originalFinish =
        finishTransformation011;

    function getOverlay016() {

        return document.getElementById(
            "overlay"
        );
    }

    function getWindow016() {

        return document.getElementById(
            "window"
        );
    }

    function arsenalVisible016() {

        const host =
            document.getElementById(
                "artsback-arsenal-012"
            );

        const screen = host
            ?.shadowRoot
            ?.getElementById("screen");

        return Boolean(
            screen && !screen.hidden
        );
    }

    function recover016(reason, force = false) {

        try {

            if (
                transforming011 ||
                transition07
            ) return false;

            if (arsenalVisible016()) {

                return false;
            }

            if (mode !== "menu") {

                return false;
            }

            if (
                panel === "arsenal012" ||
                panel === "transformation011" ||
                panel === "travel07"
            ) {

                return false;
            }

            const overlay = getOverlay016();

            const box = getWindow016();

            if (!overlay || !box) {

                return false;
            }

            if (
                !box.childElementCount &&
                !box.textContent.trim()
            ) {

                return false;
            }

            const overlayStyle =
                getComputedStyle(overlay);

            const boxStyle =
                getComputedStyle(box);

            const broken =
                overlay.hidden ||
                box.hidden ||
                overlayStyle.display === "none" ||
                boxStyle.display === "none" ||
                overlayStyle.visibility === "hidden" ||
                boxStyle.visibility === "hidden" ||
                overlayStyle.opacity === "0" ||
                boxStyle.opacity === "0";

            if (!broken && !force) {

                return false;
            }

            overlay.hidden = false;

            box.hidden = false;

            overlay.style.removeProperty(
                "display"
            );

            box.style.removeProperty(
                "display"
            );

            overlay.style.removeProperty(
                "visibility"
            );

            box.style.removeProperty(
                "visibility"
            );

            overlay.style.removeProperty(
                "opacity"
            );

            box.style.removeProperty(
                "opacity"
            );

            if (
                getComputedStyle(overlay)
                    .display === "none"
            ) {

                overlay.style.display = "flex";
            }

            if (
                getComputedStyle(box)
                    .display === "none"
            ) {

                box.style.display = "block";
            }

            if (
                getComputedStyle(overlay)
                    .visibility === "hidden"
            ) {

                overlay.style.visibility =
                    "visible";
            }

            if (
                getComputedStyle(box)
                    .visibility === "hidden"
            ) {

                box.style.visibility =
                    "visible";
            }

            if (
                getComputedStyle(overlay)
                    .opacity === "0"
            ) {

                overlay.style.opacity = "1";
            }

            if (
                getComputedStyle(box)
                    .opacity === "0"
            ) {

                box.style.opacity = "1";
            }

            overlay.style.pointerEvents =
                "auto";

            repairs++;

            lastRepair = {

                reason,

                panel,

                time: Date.now()
            };

            return true;

        } catch (error) {

            lastError = error.message;

            console.warn(
                "[ECLIPSE] UI recovery:",
                error
            );

            return false;
        }
    }

    function scheduleRecovery016(reason) {

        if (pendingRepair) return;

        pendingRepair = true;

        requestAnimationFrame(() => {

            pendingRepair = false;

            recover016(reason);
        });
    }

    menu = function (...args) {

        const result =
            originalMenu.apply(this, args);

        scheduleRecovery016(
            "menu-open"
        );

        return result;
    };

    finishTransformation011 =
        function (...args) {

            const result =
                originalFinish.apply(
                    this,
                    args
                );

            wasTransforming = false;

            if (mode === "menu") {

                scheduleRecovery016(
                    "transformation-finished"
                );
            }

            return result;
        };

    let previousMode016 = mode;

    let previousPanel016 = panel;

    window.realmFrame07 =
        function (...args) {

            const result =
                previousFrame.apply(
                    this,
                    args
                );

            if (transforming011) {

                wasTransforming = true;

            } else if (wasTransforming) {

                wasTransforming = false;

                if (mode === "menu") {

                    scheduleRecovery016(
                        "transformation-exit"
                    );
                }
            }

            if (
                mode === "menu" &&
                (
                    previousMode016 !== mode ||
                    previousPanel016 !== panel
                )
            ) {

                scheduleRecovery016(
                    "state-change"
                );
            }

            previousMode016 = mode;

            previousPanel016 = panel;

            return result;
        };

    window.abFixUI016 = () =>
        recover016("manual", true);

    window.abUI016 = () => {

        const overlay =
            getOverlay016();

        const box =
            getWindow016();

        return {

            mode,

            panel,

            transforming:
                Boolean(transforming011),

            transformed:
                Boolean(form011),

            repairs,

            lastRepair,

            lastError,

            arsenalVisible:
                arsenalVisible016(),

            overlayHidden:
                overlay?.hidden,

            overlayDisplay:
                overlay
                    ? getComputedStyle(
                        overlay
                    ).display
                    : null,

            windowDisplay:
                box
                    ? getComputedStyle(
                        box
                    ).display
                    : null
        };
    };

    console.info(
        "[ARTSBACK] Interface Recovery 0.16"
    );
})();
