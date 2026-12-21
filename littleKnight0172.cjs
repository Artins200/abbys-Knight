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

    fs.writeFileSync(
        P(file),
        text,
        "utf8"
    );
}

/* =====================================================
   ARTSBACK ENGINE II
   LITTLE KNIGHT
===================================================== */

function littleKnight0172(){

"use strict";

const E = window.ArtsBackEngine2;

if(!E){
    throw new Error(
        "ARTSBACK ENGINE II not found"
    );
}

const record = E.modules.get(
    "KnightRenderer"
);

if(!record){
    throw new Error(
        "KnightRenderer not registered"
    );
}

const previousRenderer = record.module;

const PI = Math.PI;
const TAU = PI*2;

let enabled = true;

let frames = 0;

let scale = 1;

let failures = 0;

let lastError = null;

let lastAttack = 0;

let currentWeapon = 0;

/* =====================================================
   SMALL PIXEL ART PALETTE
===================================================== */

const colors = {

    "#":"#090d19",

    "0":"#141b2c",

    "1":"#25334b",

    "2":"#425775",

    "3":"#758da8",

    "4":"#afc3d4",

    "5":"#e1edf1",

    "g":"#9e7138",

    "G":"#e6b85f",

    "Y":"#ffe6a0",

    "e":"#ffae35",

    "E":"#fff2ab",

    "r":"#411027",

    "R":"#77182e",

    "c":"#af263d",

    "C":"#ee514c",

    "b":"#543324"
};

/* =====================================================
   COMPLETELY NEW SMALL SPRITES
===================================================== */

const maps = {

    helmet:[

        "...######...",
        "..#234432#..",
        ".#23454321#.",
        ".#23343221#.",
        "#1233432211#",
        "#ggggGggggg#",
        "#1000000001#",
        "#10EE00EE01#",
        ".#12233211#.",
        "..#121121#..",
        "...######..."
    ],

    torso:[

        "..######..",
        ".#234432#.",
        "#12344321#",
        "#122G3221#",
        ".#12G221#.",
        ".#bbGbbb#.",
        "..#1111#..",
        "...####..."
    ],

    shoulder:[

        ".###.",
        "#343#",
        "#221#",
        ".###."
    ],

    boot:[

        ".##.",
        "#32#",
        "#21#",
        "#123",
        "####"
    ],

    glove:[

        ".##.",
        "#32#",
        "#21#",
        ".##."
    ]
};

const sprites = {};

function compileSprite(map){

    const canvas =
        document.createElement("canvas");

    canvas.width = Math.max(
        ...map.map(row=>row.length)
    );

    canvas.height = map.length;

    const ctx = canvas.getContext("2d");

    for(let y=0;y<map.length;y++){

        for(let x=0;x<map[y].length;x++){

            const color =
                colors[map[y][x]];

            if(!color)continue;

            ctx.fillStyle=color;

            ctx.fillRect(x,y,1,1);
        }
    }

    return canvas;
}

for(const [name,map] of
    Object.entries(maps)){

    sprites[name]=compileSprite(map);
}

/* =====================================================
   WEAPON STYLES
===================================================== */

const weapons = [

    {

        name:"Рыцарский клинок",

        length:16,

        width:2,

        edge:"#a5bfd4",

        core:"#f0faff",

        dark:"#3e526d",

        gem:"#72c6ff"
    },

    {

        name:"Клинок павшей короны",

        length:18,

        width:2,

        edge:"#e4b35b",

        core:"#fff2bd",

        dark:"#80502d",

        gem:"#ffd257"
    },

    {

        name:"Шип разложения",

        length:17,

        width:2,

        edge:"#81c77b",

        core:"#daffbb",

        dark:"#24553f",

        gem:"#79f87b"
    },

    {

        name:"Палач королей",

        length:19,

        width:4,

        edge:"#bc5032",

        core:"#ffba62",

        dark:"#57202c",

        gem:"#ff5828"
    },

    {

        name:"Последняя метель",

        length:18,

        width:3,

        edge:"#79d8f0",

        core:"#e9ffff",

        dark:"#365b91",

        gem:"#a4ffff"
    },

    {

        name:"Чёрное солнце",

        length:20,

        width:3,

        edge:"#a462d4",

        core:"#e9bcff",

        dark:"#352047",

        gem:"#df7fff"
    }
];

/* =====================================================
   DRAWING HELPERS
===================================================== */

function pixel(
    ctx,
    x,y,
    w,h,
    color
){

    ctx.fillStyle=color;

    ctx.fillRect(

        Math.round(x),

        Math.round(y),

        Math.max(1,Math.round(w)),

        Math.max(1,Math.round(h))
    );
}

function sprite(
    ctx,
    name,
    x,y
){

    ctx.drawImage(

        sprites[name],

        Math.round(x),

        Math.round(y)
    );
}

function line(
    ctx,
    x1,y1,
    x2,y2,
    color,
    width=1
){

    ctx.strokeStyle=color;

    ctx.lineWidth=width;

    ctx.beginPath();

    ctx.moveTo(
        Math.round(x1),
        Math.round(y1)
    );

    ctx.lineTo(
        Math.round(x2),
        Math.round(y2)
    );

    ctx.stroke();
}

const glowCache=new Map();

function glow(
    ctx,
    x,y,
    radius,
    color,
    alpha
){

    if(alpha<=0)return;

    if(!glowCache.has(color)){

        const canvas=
            document.createElement(
                "canvas"
            );

        canvas.width=32;
        canvas.height=32;

        const g=
            canvas.getContext("2d");

        const gradient=
            g.createRadialGradient(
                16,16,0,
                16,16,16
            );

        gradient.addColorStop(
            0,color
        );

        gradient.addColorStop(
            .4,color+"65"
        );

        gradient.addColorStop(
            1,color+"00"
        );

        g.fillStyle=gradient;

        g.fillRect(
            0,0,32,32
        );

        glowCache.set(
            color,canvas
        );
    }

    ctx.save();

    ctx.globalCompositeOperation=
        "lighter";

    ctx.globalAlpha*=Math.max(
        0,
        Math.min(1,alpha)
    );

    ctx.drawImage(

        glowCache.get(color),

        x-radius,

        y-radius,

        radius*2,

        radius*2
    );

    ctx.restore();
}

/* =====================================================
   SMALL DYNAMIC CAPE
===================================================== */

function drawCape(
    ctx,data,pose
){

    const time=pose.time;

    const moving=pose.movement;

    const facing=data.facing;

    const dash=data.dash>0;

    const length=12;

    const wind=E.clamp(

        pose.cloth*.67,

        -10,

        10
    );

    for(let i=0;i<length;i++){

        const f=i/(length-1);

        const wave=

            Math.sin(

                time*5.6-

                f*4.3

            )*

            f*

            (1+moving*.9);

        const offset=

            wind*f*f+

            wave-

            facing*2;

        const y=

            -15+

            i-

            f*moving*3-

            (dash?f*5:0);

        const width=

            7+

            Math.round(f*3);

        const x=

            offset-width*.5;

        pixel(

            ctx,

            x,y,

            width,2,

            "#350e23"
        );

        pixel(

            ctx,

            x+1,y,

            width-2,1,

            "#7e1830"
        );

        pixel(

            ctx,

            x+1,y,

            2,1,

            "#be2b40"
        );

        if(i>2){

            pixel(

                ctx,

                x+width-3,

                y,

                1,1,

                "#53142b"
            );
        }

        if(i===9){

            pixel(

                ctx,

                x+1,y,

                width-2,1,

                "#a6663b"
            );
        }

        if(i===length-1){

            pixel(

                ctx,

                x+1,y+1,

                2,1,

                "#72182d"
            );

            pixel(

                ctx,

                x+5,y+1,

                2,2,

                "#4b1026"
            );
        }
    }
}

/* =====================================================
   ANIMATED FEATHER
===================================================== */

function drawFeather(
    ctx,pose
){

    const time=pose.time;

    for(let i=0;i<7;i++){

        const f=i/6;

        const x=

            -1-

            f*(4+pose.movement*2)+

            Math.sin(
                time*4-f*3
            )*f;

        const y=

            -22-

            Math.sin(f*PI)*2.7+

            f*1.4;

        pixel(

            ctx,

            x-1,y,

            3,2,

            "#3e1126"
        );

        pixel(

            ctx,

            x,y,

            2,1,

            "#b6283c"
        );

        if(i%2===0){

            pixel(

                ctx,

                x,y-1,

                1,1,

                "#f15b4a"
            );
        }
    }

    pixel(

        ctx,

        -1,-23,

        2,2,

        "#c39851"
    );
}

/* =====================================================
   LEGS AND WALK CYCLE
===================================================== */

function drawLeg(
    ctx,
    side,
    stride,
    front
){

    const x=

        side*2+

        stride*2.5;

    const lift=

        Math.max(
            0,stride
        )*1.7;

    const y=-5-lift;

    pixel(

        ctx,

        x-1,

        -7,

        3,4,

        "#121a29"
    );

    pixel(

        ctx,

        x,

        -7,

        2,3,

        front?

        "#405671":

        "#26354d"
    );

    sprite(

        ctx,

        "boot",

        x-2,y
    );

    if(front){

        pixel(

            ctx,

            x-1,

            y+1,

            1,1,

            "#a2b6c6"
        );
    }
}

/* =====================================================
   HELMET
===================================================== */

function drawHelmet(
    ctx,pose
){

    drawFeather(
        ctx,pose
    );

    sprite(

        ctx,

        "helmet",

        -6,-22
    );

    const strength=

        .14+

        Math.sin(
            pose.time*3
        )*.035;

    glow(

        ctx,

        0,-14.5,

        5,

        "#ffae38",

        strength
    );

    const shine=

        (pose.time%5.4)/5.4;

    if(shine<.11){

        const f=shine/.11;

        ctx.save();

        ctx.globalCompositeOperation=
            "lighter";

        ctx.globalAlpha*=

            Math.sin(f*PI)*.58;

        const x=-4+f*7;

        pixel(

            ctx,

            x,-20,

            1,1,

            "#c5e4ff"
        );

        pixel(

            ctx,

            x-1,-19,

            1,1,

            "#b0dcff"
        );

        ctx.restore();
    }
}

/* =====================================================
   BODY
===================================================== */

function drawBody(
    ctx,data,pose
){

    sprite(

        ctx,

        "shoulder",

        -7,-15
    );

    sprite(

        ctx,

        "torso",

        -5,-13
    );

    sprite(

        ctx,

        "shoulder",

        3,-15
    );

    pixel(

        ctx,

        -5,-14,

        10,2,

        "#68172d"
    );

    pixel(

        ctx,

        -4,-14,

        7,1,

        "#c02c40"
    );

    const handY=

        -10+

        Math.round(
            pose.stride*.8
        );

    sprite(

        ctx,

        "glove",

        -7,handY
    );

    pixel(

        ctx,

        -1,-9,

        2,2,

        "#c8964d"
    );

    pixel(

        ctx,

        0,-9,

        1,1,

        "#ffe28a"
    );
}

/* =====================================================
   ATTACK ANIMATION
===================================================== */

function getAttack(
    data,pose
){

    const active=
        pose.swing>0;

    const index=

        Math.max(

            0,

            pose.attackCount-1

        )%5;

    const f=E.clamp(

        pose.attackProgress,

        0,1
    );

    const smooth=

        f*f*(3-2*f);

    const bell=

        active?

        Math.sin(f*PI):0;

    let angle=data.angle;

    let reach=0;

    if(active){

        switch(index){

            case 0:

                angle+=

                    (
                        -1.12+
                        smooth*2.24
                    )*data.facing;

                reach=bell*2;

                break;

            case 1:

                angle+=

                    (
                        1.06-
                        smooth*2.12
                    )*data.facing;

                reach=bell*2;

                break;

            case 2:

                angle+=bell*.06;

                reach=bell*5;

                break;

            case 3:

                angle+=

                    (
                        1.25-
                        smooth*2.5
                    )*data.facing;

                reach=bell*2;

                break;

            case 4:

                angle+=

                    (
                        -1.44+
                        smooth*2.88
                    )*data.facing;

                reach=bell*3;

                break;
        }

    }else{

        angle+=

            Math.sin(
                pose.time*2.7
            )*.027;
    }

    return {

        active,

        index,

        angle,

        reach,

        strength:bell
    };
}

/* =====================================================
   SMALL WEAPONS
===================================================== */

function drawSword(
    ctx,data,pose,attack
){

    const w=

        weapons[data.sword]||

        weapons[0];

    const angle=attack.angle;

    const handDistance=

        4+attack.reach;

    const handX=

        Math.cos(angle)*handDistance;

    const handY=

        -10+

        Math.sin(angle)*handDistance;

    line(

        ctx,

        data.facing*4,

        -12,

        handX,

        handY,

        "#101827",

        4
    );

    line(

        ctx,

        data.facing*4,

        -12,

        handX,

        handY,

        "#5a718a",

        2
    );

    ctx.save();

    ctx.translate(

        Math.round(handX),

        Math.round(handY)
    );

    ctx.rotate(angle);

    /* HANDLE */

    pixel(

        ctx,

        -3,-1,

        9,3,

        "#241a23"
    );

    pixel(

        ctx,

        -2,0,

        7,1,

        "#896039"
    );

    pixel(

        ctx,

        -4,-1,

        2,3,

        "#c3964d"
    );

    /* BLADE */

    for(let i=0;i<w.length;i++){

        const f=i/w.length;

        let width=w.width;

        if(i>w.length-4){

            width=Math.max(

                1,

                Math.round(

                    width*

                    (w.length-i)/4
                )
            );
        }

        let offset=0;

        if(data.sword===2){

            offset=

                Math.round(

                    Math.sin(f*PI)*1.3
                );
        }

        const x=6+i;

        const y=

            -Math.floor(width/2)+

            offset;

        pixel(

            ctx,

            x,y-1,

            1,width+2,

            w.dark
        );

        pixel(

            ctx,

            x,y,

            1,width,

            w.edge
        );

        pixel(

            ctx,

            x,y,

            1,1,

            w.core
        );

        if(

            data.sword===3&&

            i>3&&

            i<w.length-3

        ){

            pixel(

                ctx,

                x,

                i%3===0?-1:0,

                1,1,

                "#ff792d"
            );
        }

        if(

            data.sword===5&&

            i>2&&

            i<w.length-3

        ){

            pixel(

                ctx,

                x,0,

                1,1,

                i%4===0?

                "#351943":

                "#df83ff"
            );
        }
    }

    /* CROSSGUARD */

    pixel(

        ctx,

        4,-4,

        2,9,

        "#6b462b"
    );

    pixel(

        ctx,

        5,-4,

        1,8,

        "#e4b95e"
    );

    pixel(

        ctx,

        4,-1,

        3,3,

        "#926232"
    );

    pixel(

        ctx,

        5,0,

        1,1,

        w.gem
    );

    /* INDIVIDUAL WEAPON DETAILS */

    if(data.sword===1){

        pixel(
            ctx,
            6,-3,
            3,1,
            "#e9bd69"
        );

        pixel(
            ctx,
            6,3,
            3,1,
            "#e9bd69"
        );
    }

    if(data.sword===2){

        for(let i=0;i<3;i++){

            pixel(

                ctx,

                10+i*4,

                2,2,1,

                "#81d479"
            );
        }
    }

    if(data.sword===4){

        for(let i=0;i<3;i++){

            pixel(

                ctx,

                9+i*5,

                -2,

                2,1,

                "#bbfaff"
            );
        }
    }

    sprite(

        ctx,

        "glove",

        -2,-2
    );

    if(

        attack.active&&

        data.quality>=1

    ){

        glow(

            ctx,

            w.length,

            0,

            9,

            w.gem,

            attack.strength*.34
        );
    }

    ctx.restore();
}

/* =====================================================
   DASH AFTERIMAGES
===================================================== */

function drawAfterImages(
    ctx,data,pose
){

    if(

        !E.config.afterImages||

        !data.project||

        !pose.afterImages

    )return;

    for(
        const image of
        pose.afterImages
    ){

        const point=data.project(

            image.worldX,

            image.worldY,

            0
        );

        ctx.save();

        ctx.translate(

            Math.round(point.x),

            Math.round(point.y)
        );

        ctx.scale(

            image.facing*scale,

            scale
        );

        ctx.globalCompositeOperation=
            "lighter";

        ctx.globalAlpha*=

            Math.min(

                .3,

                image.life*1.45
            );

        sprite(
            ctx,
            "helmet",
            -6,-22
        );

        sprite(
            ctx,
            "torso",
            -5,-13
        );

        sprite(
            ctx,
            "boot",
            -4,-5
        );

        sprite(
            ctx,
            "boot",
            1,-5
        );

        ctx.restore();
    }
}

/* =====================================================
   FINAL KNIGHT
===================================================== */

function renderKnight(
    ctx,data,pose
){

    currentWeapon=data.sword||0;

    const attack=

        getAttack(data,pose);

    lastAttack=attack.index+1;

    drawAfterImages(

        ctx,data,pose
    );

    ctx.translate(

        Math.round(data.x),

        Math.round(data.y)
    );

    ctx.scale(scale,scale);

    ctx.fillStyle="#0408177d";

    ctx.beginPath();

    ctx.ellipse(

        0,0,

        7,2.5,

        0,0,TAU
    );

    ctx.fill();

    if(

        data.inv>0&&

        Math.floor(
            pose.time*17
        )%2

    ){

        ctx.globalAlpha*=.7;
    }

    drawCape(
        ctx,data,pose
    );

    ctx.save();

    ctx.scale(
        data.facing,1
    );

    drawLeg(

        ctx,

        -1,

        -pose.stride,

        false
    );

    drawLeg(

        ctx,

        1,

        pose.stride,

        true
    );

    ctx.restore();

    const lean=

        pose.lean*.45+

        Math.cos(data.angle)*

        attack.strength*1.4;

    const bob=

        pose.bob*.65;

    ctx.translate(

        Math.round(lean),

        Math.round(bob)
    );

    const behind=

        Math.sin(
            attack.angle
        )<-.35;

    if(behind){

        drawSword(

            ctx,

            data,

            pose,

            attack
        );
    }

    ctx.save();

    ctx.scale(
        data.facing,1
    );

    drawBody(

        ctx,data,pose
    );

    drawHelmet(
        ctx,pose
    );

    ctx.restore();

    if(!behind){

        drawSword(

            ctx,

            data,

            pose,

            attack
        );
    }

    if(pose.hurt>0){

        glow(

            ctx,

            0,-11,

            15,

            "#ff6640",

            pose.hurt*2
        );
    }

    if(data.dash>0){

        glow(

            ctx,

            -data.facing*3,

            -10,

            14,

            "#6eb7f0",

            .16
        );
    }
}

/* =====================================================
   REGISTER
===================================================== */

const renderer={

    draw(ctx,data,pose){

        if(

            !enabled||

            !ctx||

            !data||

            !pose

        ){

            return previousRenderer.draw(

                ctx,data,pose
            );
        }

        let success=false;

        ctx.save();

        try{

            ctx.imageSmoothingEnabled=
                false;

            renderKnight(

                ctx,data,pose
            );

            frames++;

            success=true;

        }catch(error){

            failures++;

            if(
                lastError!==error.message
            ){

                lastError=error.message;

                E.fail(

                    "LittleKnight",

                    error
                );
            }

        }finally{

            ctx.restore();
        }

        if(success){

            return true;
        }

        if(failures>=3){

            enabled=false;
        }

        return previousRenderer.draw(

            ctx,data,pose
        );
    }
};

record.module=renderer;

record.version="0.17.2-LITTLE-KNIGHT";

record.disabled=false;

record.calls=0;

record.failures=0;

record.totalTime=0;

E.gameVersion="0.17.2-alpha.1";

/* =====================================================
   LIVE MODEL SETTINGS
===================================================== */

const STORAGE_KEY=
    "artsback_little_knight_0172";

try{

    const settings=JSON.parse(

        localStorage.getItem(
            STORAGE_KEY
        )||"{}"
    );

    if(
        Number.isFinite(
            settings.scale
        )
    ){

        scale=E.clamp(

            settings.scale,

            .7,1.5
        );
    }

}catch{}

window.abLittleKnight=function(value){

    if(typeof value==="boolean"){

        enabled=value;

        if(value){

            failures=0;

            record.disabled=false;
        }
    }

    return {

        enabled,

        model:"LITTLE KNIGHT",

        frames,

        failures,

        lastError,

        scale,

        height:Math.round(25*scale),

        width:Math.round(15*scale),

        weapon:

            weapons[currentWeapon]?.name||

            weapons[0].name,

        attack:lastAttack
    };
};

window.abKnightSize=function(value){

    const number=Number(value);

    if(Number.isFinite(number)){

        scale=E.clamp(

            number,.7,1.5
        );

        try{

            localStorage.setItem(

                STORAGE_KEY,

                JSON.stringify({

                    scale
                })
            );

        }catch{}
    }

    return {

        scale,

        approximateHeight:

            Math.round(25*scale),

        approximateWidth:

            Math.round(15*scale)
    };
};

window.abCompareKnight=function(){

    enabled=!enabled;

    return enabled?

        "LITTLE KNIGHT":

        "PREVIOUS MODEL";
};

console.info(

    "[ARTSBACK] LITTLE KNIGHT 0.17.2 READY"
);

}

