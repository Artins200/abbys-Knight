"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const root = __dirname;

function read(name) {

    const file = path.join(root, name);

    if (!fs.existsSync(file)) {

        throw new Error("Не найден файл: " + name);
    }

    return fs.readFileSync(file, "utf8");
}

function write(name, content) {

    fs.writeFileSync(

        path.join(root, name),

        content,

        "utf8"
    );
}

function check(source, filename) {

    new vm.Script(source, {

        filename
    });
}

function log(text) {

    console.log("  ✓ " + text);
}

try {

    console.log("");
    console.log("══════════════════════════════════════");
    console.log(" ABYSS KNIGHT 0.12");
    console.log(" THE FALLEN SERAPH");
    console.log("══════════════════════════════════════");
    console.log("");

    const original = read("update011.js");

    const extension = read("update012.js");

    const migration = read("migrate.cjs");

    const packageText = read("package.json");

    const packageData = JSON.parse(packageText);

    if (!migration.includes("ARTSBACK_011_LOADER")) {

        throw new Error(

            "Обновление 0.11 не подключено.\n" +

            "Сначала выполните node install011.cjs"
        );
    }

    const required = [

        "divinity011",

        "state011",

        "swords011",

        "relics011",

        "mythics011",

        "runeNames011",

        "runeInfo011",

        "runeIconIds011",

        "equipment011",

        "gearPrice011",

        "makeIcon011",

        "activateMythic011",

        "finishTransformation011",

        "updateForm011",

        "cinematic011",

        "demon011",

        "wings011",

        "halo011",

        "transforming011",

        "form011",

        "exhaustion011",

        "mythAttack011",

        "activeSword011",

        "window.inventory011",

        "window.equipRune011",

        "window.equipRelic011",

        "window.equipSword011",

        "window.bossPrize011",

        "window.unlockMythic011"
    ];

    const missing = required.filter(

        item => !original.includes(item)
    );

    if (missing.length) {

        throw new Error(

            "Структура 0.11 отличается.\n\n" +

            missing.join("\n")
        );
    }

    log("Игровой модуль 0.11 обнаружен");

    check(extension, "update012.js");

    log("Синтаксис нового модуля проверен");

    if (/<\/script\s*>/i.test(extension)) {

        throw new Error(

            "В update012.js обнаружен закрывающий тег SCRIPT."
        );
    }

    const begin = "/* ARTSBACK_012_BEGIN */";

    const finish = "/* ARTSBACK_012_END */";

    let source = original;

    const existingStart = source.indexOf(begin);

    if (existingStart >= 0) {

        const existingEnd = source.indexOf(

            finish,

            existingStart
        );

        if (existingEnd < 0) {

            throw new Error(

                "Повреждена предыдущая установка 0.12."
            );
        }

        source =

            source.slice(0, existingStart) +

            source.slice(existingEnd + finish.length);

        log("Предыдущая версия 0.12 будет обновлена");
    }

    const marker =

        /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.11\s*[—–-]\s*DIVINITY & DAMNATION/i;

    const match = marker.exec(source);

    if (!match) {

        throw new Error(

            "Точка интеграции DIVINITY & DAMNATION отсутствует."
        );
    }

    const result =

        source.slice(0, match.index) +

        "\n" + begin + "\n;\n" +

        extension +

        "\n" + finish + "\n" +

        source.slice(match.index);

    check(result, "update011.js + update012.js");

    log("Единый инвентарь подключён");

    log("Оружейная подключена");

    log("Коллекция реликвий подключена");

    log("Редактор рун подключён");

    log("Падший серафим подключён");

    const backup = path.join(

        root,

        "update011.before012.backup.js"
    );

    if (!fs.existsSync(backup)) {

        fs.writeFileSync(

            backup,

            original,

            "utf8"
        );

        log("Резервная копия 0.11 создана");
    }

    packageData.version = "0.12.0";

    packageData.description =

        "Abyss Knight — The Fallen Seraph";

    try {

        write("update011.js", result);

        write(

            "package.json",

            JSON.stringify(packageData, null, 2)
        );

        const run = cp.spawnSync(

            process.execPath,

            ["migrate.cjs"],

            {

                cwd: root,

                encoding: "utf8"
            }
        );

        if (run.stdout) {

            console.log(run.stdout);
        }

        if (run.status !== 0) {

            throw new Error(

                run.stderr ||

                "Не удалось пересобрать игру."
            );
        }

        const compiled = read("game/index.html");

        if (!compiled.includes("VERSION012_SERAPH")) {

            throw new Error(

                "Обновление не попало в итоговую игру."
            );
        }

    } catch (error) {

        write("update011.js", original);

        write("package.json", packageText);

        cp.spawnSync(

            process.execPath,

            ["migrate.cjs"],

            { cwd: root }
        );

        throw error;
    }

    console.log("");
    console.log("══════════════════════════════════════");
    console.log(" ABYSS KNIGHT 0.12 УСТАНОВЛЕН");
    console.log("══════════════════════════════════════");
    console.log("");
    console.log("Запуск: npm start");
    console.log("Диагностика: npm run dev");
    console.log("");

} catch (error) {

    console.error("");
    console.error("ОШИБКА УСТАНОВКИ");
    console.error(error.stack || error.message);

    process.exitCode = 1;
}