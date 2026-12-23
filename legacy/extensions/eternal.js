(function eternalAbyss013(){

"use strict";

const VERSION013_ETERNAL=true;

const OLD={
    player:drawPlayer,
    hero:drawHero07,
    world:drawWorld,
    hud:drawHUD,
    cinematic:cinematic011,
    activate:activateMythic011,
    finish:finishTransformation011,
    updateForm:updateForm011,
    update,
    main:mainMenu,
    stats:statsMenu,
    render:render012,
    gear:gear012,
    myth:mythics012,
    open:open012,
    change:changeTab012,
    preview:preview012,
    initialize:initialize07,
    ending:ending07,
    enter:enterHall08,
    load:loadMap07,
    hurt,
    sword:drawSword05,
    frame:window.realmFrame07
};

const GOLD="#efc47d";
const WHITE="#fff4d4";

const R=Math.round;
const SIN=Math.sin;
const COS=Math.cos;
const TWO=Math.PI*2;

let localTime=0;
let lastLiquid=null;
let trailTimer=0;
let currentCycle=1;
let cycleBusy=false;
let cycleBanner=0;
let lastGraphicError="";
let lastInterfaceError="";
let lastCycleError="";

const liquidTrails=[];
const liquidEyes=[];
const liquidDrops=[];

function clamp013(value,min,max){
    return Math.max(min,Math.min(max,value));
}

function random013(n){
    const v=SIN(n*127.1+311.7)*43758.5453;
    return v-Math.floor(v);
}

function box013(ctx,x,y,w,h,col){
    ctx.fillStyle=col;

    ctx.fillRect(
        R(x),R(y),
        Math.max(1,R(w)),
        Math.max(1,R(h))
    );
}

function disk013(ctx,x,y,r,col){
    if(r<=0)return;

    ctx.fillStyle=col;
    ctx.beginPath();
    ctx.arc(x,y,r,0,TWO);
    ctx.fill();
}

function ellipse013(ctx,x,y,rx,ry,col){
    if(rx<=0||ry<=0)return;

    ctx.fillStyle=col;
    ctx.beginPath();
    ctx.ellipse(
        x,y,rx,ry,
        0,0,TWO
    );
    ctx.fill();
}

function line013(ctx,x1,y1,x2,y2,col,width=1){
    ctx.strokeStyle=col;
    ctx.lineWidth=width;

    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.stroke();
}

function glow013(ctx,x,y,r,col,power=1){
    if(r<=0)return;

    ctx.save();

    ctx.globalAlpha*=clamp013(
        power,0,1
    );

    ctx.globalCompositeOperation="lighter";

    const gradient=ctx.createRadialGradient(
        x,y,0,x,y,r
    );

    gradient.addColorStop(0,col+"b0");
    gradient.addColorStop(.35,col+"55");
    gradient.addColorStop(1,col+"00");

    ctx.fillStyle=gradient;

    ctx.fillRect(
        x-r,y-r,
        r*2,r*2
    );

    ctx.restore();
}

function quality013(){
    try{
        const raw=localStorage.getItem(
            "artsback_graphics_091"
        );

        if(!raw)return 3;

        const value=JSON.parse(raw);

        return clamp013(
            Number(value.quality??3),
            0,3
        );

    }catch{
        return 3;
    }
}

let qualityCache=quality013();
let qualityTimer=0;

/* =========================================
   LIQUID MATERIALS
========================================= */

const VOID={
    deep:"#03030b",
    dark:"#080713",
    mid:"#160e22",
    light:"#2b152e",
    edge:"#541535",
    shine:"#a72b4d",
    eye:"#ff264d",
    iris:"#ff744b",
    core:"#fff0b0",
    glow:"#e41845",
    pupil:"#12030e"
};

const LIGHT={
    deep:"#8b91bc",
    dark:"#c2c9df",
    mid:"#e8e9ef",
    light:"#fff8e0",
    edge:"#ffd77a",
    shine:"#ffffff",
    eye:"#ffb52b",
    iris:"#fff19a",
    core:"#ffffff",
    glow:"#ffbd4f",
    pupil:"#5c361c"
};

function material013(type,x=0,y=0,t=0){
    if(type===0)return VOID;
    if(type===1)return LIGHT;

    const boundary=
        SIN(y*.23+t*2.2)*4+
        COS(y*.1-t*1.7)*3;

    return x<boundary?VOID:LIGHT;
}

/* =========================================
   EYE GENERATION
========================================= */

for(let i=0;i<26;i++){
    const angle=random013(i+7)*TWO;

    const radius=
        Math.sqrt(random013(i+39));

    liquidEyes.push({
        x:COS(angle)*radius*17,
        y:-27+SIN(angle)*radius*18,
        size:1.4+random013(i+95)*2.2,
        speed:.7+random013(i+27)*1.2,
        phase:random013(i+141)*9,
        offset:random013(i+412)*TWO
    });
}

for(let i=0;i<42;i++){
    liquidDrops.push({
        x:random013(i+209)*2-1,
        speed:.3+random013(i+350)*.85,
        phase:random013(i+599),
        radius:.6+random013(i+202)*1.7,
        drift:random013(i+742)*TWO
    });
}

/* =========================================
   ANIMATED EYES
========================================= */

function eye013(
    ctx,x,y,size,palette,t,
    phase=0,angle=0,main=false
){
    const blink=
        (t+phase*2.9)%
        (3.1+phase*.36);

    let open=1;

    if(blink<.075){
        open=blink/.075;
    }else if(blink<.18){
        open=(.18-blink)/.105;
    }else{
        open=1;
    }

    open=clamp013(open,.055,1);

    const w=size*1.5;
    const h=size*.82*open;

    if(main){
        glow013(
            ctx,x,y,
            size*3,
            palette.glow,
            .55
        );
    }

    ellipse013(
        ctx,x,y,
        w+1,h+1,
        palette.deep
    );

    ellipse013(
        ctx,x,y,
        w,h,
        palette.eye
    );

    if(h<.5)return;

    const px=
        x+COS(angle)*size*.35;

    const py=
        y+SIN(angle)*size*.19;

    ellipse013(
        ctx,px,py,
        size*.64,
        h*.88,
        palette.iris
    );

    ellipse013(
        ctx,px,py,
        Math.max(.6,size*.22),
        h*.86,
        palette.pupil
    );

    if(h>1){
        box013(
            ctx,
            px-size*.32,
            py-h*.52,
            main?2:1,
            main?2:1,
            palette.core
        );
    }

    if(main){
        line013(
            ctx,
            x-w,y,
            x-w-4,y-2,
            palette.edge,
            1.5
        );

        line013(
            ctx,
            x+w,y,
            x+w+4,y-2,
            palette.edge,
            1.5
        );
    }
}

/* =========================================
   LIVING TENDRILS
========================================= */

function tendril013(
    ctx,type,t,index,energy=0
){
    const side=index%2===0?-1:1;

    const phase=index*1.71;

    const length=
        19+
        random013(index+5)*17+
        energy*17;

    const startX=
        side*(9+random013(index+21)*6);

    const startY=
        -9-random013(index+52)*29;

    let previousX=startX;
    let previousY=startY;

    const aim=
        Number(player?.angle)||0;

    const attack=index<2?energy:0;

    for(let j=1;j<=15;j++){
        const f=j/15;

        const direction=
            side*(.9+SIN(t*1.7+phase)*.38);

        const swing=
            SIN(t*3.6+phase+f*5.1);

        let x=
            startX+
            direction*length*f+
            swing*7*f;

        let y=
            startY-
            f*length*.55+
            COS(t*2.6+phase+f*5)*12*f+
            f*f*8;

        if(attack>0){
            x+=COS(aim)*attack*29*f;
            y+=SIN(aim)*attack*29*f;
        }

        const palette=material013(
            type,x,y,t
        );

        const width=
            4.5*(1-f)+.65;

        line013(
            ctx,
            previousX,previousY,
            x,y,
            palette.deep,
            width+1.5
        );

        line013(
            ctx,
            previousX,previousY,
            x,y,
            palette.mid,
            width
        );

        if(j<12){
            line013(
                ctx,
                previousX,previousY-1,
                x,y-1,
                palette.light,
                Math.max(.5,width*.28)
            );
        }

        previousX=x;
        previousY=y;
    }

    if(index%3===0){
        const palette=material013(
            type,
            previousX,
            previousY,
            t
        );

        eye013(
            ctx,
            previousX,
            previousY,
            1.8,
            palette,
            t,
            index+1,
            aim
        );
    }
}

/* =========================================
   MAIN LIQUID BODY
========================================= */

function body013(ctx,type,t,velocity,energy){

    for(let row=0;row<53;row++){
        const y=-51+row;

        const f=(row-26)/26;

        const widthFactor=
            Math.sqrt(
                Math.max(0,1-f*f)
            );

        let halfWidth=
            20*widthFactor+
            Math.max(0,f)*8;

        halfWidth+=
            SIN(t*3.6+row*.35)*1.6+
            COS(t*2.4+row*.18)*1.35;

        halfWidth+=
            energy*(1-f*f)*3;

        if(row>46){
            halfWidth+=
                (row-46)*1.8;
        }

        const offset=
            SIN(t*2.4+row*.16)*1.8+
            SIN(t*1.5+row*.09)*1.4-
            velocity*(1-f)*2;

        const left=R(offset-halfWidth);
        const right=R(offset+halfWidth);

        if(right<=left)continue;

        if(type!==2){
            const palette=material013(
                type,0,y,t
            );

            box013(
                ctx,left,y,
                right-left,1,
                palette.deep
            );

            if(right-left>5){
                box013(
                    ctx,left+1,y,
                    right-left-2,1,
                    palette.mid
                );

                box013(
                    ctx,left+2,y,
                    2,1,
                    palette.light
                );

                box013(
                    ctx,right-3,y,
                    2,1,
                    palette.dark
                );
            }

            if(row%4===0){
                box013(
                    ctx,left,y,
                    2,1,
                    palette.edge
                );
            }

        }else{
            const divide=R(
                SIN(y*.23+t*2.2)*4+
                COS(y*.1-t*1.7)*3
            );

            const edge=clamp013(
                divide,left,right
            );

            if(edge>left){
                box013(
                    ctx,left,y,
                    edge-left,1,
                    VOID.mid
                );

                box013(
                    ctx,left,y,
                    2,1,
                    VOID.light
                );
            }

            if(right>edge){
                box013(
                    ctx,edge,y,
                    right-edge,1,
                    LIGHT.mid
                );

                box013(
                    ctx,right-2,y,
                    2,1,
                    LIGHT.light
                );
            }

            if(divide>left&&divide<right){
                box013(
                    ctx,divide-1,y,
                    2,1,
                    row%3===0?
                        "#ffffff":
                        "#f2b75b"
                );
            }
        }
    }

    for(let i=0;i<12;i++){
        const phase=i*1.73;

        const x=
            SIN(phase+t*.85)*13;

        const y=
            -9-
            ((i*7+t*6)%32);

        const palette=material013(
            type,x,y,t
        );

        ctx.save();
        ctx.globalAlpha*=.4;

        line013(
            ctx,
            x,y,
            x+SIN(t+phase)*3,
            y-5,
            palette.light,
            1.1
        );

        ctx.restore();
    }
}

/* =========================================
   FLOATING LIQUID
========================================= */

function floating013(ctx,type,t){

    const total=[
        10,18,30,42
    ][qualityCache]||18;

    for(let i=0;i<total;i++){
        const d=liquidDrops[i];

        const f=
            (t*d.speed*.34+d.phase)%1;

        const x=
            d.x*(24+f*10)+
            SIN(t*2+d.drift+f*4)*4;

        const y=
            -3-f*59;

        const palette=material013(
            type,x,y,t
        );

        const radius=
            d.radius*SIN(f*Math.PI);

        if(radius<.15)continue;

        ctx.save();

        ctx.globalAlpha*=
            Math.min(1,(1-f)*3);

        ellipse013(
            ctx,x,y,
            radius,
            radius*1.45,
            palette.mid
        );

        box013(
            ctx,x-1,y-1,
            1,1,
            palette.shine
        );

        ctx.restore();
    }
}

/* =========================================
   SACRED ORBITS
========================================= */

function orbit013(ctx,type,t){

    if(type===0)return;

    const palette=
        type===1?"#ffdb78":"#efbb75";

    for(let i=0;i<3;i++){
        const angle=t*(.35+i*.16);

        ctx.save();

        ctx.translate(
            0,
            -37+SIN(t*1.5+i)*3
        );

        ctx.rotate(
            SIN(angle+i)*.65
        );

        ctx.strokeStyle=palette;
        ctx.lineWidth=i===0?1.5:1;

        ctx.globalAlpha*=
            .7-i*.13;

        ctx.beginPath();

        ctx.ellipse(
            0,0,
            24+i*5,
            6+i*2,
            0,
            angle,
            angle+Math.PI*1.72
        );

        ctx.stroke();

        for(let j=0;j<5;j++){
            const a=
                angle+j*TWO/5;

            const x=
                COS(a)*(24+i*5);

            const y=
                SIN(a)*(6+i*2);

            box013(
                ctx,x-1,y-1,
                2,2,
                "#fff2b1"
            );
        }

        ctx.restore();
    }
}

/* =========================================
   COMPLETE LIQUID CREATURE
========================================= */

function liquid013(
    ctx,x,y,t,type=0,
    scale=1,cinematic=false
){
    if(!ctx)return;

    if(
        !Number.isFinite(x)||
        !Number.isFinite(y)
    )return;

    ctx.save();

    try{
        ctx.translate(R(x),R(y));
        ctx.scale(scale,scale);

        ctx.imageSmoothingEnabled=false;
        ctx.lineCap="round";
        ctx.lineJoin="round";

        const velocity=cinematic?
            0:
            clamp013(
                (Number(player?.vx)||0)/240,
                -1,1
            );

        const energy=cinematic?
            .25:
            clamp013(
                (Number(player?.swing)||0)/.18,
                0,1
            );

        const breathe=
            SIN(t*2.7)*.045;

        ctx.scale(
            1+breathe,
            1-breathe
        );

        const palette=material013(
            type,0,0,t
        );

        ellipse013(
            ctx,0,1,
            28,6,
            "rgba(4,3,15,.56)"
        );

        if(type===0||type===2){
            ellipse013(
                ctx,-4,0,
                25,5,
                "#0b0716"
            );
        }

        if(type===1||type===2){
            glow013(
                ctx,6,-18,49,
                "#ffca59",
                .36
            );
        }

        glow013(
            ctx,0,-24,
            43,
            palette.glow,
            type===0?.27:.44
        );

        orbit013(ctx,type,t);

        const tentacles=
            qualityCache===0?5:
            qualityCache===1?7:10;

        for(let i=0;i<tentacles;i++){
            tendril013(
                ctx,type,t,i,energy
            );
        }

        floating013(ctx,type,t);

        body013(
            ctx,type,t,
            velocity,energy
        );

        for(let i=0;i<9;i++){
            const x=
                -21+i*5.2+
                SIN(t*3+i)*2;

            const length=
                2+
                (SIN(t*3.8+i*2.2)+1)*3;

            const palette=material013(
                type,x,0,t
            );

            ellipse013(
                ctx,x,-2,
                3.5,length,
                palette.mid
            );
        }

        const aim=
            Number(player?.angle)||0;

        const eyeCount=
            qualityCache===0?12:
            qualityCache===1?17:24;

        for(let i=0;i<eyeCount;i++){
            const eye=liquidEyes[i];

            const x=
                eye.x+
                SIN(t*eye.speed+eye.offset)*1.6;

            const y=
                eye.y+
                COS(t*eye.speed+eye.offset)*1.5;

            if(
                Math.abs(x)<8&&
                Math.abs(y+27)<6
            )continue;

            const palette=material013(
                type,x,y,t
            );

            eye013(
                ctx,x,y,
                eye.size,
                palette,
                t*eye.speed,
                eye.phase,
                aim
            );
        }

        eye013(
            ctx,0,-27,
            6.1,
            type===2?{
                ...LIGHT,
                eye:"#ffd16c",
                pupil:"#101025"
            }:palette,
            t,
            1.5,
            aim,
            true
        );

        if(type===2){
            for(let i=0;i<12;i++){
                const a=
                    t*.75+i*TWO/12;

                const x=COS(a)*35;
                const y=-25+SIN(a)*21;

                const col=i%2?
                    "#fff3b0":
                    "#e4315a";

                box013(
                    ctx,x-1,y-1,
                    2,2,col
                );

                if(qualityCache>=2){
                    glow013(
                        ctx,x,y,
                        4,col,.45
                    );
                }
            }
        }

    }finally{
        ctx.restore();
    }
}

/* =========================================
   ACTUAL GAME CHARACTER
========================================= */

function paintTransformed013(){
    if(!form011)return false;

    try{
        const p=playerPoint011();

        let elevation=0;

        if(castleMode08()){
            if(Number.isFinite(player.z)){
                elevation=player.z;
            }
        }

        liquid013(
            c,
            p.x,
            p.y-elevation,
            visualTime,
            form011.type,
            1
        );

        return true;

    }catch(error){
        if(lastGraphicError!==error.message){
            console.error(
                "[ABYSS 013] Liquid renderer:",
                error
            );

            lastGraphicError=error.message;
        }

        return false;
    }
}

drawPlayer=function(...args){
    if(
        form011&&
        castleMode08()&&
        paintTransformed013()
    ){
        return;
    }

    return OLD.player.apply(this,args);
};

drawHero07=function(...args){
    if(
        form011&&
        !castleMode08()&&
        paintTransformed013()
    ){
        return;
    }

    return OLD.hero.apply(this,args);
};

demon011=function(
    ctx,x,y,t,scale=1
){
    liquid013(ctx,x,y,t,0,scale);
};

seraphSprite012=function(
    ctx,x,y,t,scale=1
){
    liquid013(ctx,x,y,t,2,scale);
};

/* =========================================
   TRANSFORMATION CINEMATIC
========================================= */

cinematic011=function(){

    if(!transforming011)return;

    const tr=transforming011;

    const f=clamp013(
        tr.time/tr.duration,
        0,1
    );

    const type=tr.type;

    const t=tr.time;

    const palette=
        type===0?VOID:
        type===1?LIGHT:
        VOID;

    const centerX=VW/2;
    const centerY=VH/2;

    const actor=playerPoint011();

    c.save();

    try{
        const darkness=
            Math.min(.96,f*4);

        c.fillStyle=type===1?
            `rgba(25,20,35,${darkness})`:
            `rgba(3,2,11,${darkness})`;

        c.fillRect(0,0,VW,VH);

        if(f<.38){
            for(let i=0;i<22;i++){
                const a=i*TWO/22;

                const radius=
                    (1-f/.38)*48;

                const x=
                    actor.x+
                    COS(a)*radius;

                const y=
                    actor.y-15+
                    SIN(a)*radius*.72;

                const col=
                    material013(
                        type,x-actor.x,y,t
                    );

                disk013(
                    c,x,y,
                    1+f*8,
                    col.mid
                );

                if(i%3===0){
                    glow013(
                        c,x,y,
                        8,col.glow,.3
                    );
                }
            }
        }

        if(f>.15&&f<.56){

            const reveal=clamp013(
                (f-.15)/.17,
                0,1
            );

            const vanish=clamp013(
                (.56-f)/.08,
                0,1
            );

            const strength=
                reveal*vanish;

            c.save();

            c.globalAlpha*=strength;

            glow013(
                c,
                centerX,centerY,
                95,
                type===1?
                    "#ffce72":
                    "#ff2750",
                .55
            );

            eye013(
                c,
                centerX,
                centerY,
                19+SIN(t*5)*2,
                palette,
                t,
                1.14,
                0,
                true
            );

            if(f>.29){
                for(let i=0;i<24;i++){
                    const x=
                        centerX+
                        (random013(i+5)-.5)*
                        VW*.78;

                    const y=
                        centerY+
                        (random013(i+67)-.5)*
                        VH*.62;

                    if(
                        Math.hypot(
                            x-centerX,
                            y-centerY
                        )<45
                    )continue;

                    eye013(
                        c,x,y,
                        2+random013(i+133)*4,
                        material013(
                            type,x-centerX,y,t
                        ),
                        t,
                        i+2,
                        Math.atan2(
                            centerY-y,
                            centerX-x
                        )
                    );
                }
            }

            c.restore();
        }

        if(f>.48){

            const progress=clamp013(
                (f-.48)/.35,
                0,1
            );

            const blend=clamp013(
                (f-.85)/.15,
                0,1
            );

            const x=
                centerX+
                (actor.x-centerX)*blend;

            const y=
                centerY+36+
                (actor.y-centerY-36)*blend;

            const scale=
                (.3+progress*1.4)*
                (1-blend)+blend;

            c.save();

            c.globalAlpha*=progress;

            for(let i=0;i<30;i++){
                const a=i*TWO/30+t*.22;

                const r=
                    24+progress*95;

                const col=
                    material013(
                        type,COS(a),0,t
                    );

                c.save();

                c.globalAlpha*=.16;

                line013(
                    c,
                    x,y-28,
                    x+COS(a)*r,
                    y-28+SIN(a)*r,
                    col.glow,
                    1+i%3
                );

                c.restore();
            }

            liquid013(
                c,x,y,t,
                type,
                scale,
                true
            );

            c.restore();
        }

        if(f>.77&&f<.94){
            const u=(f-.77)/.17;

            c.save();

            c.strokeStyle=
                type===0?
                "#e92750":
                "#ffe6a6";

            c.globalAlpha*=1-u;
            c.lineWidth=3;

            c.beginPath();

            c.arc(
                centerX,centerY,
                20+u*VW*.65,
                0,TWO
            );

            c.stroke();

            c.restore();
        }

        const flash=
            Math.max(
                0,
                1-Math.abs(f-.83)*18
            );

        if(flash>0){
            c.fillStyle=
                `rgba(255,235,190,${flash*.47})`;

            c.fillRect(0,0,VW,VH);
        }

        const bars=
            SIN(f*Math.PI)*16;

        box013(
            c,0,0,VW,bars,
            "#05050c"
        );

        box013(
            c,0,VH-bars,VW,bars,
            "#05050c"
        );

    }finally{
        c.restore();
    }
};

/* =========================================
   LIQUID TRAILS
========================================= */

function updateTrails013(dt){

    for(let i=liquidTrails.length-1;i>=0;i--){
        const trail=liquidTrails[i];

        trail.life-=dt;

        if(trail.life<=0){
            liquidTrails.splice(i,1);
        }
    }

    if(!form011||!player){
        lastLiquid=null;
        return;
    }

    trailTimer-=dt;

    if(trailTimer>0)return;

    if(
        lastLiquid&&
        Math.hypot(
            player.x-lastLiquid.x,
            player.y-lastLiquid.y
        )<3
    )return;

    trailTimer=.065;

    lastLiquid={
        x:player.x,
        y:player.y
    };

    liquidTrails.push({
        x:player.x,
        y:player.y,
        type:form011.type,
        life:.72,
        max:.72,
        map:mapID07
    });

    while(liquidTrails.length>25){
        liquidTrails.shift();
    }
}

function drawTrails013(){

    if(!liquidTrails.length)return;

    for(const trail of liquidTrails){

        if(trail.map!==mapID07)continue;

        const p=project(
            trail.x,
            trail.y,
            0
        );

        const f=trail.life/trail.max;

        const palette=
            trail.type===0?VOID:
            trail.type===1?LIGHT:
            material013(
                2,trail.x,trail.y,
                localTime
            );

        c.save();

        c.globalAlpha*=f*.48;

        ellipse013(
            c,
            p.x,p.y,
            12*f+3,
            3*f+1,
            palette.mid
        );

        box013(
            c,p.x-3,p.y,
            6*f,1,
            palette.shine
        );

        c.restore();
    }
}

/* =========================================
   SECRET DISCOVERY
========================================= */

function state013(){
    const s=data012();

    if(!s.eternal013){
        s.eternal013={
            cycle:1,
            lastForm:-1,
            alternations:0,
            discovered:false
        };
    }

    const e=s.eternal013;

    e.cycle=Math.max(
        1,
        Math.floor(Number(e.cycle)||1)
    );

    if(s.seraphUnlocked012){
        e.discovered=true;
    }

    return e;
}

activateMythic011=function(...args){

    if(
        home07||
        mode!=="play"||
        transition07||
        form011||
        transforming011
    ){
        return OLD.activate.apply(this,args);
    }

    const s=data012();
    const e=state013();

    const selected=s.mythic;

    if(
        selected===2&&
        s.seraphUnlocked012
    ){
        return OLD.activate.apply(this,args);
    }

    if(selected!==0&&selected!==1){
        return OLD.activate.apply(this,args);
    }

    const requirements=
        seraphRequirements012();

    const ready=
        Array.isArray(requirements)&&
        requirements.length>0&&
        requirements.every(
            item=>Array.isArray(item)&&
            Boolean(item[1])
        );

    const alternating=
        e.lastForm>=0&&
        e.lastForm!==selected;

    const nextCount=
        alternating?
        e.alternations+1:0;

    if(
        ready&&
        nextCount>=2&&
        s.cooldown<=0&&
        player.hp>2&&
        !player.dash&&
        !player.jump
    ){
        const before=s.mythic;
        const unlocked=s.seraphUnlocked012;

        s.seraphUnlocked012=true;
        s.mythic=2;

        activateSeraph012();

        if(transforming011?.type===2){
            e.discovered=true;
            e.alternations=0;
            e.lastForm=selected;

            persist011();
            return;
        }

        s.mythic=before;
        s.seraphUnlocked012=unlocked;
    }

    const result=OLD.activate.apply(
        this,args
    );

    if(transforming011?.type===selected){
        e.lastForm=selected;
        e.alternations=nextCount;

        persist011();
    }

    return result;
};

/* =========================================
   NEW INVENTORY STYLE
========================================= */

const style013=document.createElement("style");

style013.textContent=`

#frame{
    background:
        radial-gradient(
            ellipse at 25% 0%,
            #26314b 0%,
            transparent 48%
        ),
        linear-gradient(
            145deg,
            #111a2d,
            #0b101d 65%,
            #141625
        ) !important;

    border:1px solid #947448 !important;

    box-shadow:
        0 0 0 4px #090d18,
        0 0 0 5px #53442f,
        0 28px 100px #000c,
        inset 0 0 80px #05070d80 !important;
}

#screen{
    background:#050812a8 !important;
    backdrop-filter:blur(5px);
}

#navigation{
    background:
        linear-gradient(
            90deg,
            #101827,
            #121929
        ) !important;

    border-right:1px solid #4e4334 !important;
}

#navigation button{
    transition:
        background .16s,
        border-color .16s,
        color .16s !important;
}

#navigation button:hover{
    background:#273449 !important;
}

#knightPreview{
    display:none !important;
}

.ab13-grid{
    display:grid;
    grid-template-columns:
        repeat(4,minmax(0,1fr));

    gap:11px;
    margin:18px 0;
}

.ab13-equipment{
    position:relative;

    min-height:132px;
    padding:12px 5px;

    display:flex;
    flex-direction:column;
    align-items:center;
    justify-content:center;
    gap:7px;

    color:#d8dfec;

    background:
        radial-gradient(
            ellipse at 50% 35%,
            #2b3950,
            #141e31 72%
        );

    border:1px solid #46516a;
    cursor:pointer;

    font:inherit;

    transition:
        transform .15s,
        background .15s,
        border-color .15s,
        box-shadow .15s;
}

.ab13-equipment:hover{
    transform:translateY(-3px);
    border-color:#d3af6c;
    background:#27344a;
}

.ab13-equipment.chosen{
    border-color:#edc47d;

    box-shadow:
        inset 0 0 30px #c98d282b,
        0 0 15px #efbc5020;
}

.ab13-equipment canvas{
    width:54px !important;
    height:54px !important;

    image-rendering:pixelated;
}

.ab13-equipment strong{
    font-size:14px;
    color:#f2e4c9;
}

.ab13-equipment small{
    color:#8d9bb6;
    font-size:11px;
}

.ab13-pips{
    display:flex;
    gap:4px;
    margin:3px;
}

.ab13-pips i{
    display:block;
    width:8px;
    height:5px;
    background:#364159;
}

.ab13-pips i.on{
    background:#efc47d;
    box-shadow:0 0 6px #ffc75a55;
}

.ab13-panel{
    padding:19px;

    background:
        linear-gradient(
            110deg,
            #1c283b,
            #111828
        );

    border:1px solid #4a5367;
}

.ab13-panel h3{
    color:#efc47d;
    margin:0 0 12px;

    font-size:19px;
    letter-spacing:1px;
}

.ab13-panel p{
    color:#aab8ce;
    line-height:1.6;
}

.ab13-compare{
    display:flex;
    flex-wrap:wrap;
    justify-content:space-between;

    gap:10px;

    padding:12px 0;
    margin:12px 0;

    border-top:1px solid #354057;
    border-bottom:1px solid #354057;
}

.ab13-positive{
    color:#93e8af;
}

.ab13-upgrade{
    padding:13px 22px;
    width:100%;

    background:
        linear-gradient(
            #59432c,
            #34291e
        );

    color:#ffe3a1;
    border:1px solid #c29c60;

    font:inherit;
    font-weight:bold;
    letter-spacing:1px;

    cursor:pointer;
}

.ab13-upgrade:hover:not(:disabled){
    background:#765633;
    box-shadow:
        0 0 22px #e3ae4730;
}

.ab13-upgrade:disabled{
    opacity:.42;
    cursor:not-allowed;
}

.ab13-myth{
    display:grid;
    grid-template-columns:
        repeat(2,minmax(0,1fr));

    gap:17px;
    margin-top:18px;
}

.ab13-myth-card{
    padding:22px;
    text-align:center;

    border:1px solid var(--myth-color);

    background:
        radial-gradient(
            ellipse at center top,
            var(--myth-tint),
            #11192a 73%
        );
}

.ab13-myth-card canvas{
    width:90px !important;
    height:90px !important;

    image-rendering:pixelated;
}

.ab13-myth-card p{
    color:#b2bdd0;
    line-height:1.65;
}

.ab13-myth-card h3{
    color:var(--myth-color);
    min-height:42px;
}

.ab13-flash{
    animation:ab13flash .5s ease-out;
}

@keyframes ab13flash{
    from{
        filter:brightness(2);
        box-shadow:0 0 35px #efbf5b80;
    }
    to{
        filter:brightness(1);
    }
}

@media(max-width:1000px){
    .ab13-grid{
        grid-template-columns:
            repeat(2,minmax(0,1fr));
    }

    .ab13-equipment{
        min-height:105px;
    }
}

@media(max-width:720px){
    .ab13-myth{
        grid-template-columns:1fr;
    }
}

`;

root012.appendChild(style013);

/* =========================================
   HIDE SECRET NAVIGATION
========================================= */

for(let i=tabs012.length-1;i>=0;i--){
    if(tabs012[i]?.[0]==="seraph"){
        tabs012.splice(i,1);
    }
}

function cleanText013(root){

    if(!root)return;

    const walker=document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT
    );

    let node;

    while((node=walker.nextNode())){

        if(
            node.parentElement?.tagName==="STYLE"||
            node.parentElement?.tagName==="SCRIPT"
        )continue;

        let text=node.nodeValue;

        text=text.replace(
            /THE FALLEN SERAPH/gi,
            "ETERNAL ABYSS"
        );

        text=text.replace(
            /Перо серафима/gi,
            "Перо небес"
        );

        text=text.replace(
            /ARTSBACK\s*·\s*0\.12/gi,
            "ARTSBACK · 0.13"
        );

        if(node.nodeValue!==text){
            node.nodeValue=text;
        }
    }
}

function sanitize013(){

    root012.querySelectorAll(
        '[data-action="seraphTab"],'+
        '[data-action="seraph"],'+
        '[data-tab="seraph"],'+
        '[data-id="seraph"]'
    ).forEach(element=>{
        element.remove();
    });

    cleanText013(root012);
}

if(
    Array.isArray(relics011)&&
    relics011[24]&&
    !Object.isFrozen(relics011[24])
){
    relics011[24][0]="Перо небес";
}

preview012=function(){
    // Предпросмотр персонажа удалён.
};

knightPreview012=function(){
    // Старый рендер намеренно отключён.
};

/* =========================================
   GEAR EFFECTS
========================================= */

const gearEffects013=[
    {
        description:
            "Продлевает неуязвимость после получения урона.",
        value:l=>"+"+(l*.025).toFixed(3)+" сек."
    },
    {
        description:
            "Каждые два уровня увеличивают максимальное здоровье.",
        value:l=>"+"+Math.floor(l/2)+" сердец"
    },
    {
        description:
            "Усиливает наносимый оружием урон.",
        value:l=>"+"+(l*6.5).toFixed(1)+"%"
    },
    {
        description:
            "Ускоряет восстановление выносливости.",
        value:l=>"+"+(l*2)+" ед./сек."
    },
    {
        description:
            "Усиливает немечевые атаки и способности.",
        value:l=>"+"+(l*5)+"%"
    },
    {
        description:
            "Ускоряет восстановление после серии атак.",
        value:l=>"+"+(l*8)+"%"
    },
    {
        description:
            "Даёт шанс уменьшить тяжёлый входящий урон.",
        value:l=>"+"+(l*5.5).toFixed(1)+"%"
    },
    {
        description:
            "Даёт дополнительную ярость за убийства.",
        value:l=>"+"+(l*.4).toFixed(1)
    }
];

gear012=function(){

    const s=data012();

    const index=clamp013(
        Math.floor(Number(selection012)||0),
        0,7
    );

    const level=s.gear[index]||0;
    const maxed=level>=5;

    const price=maxed?
        0:gearPrice011(index);

    const available=
        Number(meta.gold||0)+
        Number(currentGold||0);

    const blocked=
        maxed||
        training||
        runType==="daily"||
        available<price;

    const effect=gearEffects013[index];

    const cards=equipment011.map(
        (item,i)=>{

            const l=s.gear[i]||0;

            return `
                <button
                    class="ab13-equipment
                    ${index===i?"chosen":""}"
                    data-action="gearSelect"
                    data-id="${i}"
                >

                    ${icon012("gear",i)}

                    <strong>
                        ${esc012(item[0])}
                    </strong>

                    <div class="ab13-pips">
                        ${Array.from(
                            {length:5},
                            (_,n)=>`
                                <i class="${
                                    n<l?"on":""
                                }"></i>
                            `
                        ).join("")}
                    </div>

                    <small>
                        УРОВЕНЬ ${l} / 5
                    </small>

                </button>
            `;
        }
    ).join("");

    let buttonText=
        "УЛУЧШИТЬ · "+price+" ◆";

    if(maxed){
        buttonText="МАКСИМАЛЬНЫЙ УРОВЕНЬ";
    }else if(training){
        buttonText="ТРЕНИРОВОЧНЫЙ РЕЖИМ";
    }else if(runType==="daily"){
        buttonText="НЕДОСТУПНО В ИСПЫТАНИИ";
    }else if(available<price){
        buttonText=
            "НЕ ХВАТАЕТ "+
            (price-available)+" ◆";
    }

    return `

        ${heading012(
            "Снаряжение",
            "◆ "+available
        )}

        <div class="ab13-grid">

            ${cards}

        </div>

        <div class="ab13-panel">

            <h3>
                ${esc012(equipment011[index][0])}
            </h3>

            <p>
                ${effect.description}
            </p>

            <div class="ab13-compare">

                <span>
                    ${effect.value(level)}
                </span>

                ${
                    maxed?
                    `<span class="ab13-positive">
                        MAX
                    </span>`:
                    `<span class="ab13-positive">
                        → ${effect.value(level+1)}
                    </span>`
                }

            </div>

            <button
                class="ab13-upgrade"
                data-action="upgrade"
                data-id="${index}"
                ${blocked?"disabled":""}
            >
                ${buttonText}
            </button>

        </div>

    `;
};

