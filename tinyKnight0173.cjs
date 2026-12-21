"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const cp = require("node:child_process");

const ROOT = __dirname;

const P = file => path.join(ROOT,file);

const exists = file => fs.existsSync(P(file));

const read = file =>
    fs.readFileSync(P(file),"utf8");

function write(file,text){

    fs.mkdirSync(
        path.dirname(P(file)),
        {recursive:true}
    );

    fs.writeFileSync(P(file),text,"utf8");
}

/* =====================================================
   ARTSBACK ENGINE II
   TINY KNIGHT
===================================================== */

function tinyKnight0173(){

"use strict";

const E = window.ArtsBackEngine2;

if(!E){
    throw new Error("Engine II not found");
}

const record = E.modules.get("KnightRenderer");

if(!record){
    throw new Error("KnightRenderer not registered");
}

const previous = record.module;

const PI=Math.PI;
const TAU=PI*2;

let enabled=true;
let frames=0;
let failures=0;
let scale=1;
let lastError=null;
let expression="idle";

const palette={

    "#":"#101326",

    "0":"#1b2038",
    "1":"#303d61",
    "2":"#516a92",
    "3":"#829fc3",
    "4":"#b8d3e5",
    "5":"#eff9ff",

    "B":"#704129",
    "G":"#df9e42",
    "Y":"#ffdb78",

    "r":"#681735",
    "R":"#ae2340",
    "C":"#ed3e4d",
    "F":"#ff7b61",

    "b":"#080e20"
};

/* =====================================================
   CARTOON PIXEL ART
===================================================== */

const maps={

    helmet:[

        ".....#####.....",
        "...##34432##...",
        "..#345554332#..",
        ".#34554443321#.",
        ".#34443332221#.",
        "#2333332221111#",
        "#21#########11#",
        "#1#bbbbbbbbb#1#",
        "#1#bbbbbbbbb#1#",
        "#1#bbbbbbbbb#1#",
        ".#2#########1#.",
        "..#123333321#..",
        "...#########..."
    ],

    body:[

        "..######..",
        ".#344432#.",
        "#23343321#",
        "#122G2221#",
        ".#BBYBBB#.",
        "..######.."
    ],

    shoulder:[

        ".###.",
        "#343#",
        "#221#",
        ".###."
    ],

    boot:[

        ".###.",
        "#321#",
        "#1121",
        "#####"
    ],

    glove:[

        ".##.",
        "#43#",
        "#21#",
        ".##."
    ]
};

function compile(map){

    const b=document.createElement("canvas");

    b.width=Math.max(
        ...map.map(s=>s.length)
    );

    b.height=map.length;

    const c=b.getContext("2d");

    for(let y=0;y<map.length;y++){

        for(let x=0;x<map[y].length;x++){

            const col=palette[map[y][x]];

            if(!col)continue;

            c.fillStyle=col;
            c.fillRect(x,y,1,1);
        }
    }

    return b;
}

const sprites={};

for(const [name,map] of Object.entries(maps)){

    sprites[name]=compile(map);
}

/* =====================================================
   WEAPONS
===================================================== */

const swords=[

    ["#f4fbff","#9abfdf","#354a72","#74dfff",15,2],

    ["#fff3b2","#efbb57","#89502b","#ffe579",17,2],

    ["#e8ffb5","#76df88","#245d43","#83ff73",16,2],

    ["#ffe1a0","#ef6530","#71263a","#ff6524",18,4],

    ["#ffffff","#82e5ff","#3266a8","#9affff",17,3],

    ["#f8d5ff","#ba74ef","#401d63","#ec85ff",18,3]
];

/* =====================================================
   DRAWING
===================================================== */

function B(c,x,y,w,h,col){

    c.fillStyle=col;

    c.fillRect(

        Math.round(x),

        Math.round(y),

        Math.max(1,Math.round(w)),

        Math.max(1,Math.round(h))
    );
}

function S(c,id,x,y){

    c.drawImage(

        sprites[id],

        Math.round(x),

        Math.round(y)
    );
}

function L(c,x1,y1,x2,y2,col,w=1){

    c.strokeStyle=col;
    c.lineWidth=w;

    c.beginPath();

    c.moveTo(
        Math.round(x1),
        Math.round(y1)
    );

    c.lineTo(
        Math.round(x2),
        Math.round(y2)
    );

    c.stroke();
}

/* =====================================================
   SCARF
===================================================== */

function scarf(c,d,p){

    const t=p.time;

    const speed=p.movement;

    const face=d.facing;

    const dash=d.dash>0;

    const wind=E.clamp(
        p.cloth*.34,
        -5,5
    );

    for(let layer=0;layer<2;layer++){

        const length=layer===0?12:9;

        for(let i=0;i<length;i++){

            const f=i/(length-1);

            const wave=

                Math.sin(
                    t*6.8-
                    f*5+
                    layer*1.5
                )*

                f*

                (1.15+speed);

            const x=

                -face*3-

                face*i*

                (.55+speed*.42)+

                wind*f;

            const y=

                -10+

                layer*2+

                f*(4-speed*4)+

                wave-

                (dash?f*3:0);

            const width=
                layer===0?3:2;

            B(

                c,

                x,y,

                2,width+1,

                "#53132c"
            );

            B(

                c,

                x,y,

                2,width,

                layer===0?

                "#cf2c42":

                "#922038"
            );

            if(layer===0){

                B(

                    c,
                    x,y,
                    1,1,

                    "#ff6152"
                );
            }
        }
    }
}

/* =====================================================
   FEATHER
===================================================== */

function feather(c,p,d){

    const t=p.time;

    const movement=p.movement;

    for(let i=0;i<6;i++){

        const f=i/5;

        const x=

            -1-

            f*(4+movement*2)+

            Math.sin(
                t*5-f*3
            )*f;

        const y=

            -22-

            Math.sin(f*PI)*2+

            Math.cos(
                t*4.5-f*2
            )*.55*f;

        B(
            c,x-1,y,
            3,2,
            "#64162d"
        );

        B(
            c,x,y,
            2,1,
            "#df3043"
        );

        if(i%2===0){

            B(
                c,x,y-1,
                1,1,
                "#ff8163"
            );
        }
    }

    B(c,-1,-22,3,2,"#b67a35");

    B(c,0,-22,1,1,"#ffe68a");
}

/* =====================================================
   EXPRESSIVE EYES
===================================================== */

function eyes(c,d,p,attack){

    const t=p.time;

    const blinkCycle=

        (
            t+
            Math.sin(t*.37)*.42
        )%3.9;

    const blinking=
        blinkCycle<.105;

    const lowHP=

        d.hp<=Math.max(
            1,d.max*.25
        );

    const eyeColor=lowHP?

        "#ff8055":

        "#ffdc72";

    const highlight=lowHP?

        "#ffbaa0":

        "#fff6c4";

    const lookY=

        Math.sin(d.angle)<-.55?

        -1:0;

    const left=-3;

    const right=2;

    const eyeY=-14;

    if(p.hurt>.065){

        expression="hurt";

        B(c,-3,eyeY,1,1,"#fff0ae");
        B(c,-2,eyeY+1,1,1,"#fff0ae");
        B(c,-3,eyeY+2,1,1,"#fff0ae");

        B(c,3,eyeY,1,1,"#fff0ae");
        B(c,2,eyeY+1,1,1,"#fff0ae");
        B(c,3,eyeY+2,1,1,"#fff0ae");

        return;
    }

    if(d.dash>0){

        expression="dash";

        B(c,-4,eyeY+1,3,1,"#fff0a2");

        B(c,1,eyeY+1,4,1,"#fff0a2");

        return;
    }

    if(attack.active){

        expression="angry";

        B(c,-4,eyeY,1,1,eyeColor);

        B(c,-3,eyeY+1,2,2,eyeColor);

        B(c,-3,eyeY+1,1,1,highlight);

        B(c,4,eyeY,1,1,eyeColor);

        B(c,2,eyeY+1,2,2,eyeColor);

        B(c,3,eyeY+1,1,1,highlight);

        return;
    }

    if(blinking){

        expression="blink";

        B(c,left,eyeY+1,2,1,eyeColor);

        B(c,right,eyeY+1,2,1,eyeColor);

        return;
    }

    expression=lowHP?

        "low-health":

        p.movement>.2?

        "running":

        "idle";

    c.save();

    if(lowHP){

        c.globalAlpha*=

            .76+

            Math.sin(t*7)*.22;
    }

    for(const x of [left,right]){

        B(

            c,

            x,eyeY,

            2,3,

            eyeColor
        );

        B(

            c,

            x,

            eyeY+Math.max(0,1+lookY),

            1,1,

            highlight
        );

        B(

            c,

            x+1,

            eyeY+2,

            1,1,

            lowHP?

            "#ed4e40":

            "#e8a342"
        );
    }

    c.restore();
}

/* =====================================================
   CARTOON WALK
===================================================== */

function leg(c,side,stride){

    const step=stride*2.6;

    const lift=
        Math.max(0,stride)*1.8;

    const x=
        side*2.2+step;

    const y=-4-lift;

    B(

        c,

        x-1,-6,

        3,4,

        "#1c2840"
    );

    B(

        c,

        x,-6,

        1,3,

        "#7089a8"
    );

    S(

        c,

        "boot",

        x-2,y
    );
}

/* =====================================================
   BODY
===================================================== */

function torso(c,d,p){

    const swing=

        Math.round(
            p.stride*1.3
        );

    S(c,"body",-5,-9);

    S(

        c,

        "shoulder",

        -7,-10+swing
    );

    S(

        c,

        "shoulder",

        3,-10-swing
    );

    S(

        c,

        "glove",

        -7,-7+swing
    );

    /* Red scarf around neck */

    B(
        c,
        -6,-10,
        12,3,
        "#5c1530"
    );

    B(
        c,
        -5,-10,
        10,2,
        "#cc2c41"
    );

    B(
        c,
        -4,-10,
        7,1,
        "#ff6252"
    );

    B(
        c,
        -6,-9,
        3,2,
        "#a32138"
    );

    /* Belt */

    B(
        c,
        -4,-5,
        8,1,
        "#6d4628"
    );

    B(
        c,
        -1,-6,
        2,2,
        "#edb550"
    );

    B(
        c,
        0,-6,
        1,1,
        "#fff0a4"
    );
}

/* =====================================================
   HEAD
===================================================== */

function head(c,d,p,attack){

    const tilt=

        p.stride*.045+

        attack.power*.09+

        (
            d.dash>0?.10:0
        );

    c.save();

    c.translate(0,-14);

    c.rotate(tilt);

    c.translate(0,14);

    feather(c,p,d);

    S(

        c,

        "helmet",

        -7,-21
    );

    eyes(c,d,p,attack);

    const shine=

        (p.time%5.6)/5.6;

    if(shine<.12){

        const f=shine/.12;

        c.save();

        c.globalCompositeOperation=
            "lighter";

        c.globalAlpha*=

            Math.sin(f*PI)*.52;

        const x=-4+f*8;

        B(c,x,-19,1,1,"#e9ffff");

        B(c,x-1,-18,1,1,"#c5e8ff");

        c.restore();
    }

    c.restore();
}

/* =====================================================
   ATTACK POSES
===================================================== */

function getAttack(d,p){

    const active=p.swing>0;

    const progress=E.clamp(

        p.attackProgress,

        0,1
    );

    const index=

        Math.max(
            0,p.attackCount-1
        )%5;

    const smooth=

        progress*progress*

        (3-2*progress);

    const power=active?

        Math.sin(progress*PI):0;

    let angle=d.angle;

    let extension=0;

    if(active){

        switch(index){

            case 0:

                angle+=

                    (-1.18+smooth*2.36)*

                    d.facing;

                extension=power*2;

                break;

            case 1:

                angle+=

                    (1.18-smooth*2.36)*

                    d.facing;

                extension=power*2;

                break;

            case 2:

                extension=power*5;

                break;

            case 3:

                angle+=

                    (1.4-smooth*2.8)*

                    d.facing;

                extension=power*2;

                break;

            case 4:

                angle+=

                    (-1.5+smooth*3)*

                    d.facing;

                extension=power*3;

                break;
        }

    }else{

        angle+=

            Math.sin(
                p.time*2.8
            )*.035;
    }

    return {

        active,

        index,

        angle,

        extension,

        power
    };
}

/* =====================================================
   CARTOON SWORD
===================================================== */

function weapon(c,d,p,a){

    const w=swords[d.sword]||swords[0];

    const reach=4+a.extension;

    const x=Math.cos(a.angle)*reach;

    const y=-8+Math.sin(a.angle)*reach;

    L(

        c,

        d.facing*4,-8,

        x,y,

        "#111628",

        4
    );

    L(

        c,

        d.facing*4,-8,

        x,y,

        "#637da0",

        2
    );

    c.save();

    c.translate(
        Math.round(x),
        Math.round(y)
    );

    c.rotate(a.angle);

    B(c,-3,-1,8,3,"#161526");

    B(c,-2,0,6,1,"#966735");

    B(c,-4,-1,2,3,"#ebaf52");

    const length=w[4];

    for(let i=0;i<length;i++){

        let width=w[5];

        const remaining=length-i;

        if(remaining<4){

            width=Math.max(

                1,

                Math.round(
                    width*remaining/4
                )
            );
        }

        const curve=

            d.sword===2?

            Math.round(

                Math.sin(
                    i/length*PI
                )*1.5

            ):0;

        const px=5+i;

        const py=

            -Math.floor(width/2)+

            curve;

        B(

            c,px,py-1,

            1,width+2,

            w[2]
        );

        B(

            c,px,py,

            1,width,

            w[1]
        );

        B(

            c,px,py,

            1,1,

            w[0]
        );

        if(
            d.sword===3&&
            i%3===0
        ){

            B(c,px,0,1,1,"#ff9639");
        }

        if(
            d.sword===5&&
            i>2&&
            remaining>2
        ){

            B(c,px,0,1,1,"#7d34b2");
        }
    }

    B(c,3,-4,3,9,"#684126");

    B(c,4,-4,1,8,"#f0bd5c");

    B(c,3,-1,3,3,"#b78239");

    B(c,4,0,1,1,w[3]);

    if(d.sword===1){

        B(c,6,-3,3,1,"#ffdb79");

        B(c,6,3,3,1,"#ffdb79");
    }

    if(d.sword===2){

        for(let i=0;i<3;i++){

            B(

                c,

                9+i*4,2,

                1,2,

                "#66cd70"
            );
        }
    }

    if(d.sword===4){

        B(c,8,-3,2,1,"#bbffff");

        B(c,13,-3,2,1,"#bbffff");
    }

    S(c,"glove",-2,-2);

    c.restore();
}

/* =====================================================
   DASH GHOSTS
===================================================== */

function ghosts(c,d,p){

    if(

        !E.config.afterImages||

        !d.project

    )return;

    for(const g of p.afterImages||[]){

        const pos=d.project(

            g.worldX,

            g.worldY,

            0
        );

        c.save();

        c.translate(

            Math.round(pos.x),

            Math.round(pos.y)
        );

        c.scale(
            g.facing*scale,
            scale
        );

        c.globalAlpha*=

            Math.min(
                .35,
                g.life*1.65
            );

        c.globalCompositeOperation=
            "lighter";

        S(c,"helmet",-7,-21);

        S(c,"body",-5,-9);

        S(c,"boot",-4,-4);

        S(c,"boot",1,-4);

        c.restore();
    }
}

/* =====================================================
   FINAL CHARACTER
===================================================== */

function drawKnight(c,d,p){

    const a=getAttack(d,p);

    ghosts(c,d,p);

    c.translate(

        Math.round(d.x),

        Math.round(d.y)
    );

    c.scale(scale,scale);

    c.imageSmoothingEnabled=false;

    /* Shadow */

    c.fillStyle="#080c197e";

    c.beginPath();

    c.ellipse(

        0,0,

        7,2,

        0,0,TAU
    );

    c.fill();

    if(

        d.inv>0&&

        Math.floor(
            p.time*16
        )%2

    ){

        c.globalAlpha*=.74;
    }

    scarf(c,d,p);

    /* Cartoon walking cycle */

    c.save();

    c.scale(d.facing,1);

    leg(c,-1,-p.stride);

    leg(c,1,p.stride);

    c.restore();

    /* Squash and stretch */

    const hurt=

        Math.min(
            1,p.hurt/.17
        );

    const dash=d.dash>0?1:0;

    const bounce=

        Math.abs(
            p.stride
        )*p.movement;

    const squashX=

        1+

        hurt*.09+

        dash*.08-

        bounce*.025;

    const squashY=

        1-

        hurt*.10-

        dash*.07+

        bounce*.035;

    const lean=

        p.lean*.44+

        Math.cos(
            d.angle
        )*a.power*1.5;

    const bob=

        p.bob*.68-

        bounce*.45;

    c.translate(

        Math.round(lean),

        Math.round(bob)
    );

    c.scale(squashX,squashY);

    const behind=

        Math.sin(
            a.angle
        )<-.34;

    if(behind){

        weapon(c,d,p,a);
    }

    c.save();

    c.scale(d.facing,1);

    torso(c,d,p);

    head(c,d,p,a);

    if(hurt>0){

        c.save();

        c.globalCompositeOperation=
            "lighter";

        c.globalAlpha*=hurt*.48;

        S(c,"helmet",-7,-21);

        S(c,"body",-5,-9);

        c.restore();
    }

    c.restore();

    if(!behind){

        weapon(c,d,p,a);
    }
}

/* =====================================================
   REGISTRATION
===================================================== */

record.module={

    draw(ctx,data,pose){

        if(!enabled){

            return previous.draw(
                ctx,data,pose
            );
        }

        if(

            !ctx||

            !data||

            !pose||

            data.hp<=0

        ){

            return false;
        }

        ctx.save();

        let success=false;

        try{

            drawKnight(
                ctx,data,pose
            );

            frames++;

            success=true;

        }catch(error){

            failures++;

            if(lastError!==error.message){

                lastError=error.message;

                E.fail(

                    "TinyKnight",

                    error
                );
            }

        }finally{

            ctx.restore();
        }

        if(success)return true;

        if(failures>=3){

            enabled=false;
        }

        return previous.draw(
            ctx,data,pose
        );
    }
};

record.version="0.17.3-TINY-KNIGHT";

record.disabled=false;

record.calls=0;

record.failures=0;

record.totalTime=0;

E.gameVersion="0.17.3-alpha.1";

E.config.newKnight=true;

window.abTinyKnight=function(value){

    if(typeof value==="boolean"){

        enabled=value;

        if(value){

            failures=0;

            record.disabled=false;
        }
    }

    return {

        model:"TINY KNIGHT",

        enabled,

        frames,

        failures,

        lastError,

        expression,

        scale,

        height:Math.round(25*scale)
    };
};

window.abTinySize=function(value){

    const n=Number(value);

    if(Number.isFinite(n)){

        scale=E.clamp(
            n,.7,1.4
        );

        try{

            localStorage.setItem(

                "artsback_tiny_size",

                String(scale)
            );

        }catch{}
    }

    return scale;
};

try{

    const saved=localStorage.getItem(
        "artsback_tiny_size"
    );

    if(saved!==null){

        const value=Number(saved);

        if(Number.isFinite(value)){

            scale=E.clamp(

                value,.7,1.4
            );
        }
    }

}catch{}

console.info(
    "[ARTSBACK] TINY KNIGHT READY"
);

}

