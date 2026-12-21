"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = __dirname;

const oldPath = path.join(root, "update010.js");
const newPath = path.join(root, "update011.js");
const packagePath = path.join(root, "package.json");
const migrationPath = path.join(root, "migrate.cjs");

function fail(message) {

    console.error("\nARTSBACK — ОШИБКА\n");
    console.error(message);

    process.exit(1);
}

for (const file of [
    oldPath,
    newPath,
    packagePath,
    migrationPath
]) {

    if (!fs.existsSync(file)) {

        fail("Не найден файл: " + file);
    }
}

const original = fs.readFileSync(oldPath, "utf8");
const extension = fs.readFileSync(newPath, "utf8");

const migration = fs.readFileSync(migrationPath, "utf8");

const packageData = JSON.parse(
    fs.readFileSync(packagePath, "utf8")
);

console.log("");
console.log("════════════════════════════════════");
console.log(" ABYSS KNIGHT 0.11");
console.log(" DIVINITY & DAMNATION");
console.log("════════════════════════════════════");
console.log("");

const required = [
    "fallenSovereign010",
    "VERSION010_DESKTOP",
    "canReward010",
    "rewardPool010",
    "pendingReward010",
    "painter010",
    "glow010",
    "techniqueIcon010",
    "openReward08",
    "drawBlindRegent010",
    "window.takeHallReward08"
];

const missing = required.filter(
    item => !original.includes(item)
);

if (missing.length) {

    fail(
        "Версия 0.10 отличается.\n\n" +
        missing.join("\n")
    );
}

try {

    new vm.Script(extension, {
        filename: "update011.js"
    });

} catch (error) {

    fail(error.stack);
}

if (/<\/script\s*>/i.test(extension)) {

    fail("В update011.js найден закрывающий тег SCRIPT.");
}

const marker =
    /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.10\s*[—–-]\s*THE FALLEN SOVEREIGN/i;

if (!marker.test(original)) {

    fail("Не найдена точка интеграции версии 0.10.");
}

if (!migration.includes("ARTSBACK_011_LOADER")) {

    const readPattern =
        /const\s+update\s*=\s*fs\.readFileSync\s*\(\s*extension\s*,\s*["']utf8["']\s*\)\s*;/;

    if (!readPattern.test(migration)) {

        fail(
            "В migrate.cjs не обнаружено чтение update010.js."
        );
    }

    const loader = `

/* ARTSBACK_011_LOADER */

let update = fs.readFileSync(extension, "utf8");

const extra011 = fs.readFileSync(

    path.join(root, "update011.js"),

    "utf8"
);

const insert011 =
    /console\\\\.info/.source;

const actual011 =
    /console\\.info\\s*\\(\\s*["'\`]%c\\s*ABYSS KNIGHT 0\\.10\\s*[—–-]\\s*THE FALLEN SOVEREIGN/i;

const found011 = actual011.exec(update);

if (!found011) {

    fail("Не обнаружена точка подключения 0.11.");
}

update =

    update.slice(0, found011.index) +

    "\\n;/* ARTSBACK EXPANSION 0.11 */\\n" +

    extra011 +

    "\\n\\n" +

    update.slice(found011.index);

`;

    const patched = migration.replace(
        readPattern,
        () => loader
    );

    try {

        new vm.Script(patched, {
            filename: "migrate.cjs"
        });

    } catch (error) {

        fail(error.stack);
    }

    const backupPath = path.join(
        root,
        "migrate.010.backup.cjs"
    );

    if (!fs.existsSync(backupPath)) {

        fs.copyFileSync(
            migrationPath,
            backupPath
        );
    }

    fs.writeFileSync(
        migrationPath,
        patched,
        "utf8"
    );

    console.log("✓ Загрузчик расширений установлен.");

} else {

    console.log("✓ Загрузчик уже установлен.");
}

packageData.version = "0.11.0";

packageData.description =
    "Abyss Knight — Divinity & Damnation";

fs.writeFileSync(
    packagePath,
    JSON.stringify(packageData, null, 2),
    "utf8"
);

console.log("✓ Версия приложения обновлена.");
console.log("✓ Исходная игра сохранена.");
console.log("✓ update011.js подключён.");
console.log("");
console.log("Теперь выполните: npm start");
console.log("");