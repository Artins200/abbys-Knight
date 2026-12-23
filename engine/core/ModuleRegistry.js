
;(function moduleRegistry017() {

    "use strict";

    const E = window.ArtsBackEngine2;

    E.register = function (
        name,
        module,
        version = "1.0"
    ) {

        if (E.modules.has(name)) {

            throw new Error(
                "Duplicate module: " + name
            );
        }

        E.modules.set(name, {

            name,

            version,

            module,

            calls: 0,

            failures: 0,

            disabled: false,

            lastCall: 0,

            totalTime: 0
        });

        console.info(
            "[REBORN II] Registered:",
            name
        );

        return module;
    };

    E.get = function (name) {

        return E.modules.get(name)
            ?.module;
    };

    E.invoke = function (
        name,
        method,
        ...args
    ) {

        const record =
            E.modules.get(name);

        if (
            !record ||
            record.disabled
        ) return undefined;

        const fn =
            record.module[method];

        if (typeof fn !== "function") {

            return undefined;
        }

        const start =
            performance.now();

        try {

            const result = fn.apply(
                record.module,
                args
            );

            record.calls++;

            record.lastCall = start;

            return result;

        } catch (error) {

            record.failures++;

            E.fail(
                name + "." + method,
                error
            );

            if (record.failures >= 3) {

                record.disabled = true;
            }

            return undefined;

        } finally {

            record.totalTime +=
                performance.now() - start;
        }
    };

    E.resetModule = function (name) {

        const record =
            E.modules.get(name);

        if (!record) return false;

        record.disabled = false;

        record.failures = 0;

        return true;
    };

    console.info(
        "[REBORN II] Module Registry ready"
    );
})();
