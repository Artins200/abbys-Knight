(function renderBridge0141(){

"use strict";

const VERSION0141_BRIDGE=true;

const SIZE=144;

/* холст игры плотнее её координат */
const FULL=SIZE*HD;

const backup=document.createElement("canvas");

backup.width=FULL;
backup.height=FULL;

const backupContext=
    backup.getContext("2d");

const sprite=document.createElement("canvas");

sprite.width=FULL;
sprite.height=FULL;

const spriteContext=
    sprite.getContext("2d");

let rendering=false;

let knightCalls=0;
let bossCalls=0;

let knightError=null;
let bossError=null;

function capture(
    destination,
    x,y,
    paint,
    scale=1
){

    if(
        rendering||
        !destination||
        !c?.canvas||
        c.canvas.width<FULL||
        c.canvas.height<FULL
    ){
        return false;
    }

    rendering=true;

    const originalProject=project;

    const anchorX=72;
    const anchorY=104;

    const actual=c.canvas;

    let saved=false;

    try{

        backupContext.clearRect(
            0,0,FULL,FULL
        );

        backupContext.drawImage(
            actual,
            0,0,FULL,FULL,
            0,0,FULL,FULL
        );

        c.save();
        saved=true;

        c.setTransform(
            HD,0,0,HD,0,0
        );

        c.globalAlpha=1;

        c.globalCompositeOperation=
            "source-over";

        c.beginPath();

        c.rect(
            0,0,SIZE,SIZE
        );

        c.clip();

        c.clearRect(
            0,0,SIZE,SIZE
        );

        project=function(
            wx,wy,wz=0
        ){
            return {
                x:anchorX,
                y:anchorY-(Number(wz)||0)
            };
        };

        paint(
            anchorX,
            anchorY
        );

        spriteContext.clearRect(
            0,0,FULL,FULL
        );

        spriteContext.drawImage(
            actual,
            0,0,FULL,FULL,
            0,0,FULL,FULL
        );

        destination.save();

        try{

            destination.imageSmoothingEnabled=
                false;

            destination.drawImage(
                sprite,

                Math.round(
                    x-anchorX*scale
                ),

                Math.round(
                    y-anchorY*scale
                ),

                Math.round(SIZE*scale),
                Math.round(SIZE*scale)
            );

        }finally{
            destination.restore();
        }

        return true;

    }finally{

        project=originalProject;

        if(saved){

            c.restore();

            c.save();

            try{

                c.setTransform(
                    HD,0,0,HD,0,0
                );

                c.globalAlpha=1;

                c.globalCompositeOperation=
                    "source-over";

                c.clearRect(
                    0,0,SIZE,SIZE
                );

                c.drawImage(
                    backup,
                    0,0,SIZE,SIZE
                );

            }finally{
                c.restore();
            }
        }

        rendering=false;
    }
}

function knight(
    destination,
    networkPlayer,
    x,y,t,
    moving=false
){

    if(
        typeof drawKnight!=="function"||
        !player||
        !networkPlayer||
        networkPlayer.hp<=0
    ){
        return false;
    }

    const original=player;

    const temporary={
        ...original,

        x:0,
        y:0,

        z:0,

        hp:networkPlayer.hp,

        max:networkPlayer.max,

        angle:networkPlayer.angle||0,

        facing:
            Math.cos(
                networkPlayer.angle||0
            )>=0?1:-1,

        moving,

        walk:t*12,

        swing:networkPlayer.swing||0,

        dash:networkPlayer.dash||0,

        jump:0,

        ult:0,

        inv:networkPlayer.inv||0,

        vx:0,
        vy:0
    };

    let palette=null;
    let previousPalette=null;

    try{

        if(
            typeof heroPalette05!=="undefined"&&
            heroPalette05&&
            !Object.isFrozen(heroPalette05)
        ){

            palette=heroPalette05;

            previousPalette={
                ...palette
            };

            if(networkPlayer.id===0){

                palette.r="#153c67";
                palette.R="#258db9";
                palette.H="#80e2ff";

            }else{

                palette.r="#811f32";
                palette.R="#e44539";
                palette.H="#ff9b66";
            }
        }

        player=temporary;

        const painted=capture(
            destination,

            x,y,

            ()=>{

                drawKnight(
                    0,0,0,

                    temporary.inv>0?
                        .76:1
                );
            },

            1.17
        );

        if(painted)knightCalls++;

        return painted;

    }catch(error){

        if(knightError!==error.message){

            knightError=error.message;

            console.warn(
                "[0141] Original knight renderer:",
                error
            );
        }

        return false;

    }finally{

        player=original;

        if(palette&&previousPalette){
            Object.assign(
                palette,
                previousPalette
            );
        }
    }
}

function boss(
    destination,
    networkBoss,
    t
){

    if(
        !networkBoss||
        typeof drawRegent05!=="function"
    ){
        return false;
    }

    const entity={

        id:70001,

        type:"boss",

        x:networkBoss.x,
        y:networkBoss.y,

        hp:networkBoss.hp,
        max:networkBoss.max,

        bossID06:0,

        phase:networkBoss.phase||1,

        hit:networkBoss.hit||0,

        warn:networkBoss.warn||0,

        angle:networkBoss.angle||0,

        vx:0,
        vy:0,

        shield:0,

        elite:false,

        dead:false,

        freeze:0,
        poison:0,
        weak:0,

        burn:0,

        r:20,

        attackIndex:0,

        resistant:-1,

        /* 0.23: снимок сервера — каждый кадр новый объект,
           анимация привязывается к этому ключу */
        stage023:"net"
    };

    const animated=
        window.ArtsBackBossStage?.draw;

    try{

        const painted=capture(

            destination,

            networkBoss.x,
            networkBoss.y,

            (x,y)=>{

                (animated||drawRegent05)(
                    entity,x,y
                );
            },

            animated?1:1.14
        );

        if(painted)bossCalls++;

        return painted;

    }catch(error){

        if(bossError!==error.message){

            bossError=error.message;

            console.warn(
                "[0141] Original boss renderer:",
                error
            );
        }

        return false;
    }
}

window.ArtsBackRenderBridge0141={
    knight,
    boss,

    report(){

        return {
            knightCalls,
            bossCalls,

            knightError,
            bossError,

            originalKnight:
                typeof drawKnight==="function",

            originalBoss:
                typeof drawRegent05==="function"
        };
    }
};

console.info(
    "[ARTSBACK] Original render bridge 0.14.1"
);

})();