/* =========================================
   MYTHIC INVENTORY
========================================= */

mythics012=function(){

    const s=data012();

    const available=
        mythicCapacity011()>s.mythics.length;

    const descriptions=[
        "На 10 секунд превращает рыцаря в живую Бездну. Огромный урон, снижение защиты. Цена применения — три сердца.",
        "На 10 секунд превращает рыцаря в живой свет. Восстанавливает здоровье. После завершения временно снижает урон."
    ];

    const cards=mythics011
        .slice(0,2)
        .map((item,id)=>{

            const owned=
                s.mythics.includes(id);

            const active=
                s.mythic===id;

            const action=owned?
                "equipMyth":
                "unlockMyth";

            let text=owned?
                "ВЫБРАТЬ":
                "ПРОБУДИТЬ";

            if(active)text="АКТИВНО";

            if(!owned&&!available){
                text="ЗАПЕЧАТАНО";
            }

            return `

                <div
                    class="ab13-myth-card"
                    style="
                        --myth-color:${item.color};
                        --myth-tint:${
                            id===0?
                            "#481b31":
                            "#4c4128"
                        };
                    "
                >

                    ${icon012("myth",id)}

                    <h3>
                        ${esc012(item.name)}
                    </h3>

                    <p>
                        ${descriptions[id]}
                    </p>

                    <button
                        class="ab13-upgrade"
                        data-action="${action}"
                        data-id="${id}"
                        ${
                            active||
                            (!owned&&!available)?
                            "disabled":""
                        }
                    >
                        ${text}
                    </button>

                </div>

            `;
        }).join("");

    return `

        ${heading012(
            "Мифические реликвии",
            s.mythics.length+" / 2"
        )}

        <div class="ab13-myth">

            ${cards}

        </div>

    `;
};

