"use strict";

/*
    ARTSBACK ENGINE REBORN
    Architecture migration — Stage 1
    Compatibility build system
*/

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const P = (...parts) =>
    path.join(ROOT,...parts);

const exists = name =>
    fs.existsSync(P(name));

const read = name =>
    fs.readFileSync(P(name),"utf8");

function write(name,text){
    const target=P(name);

    fs.mkdirSync(
        path.dirname(target),
        {recursive:true}
    );

    fs.writeFileSync(
        target,
        text,
        "utf8"
    );
}

function mkdir(name){
    fs.mkdirSync(
        P(name),
        {recursive:true}
    );
}

function checkJS(text,name){
    new vm.Script(text,{
        filename:name
    });
}

function fail(message){
    throw new Error(message);
}

function log(message){
    console.log(message);
}

const DIRECTORIES=[

    "assets/sprites/player",
    "assets/sprites/enemies",
    "assets/sprites/bosses",
    "assets/sprites/weapons",
    "assets/sprites/armor",
    "assets/sprites/relics",
    "assets/sprites/environment",

    "assets/audio/music",
    "assets/audio/combat",
    "assets/audio/ambient",
    "assets/audio/interface",

    "assets/fonts",
    "assets/shaders",
    "assets/icons",

    "engine/core",
    "engine/graphics",
    "engine/physics",
    "engine/audio",
    "engine/saves",
    "engine/debug",

    "gameplay/player",
    "gameplay/combat",
    "gameplay/transformations",
    "gameplay/enemies",
    "gameplay/bosses",
    "gameplay/companions",
    "gameplay/equipment",
    "gameplay/relics",

    "world/generation",
    "world/kingdoms",
    "world/castles",
    "world/outdoors",
    "world/rooms",
    "world/weather",
    "world/interactions",
    "world/endless",

    "ui/menu",
    "ui/inventory",
    "ui/upgrades",
    "ui/settings",
    "ui/multiplayer",
    "ui/HUD",
    "ui/styles",

    "data/weapons",
    "data/equipment",
    "data/relics",
    "data/runes",
    "data/enemies",
    "data/bosses",
    "data/balance",

    "multiplayer/client",
    "multiplayer/interpolation",
    "multiplayer/prediction",
    "multiplayer/protocol",

    "shared/simulation",
    "shared/combat",
    "shared/physics",
    "shared/generation",
    "shared/constants",

    "server/rooms",
    "server/players",
    "server/combat",
    "server/enemies",
    "server/matchmaking",
    "server/pvp",
    "server/coop",
    "server/persistence",

    "legacy/engine",
    "legacy/extensions",

    "tools",
    "config",
    "tests",
    "backups",
    "game"
];

const REQUIRED=[
    "package.json",
    "main.cjs",
    "source/game.html",
    "update010.js",
    "update011.js",
    "update012.js",
    "update013.js"
];

const BACKUP="backups/before-reborn";

const managed=[
    "package.json",
    "config/modules.json",
    "tools/build.cjs",
    "tools/doctor.cjs",
    "tools/restore.cjs",
    "engine/debug/Runtime.js",
    "engine/core/EventBus.js",
    "legacy/engine/base.html",
    "legacy/extensions/desktop.js",
    "legacy/extensions/divinity.js",
    "legacy/extensions/arsenal.js",
    "legacy/extensions/eternal.js",
    "game/index.html"
];

const previous=new Map();

function remember(name){
    previous.set(
        name,
        exists(name)?read(name):null
    );
}

function rollback(){
    for(const [name,content] of previous){

        try{
            if(content===null){
                if(exists(name)){
                    fs.unlinkSync(P(name));
                }
            }else{
                write(name,content);
            }

        }catch(error){
            console.error(
                "Rollback error:",
                name,
                error.message
            );
        }
    }
}

/* ==========================================
   NEW BUILD SYSTEM
========================================== */