/* =====================================================
   INSTALLER
===================================================== */

const newModule=

    "engine/graphics/characters/LittleKnight.js";

const files=[

    newModule,

    "config/engine2.json",

    "engine/core/EngineKernel.js",

    "engine/debug/EngineMonitor.js",

    "package.json",

    "game/index.html",

    "game/build.json"
];

const previous=new Map();

const backupRoot=

    "backups/before-little-knight-"+

    Date.now();

try{

    console.log("");
    console.log("======================================");
    console.log("        ARTSBACK ENGINE II");
    console.log("        ABYSS KNIGHT 0.17.2");
    console.log("           LITTLE KNIGHT");
    console.log("======================================");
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

                "Не найден файл: "+file
            );
        }
    }

    const config=JSON.parse(

        read("config/engine2.json")
    );

    const pkg=JSON.parse(

        read("package.json")
    );

    if(!config.enabled){

        throw new Error(

            "Engine II disabled"
        );
    }

    if(
        !Array.isArray(config.core)
    ){

        throw new Error(

            "Invalid engine2.json"
        );
    }

    if(

        exists(newModule)||

        config.core.includes(newModule)

    ){

        throw new Error(

            "Little Knight уже установлен."
        );
    }

    if(
        !config.core.includes(

            "engine/graphics/characters/KnightRenderer.js"
        )
    ){

        throw new Error(

            "KnightRenderer not registered."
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

    console.log(
        "[OK] Backup created"
    );

    const source=

        "\n;("+

        littleKnight0172.toString()+

        ")();\n";

    new vm.Script(

        source,

        {filename:newModule}
    );

    write(

        newModule,

        source
    );

    config.core.push(
        newModule
    );

    config.version=
        "0.17.2-alpha.1";

    pkg.version=
        "0.17.2-alpha.1";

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

            "0.17.2-alpha.1"
        );

        text=text.replace(

            /THE AWAKENING 0\.17|THE LAST VOW 0\.17\.1/g,

            "LITTLE KNIGHT 0.17.2"
        );

        new vm.Script(

            text,

            {filename:file}
        );

        write(file,text);
    }

    console.log(
        "[OK] New 12x11 helmet"
    );

    console.log(
        "[OK] Compact armor"
    );

    console.log(
        "[OK] Small animated cape"
    );

    console.log(
        "[OK] Five attack animations"
    );

    console.log(
        "[OK] Six miniature swords"
    );

    console.log(
        "[OK] Previous renderer preserved"
    );

    const result=cp.spawnSync(

        process.execPath,

        ["tools/build.cjs"],

        {

            cwd:ROOT,

            encoding:"utf8",

            maxBuffer:
                32*1024*1024
        }
    );

    if(result.stdout){

        console.log(result.stdout);
    }

    if(result.error){

        throw result.error;
    }

    if(result.status!==0){

        throw new Error(

            result.stderr||

            "Build failed"
        );
    }

    const html=read(

        "game/index.html"
    );

    const originalIndex=

        html.indexOf(

            "function knightRenderer017"
        );

    const newIndex=

        html.indexOf(

            "function littleKnight0172"
        );

    if(

        originalIndex<0||

        newIndex<0||

        newIndex<originalIndex||

        !html.includes(
            "abLittleKnight"
        )

    ){

        throw new Error(

            "Incorrect rendering module order."
        );
    }

    console.log("");
    console.log("======================================");
    console.log("      LITTLE KNIGHT 0.17.2 READY");
    console.log("======================================");
    console.log("");

    console.log(
        "Character height: ~25px"
    );

    console.log(
        "Previous models: PRESERVED"
    );

    console.log(
        "Combat balance: NOT MODIFIED"
    );

    console.log(
        "Save data: NOT MODIFIED"
    );

    console.log(
        "Backup: "+backupRoot
    );

    console.log("");
    console.log("npm run dev");
    console.log("");

}catch(error){

    console.error("");
    console.error(
        "INSTALLATION FAILED"
    );

    console.error(

        error.stack||

        error.message
    );

    for(const [file,content] of previous){

        try{

            if(content===null){

                if(exists(file)){

                    fs.unlinkSync(
                        P(file)
                    );
                }

            }else{

                write(
                    file,content
                );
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