open012=function(tab="gear"){

    if(tab==="seraph")tab="myth";

    return OLD.open.call(this,tab);
};

changeTab012=function(tab){

    if(tab==="seraph")tab="myth";

    return OLD.change.call(this,tab);
};

window.openArsenal012=open012;

window.inventory011=function(tab="gear"){
    return open012(
        tab==="seraph"?"myth":tab
    );
};

render012=function(...args){

    if(tab012==="seraph"){
        tab012="myth";
    }

    try{
        const result=OLD.render.apply(
            this,args
        );

        sanitize013();

        return result;

    }catch(error){

        lastInterfaceError=error.message;

        console.error(
            "[ABYSS 013] Arsenal:",
            error
        );

        throw error;
    }
};

root012.addEventListener(
    "click",
    event=>{

        const button=event.target.closest?.(
            '[data-action="upgrade"]'
        );

        if(!button||button.disabled)return;

        const index=Number(
            button.dataset.id
        );

        const previous=
            data012().gear[index];

        queueMicrotask(()=>{

            const next=
                data012().gear[index];

            if(next<=previous)return;

            const card=root012.querySelector(
                '.ab13-equipment[data-id="'+
                index+'"]'
            );

            card?.classList.add(
                "ab13-flash"
            );

            sound(
                440,.10,
                "triangle",.03,740
            );

            setTimeout(()=>{
                sound(
                    730,.12,
                    "triangle",.02,970
                );
            },90);
        });
    },
    true
);

