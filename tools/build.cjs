(function engineBuilder(){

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

        

        


        /* ARTSBACK_RENDER_BRIDGE_0141 */

        {
            const bridge0141=read(
                "engine/graphics/NetworkBridge.js"
            );

            check(
                bridge0141,
                "NetworkBridge.js"
            );

            eternal=inject(
                eternal,

                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i,

                bridge0141,

                "Original Render Bridge 0.14.1"
            );

            log("Original render bridge 0.14.1");
        }

    
/* ARTSBACK_LIQUID_014 */

        {
            const living014=read(
                "engine/graphics/LivingLiquid.js"
            );

            check(
                living014,
                "LivingLiquid.js"
            );

            eternal=inject(
                eternal,

                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i,

                living014,

                "Living Liquid 0.14"
            );

            log("Living Liquid Renderer 0.14");
        }

        

        /* ARTSBACK_ECLIPSE_016 */

        {

            const recovery016 = read(
                "engine/core/InterfaceRecovery.js"
            );

            const combat016 = read(
                "engine/graphics/EclipseCombat.js"
            );

            check(
                recovery016,
                "InterfaceRecovery.js"
            );

            check(
                combat016,
                "EclipseCombat.js"
            );

            const point016 =
                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

            eternal = inject(

                eternal,

                point016,

                recovery016,

                "Interface Recovery 0.16"
            );

            eternal = inject(

                eternal,

                point016,

                combat016,

                "ECLIPSE Combat 0.16"
            );

            log(
                "Eclipse Graphics 0.16"
            );
        }

    

        /* ARTSBACK_ENGINE_2_STAGE_1 */

        {

            const engineConfig017 =
                JSON.parse(
                    read("config/engine2.json")
                );

            if(engineConfig017.enabled){

                const bridge017 =
                    read(
                        engineConfig017.adapter
                    );

                check(
                    bridge017,
                    engineConfig017.adapter
                );

                const point017 =

                    /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

                eternal = inject(

                    eternal,

                    point017,

                    bridge017,

                    "REBORN II Legacy Adapter"
                );

                log(
                    "REBORN II bridge connected"
                );
            }
        }

        /* ARTSBACK_ABYSS_018 */

        {

            const abyss018 = read(
                "legacy/extensions/abyss018.js"
            );

            check(abyss018, "abyss018.js");

            if(
                !abyss018.includes(
                    "VERSION018_ABYSS"
                ) ||
                !abyss018.includes(
                    "window.artsBack018"
                )
            ){
                throw new Error(
                    "Неполный abyss018.js"
                );
            }

            const point018 =

                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

            eternal = inject(

                eternal,

                point018,

                abyss018,

                "Abyss 0.18"
            );

            log(
                "Abyss 0.18 (Abyssal Wings) connected"
            );
        }


        /* ARTSBACK_ABYSS_019 */

        {

            const layer019 = [

                ["audio019", "legacy/extensions/audio019.js"],
                ["SoundBank", "engine/audio/SoundBank.js"],
                ["motion019", "legacy/extensions/motion019.js"],
                ["bossart019", "legacy/extensions/bossart019.js"],

                /* 0.23: анимированные боссы (bossart019 остаётся запасным) */
                ["PixelRig", "engine/graphics/bosses/PixelRig.js"],
                ["BossActor", "engine/graphics/bosses/BossActor.js"],
                ["BlindRegent", "engine/graphics/bosses/BlindRegent.js"],
                ["RotMother", "engine/graphics/bosses/RotMother.js"],
                ["AshExecutioner", "engine/graphics/bosses/AshExecutioner.js"],
                ["FrostQueen", "engine/graphics/bosses/FrostQueen.js"],
                ["StarDevourer", "engine/graphics/bosses/StarDevourer.js"],
                ["BossStage", "engine/graphics/bosses/BossStage.js"],

                /* 0.25: общий скелет маленьких персонажей и новый рыцарь */
                ["Chibi", "engine/graphics/characters/Chibi.js"],
                ["KnightBody", "engine/graphics/characters/KnightBody.js"],
                ["Mobs", "engine/graphics/characters/Mobs.js"],
                ["Bones", "engine/graphics/characters/Bones.js"],
                ["MobStage", "engine/graphics/characters/MobStage.js"],
                ["Valor", "engine/combat/Valor.js"],
                ["Menace", "engine/combat/Menace.js"],
                ["Rage", "engine/combat/Rage.js"],
                ["Foley", "engine/audio/Foley.js"],

                /* 0.24: характер рыцаря, мифики, вступление и финал */
                ["KnightMood", "engine/animation/KnightMood.js"],
                ["Theatre", "engine/story/Theatre.js"],
                ["Audience", "engine/story/Audience.js"],
                ["Blacksmith", "engine/story/Blacksmith.js"],
                ["StoryIntro", "engine/story/StoryIntro.js"],
                ["Colossus", "engine/graphics/bosses/Colossus.js"],
                ["BossAura", "engine/graphics/bosses/BossAura.js"],
                ["Wings", "engine/graphics/effects/Wings.js"],
                ["MythicArt", "engine/graphics/effects/MythicArt.js"],
                ["FallenCastle", "engine/story/FallenCastle.js"],
                ["SkyBattle", "engine/story/SkyBattle.js"],
                ["Duel", "engine/story/Duel.js"],
                ["Hands", "engine/graphics/characters/Hands.js"],
                ["ThroneHall", "engine/story/ThroneHall.js"],
                ["Endings", "engine/story/Endings.js"],
                ["Farewell", "engine/story/Farewell.js"],
                ["FinalBattle", "engine/story/FinalBattle.js"],
                ["Finale", "engine/story/Finale.js"],
                ["Fate", "engine/story/Fate.js"],
                ["LevelSelect", "engine/story/LevelSelect.js"]
            ];

            const point019 =

                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

            for(const [name, file] of layer019){

                const source019 = read(file);

                check(source019, name + ".js");

                eternal = inject(

                    eternal,

                    point019,

                    source019,

                    "Abyss 0.19 " + name
                );

                log("Abyss 0.19 " + name + " connected");
            }
        }

    

        /* ARTSBACK_EPIC_0174 */

        {

            const epic0174 = read(
                "engine/graphics/EpicFinale174.js"
            );

            check(
                epic0174,
                "EpicFinale174.js"
            );

            const point0174 =
                /console\.info\s*\(\s*["'\x60]%c\s*ABYSS KNIGHT 0\.13\s*[—–-]\s*ETERNAL ABYSS/i;

            eternal = inject(

                eternal,

                point0174,

                epic0174,

                "EPIC FINALE 0.17.4"
            );

            log(
                "Epic Finale & Castle"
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

    

                /* ARTSBACK_REAL_VERSION_0151 */

                const version =

                    safe

                    ? "0.12.0-safe"

                    : JSON.parse(
                        read("package.json")
                    ).version;

                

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

    

        /* ARTSBACK_NETWORK_014 */

        if(!safe){

            const client014=read(
                "multiplayer/client/NetworkClient.js"
            );

            check(
                client014,
                "NetworkClient.js"
            );

            base=insertBeforeScript(
                base,
                client014
            );

            log("Network client 0.14");

            base=base.replace(
                /<title>[\s\S]*?<\/title>/i,

                "<title>Abyss Knight — Bound by Blood</title>"
            );
        }

        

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

        

        /* ARTSBACK_ENGINE_2_CORE */

        if(!safe && config.enableEternal){

            const engineConfig017 =
                JSON.parse(
                    read("config/engine2.json")
                );

            if(engineConfig017.enabled){

                const modules017 =
                    engineConfig017.core.map(
                        filename => {

                            const source =
                                read(filename);

                            check(
                                source,
                                filename
                            );

                            return source;
                        }
                    );

                base = insertBeforeScript(

                    base,

                    modules017.join("\n;\n")
                );

                log(
                    "REBORN II modules: " +
                    modules017.length
                );
            }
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
})();
