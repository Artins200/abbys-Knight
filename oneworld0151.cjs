"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const P = name => path.join(ROOT, name);

const exists = name => fs.existsSync(P(name));

const read = name =>
    fs.readFileSync(P(name), "utf8");

function write(name, text) {

    fs.mkdirSync(
        path.dirname(P(name)),
        {recursive:true}
    );

    fs.writeFileSync(
        P(name),
        text,
        "utf8"
    );
}

const report = [];

function log(text = "") {

    report.push(String(text));

    console.log(text);
}

function section(text) {

    log("");
    log("======================================");
    log(text);
    log("======================================");
}

const files = [

    "package.json",

    "main.cjs",

    "preload015.cjs",

    "tools/build.cjs",

    "tools/doctor.cjs",

    "engine/debug/Runtime.js",

    "engine/graphics/LivingLiquid.js",

    "engine/graphics/NetworkBridge.js",

    "legacy/engine/base.html",

    "legacy/extensions/desktop.js",

    "legacy/extensions/divinity.js",

    "legacy/extensions/arsenal.js",

    "legacy/extensions/eternal.js",

    "multiplayer/client/NetworkClient.js",

    "server/server.cjs",

    "config/modules.json",

    "config/network.json",

    "game/build.json",

    "game/index.html"
];

const originals = new Map();

function record(file) {

    if(originals.has(file)) return;

    originals.set(
        file,
        exists(file) ? read(file) : null
    );
}

const backupRoot =
    "backups/oneworld-version-" +
    Date.now();

function backup(file) {

    record(file);

    if(exists(file)) {

        write(
            backupRoot + "/" + file,
            read(file)
        );
    }
}

function marker(source, value) {

    return source.includes(value)
        ? "YES"
        : "NO";
}

function line(source, index) {

    return source
        .slice(0,index)
        .split("\n").length;
}

function signatures(source, names) {

    for(const name of names) {

        const regex = new RegExp(

            "(?:" +

            "function\\s+" +
            name +
            "\\s*\\([^)]*\\)" +

            "|" +

            "\\b" +
            name +
            "\\s*=\\s*function\\s*\\([^)]*\\)" +

            ")",

            "g"
        );

        const matches = [
            ...source.matchAll(regex)
        ];

        if(!matches.length) {

            log(name + ": NOT FOUND");

            continue;
        }

        for(const match of matches) {

            log(
                "L" +
                line(source,match.index) +
                " " +

                match[0]
                    .replace(/\s+/g," ")
            );
        }
    }
}