function engineBuilder(){

    "use strict";

    const fs=require("node:fs");
    const path=require("node:path");
    const vm=require("node:vm");
    const crypto=require("node:crypto");

    const root=path.resolve(__dirname,"..");

    const P=(...parts)=>
        path.join(root,...parts);

    const read=file=>
        fs.readFileSync(P(file),"utf8");

    const safe=process.argv.includes("--safe");

    const config=JSON.parse(
        read("config/modules.json")
    );

    function log(name){
        console.log("[OK] "+name);
    }

    function check(source,name){
        new vm.Script(source,{
            filename:name
        });
    }

    function lineNumber(source,index){
        return source
            .slice(0,index)
            .split("\n").length;
    }

    function inject(source,pattern,content,name){

        const hit=pattern.exec(source);

        if(!hit){
            throw new Error(
                "Не найдена точка подключения: "+
                name
            );
        }

        console.log(
            "[LINK] "+name+
            " / line "+
            lineNumber(source,hit.index)
        );

        return (
            source.slice(0,hit.index)+
            "\n"+
            content+
            "\n"+
            source.slice(hit.index)
        );
    }

    function stage(name,source){

        const id=JSON.stringify(name);

        return [
            "window.ArtsBackRuntime.begin("+id+");",
            source,
            "window.ArtsBackRuntime.complete("+id+");"
        ].join("\n");
    }

    function optionalStage(name,source){

        const id=JSON.stringify(name);

        return [
            "window.ArtsBackRuntime.begin("+id+");",
            "try {",
            source,
            "window.ArtsBackRuntime.complete("+id+");",
            "} catch (__abError) {",
            "window.ArtsBackRuntime.fail("+id+",__abError);",
            "throw __abError;",
            "}"
        ].join("\n");
    }

    function insertBeforeScript(html,source){

        const position=html.search(
            /<script\b/i
        );

        if(position<0){
            throw new Error(
                "HTML не содержит script."
            );
        }

        const block=
            "<script>\n"+
            source+
            "\n</script>\n";

        return (
            html.slice(0,position)+
            block+
            html.slice(position)
        );
    }

    function validateHTML(html){

        const pattern=
            /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;

        let count=0;

        for(const match of html.matchAll(pattern)){

            if(/\bsrc\s*=/i.test(match[1])){
                continue;
            }

            if(!match[2].trim()){
                continue;
            }

            count++;

            check(
                match[2],
                "compiled-game-"+count+".js"
            );
        }

        if(count<2){
            throw new Error(
                "Недостаточно игровых скриптов."
            );
        }

        log(
            "Validated "+count+" inline scripts"
        );
    }

    console.log("");
    console.log("=======================================");
    console.log("       ARTSBACK ENGINE REBORN");
    console.log("         COMPATIBILITY BUILD");
    console.log("=======================================");
    console.log("");

    console.log(
        "Mode: "+
        (safe?"SAFE / 0.12":"NORMAL / 0.13")
    );

    let base=read(config.base);

    const runtime=read(config.runtime);
    const events=read(config.events);

    let desktop=read(
        config.extensions.desktop
    );

    let divinity=read(
        config.extensions.divinity
    );

    let arsenal=read(
        config.extensions.arsenal
    );

    let eternal="";

    if(!safe&&config.enableEternal){
        eternal=read(
            config.extensions.eternal
        );
    }

    check(runtime,"Runtime.js");
    check(events,"EventBus.js");

    check(desktop,"desktop.js");
    check(divinity,"divinity.js");
    check(arsenal,"arsenal.js");

    log("Runtime diagnostics");
    log("Event bus");
    log("Legacy engine");
    log("Desktop extension");
    log("Divinity extension");
    log("Arsenal extension");

    if(eternal){

        check(eternal,"eternal.js");

        if(
            !eternal.includes(
                "VERSION013_ETERNAL"
            )
        ){
            throw new Error(
                "Не найден маркер версии 0.13."
            );
        }

        if(
            !eternal.includes(
                "window.artsBack013"
            )
        ){
            throw new Error(
                "Неполный eternal.js"
            );
        }

        arsenal=inject(
            arsenal,

            /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.12\s*[—–-]\s*THE FALLEN SERAPH/i,

            optionalStage(
                "Eternal 0.13",
                eternal
            ),

            "Eternal 0.13"
        );

        log("Eternal Abyss extension");
    }

    divinity=inject(
        divinity,

        /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.11\s*[—–-]\s*DIVINITY & DAMNATION/i,

        stage(
            "Arsenal 0.12",
            arsenal
        ),

        "Arsenal 0.12"
    );

    desktop=inject(
        desktop,

        /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.10\s*[—–-]\s*THE FALLEN SOVEREIGN/i,

        stage(
            "Divinity 0.11",
            divinity
        ),

        "Divinity 0.11"
    );

    base=inject(
        base,

        /console\.info\s*\(\s*["'`]%c\s*ABYSS KNIGHT 0\.9\s*[—–-]\s*ECHOES OF THE FALLEN/i,

        stage(
            "Desktop 0.10",
            desktop
        ),

        "Desktop 0.10"
    );

    const version=
        eternal?"0.13.0":"0.12.0";

    const metadata={
        version,
        safe,
        builtAt:new Date().toISOString(),
        architecture:"REBORN-1"
    };

    base=insertBeforeScript(
        base,

        [
            "window.AB_BUILD="+
                JSON.stringify(metadata)+";",

            runtime,
            events
        ].join("\n")
    );

    base=base.replace(
        /<title>[\s\S]*?<\/title>/i,

        "<title>Abyss Knight "+
        version+
        " — ArtsBack</title>"
    );

    if(!base.includes("castleEngine08")){
        throw new Error(
            "Castle engine missing."
        );
    }

    if(!base.includes("outdoor08")){
        throw new Error(
            "Outdoor engine missing."
        );
    }

    if(
        eternal&&
        !base.includes("window.artsBack013")
    ){
        throw new Error(
            "Eternal extension was not linked."
        );
    }

    const occurrences=(
        base.match(
            /const\s+VERSION013_ETERNAL\s*=/g
        )||[]
    ).length;

    if(
        eternal&&
        occurrences!==1
    ){
        throw new Error(
            "Duplicate 0.13 module: "+
            occurrences
        );
    }

    validateHTML(base);

    const target=P(
        "game",
        "index.html"
    );

    fs.mkdirSync(
        path.dirname(target),
        {recursive:true}
    );

    const temp=target+".reborn.tmp";

    fs.writeFileSync(
        temp,
        base,
        "utf8"
    );

    fs.renameSync(temp,target);

    const report={
        ...metadata,

        bytes:Buffer.byteLength(base),

        hash:crypto
            .createHash("sha256")
            .update(base)
            .digest("hex")
            .slice(0,16),

        modules:{
            runtime:true,
            events:true,
            desktop:true,
            divinity:true,
            arsenal:true,
            eternal:Boolean(eternal)
        }
    };

    fs.writeFileSync(
        P("game","build.json"),

        JSON.stringify(
            report,null,2
        ),

        "utf8"
    );

    console.log("");
    console.log("=======================================");
    console.log("       STATIC BUILD SUCCESSFUL");
    console.log("=======================================");
    console.log("Version: "+version);

    console.log(
        "Size: "+
        Math.round(report.bytes/1024)+
        " KB"
    );

    console.log("Build: "+report.hash);
    console.log("");
}

/* ==========================================
   RUNTIME MONITOR
========================================== */

function runtimeMonitor(){

    "use strict";

    const state={
        build:window.AB_BUILD||{},
        modules:{},
        active:[],
        errors:[],
        bootTime:performance.now()
    };

    let errorPanel=null;
    let developerPanel=null;

    function showError(message){

        function display(){

            if(!document.body)return;

            if(!errorPanel){

                errorPanel=
                    document.createElement("div");

                errorPanel.id=
                    "artsback-runtime-error";

                Object.assign(
                    errorPanel.style,
                    {
                        position:"fixed",
                        top:"15px",
                        left:"15px",
                        right:"15px",

                        maxHeight:"45vh",
                        overflow:"auto",

                        zIndex:"2147483647",

                        padding:"18px",

                        color:"#ffe6e6",
                        background:"#24131bf5",

                        border:"1px solid #dc5265",

                        whiteSpace:"pre-wrap",
                        fontFamily:"Consolas,monospace",
                        fontSize:"13px",
                        lineHeight:"1.55",

                        boxShadow:
                            "0 12px 60px #000b"
                    }
                );

                document.body.appendChild(
                    errorPanel
                );
            }

            errorPanel.textContent=
                "ARTSBACK ENGINE — RUNTIME ERROR\n\n"+
                message+
                "\n\nF9 — диагностика"+
                "\nНажми на сообщение, чтобы скрыть.";

            errorPanel.onclick=()=>{
                errorPanel.remove();
                errorPanel=null;
            };
        }

        if(document.body){
            display();
        }else{
            document.addEventListener(
                "DOMContentLoaded",
                display,
                {once:true}
            );
        }
    }

    function capture(module,error){

        const message=String(
            error?.stack||
            error?.message||
            error
        );

        const last=state.errors.at(-1);

        if(
            last&&
            last.message===message
        )return;

        state.errors.push({
            module,
            message,
            time:Date.now()
        });

        if(state.errors.length>20){
            state.errors.shift();
        }

        console.error(
            "[ARTSBACK ERROR]",
            module,
            error
        );

        showError(
            "Module: "+module+
            "\n\n"+
            message.slice(0,2200)
        );
    }

    function report(){

        const root=document.getElementById(
            "artsback-arsenal-012"
        )?.shadowRoot;

        return {
            build:state.build,

            modules:state.modules,

            registrations:{
                desktop:
                    typeof window.artsBack010,

                divinity:
                    typeof window.artsBack011,

                arsenal:
                    typeof window.artsBack012,

                eternal:
                    typeof window.artsBack013,

                liquid:
                    typeof window.liquidTest013
            },

            interface:{
                arsenalHost:Boolean(root),

                equipmentCards:
                    root?.querySelectorAll(
                        ".ab13-equipment"
                    ).length||0,

                menuVersion:
                    document.querySelector(
                        ".version06"
                    )?.textContent||null
            },

            errors:state.errors,

            active:state.active,

            uptime:
                Math.round(
                    performance.now()-
                    state.bootTime
                )
        };
    }

    window.ArtsBackRuntime={

        begin(name){

            state.modules[name]={
                status:"INITIALIZING",
                start:performance.now()
            };

            state.active.push(name);

            console.info(
                "[ENGINE] Loading "+name
            );
        },

        complete(name){

            const previous=
                state.modules[name];

            state.modules[name]={
                status:"READY",

                duration:
                    Math.round(
                        performance.now()-
                        (previous?.start||
                        performance.now())
                    )
            };

            state.active=
                state.active.filter(
                    value=>value!==name
                );

            console.info(
                "[ENGINE] Ready "+name
            );
        },

        fail(name,error){

            state.modules[name]={
                status:"FAILED",
                error:String(
                    error?.message||error
                )
            };

            capture(name,error);
        },

        report
    };

    window.abReport=report;

    window.addEventListener(
        "error",
        event=>{

            if(
                !event.error&&
                !event.message
            )return;

            capture(
                state.active.at(-1)||
                "Game runtime",

                event.error||
                event.message
            );
        }
    );

    window.addEventListener(
        "unhandledrejection",
        event=>{

            capture(
                state.active.at(-1)||
                "Async runtime",

                event.reason
            );
        }
    );

    function toggleDeveloper(){

        if(developerPanel){
            developerPanel.remove();
            developerPanel=null;
            return;
        }

        developerPanel=
            document.createElement("pre");

        developerPanel.id=
            "artsback-developer-panel";

        Object.assign(
            developerPanel.style,
            {
                position:"fixed",
                top:"3vh",
                left:"3vw",

                width:"min(640px,90vw)",
                maxHeight:"82vh",

                overflow:"auto",
                margin:"0",
                padding:"22px",

                boxSizing:"border-box",
                background:"#0b1425fa",
                border:"1px solid #c9a46a",

                color:"#bce8d7",
                fontFamily:"Consolas,monospace",
                fontSize:"13px",
                lineHeight:"1.5",

                whiteSpace:"pre-wrap",

                zIndex:"2147483646",

                boxShadow:
                    "0 15px 80px #000c"
            }
        );

        developerPanel.textContent=
            "ARTSBACK ENGINE REBORN\n"+
            "F9 — CLOSE\n\n"+
            JSON.stringify(
                report(),null,2
            );

        document.body.appendChild(
            developerPanel
        );
    }

    window.addEventListener(
        "keydown",
        event=>{

            if(
                event.code!=="F9"||
                event.repeat
            )return;

            event.preventDefault();
            event.stopImmediatePropagation();

            toggleDeveloper();
        },
        true
    );

    window.addEventListener(
        "load",
        ()=>{

            const build=state.build;

            if(
                build.version==="0.13.0"&&
                typeof window.artsBack013!==
                    "function"&&
                !state.errors.length
            ){

                capture(
                    "Boot verification",
                    new Error(
                        "0.13 was included in HTML, "+
                        "but its diagnostics were "+
                        "not registered."
                    )
                );
            }

            console.info(
                "[ARTSBACK] Runtime report:",
                report()
            );
        }
    );

    console.info(
        "[ARTSBACK] Runtime monitor loaded"
    );
}

/* ==========================================
   EVENT BUS
========================================== */

function eventBus(){

    "use strict";

    const listeners=new Map();

    function on(name,callback){

        if(typeof callback!=="function"){
            throw new TypeError(
                "Callback must be a function."
            );
        }

        if(!listeners.has(name)){
            listeners.set(
                name,new Set()
            );
        }

        listeners.get(name).add(
            callback
        );

        return ()=>off(
            name,callback
        );
    }

    function off(name,callback){

        const set=listeners.get(name);

        if(!set)return;

        set.delete(callback);

        if(!set.size){
            listeners.delete(name);
        }
    }

    function once(name,callback){

        const unsubscribe=on(
            name,

            payload=>{
                unsubscribe();
                callback(payload);
            }
        );

        return unsubscribe;
    }

    function emit(name,payload){

        const set=listeners.get(name);

        if(!set)return 0;

        let delivered=0;

        for(const callback of [...set]){

            try{
                callback(payload);
                delivered++;
            }catch(error){
                console.error(
                    "[EVENT ERROR]",
                    name,
                    error
                );
            }
        }

        return delivered;
    }

    window.ArtsBackEvents=
        Object.freeze({
            on,
            off,
            once,
            emit,

            count(name){
                return listeners.get(
                    name
                )?.size||0;
            }
        });
}

/* ==========================================
   PROJECT DOCTOR
========================================== */

function projectDoctor(){

    "use strict";

    const fs=require("node:fs");
    const path=require("node:path");
    const vm=require("node:vm");

    const root=path.resolve(
        __dirname,".."
    );

    const P=name=>
        path.join(root,name);

    const read=name=>
        fs.readFileSync(
            P(name),"utf8"
        );

    const config=JSON.parse(
        read("config/modules.json")
    );

    let failed=0;

    function check(condition,label){

        if(!condition)failed++;

        console.log(
            condition?
            "[OK] "+label:
            "[FAIL] "+label
        );
    }

    console.log("");
    console.log("ARTSBACK ENGINE DOCTOR");
    console.log("");

    const files=[
        config.base,
        config.runtime,
        config.events,

        ...Object.values(
            config.extensions
        ),

        "main.cjs",
        "game/index.html"
    ];

    for(const file of files){

        const exists=
            fs.existsSync(P(file));

        check(exists,file);

        if(
            exists&&
            /\.(js|cjs)$/.test(file)
        ){

            try{
                new vm.Script(
                    read(file),
                    {filename:file}
                );

                check(
                    true,
                    file+" syntax"
                );

            }catch(error){
                check(
                    false,
                    file+": "+error.message
                );
            }
        }
    }

    if(fs.existsSync(P("game/index.html"))){

        const html=read(
            "game/index.html"
        );

        for(const name of [
            "castleEngine08",
            "outdoor08",
            "VERSION012_SERAPH",
            "ArtsBackRuntime",
            "ArtsBackEvents",
            "window.abReport"
        ]){
            check(
                html.includes(name),
                name
            );
        }

        console.log("");

        console.log(
            "0.13 embedded:",
            html.includes(
                "VERSION013_ETERNAL"
            )
        );

        console.log(
            "Liquid renderer:",
            html.includes(
                "function liquid013"
            )
        );

        console.log(
            "New inventory:",
            html.includes(
                "ab13-equipment"
            )
        );

        console.log(
            "HTML size:",
            Math.round(
                Buffer.byteLength(html)/1024
            )+" KB"
        );
    }

    try{
        require.resolve("ws",{
            paths:[root]
        });

        console.log(
            "[OK] ws installed"
        );

    }catch{
        console.log(
            "[INFO] ws not installed"
        );
    }

    console.log("");
    console.log(
        "Static failures: "+failed
    );

    console.log(
        "Use F9 in game for runtime diagnostics."
    );

    if(failed){
        process.exitCode=1;
    }
}

/* ==========================================
   RESTORE LEGACY COMMANDS
========================================== */

function restoreLegacy(){

    "use strict";

    const fs=require("node:fs");
    const path=require("node:path");

    const root=path.resolve(
        __dirname,".."
    );

    const original=path.join(
        root,
        "backups",
        "before-reborn",
        "package.json"
    );

    const current=path.join(
        root,
        "package.json"
    );

    if(!fs.existsSync(original)){
        throw new Error(
            "Backup package.json missing."
        );
    }

    const oldPackage=JSON.parse(
        fs.readFileSync(
            original,"utf8"
        )
    );

    const currentPackage=JSON.parse(
        fs.readFileSync(
            current,"utf8"
        )
    );

    currentPackage.scripts=
        oldPackage.scripts;

    currentPackage.version=
        oldPackage.version;

    currentPackage.description=
        oldPackage.description;

    fs.writeFileSync(
        current,

        JSON.stringify(
            currentPackage,null,2
        )+"\n",

        "utf8"
    );

    console.log(
        "Legacy launch commands restored."
    );

    console.log(
        "Original game sources were not deleted."
    );

    console.log(
        "Run npm start to rebuild the legacy version."
    );
}

function serialize(fn){
    return "("+fn.toString()+")();\n";
}

/* ==========================================
   MIGRATION
========================================== */

try{

    console.log("");
    console.log("=======================================");
    console.log("          ARTSBACK");
    console.log("       ENGINE REBORN");
    console.log("      MIGRATION STAGE 1");
    console.log("=======================================");
    console.log("");

    for(const name of REQUIRED){

        if(!exists(name)){
            fail(
                "Отсутствует файл: "+
                name
            );
        }

        log("[OK] "+name);
    }

    if(exists("config/modules.json")){
        fail(
            "Найдена существующая конфигурация "+
            "REBORN. Повторная миграция отменена, "+
            "чтобы не перезаписать изменения."
        );
    }

    const pkg=JSON.parse(
        read("package.json")
    );

    const base=read(
        "source/game.html"
    );

    const desktop=read(
        "update010.js"
    );

    let divinity=read(
        "update011.js"
    );

    const arsenal=read(
        "update012.js"
    );

    const eternal=read(
        "update013.js"
    );

    checkJS(desktop,"update010.js");
    checkJS(divinity,"update011.js");
    checkJS(arsenal,"update012.js");
    checkJS(eternal,"update013.js");

    if(
        !base.includes("castleEngine08")||
        !base.includes("outdoor08")
    ){
        fail(
            "Не подтверждена гибридная архитектура."
        );
    }

    if(
        !arsenal.includes(
            "VERSION012_SERAPH"
        )
    ){
        fail("Неверный update012.js");
    }

    if(
        !eternal.includes(
            "VERSION013_ETERNAL"
        )||
        !eternal.includes(
            "window.artsBack013"
        )
    ){
        fail(
            "Файл update013.js неполный "+
            "или содержит другую версию."
        );
    }

    const installed012=
        /\/\*\s*ARTSBACK_012_BEGIN\s*\*\/[\s\S]*?\/\*\s*ARTSBACK_012_END\s*\*\//g;

    const blocks=(
        divinity.match(
            installed012
        )||[]
    ).length;

    if(blocks!==1){
        fail(
            "Ожидался один встроенный модуль "+
            "0.12, найдено: "+blocks
        );
    }

    divinity=divinity.replace(
        installed012,
        "\n/* Arsenal is linked by Reborn */\n"
    );

    if(
        divinity.includes(
            "VERSION012_SERAPH"
        )||
        divinity.includes(
            "VERSION013_ETERNAL"
        )
    ){
        fail(
            "Не удалось безопасно отделить "+
            "вложенные обновления."
        );
    }

    checkJS(
        divinity,
        "divinity.js"
    );

    for(const name of managed){
        remember(name);
    }

    remember("game/build.json");

    mkdir(BACKUP);

    const backupFiles=[
        "package.json",
        "package-lock.json",
        "main.cjs",
        "migrate.cjs",
        "source/game.html",
        "update010.js",
        "update011.js",
        "update012.js",
        "update013.js",
        "game/index.html"
    ];

    for(const name of backupFiles){

        if(!exists(name))continue;

        const destination=
            BACKUP+"/"+name;

        if(!exists(destination)){
            write(
                destination,
                read(name)
            );
        }
    }

    log("");
    log("[OK] Original files backed up.");

    for(const folder of DIRECTORIES){
        mkdir(folder);
    }

    log(
        "[OK] Created architecture directories: "+
        DIRECTORIES.length
    );

    write(
        "legacy/engine/base.html",
        base
    );

    write(
        "legacy/extensions/desktop.js",
        desktop
    );

    write(
        "legacy/extensions/divinity.js",
        divinity
    );

    write(
        "legacy/extensions/arsenal.js",
        arsenal
    );

    write(
        "legacy/extensions/eternal.js",
        eternal
    );

    log("[OK] Legacy modules separated.");

    write(
        "engine/core/EventBus.js",
        serialize(eventBus)
    );

    write(
        "engine/debug/Runtime.js",
        serialize(runtimeMonitor)
    );

    write(
        "tools/build.cjs",
        serialize(engineBuilder)
    );

    write(
        "tools/doctor.cjs",
        serialize(projectDoctor)
    );

    write(
        "tools/restore.cjs",
        serialize(restoreLegacy)
    );

    const config={

        architecture:"REBORN-1",

        enableEternal:true,

        base:
            "legacy/engine/base.html",

        runtime:
            "engine/debug/Runtime.js",

        events:
            "engine/core/EventBus.js",

        extensions:{
            desktop:
                "legacy/extensions/desktop.js",

            divinity:
                "legacy/extensions/divinity.js",

            arsenal:
                "legacy/extensions/arsenal.js",

            eternal:
                "legacy/extensions/eternal.js"
        }
    };

    write(
        "config/modules.json",

        JSON.stringify(
            config,null,2
        )+"\n"
    );

    log("[OK] Module configuration.");
    log("[OK] Runtime monitor.");
    log("[OK] Event bus.");
    log("[OK] New builder.");
    log("[OK] Project doctor.");

    pkg.scripts={
        ...pkg.scripts,

        "build":
            "node tools/build.cjs",

        "migrate":
            "node tools/build.cjs",

        "start":
            "node tools/build.cjs && electron .",

        "dev":
            "node tools/build.cjs && electron . --dev",

        "safe":
            "node tools/build.cjs --safe && electron . --dev",

        "doctor":
            "node tools/doctor.cjs",

        "restore:legacy":
            "node tools/restore.cjs",

        "dist":
            "node tools/build.cjs && electron-builder --win nsis",

        "portable":
            "node tools/build.cjs && electron-builder --win portable"
    };

    pkg.version="0.13.0";

    pkg.description=
        "Abyss Knight — ArtsBack Engine Reborn";

    write(
        "package.json",

        JSON.stringify(
            pkg,null,2
        )+"\n"
    );

    console.log("");
    console.log("Starting first build...");
    console.log("");

    const build=cp.spawnSync(
        process.execPath,

        ["tools/build.cjs"],

        {
            cwd:ROOT,
            encoding:"utf8",
            maxBuffer:20*1024*1024
        }
    );

    if(build.stdout){
        console.log(build.stdout);
    }

    if(build.error){
        throw build.error;
    }

    if(build.status!==0){
        fail(
            build.stderr||
            "First build failed."
        );
    }

    const finalGame=read(
        "game/index.html"
    );

    for(const marker of [
        "ArtsBackRuntime",
        "ArtsBackEvents",
        "VERSION012_SERAPH",
        "VERSION013_ETERNAL",
        "window.artsBack013"
    ]){

        if(!finalGame.includes(marker)){
            fail(
                "Missing compiled marker: "+
                marker
            );
        }
    }

    console.log("");
    console.log("=======================================");
    console.log("     REBORN MIGRATION COMPLETED");
    console.log("=======================================");
    console.log("");

    console.log("Original files preserved.");
    console.log("Backup: backups/before-reborn");
    console.log("");

    console.log("Launch: npm run dev");
    console.log("Safe mode: npm run safe");
    console.log("Diagnostics: npm run doctor");
    console.log("In-game diagnostics: F9");
    console.log("");

}catch(error){

    console.error("");
    console.error("MIGRATION FAILED");
    console.error(error.stack||error.message);

    rollback();

    console.error("");
    console.error(
        "Managed files restored where possible."
    );

    console.error(
        "Original source files were not removed."
    );

    process.exitCode=1;
}