/* =====================================================
   INSTALLER
===================================================== */

const moduleFile=
    "engine/graphics/characters/TinyKnight.js";

const files=[

    moduleFile,

    "config/engine2.json",

    "package.json",

    "engine/core/EngineKernel.js",

    "engine/debug/EngineMonitor.js",

    "game/index.html",

    "game/build.json"
];

const previous=new Map();

const backupRoot=
    "backups/before-tiny-knight-"+Date.now();

try{

    console.log("");
    console.log("====================================");
    console.log("           ARTSBACK");
    console.log("      ABYSS KNIGHT 0.17.3");
    console.log("          TINY KNIGHT");
    console.log("====================================");
    console.log("");

    for(const file of [

        "config/engine2.json",

        "engine/core/EngineKernel.js",

        "engine/animation/KnightAnimator.js",

        "engine/graphics/characters/KnightRenderer.js",

        "tools/build.cjs",

        "package.json"

    ]){

        if(!exists(file)){

            throw new Error(
                "Missing file: "+file
            );
        }
    }

    const config=JSON.parse(
        read("config/engine2.json")
    );

    const pkg=JSON.parse(
        read("package.json")
    );

    if(
        !config.enabled||
        !Array.isArray(config.core)
    ){

        throw new Error(
            "Engine II is not enabled"
        );
    }

    if(
        !/^0\.17\./.test(pkg.version)
    ){

        throw new Error(
            "Expected 0.17.x, found "+pkg.version
        );
    }

    if(
        exists(moduleFile)||
        config.core.includes(moduleFile)
    ){

        throw new Error(
            "Tiny Knight already installed"
        );
    }

    for(const file of files){

        const content=

            exists(file)?

            read(file):null;

        previous.set(
            file,content
        );

        if(content!==null){

            write(

                backupRoot+"/"+file,

                content
            );
        }
    }

    const source=

        "\n;("+

        tinyKnight0173.toString()+

        ")();\n";

    new vm.Script(
        source,
        {filename:moduleFile}
    );

    write(moduleFile,source);

    config.core.push(moduleFile);

    config.version=
        "0.17.3-alpha.1";

    pkg.version=
        "0.17.3-alpha.1";

    write(

        "config/engine2.json",

        JSON.stringify(
            config,null,2
        )+"\n"
    );

    write(

        "package.json",

        JSON.stringify(
            pkg,null,2
        )+"\n"
    );

    for(const file of [

        "engine/core/EngineKernel.js",

        "engine/debug/EngineMonitor.js"

    ]){

        if(!exists(file))continue;

        let text=read(file);

        text=text.replace(

            /0\.17\.\d+-alpha\.\d+/g,

            "0.17.3-alpha.1"
        );

        text=text.replace(

            /LITTLE KNIGHT 0\.17\.2|THE AWAKENING 0\.17|THE LAST VOW 0\.17\.1/g,

            "TINY KNIGHT 0.17.3"
        );

        new vm.Script(
            text,
            {filename:file}
        );

        write(file,text);
    }

    console.log("[OK] Cartoon helmet");
    console.log("[OK] Animated eyes");
    console.log("[OK] Dynamic red scarf");
    console.log("[OK] Squash and stretch");
    console.log("[OK] Five attack poses");
    console.log("[OK] Six swords");
    console.log("[OK] Old renderer preserved");

    const build=cp.spawnSync(

        process.execPath,

        ["tools/build.cjs"],

        {

            cwd:ROOT,

            encoding:"utf8",

            maxBuffer:
                32*1024*1024
        }
    );

    if(build.stdout){

        console.log(build.stdout);
    }

    if(build.error){

        throw build.error;
    }

    if(build.status!==0){

        throw new Error(

            build.stderr||

            "Build failed"
        );
    }

    const html=read(
        "game/index.html"
    );

    const index=html.indexOf(
        "function tinyKnight0173"
    );

    const originalIndex=html.indexOf(
        "function knightRenderer017"
    );

    if(

        originalIndex<0||

        index<=originalIndex||

        !html.includes("abTinyKnight")

    ){

        throw new Error(
            "Renderer registration failed"
        );
    }

    console.log("");
    console.log("====================================");
    console.log("      TINY KNIGHT INSTALLED");
    console.log("====================================");
    console.log("");

    console.log("Height: ~25px");
    console.log("Previous renderer preserved.");
    console.log("Save data not modified.");
    console.log("Backup: "+backupRoot);
    console.log("");
    console.log("npm run dev");

}catch(error){

    console.error("");
    console.error("INSTALLATION FAILED");
    console.error("");

    console.error(
        error.stack||error.message
    );

    for(const [file,content] of previous){

        try{

            if(content===null){

                if(exists(file)){
                    fs.unlinkSync(P(file));
                }

            }else{

                write(file,content);
            }

        }catch(restoreError){

            console.error(
                "Restore error:",
                restoreError.message
            );
        }
    }

    process.exitCode=1;
}