/* =========================================
   CHARACTERISTICS FORGE
========================================= */

const forgeStyle013=
    document.createElement("style");

forgeStyle013.textContent=`

#window.abyss-forge-013{
    background:
        radial-gradient(
            ellipse at 25% 0%,
            #26364d,
            transparent 55%
        ),
        linear-gradient(
            145deg,
            #141d2c,
            #0b111e
        ) !important;

    border:1px solid #aa8551 !important;

    box-shadow:
        0 0 0 4px #080d17,
        0 0 0 5px #58462f,
        0 30px 110px #000b !important;

    border-radius:2px !important;
}

#window.abyss-forge-013 .box{
    background:
        linear-gradient(
            110deg,
            #202d41,
            #131d2c
        ) !important;

    border:1px solid #414d63 !important;

    padding:15px !important;
}

#window.abyss-forge-013 button{
    transition:
        background .15s,
        border-color .15s,
        transform .15s;
}

#window.abyss-forge-013 button:hover:not(:disabled){
    border-color:#e9bd75 !important;
    transform:translateY(-2px);
}

#window.abyss-forge-013 h2,
#window.abyss-forge-013 h3{
    color:#f0cc8c !important;
    letter-spacing:1px;
}
`;

document.head.appendChild(forgeStyle013);

let forgePanel013="";

