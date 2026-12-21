"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const BACKUP = path.join(
    ROOT,
    "backups",
    "before-013"
);

const file = name => path.join(ROOT,name);

const read = name =>
    fs.readFileSync(file(name),"utf8");

const write = (name,text) =>
    fs.writeFileSync(file(name),text,"utf8");

const required = [
    "package.json",
    "migrate.cjs",
    "update010.js",
    "update011.js",
    "update012.js",
    "update013.js",
    "source/game.html"
];

function fail(message){
    throw new Error(message);
}

function check(text,name){
    new vm.Script(text,{
        filename:name
    });
}

function validateHTML(html){
    let count=0;

    const re=
        /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;

    for(const match of html.matchAll(re)){
        if(/\bsrc\s*=/i.test(match[1]))continue;
        if(!match[2].trim())continue;

        check(match[2],"inline-"+(++count)+".js");
    }

    if(!count){
        fail("Не найдены игровые скрипты.");
    }
}

console.log("");
console.log("=====================================");
console.log("          ARTSBACK");
console.log("   ABYSS KNIGHT 0.13.0");
console.log("        ETERNAL ABYSS");
console.log("=====================================");
console.log("");

const originals=new Map();

try{
    for(const name of required){
        if(!fs.existsSync(file(name))){
            fail("Отсутствует файл: "+name);
        }
    }

    const update013=read("update013.js");
    const update011=read("update011.js");
    const update012=read("update012.js");

    let migrate=read("migrate.cjs");

    const packageJSON=JSON.parse(
        read("package.json")
    );

    check(update013,"update013.js");

    if(!update013.includes("VERSION013_ETERNAL")){
        fail("Неверный файл update013.js");
    }

    if(!migrate.includes("ARTSBACK_011_LOADER")){
        fail("Не найден сборщик версии 0.11");
    }

    const need=[
        "VERSION012_SERAPH",
        "fallenSeraph012",
        "state011",
        "form011",
        "transforming011",
        "gear012",
        "render012",
        "root012",
        "tabs012",
        "open012",
        "data012",
        "playerPoint011",
        "mythics012",
        "gearPrice011",
        "activateSeraph012",
        "seraphRequirements012",
        "window.equipMythic011",
        "window.unlockMythic011"
    ];

    for(const marker of need){
        if(!update011.includes(marker)){
            fail("Не найден компонент: "+marker);
        }
    }

    if(!update012.includes("VERSION012_SERAPH")){
        fail("Не подтверждена версия 0.12");
    }

    const engine=read("source/game.html");

    for(const marker of [
        "castleEngine08",
        "outdoor08",
        "ending07",
        "worldSeed07",
        "checkpoint07",
        "bosses07",
        "royalAtlas091"
    ]){
        if(!engine.includes(marker)){
            fail("Не найден компонент движка: "+marker);
        }
    }

    fs.mkdirSync(BACKUP,{
        recursive:true
    });

    for(const name of [
        "migrate.cjs",
        "package.json",
        "game/index.html"
    ]){
        if(!fs.existsSync(file(name)))continue;

        const text=read(name);

        originals.set(name,text);

        const destination=path.join(
            BACKUP,
            name
        );

        fs.mkdirSync(
            path.dirname(destination),
            {recursive:true}
        );

        if(!fs.existsSync(destination)){
            fs.writeFileSync(
                destination,
                text,
                "utf8"
            );
        }
    }

    console.log("[OK] Резервная копия создана.");

    if(!migrate.includes("ARTSBACK_013_LOADER")){
        const loaderPattern=
            /\bconst\s+extra011\s*=\s*fs\.readFileSync\s*\(\s*path\.join\s*\(\s*root\s*,\s*["']update011\.js["']\s*\)\s*,\s*["']utf8["']\s*\)\s*;/;

        if(!loaderPattern.test(migrate)){
            fail(
                "Не удалось определить чтение update011.js. "+
                "Файлы игры не изменены."
            );
        }

        const loader=String.raw`
/* ARTSBACK_013_LOADER */

let extra011=fs.readFileSync(
    path.join(root,"update011.js"),
    "utf8"
);

{
    const extra013=fs.readFileSync(
        path.join(root,"update013.js"),
        "utf8"
    );

    new (require("node:vm").Script)(
        extra013,
        {filename:"update013.js"}
    );

    const start013=extra011.indexOf(
        "function fallenSeraph012"
    );

    if(start013<0){
        throw new Error(
            "Не найдена область движка 0.12"
        );
    }

    const tail013=extra011.slice(start013);

    const log013=tail013.search(
        /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.12\s*[—–-]\s*THE FALLEN SERAPH/i
    );

    if(log013<0){
        throw new Error(
            "Не найдена точка подключения 0.13"
        );
    }

    if(extra011.includes("VERSION013_ETERNAL")){
        throw new Error(
            "Обнаружено двойное подключение 0.13"
        );
    }

    const at013=start013+log013;

    extra011=
        extra011.slice(0,at013)+
        "\n/* ARTSBACK_013_BEGIN */\n"+
        extra013+
        "\n/* ARTSBACK_013_END */\n"+
        extra011.slice(at013);
}

/* ARTSBACK_013_LOADER_END */
`;

        migrate=migrate.replace(
            loaderPattern,
            ()=>loader
        );
    }

    check(migrate,"migrate.cjs");

    packageJSON.version="0.13.0";

    packageJSON.description=
        "Abyss Knight — Eternal Abyss by ArtsBack";

    write("migrate.cjs",migrate);

    write(
        "package.json",
        JSON.stringify(packageJSON,null,2)+"\n"
    );

    console.log("[OK] Подключён модуль 0.13.");

    const result=cp.spawnSync(
        process.execPath,
        ["migrate.cjs"],
        {
            cwd:ROOT,
            encoding:"utf8",
            maxBuffer:16*1024*1024
        }
    );

    if(result.stdout){
        console.log(result.stdout);
    }

    if(result.error){
        throw result.error;
    }

    if(result.status!==0){
        fail(
            result.stderr||
            "Ошибка сборки игры"
        );
    }

    const html=read("game/index.html");

    if(!html.includes("VERSION013_ETERNAL")){
        fail("Модуль 0.13 не попал в игру.");
    }

    const occurrences=(
        html.match(
            /const\s+VERSION013_ETERNAL\s*=/g
        )||[]
    ).length;

    if(occurrences!==1){
        fail(
            "Неверное количество подключений 0.13: "+
            occurrences
        );
    }

    validateHTML(html);

    console.log("");
    console.log("[OK] Синтаксис игровых скриптов.");
    console.log("[OK] Модуль ETERNAL ABYSS.");
    console.log("[OK] Исходники 0.10–0.12 сохранены.");
    console.log("");
    console.log("УСТАНОВКА ЗАВЕРШЕНА");
    console.log("");
    console.log("Запуск: npm run dev");
    console.log("");

}catch(error){
    console.error("");
    console.error("ОШИБКА УСТАНОВКИ");
    console.error(error.message);

    for(const [name,text] of originals){
        try{
            write(name,text);
        }catch(restoreError){
            console.error(
                "Не удалось восстановить "+name,
                restoreError.message
            );
        }
    }

    console.error("");
    console.error(
        "Проверь резервные копии в backups/before-013"
    );

    process.exitCode=1;
}