"use strict";

const fs = require("node:fs");

const path = require("node:path");

const vm = require("node:vm");

const root = __dirname;

const input = path.join(
    root,
    "source",
    "game.html"
);

const outputDirectory = path.join(
    root,
    "game"
);

const output = path.join(
    outputDirectory,
    "index.html"
);

const extension = path.join(
    root,
    "update010.js"
);

function fail(message) {

    console.error("\n");
    console.error("══════════════════════════════════");
    console.error(" ART‌SBACK — ОШИБКА СБОРКИ");
    console.error("══════════════════════════════════");
    console.error(message);
    console.error("\n");

    process.exit(1);
}

function success(message) {

    console.log("  ✓ " + message);
}

console.log("");
console.log("══════════════════════════════════");
console.log(" ABYSS KNIGHT 0.10");
console.log(" THE FALLEN SOVEREIGN");
console.log("══════════════════════════════════");
console.log("");

if (!fs.existsSync(input)) {

    fail(
        "Не найден source/game.html.\n" +
        "Поместите туда последнюю рабочую игру."
    );
}

if (!fs.existsSync(extension)) {

    fail(
        "Не найден update010.js."
    );
}

let source = fs.readFileSync(
    input,
    "utf8"
).replace(/\r\n?/g, "\n");



/* ARTSBACK_011_LOADER */

let update = fs.readFileSync(extension, "utf8");

const extra011 = fs.readFileSync(

    path.join(root, "update011.js"),

    "utf8"
);

const insert011 =
    /console\\.info/.source;

const actual011 =
    /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.10\s*[—–-]\s*THE FALLEN SOVEREIGN/i;

const found011 = actual011.exec(update);

if (!found011) {

    fail("Не обнаружена точка подключения 0.11.");
}

update =

    update.slice(0, found011.index) +

    "\n;/* ARTSBACK EXPANSION 0.11 */\n" +

    extra011 +

    "\n\n" +

    update.slice(found011.index);



if (
    !/<canvas\b[^>]*\bid=["']game["']/i.test(source)
) {

    fail(
        "Нет игрового Canvas.\n" +
        "Вероятно, выбран HTML-сборщик вместо игры."
    );
}

if (
    source.includes("VERSION010_DESKTOP")
) {

    fail(
        "Исходный файл уже содержит обновление 0.10.\n" +
        "Используйте первоначальный файл 0.9, 0.9.1 или 0.9.5."
    );
}

const markers = [

    "visualEngine05",

    "expansion06",

    "shatteredRealm07",

    "betweenWorlds08",

    "echoes09",

    "drawRegent05",

    "drawEnemy",

    "openReward08",

    "hallData08",

    "hallKey08",

    "castleMode08",

    "castleInteraction08",

    "rewardNear08",

    "roomCleared",

    "rewardChoices08",

    "bossHall08",

    "commit08",

    "giveItem",

    "itemPool",

    "ITEMS",

    "TECH",

    "learned",

    "equipped",

    "drawRelic09",

    "mainMenu",

    "artsback_between_worlds_08",

    "artsback_hollow_04"
];

const missing = markers.filter(

    name => !source.includes(name)
);

if (missing.length) {

    fail(

        "Не обнаружены компоненты исходной игры:\n\n" +

        missing.join("\n") +

        "\n\nСкопируйте этот список."
    );
}

success("Исходный движок обнаружен");

if (source.includes("VERSION091")) {

    success("Обнаружена версия 0.9.1");
}

if (source.includes("VERSION095")) {

    success("Обнаружена версия 0.9.5");
}

const moduleStart =

    /function\s+echoes09\s*\(\s*\)\s*\{/

        .exec(source);

if (!moduleStart) {

    fail("Не найден основной модуль echoes09.");
}

const remainder = source.slice(
    moduleStart.index
);

const endMarker =

    /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.9\s*[—–-]\s*ECHOES OF THE FALLEN/i

        .exec(remainder);

if (!endMarker) {

    fail(
        "Не найдена точка интеграции ECHOES OF THE FALLEN."
    );
}

const insertionPoint =

    moduleStart.index +

    endMarker.index;

success("Точка подключения определена");

try {

    new vm.Script(update, {

        filename: "update010.js"
    });

} catch (error) {

    fail(
        "Ошибка в update010.js:\n\n" +
        error.stack
    );
}

if (/<\/script\s*>/i.test(update)) {

    fail(
        "Обновление содержит запрещённый закрывающий тег SCRIPT."
    );
}

source =

    source.slice(0, insertionPoint) +

    "\n\n;/* ARTSBACK DESKTOP 0.10 */\n" +

    update +

    "\n\n" +

    source.slice(insertionPoint);

success("Новый босс подключён");

success("Независимая система наград подключена");

success("Кодекс и иконки техник подключены");

success("Перенос сохранений подключён");

source = source.replace(

    /<title\b[^>]*>[\s\S]*?<\/title>/i,

    "<title>Abyss Knight 0.10 — ArtsBack</title>"
);

source = source.replace(

    /ARTSBACK · ОШИБКА ДВИЖКА 0\.9(?:\.\d+)?/g,

    "ARTSBACK · ОШИБКА ДВИЖКА 0.10"
);

const scripts = [

    ...source.matchAll(

        /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi
    )
];

let checked = 0;

for (const script of scripts) {

    const attributes = script[1];

    const code = script[2];

    if (/\bsrc\s*=/i.test(attributes)) {

        continue;
    }

    if (!code.trim()) continue;

    try {

        new vm.Script(code, {

            filename: "game-script-" +

                (checked + 1) +

                ".js"
        });

        checked++;

    } catch (error) {

        fail(

            "Ошибка игрового скрипта:\n\n" +

            error.stack
        );
    }
}

if (!checked) {

    fail(
        "Не удалось проверить игровые скрипты."
    );
}

success(
    "Проверено скриптов: " + checked
);

fs.mkdirSync(outputDirectory, {

    recursive: true
});

const temp = output + ".tmp";

fs.writeFileSync(

    temp,

    source,

    "utf8"
);

fs.renameSync(temp, output);

success("Создан game/index.html");

const size = Buffer.byteLength(

    source,

    "utf8"
);

console.log("");
console.log("Размер игры:");
console.log(

    "  " +

    (size / 1024).toFixed(1) +

    " KB"
);

console.log("");

console.log("СБОРКА ЗАВЕРШЕНА.");

console.log("Запуск: npm start");

console.log("");