statsMenu=function(...args){

    const result=OLD.stats.apply(
        this,args
    );

    const element=
        document.getElementById("window");

    if(element){
        element.classList.add(
            "abyss-forge-013"
        );

        forgePanel013=panel;
    }

    return result;
};

/* =========================================
   WEAPON MATERIALS
========================================= */

const weapon013=[
    ["#5b728e","#b8d1e9","#eef8ff"],
    ["#835933","#ffc868","#fff3ab"],
    ["#245845","#63dc7d","#d6ff96"],
    ["#782b28","#ef542e","#ffe083"],
    ["#3979ac","#72deff","#efffff"],
    ["#452760","#a860df","#ffb5fb"]
];

drawSword05=function(x,y,a,level){

    let id=0;

    try{
        if(!home07){
            id=Number(
                data012().sword
            )||0;
        }
    }catch{
        id=0;
    }

    if(
        id<1||
        id>5||
        !Number.isFinite(a)
    ){
        return OLD.sword.apply(
            this,arguments
        );
    }

    const colors=weapon013[id];

    const length=[
        20,25,24,27,25,26
    ][id];

    const width=[
        2,2,2,4,2,3
    ][id];

    c.save();

    try{
        c.translate(R(x),R(y));
        c.rotate(a);

        box013(
            c,-5,-1,
            10,3,
            "#563728"
        );

        box013(
            c,-6,-2,
            3,5,
            colors[1]
        );

        box013(
            c,3,-5,
            3,11,
            colors[0]
        );

        box013(
            c,4,-4,
            2,9,
            colors[2]
        );

        for(let i=0;i<length;i++){

            const f=i/length;

            let yOffset=0;

            if(id===2){
                yOffset=
                    -Math.pow(f,2)*5;
            }

            let w=width;

            if(f>.75){
                w=Math.max(
                    .5,
                    width*(1-f)*4
                );
            }

            if(id===3&&f<.62){
                w+=1;
            }

            if(id===5){
                w+=SIN(f*9)*.6;
            }

            box013(
                c,
                6+i,
                yOffset-w,
                1,
                w*2+1,
                colors[0]
            );

            box013(
                c,
                6+i,
                yOffset-w+1,
                1,
                Math.max(1,w*1.25),
                colors[1]
            );

            box013(
                c,
                6+i,
                yOffset-w,
                1,1,
                colors[2]
            );

            if(
                id===3&&
                i%5===0
            ){
                box013(
                    c,6+i,
                    yOffset,
                    1,3,
                    "#ffad3b"
                );
            }

            if(
                id===4&&
                i%6===0
            ){
                box013(
                    c,
                    6+i,
                    yOffset+1,
                    2,2,
                    "#ffffff"
                );
            }
        }

        if(id===1){
            for(const side of [-1,1]){
                box013(
                    c,
                    7,
                    side*4-1,
                    5,2,
                    "#ffcb6d"
                );
            }

            disk013(
                c,6,0,
                1.5,
                "#ed4854"
            );
        }

        if(id===5){
            disk013(
                c,
                14,0,
                3,
                "#150c27"
            );

            disk013(
                c,
                14,0,
                1.3,
                "#ffacec"
            );
        }

        if(qualityCache>=2){
            glow013(
                c,
                length*.68+6,
                0,
                11,
                colors[1],
                .24
            );
        }

    }finally{
        c.restore();
    }
};

