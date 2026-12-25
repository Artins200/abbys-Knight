(function projectDoctor(){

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
})();
