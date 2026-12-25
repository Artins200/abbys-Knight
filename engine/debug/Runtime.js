(function runtimeMonitor(){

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
})();