/* =========================================
   ATMOSPHERIC RENDERING
========================================= */

const atmospheric013=[];

for(let i=0;i<78;i++){
    atmospheric013.push({
        x:random013(i+900),
        y:random013(i+901),
        size:random013(i+123)*1.2+.35,
        speed:random013(i+513)*5+2,
        phase:random013(i+19)*TWO
    });
}

const regionLight013=[
    "#ffd08a",
    "#83ec9b",
    "#ff773b",
    "#9cecff",
    "#da8eff"
];

function atmosphere013(){

    if(
        home07||
        !player||
        qualityCache===0
    )return;

    const color=
        regionLight013[region07]||
        "#ffce7d";

    const amount=[
        0,15,32,56
    ][qualityCache];

    c.save();

    try{
        for(let i=0;i<amount;i++){

            const particle=
                atmospheric013[i];

            const x=
                (
                    particle.x*VW+
                    SIN(
                        visualTime*.55+
                        particle.phase
                    )*12+
                    VW
                )%VW;

            const y=
                (
                    particle.y*VH-
                    visualTime*particle.speed+
                    VH*10000
                )%VH;

            const opacity=
                .18+
                SIN(
                    visualTime*1.6+
                    particle.phase
                )*.12;

            c.globalAlpha=opacity;

            box013(
                c,x,y,
                particle.size,
                particle.size,
                color
            );
        }

        c.globalAlpha=1;

        if(
            castleMode08()&&
            qualityCache>=2
        ){
            const p=playerPoint011();

            glow013(
                c,
                p.x,p.y-14,
                41,
                color,
                .085
            );

            if(player.ult>0){
                glow013(
                    c,
                    p.x,p.y-15,
                    56,
                    "#ff6645",
                    .26
                );
            }
        }

        if(
            form011&&
            qualityCache>=2
        ){
            const p=playerPoint011();

            const formColor=
                form011.type===0?
                "#ff2250":
                "#ffcf66";

            glow013(
                c,
                p.x,p.y-19,
                57+
                SIN(visualTime*4)*4,
                formColor,
                .16
            );
        }

    }finally{
        c.restore();
    }
}