try {

    section("ARTSBACK ONE WORLD INSPECTOR");

    log("Node: " + process.version);

    for(const file of files) {

        if(!exists(file)) {

            log("[MISSING] " + file);

            continue;
        }

        const text = read(file);

        log(
            "[OK] " +
            file +
            " | " +

            Math.round(
                Buffer.byteLength(text)/1024
            ) +

            " KB | " +

            text.split("\n").length +

            " lines"
        );
    }

    const pkg = JSON.parse(
        read("package.json")
    );

    const client = read(
        "multiplayer/client/NetworkClient.js"
    );

    const server = read(
        "server/server.cjs"
    );

    const main = read(
        "main.cjs"
    );

    const engine = read(
        "legacy/engine/base.html"
    );

    let builder = read(
        "tools/build.cjs"
    );

    const html = exists("game/index.html")
        ? read("game/index.html")
        : "";

    section("INSTALLED VERSION");

    log("Package: " + pkg.version);

    log(
        "Electron: " +
        (
            pkg.devDependencies?.electron ||
            pkg.dependencies?.electron ||
            "unknown"
        )
    );

    log(
        "WebSocket: " +
        (
            pkg.dependencies?.ws ||
            pkg.devDependencies?.ws ||
            "unknown"
        )
    );

    const flags = {

        network014:
            client.includes("abNetwork014"),

        reunification0141:
            client.includes("VERSION0141_MENU"),

        bridge0141:
            exists(
                "engine/graphics/NetworkBridge.js"
            ),

        networkCore015:
            client.includes("VERSION015_CLIENT"),

        soulbound015:
            client.includes("clientAbilities015"),

        alternateAbilities015:
            client.includes("abNetwork015"),

        serverAbilities015:
            server.includes("serverAbilities015"),

        serverCombat015:
            server.includes("serverCombat015"),

        automaticHost015:
            main.includes("ArtsBackHost") ||
            main.includes("artsback:server:start") ||
            main.includes("abyss:host015:start"),

        utilityProcess:
            main.includes("utilityProcess"),

        localRequireServer:
            main.includes("require(filename)"),

        preload:
            exists("preload015.cjs"),

        separateNetworkCanvas:
            client.includes("battle"),

        actualCampaignBridge:
            client.includes("CampaignSimulation"),

        originalCastleEngine:
            engine.includes("castleEngine08"),

        livingLiquid:
            html.includes("abLiquid014")
    };

    for(const [name,value] of Object.entries(flags)) {

        log(
            name.padEnd(29) +
            (value ? "YES" : "NO")
        );
    }

    section("RENDERER SIGNATURES");

    signatures(engine,[

        "drawWorld",

        "drawPlayer",

        "drawKnight",

        "drawHero07",

        "drawSword05",

        "generateGround",

        "drawFrontWall05",

        "drawEnemy",

        "drawHUD",

        "drawRegent05",

        "mainMenu"
    ]);

    section("CAMPAIGN SIGNATURES");

    signatures(engine,[

        "initialize07",

        "loadMap07",

        "enterHall08",

        "updateCastle08",

        "updateHero07",

        "updateEnemies",

        "updateMobs07",

        "makeDoors08",

        "createRoom",

        "makeOutside07",

        "resolveBody",

        "physics07",

        "roadCombat08",

        "persist07",

        "snapshot08",

        "completeRoom08"
    ]);

    section("COMBAT SIGNATURES");

    signatures(engine,[

        "sword",

        "waveAttack",

        "dash",

        "jump",

        "land",

        "ultimate",

        "hit",

        "hurt",

        "fireShot",

        "damage",

        "triggerTechnique"
    ]);

    section("NETWORK CLIENT");

    signatures(client,[

        "boot",

        "open",

        "connect",

        "leave",

        "knight",

        "boss",

        "environment",

        "frame",

        "originalFrame015",

        "drawHUD",

        "hud",

        "mainVisible"
    ]);

    section("NETWORK SERVER");

    signatures(server,[

        "updateRoom",

        "updatePlayer",

        "updateBoss",

        "damage",

        "attack",

        "snapshot",

        "join",

        "leave",

        "createRoom",

        "player",

        "wave015",

        "jump015",

        "castWave015",

        "castJump015"
    ]);

    section("VERSION SYNCHRONIZATION");

    if(!flags.network014) {

        throw new Error(
            "Сетевой клиент 0.14 не обнаружен."
        );
    }

    const versions = [

        flags.networkCore015,

        flags.soulbound015
    ].filter(Boolean).length;

    if(versions > 1) {

        throw new Error(
            "Обнаружены два разных варианта 0.15. " +
            "Автоматическое изменение остановлено."
        );
    }

    if(!versions) {

        throw new Error(
            "Не удалось определить вариант 0.15."
        );
    }

    for(const file of [

        "tools/build.cjs",

        "game/index.html",

        "game/build.json"
    ]) {

        backup(file);
    }

    if(
        !builder.includes(
            "ARTSBACK_REAL_VERSION_0151"
        )
    ) {

        const versionPattern =
            /const\s+version\s*=\s*eternal\s*\?\s*["']0\.13\.0["']\s*:\s*["']0\.12\.0["']\s*;/;

        if(!versionPattern.test(builder)) {

            log(
                "[INFO] Original version pattern not found."
            );

        } else {

            builder = builder.replace(

                versionPattern,

                `

                /* ARTSBACK_REAL_VERSION_0151 */

                const version =

                    safe

                    ? "0.12.0-safe"

                    : JSON.parse(
                        read("package.json")
                    ).version;

                `
            );

            log(
                "[OK] Build version connected to package.json"
            );
        }
    }

    if(
        !builder.includes(
            "ARTSBACK_VISIBLE_VERSION_0151"
        )
    ) {

        const buildPoint =
            /validateHTML\s*\(\s*base\s*\)\s*;/;

        const match =
            buildPoint.exec(builder);

        if(!match) {

            throw new Error(
                "Не найден validateHTML(base)."
            );
        }

        const patch = `

        /* ARTSBACK_VISIBLE_VERSION_0151 */

        if(!safe){

            const package0151 =
                JSON.parse(
                    read("package.json")
                );

            const actual0151 =
                package0151.version;

            const versionCode0151 =

                "(" +

                function syncVersion0151(version){

                    function refresh(){

                        const element =
                            document.querySelector(
                                ".version06"
                            );

                        const label =
                            "ARTSBACK · " +
                            version;

                        if(
                            element &&
                            element.textContent !== label
                        ){

                            element.textContent =
                                label;
                        }

                        if(
                            window.AB_BUILD &&
                            !Object.isFrozen(
                                window.AB_BUILD
                            )
                        ){

                            window.AB_BUILD.version =
                                version;
                        }
                    }

                    function boot(){

                        refresh();

                        const root =
                            document.getElementById(
                                "window"
                            ) ||
                            document.body;

                        const observer =
                            new MutationObserver(
                                refresh
                            );

                        observer.observe(

                            root,

                            {
                                childList:true,
                                subtree:true
                            }
                        );

                        window.abVersion0151 =
                            () => ({

                                package:version,

                                build:
                                    window.AB_BUILD
                                    ?.version,

                                network:
                                    typeof window
                                    .abNetwork014,

                                abilities:

                                    typeof window
                                    .abAbilities015
                                    === "function"

                                    ?

                                    "Soulbound"

                                    :

                                    typeof window
                                    .abNetwork015
                                    === "function"

                                    ?

                                    "Network Core"

                                    :

                                    "NOT REGISTERED",

                                autoHost:
                                    Boolean(
                                        window.ArtsBackHost
                                    ),

                                renderBridge:
                                    Boolean(
                                        window
                                        .ArtsBackRenderBridge0141
                                    )
                            });
                    }

                    if(
                        document.readyState ===
                        "loading"
                    ){

                        document.addEventListener(
                            "DOMContentLoaded",
                            boot,
                            {once:true}
                        );

                    }else{

                        boot();
                    }

                }.toString() +

                ")(" +

                JSON.stringify(actual0151) +

                ");";

            base = insertBeforeScript(
                base,
                versionCode0151
            );
        }

        `;

        builder =

            builder.slice(0,match.index) +

            patch +

            builder.slice(match.index);

        log(
            "[OK] Visible version synchronization"
        );
    }

    new vm.Script(
        builder,
        {filename:"tools/build.cjs"}
    );

    write(
        "tools/build.cjs",
        builder
    );

    section("REBUILD");

    const result = cp.spawnSync(

        process.execPath,

        ["tools/build.cjs"],

        {

            cwd:ROOT,

            encoding:"utf8",

            maxBuffer:
                32*1024*1024
        }
    );

    if(result.stdout) {

        log(result.stdout);
    }

    if(result.error) {

        throw result.error;
    }

    if(result.status !== 0) {

        throw new Error(
            result.stderr ||
            "Build failed"
        );
    }

    const finalHTML =
        read("game/index.html");

    section("FINAL VALIDATION");

    for(const name of [

        "abVersion0151",

        "abNetwork014",

        "artsBack013",

        "castleEngine08",

        "abLiquid014"
    ]) {

        log(
            name.padEnd(26) +
            marker(finalHTML,name)
        );
    }

    if(
        !finalHTML.includes(
            "abVersion0151"
        )
    ){

        throw new Error(
            "Version module missing."
        );
    }

    if(exists("game/build.json")) {

        const build = JSON.parse(
            read("game/build.json")
        );

        log(
            "Build metadata: " +
            build.version
        );

        log(
            "Package version: " +
            pkg.version
        );

        if(build.version !== pkg.version) {

            log(
                "[WARNING] Build metadata still differs."
            );
        }
    }

    section("COMPLETED");

    log("Backup: " + backupRoot);

    log("Save files: NOT MODIFIED");

    log("Server gameplay: NOT MODIFIED");

    log("Client gameplay: NOT MODIFIED");

    log("");

    log("Run: npm run dev");

} catch(error) {

    section("ERROR");

    log(error.stack || error.message);

    for(const [file,text] of originals) {

        try {

            if(text === null) {

                if(exists(file)) {

                    fs.unlinkSync(P(file));
                }

            }else{

                write(file,text);
            }

        }catch(restoreError) {

            log(
                "Restore error: " +
                restoreError.message
            );
        }
    }

    process.exitCode = 1;

} finally {

    write(

        "reports/OneWorld0151.txt",

        report.join("\n")
    );

    console.log("");
    console.log(
        "Report: reports/OneWorld0151.txt"
    );
}