/* =========================================
   ENDLESS WORLD
========================================= */

function cycleMultiplier013(n){

    n=Math.max(1,n);

    const extra=n-1;

    return {
        hp:
            1+
            extra*.4+
            Math.pow(extra,1.26)*.075,

        speed:
            1+
            Math.min(
                .52,
                extra*.045
            ),

        damage:
            1+
            Math.min(
                2.25,
                extra*.13
            ),

        elite:
            Math.min(
                .48,
                extra*.025
            )
    };
}

function readCycle013(){

    if(
        training||
        runType==="daily"
    ){
        return 1;
    }

    try{
        return state013().cycle;
    }catch{
        return 1;
    }
}

function prepareCycleEnemy013(enemy){

    if(
        !enemy||
        enemy.dead||
        enemy.type==="dummy"||
        currentCycle<=1||
        enemy.eternalCycle013===currentCycle
    )return;

    if(
        !Number.isFinite(enemy.max)||
        !Number.isFinite(enemy.hp)
    )return;

    const balance=
        cycleMultiplier013(currentCycle);

    const ratio=clamp013(
        enemy.hp/
        Math.max(1,enemy.max),
        0,1
    );

    const id=
        String(enemy.uid??enemy.id??0);

    const enemySeed=
        hash(
            String(worldSeed07)+
            ":eternal:"+
            currentCycle+
            ":"+mapID07+
            ":"+id
        );

    const eliteRoll=
        (enemySeed>>>0)/4294967296;

    let eliteBonus=1;

    if(
        !enemy.elite&&
        enemy.type!=="boss"&&
        eliteRoll<balance.elite
    ){
        enemy.elite=true;
        eliteBonus=1.32;
    }

    enemy.max=Math.min(
        1000000000,
        Math.max(
            1,
            Math.round(
                enemy.max*
                balance.hp*
                eliteBonus
            )
        )
    );

    enemy.hp=Math.max(
        1,
        Math.round(enemy.max*ratio)
    );

    if(Number.isFinite(enemy.speed)){
        enemy.speed*=balance.speed;
    }

    enemy.eternalCycle013=currentCycle;
}

function syncEnemyCycle013(){

    if(
        home07||
        training||
        currentCycle<=1||
        !Array.isArray(enemies)
    )return;

    for(const enemy of enemies){
        prepareCycleEnemy013(enemy);
    }
}

let incomingFraction013=0;

hurt=function(amount,reason,...args){

    if(
        currentCycle<=1||
        home07||
        training||
        runType==="daily"||
        !Number.isFinite(amount)||
        amount<=0||
        player?.inv>0||
        player?.shield>0
    ){
        return OLD.hurt.call(
            this,amount,reason,...args
        );
    }

    const balance=
        cycleMultiplier013(currentCycle);

    const rawBonus=
        amount*(balance.damage-1)+
        incomingFraction013;

    const extra=Math.floor(rawBonus);

    const hpBefore=player.hp;

    const result=OLD.hurt.call(
        this,
        amount+extra,
        reason,
        ...args
    );

    if(player.hp<hpBefore){
        incomingFraction013=
            rawBonus-extra;
    }

    return result;
};

loadMap07=function(...args){

    liquidTrails.length=0;
    lastLiquid=null;

    const result=OLD.load.apply(
        this,args
    );

    currentCycle=readCycle013();

    syncEnemyCycle013();

    return result;
};

enterHall08=function(...args){

    liquidTrails.length=0;
    lastLiquid=null;

    const result=OLD.enter.apply(
        this,args
    );

    currentCycle=readCycle013();

    syncEnemyCycle013();

    return result;
};

initialize07=function(...args){

    cycleBusy=false;
    cycleBanner=0;
    currentCycle=1;
    incomingFraction013=0;

    liquidTrails.length=0;
    lastLiquid=null;

    const result=OLD.initialize.apply(
        this,args
    );

    currentCycle=readCycle013();

    syncEnemyCycle013();

    return result;
};

function validEnd013(){

    if(
        home07||
        training||
        runType!=="normal"
    )return false;

    return (
        region07===4&&
        Array.isArray(bosses07)&&
        bosses07.includes(4)
    );
}

ending07=function(...args){

    if(!validEnd013()){
        return OLD.ending.apply(
            this,args
        );
    }

    currentCycle=readCycle013();

    persist07(true);

    const next=currentCycle+1;

    const balance=
        cycleMultiplier013(next);

    menu(
        "ВРАТА ВЕЧНОСТИ",
        `

        <div class="box">

            <h3 style="color:#efc47d">

                ЦИКЛ ${currentCycle} ЗАВЕРШЁН

            </h3>

            <p>

                Последний правитель пал.
                Над королевством воцарилась тишина.

            </p>

            <p>

                Но за пределами разрушенного
                престола открывается другой мир.

            </p>

            <div class="small">

                Следующий цикл: ${next}<br>

                Здоровье врагов:
                ${Math.round(balance.hp*100)}%<br>

                Скорость врагов:
                ${Math.round(balance.speed*100)}%<br>

                Урон врагов:
                ${Math.round(balance.damage*100)}%<br>

                Побеждено существ: ${runKills}

            </div>

        </div>

        <div class="box">

            <p>

                Снаряжение, реликвии,
                техники и развитие рыцаря сохранятся.

                Мир будет создан заново.

            </p>

        </div>

        <button onclick="window.nextCycle013()">

            ВОЙТИ В РАЗЛОМ

        </button>

        <button onclick="window.stayCycle013()">

            ОСТАТЬСЯ В КОРОЛЕВСТВЕ

        </button>

        <button onclick="window.returnHome07()">

            ГЛАВНОЕ МЕНЮ

        </button>

        `,
        "eternal013"
    );
};

window.stayCycle013=function(){

    if(panel!=="eternal013")return;

    resume();
};

window.nextCycle013=function(){

    if(
        cycleBusy||
        panel!=="eternal013"||
        !validEnd013()
    )return;

    const savedKey="artsback_between_worlds_08";

    try{
        persist07(true);

        const saved=
            localStorage.getItem(savedKey);

        if(!saved){
            throw new Error(
                "Не найдено сохранение кампании."
            );
        }

        const parsed=JSON.parse(saved);

        if(
            !parsed.player||
            !parsed.picked||
            !Array.isArray(parsed.bosses)
        ){
            throw new Error(
                "Сохранение имеет неподдерживаемый формат."
            );
        }

        localStorage.setItem(
            "artsback_before_cycle_013",
            saved
        );

    }catch(error){

        lastCycleError=error.message;

        console.error(
            "[ABYSS 013] Cycle backup:",
            error
        );

        message011(
            "Не удалось сохранить мир. Переход отменён."
        );

        return;
    }

    cycleBusy=true;

    const next=readCycle013()+1;

    travel07(()=>{

        try{
            const progression=
                JSON.parse(
                    JSON.stringify(data012())
                );

            progression.eternal013.cycle=next;

            progression.roomGrants={};
            progression.rooms=0;

            /*
             * bossKills служит историей открытий.
             * Уже полученные награды сохраняются.
             */

            const previousSeed=
                String(worldSeed07);

            worldSeed07=
                "ETERNAL-"+next+"-"+
                (
                    hash(
                        previousSeed+
                        ":cycle:"+
                        next
                    )>>>0
                ).toString(36).toUpperCase();

            picked07={
                __divinity011:progression
            };

            defeated07={};

            bosses07=[];

            encounter08=null;
            encounters08=[];

            hallReady08=false;
            hall08=0;

            nearDoor08=null;
            rewardNear08=false;
            rewardChoices08=[];

            pendingChest011=null;
            pendingReward010=null;

            elementWarnings011.length=0;

            form011=null;
            transforming011=null;

            checkpoint07={
                region:0,
                inside:false,
                id:"start",
                x:115,
                y:410
            };

            player.hp=player.max;
            player.inv=2;

            player.vx=0;
            player.vy=0;

            player.dash=0;
            player.jump=0;

            stamina011=100;
            spam011=0;

            currentCycle=next;

            incomingFraction013=0;

            loadMap07(
                0,
                false,
                {
                    x:115,
                    y:410
                }
            );

            checkpoint07={
                region:0,
                inside:false,
                map:mapID07,
                id:"start",
                x:115,
                y:410
            };

            cycleBanner=4;

            campaignExists07=true;

            persist07(true);

            cycleBusy=false;

            sound(
                110,.65,
                "triangle",.045,260
            );

        }catch(error){

            cycleBusy=false;
            lastCycleError=error.message;

            console.error(
                "[ABYSS 013] Cycle transition:",
                error
            );

            /*
             * Не записываем частично созданный мир.
             * Блокируем обычное сохранение до перезапуска.
             */

            home07=true;

            const backup=
                localStorage.getItem(
                    "artsback_before_cycle_013"
                );

            if(backup){
                localStorage.setItem(
                    "artsback_between_worlds_08",
                    backup
                );
            }

            transition07=null;

            mainMenu();

            alert(
                "Переход отменён. "+
                "Предыдущая кампания восстановлена. "+
                "Перезапусти игру."
            );
        }

    },"ЦИКЛ "+next);
};

/* =========================================
   NEW WORLD HUD
========================================= */

function cycleHUD013(){

    if(
        home07||
        training||
        currentCycle<=1
    )return;

    c.save();

    try{
        c.font="bold 7px monospace";
        c.textAlign="right";
        c.textBaseline="top";

        c.fillStyle="#090e1c";

        c.fillRect(
            VW-62,
            35,
            54,12
        );

        c.fillStyle="#e9bf79";

        c.fillText(
            "ЦИКЛ "+currentCycle,
            VW-12,
            38
        );

        if(cycleBanner>0){

            const alpha=clamp013(
                Math.min(
                    cycleBanner,
                    4-cycleBanner
                )*2,
                0,1
            );

            c.globalAlpha*=alpha;

            c.fillStyle="#080c19ce";

            c.fillRect(
                VW/2-100,
                VH*.25-16,
                200,32
            );

            c.textAlign="center";
            c.textBaseline="middle";

            c.font="bold 13px monospace";
            c.fillStyle="#ffe1a5";

            c.fillText(
                "ЦИКЛ "+currentCycle,
                VW/2,
                VH*.25
            );
        }

    }finally{
        c.restore();
    }
}

drawHUD=function(...args){

    const result=OLD.hud.apply(
        this,args
    );

    cycleHUD013();

    return result;
};

/* =========================================
   UPDATE AND WORLD RENDER
========================================= */

update=function(dt){

    localTime+=dt;

    qualityTimer-=dt;

    if(qualityTimer<=0){
        qualityTimer=2;
        qualityCache=quality013();
    }

    if(cycleBanner>0){
        cycleBanner=Math.max(
            0,cycleBanner-dt
        );
    }

    if(!home07){
        updateTrails013(dt);
        syncEnemyCycle013();
    }

    return OLD.update.call(
        this,dt
    );
};

drawWorld=function(...args){

    const result=OLD.world.apply(
        this,args
    );

    if(!home07&&!transition07){

        try{
            c.save();

            try{
                drawTrails013();
                atmosphere013();
            }finally{
                c.restore();
            }

        }catch(error){

            if(lastGraphicError!==error.message){
                lastGraphicError=error.message;

                console.error(
                    "[ABYSS 013] Atmosphere:",
                    error
                );
            }
        }
    }

    return result;
};

/* =========================================
   MAIN MENU
========================================= */

function decorateMain013(){

    document.title=
        "Abyss Knight — Eternal Abyss";

    const subtitle=
        document.querySelector(".subtitle06");

    if(subtitle){
        subtitle.textContent=
            "ETERNAL ABYSS";
    }

    const version=
        document.querySelector(".version06");

    if(version){
        version.textContent=
            "ARTSBACK · 0.13.0";
    }

    const element=
        document.getElementById("window");

    if(element){
        element.classList.remove(
            "abyss-forge-013"
        );

        cleanText013(element);
    }

    sanitize013();
}

mainMenu=function(...args){

    liquidTrails.length=0;
    lastLiquid=null;

    cycleBanner=0;
    cycleBusy=false;

    const result=OLD.main.apply(
        this,args
    );

    decorateMain013();

    return result;
};

window.realmFrame07=function(dt){

    const result=OLD.frame.call(
        this,dt
    );

    if(
        forgePanel013&&
        (
            mode!=="menu"||
            panel!==forgePanel013
        )
    ){
        document.getElementById("window")
            ?.classList.remove(
                "abyss-forge-013"
            );

        forgePanel013="";
    }

    return result;
};

/* =========================================
   TRAINING PREVIEW
========================================= */

window.liquidTest013=function(type=0){

    if(!training||home07){
        console.warn(
            "Сначала открой тренировочный полигон."
        );

        return false;
    }

    type=Number(type);

    if(![0,1,2].includes(type)){
        return false;
    }

    if(opened012){
        close012();
    }

    if(
        form011||
        transforming011||
        transition07
    ){
        return false;
    }

    if(mode!=="play"){
        resume();
    }

    const s=data012();

    if(!s.mythics.includes(0)){
        s.mythics.push(0);
    }

    if(!s.mythics.includes(1)){
        s.mythics.push(1);
    }

    s.cooldown=0;
    s.mythic=type;

    player.hp=player.max;
    player.dash=0;
    player.jump=0;

    if(type===2){
        s.seraphUnlocked012=true;

        activateSeraph012();

    }else{
        OLD.activate.call(this);
    }

    return Boolean(transforming011);
};

/* =========================================
   DIAGNOSTICS
========================================= */

window.artsBack013=function(){

    return {
        version:"0.13.0",
        title:"ETERNAL ABYSS",

        mode,
        panel,
        home:home07,
        training,

        region:region07,

        castle:
            Boolean(castleMode08()),

        currentCycle:
            readCycle013(),

        cycleBalance:
            cycleMultiplier013(
                readCycle013()
            ),

        graphicsQuality:
            qualityCache,

        activeForm:
            form011?.type??null,

        transforming:
            transforming011?.type??null,

        liquidTrails:
            liquidTrails.length,

        inventoryVisible:
            opened012,

        currentTab:
            tab012,

        navigation:
            tabs012.map(t=>t[0]),

        gearCards:
            root012.querySelectorAll(
                ".ab13-equipment"
            ).length,

        characterPreview:
            Boolean(
                root012.getElementById(
                    "knightPreview"
                )
            ),

        enemies:
            enemies.length,

        graphicError:
            lastGraphicError||null,

        inventoryError:
            lastInterfaceError||null,

        cycleError:
            lastCycleError||null
    };
};

decorateMain013();

console.info(
    "%c ABYSS KNIGHT 0.13 — ETERNAL ABYSS ",
    "background:#121c30;"+
    "color:#ffda91;"+
    "padding:15px;"+
    "border:1px solid #b38955;"+
    "font-weight:bold"
);

})();