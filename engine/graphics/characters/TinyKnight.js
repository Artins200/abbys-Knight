
;(function tinyKnight0173(){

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

    ["#f8fcff","#a8cbe8","#2f4468","#67c9f0",20,2],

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
    if(moodEyes(c,d,p,attack))return;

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

    if(!p.offhand)S(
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

    const idle=p.idle||0;
    let tilt=
        p.stride*.045+
        attack.power*.09+
        (
            d.dash>0?.10:0
        );
    if(idle>1.6){
        /* осматривается: плавные повороты шлема */
        tilt+=
            Math.sin(idle*.85)*.055+
            Math.sin(idle*.31)*.022;
    }
    if(idle>5&&idle%4.2<.55){
        /* редкий быстрый взгляд в сторону */
        tilt+=
            Math.sin(
                (idle%4.2)/.55*PI
            )*.12*d.facing;
    }

    const H=p.helm||NO_HELM;
    tilt=tilt*(1-H.hold)+H.rot;
    c.save();
    c.translate(Math.round(H.x),-14+Math.round(H.y));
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
    /* вход в замах — не мгновенный щелчок, а быстрый увод клинка */
    const entry=
        Math.min(1,progress/.18);
    const entrySmooth=
        entry*entry*
        (3-2*entry);
    let angle=d.angle;
    let extension=0;
    if(active){
        switch(index){
            case 0:
                angle+=
                    (-1.18*entrySmooth+
                    smooth*2.36)*
                    d.facing;
                extension=power*2;
                break;
            case 1:
                angle+=
                    (1.18*entrySmooth-
                    smooth*2.36)*
                    d.facing;
                extension=power*2;
                break;
            case 2:
                extension=power*5;
                break;
            case 3:
                angle+=
                    (1.4*entrySmooth-
                    smooth*2.8)*
                    d.facing;
                extension=power*2;
                break;
            case 4:
                angle+=
                    (-1.5*entrySmooth+
                    smooth*3)*
                    d.facing;
                extension=power*3;
                break;
        }
    }else if((p.swingReturn||0)>0){
        /* плавный возврат клинка к прицелу после удара */
        const back=
            1-Math.min(1,p.swingReturn/.16);
        const soften=
            back*back*
            (3-2*back);
        const endOffset=
            index===0?1.18:
            index===1?-1.18:
            index===3?-1.4:
            index===4?1.5:0;
        angle+=
            endOffset*
            d.facing*
            (1-soften);
    }else{
        const idle=p.idle||0;
        angle+=
            Math.sin(
                p.time*2.8
            )*.035;
        if(idle>1.2){
            /* лёгкое покачивание клинка в стойке */
            angle+=
                Math.sin(
                    p.time*1.7
                )*.028;
        }
        if(idle>4.5){
            /* раз в несколько секунд рыцарь крутит клинок */
            const cycle=idle%6.4;
            if(cycle>5){
                const f=(cycle-5);
                const swing=
                    f*f*(3-2*f);
                angle+=
                    swing*TAU*
                    d.facing;
                extension+=
                    Math.sin(f*PI)*3;
            }
        }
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
    const x=a.at?a.at[0]:Math.cos(a.angle)*reach;
    const y=a.at?a.at[1]:-8+Math.sin(a.angle)*reach;
    if(!a.loose){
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
    }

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

    if(d.sword===0){
        /* Новый базовый меч 0.18: широкая гарда, дол, звёздный самоцвет */
        B(c,3,-6,3,2,"#e9c273");
        B(c,3,4,3,2,"#e9c273");
        B(c,3,-6,1,12,"#8a6a3e");
        B(c,4,-5,1,10,"#f4d68f");
        B(c,5,-1,1,3,"#6fd3f5");
        B(c,6,-2,4,1,"#bfe9fa");
        B(c,6,1,4,1,"#bfe9fa");
        for(let bi=8;bi<length-3;bi+=4){
            B(c,5+bi,0,1,1,"#e2f6ff");
        }
    }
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

    if(!a.loose)S(c,"glove",-2,-2);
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
   ХАРАКТЕР РЫЦАРЯ
   -----------------------------------------------------
   Рыцарь ничего не говорит: всё показывают шлем, руки
   и глаза. Состояние приходит в data.mood:

   act   — sit · helmet · warm · triumph · nod · flail ·
           point · slump · reach
   k     — вес позы 0..1 (вход и выход плавные)
   t     — секунды с начала действия
   eyes  — wide · stars · shock · happy · closed · sleepy · sad
   et    — секунды с начала выражения
   pant  — 0..1, тяжёлое дыхание на последнем сердце
   warm  — 0..1, отсвет костра и руки к огню
   sword — "none", если меча при нём нет
   icon  — "!" "?" "..." "z" над шлемом
===================================================== */
const NO_MOOD={act:"",k:0,t:0,eyes:"",et:0,pant:0,warm:0};
const NO_HELM={x:0,y:0,rot:0,hold:0};
const soft=k=>{k=E.clamp(k,0,1);return k*k*(3-2*k);};
const lerp=(a,b,k)=>a+(b-a)*k;

function arm(c,x0,y0,x1,y1){
    L(c,x0,y0,x1,y1,"#111628",4);
    L(c,x0,y0,x1,y1,"#637da0",2);
    S(c,"glove",x1-2,y1-2);
}

/* четырёхлучевая искра */
function spark(c,x,y,r,col){
    x=Math.round(x);y=Math.round(y);
    B(c,x,y,1,1,"#ffffff");
    for(let i=1;i<=r;i++){
        const col2=i===r&&r>1?"#ffb53e":col;
        B(c,x-i,y,1,1,col2);B(c,x+i,y,1,1,col2);
        B(c,x,y-i,1,1,col2);B(c,x,y+i,1,1,col2);
    }
}

function moodEyes(c,d,p,attack){
    const M=d.mood;
    if(!M||!M.eyes||p.hurt>.065)return false;
    const t=p.time,e=M.et||0;
    const eyes=M.eyes;

    if(eyes==="hidden")return true;

    if(eyes==="closed"){
        expression="closed";
        B(c,-4,-13,3,1,"#c08a45");
        B(c,2,-13,3,1,"#c08a45");
        return true;
    }

    if(eyes==="sleepy"){
        expression="sleepy";
        const shut=t%2.6<.3;
        for(const x of [-3,2]){
            if(!shut)B(c,x,-13,2,1,"#ffdc72");
            B(c,x,-12,2,1,"#e8a342");
        }
        return true;
    }

    if(eyes==="happy"){
        /* ^ ^ */
        expression="happy";
        for(const x of [-4,1]){
            B(c,x,-12,1,1,"#ffdc72");
            B(c,x+1,-13,2,1,"#fff6c4");
            B(c,x+3,-12,1,1,"#ffdc72");
        }
        return true;
    }

    if(eyes==="sad"){
        expression="sad";
        B(c,-4,-13,3,2,"#e8b45c");B(c,-4,-14,1,1,"#080e20");
        B(c,2,-13,3,2,"#e8b45c");B(c,4,-14,1,1,"#080e20");
        B(c,-2,-14,1,1,"#e8b45c");B(c,2,-14,1,1,"#e8b45c");
        return true;
    }

    if(eyes==="wide"||eyes==="shock"){
        const shock=eyes==="shock";
        const pop=E.clamp(e/.09,0,1);
        const jit=shock?Math.round(Math.sin(t*46)*.6):0;
        expression=eyes;

        /* прорезь шлема распахивается вместе с глазами */
        B(c,-6,-16,12,shock?9:7,"#101326");
        B(c,-5,-15,10,shock?7:5,"#080e20");
        B(c,-5,-17,10,1,"#829fc3");

        const h=pop<1?3:4;
        for(const x of [-4,1]){
            B(c,x,-15,3,h,"#fffbe6");
            B(c,x,-15+h-1,3,1,"#f0cf8a");
            B(c,x+1+(shock?jit:0),-14,1,shock?1:2,"#1b1330");
            if(!shock)B(c,x+(d.lookUp?1:0),-15,1,1,"#ffffff");
        }
        if(shock){
            /* отвисшая челюсть */
            B(c,-1,-11,3,2,"#7d1b33");
            B(c,-1,-11,3,1,"#2a0b16");
        }
        return true;
    }

    if(eyes==="stars"){
        expression="stars";
        B(c,-6,-16,12,7,"#101326");
        B(c,-5,-15,10,5,"#0a0c22");
        const big=Math.sin(e*13)>.1;
        for(const x of [-3,3]){
            const cx=x,cy=-13;
            B(c,cx-1,cy,3,1,"#ffe36e");
            B(c,cx,cy-1,1,3,"#ffe36e");
            B(c,cx,cy,1,1,"#ffffff");
            if(big){
                B(c,cx,cy-2,1,1,"#ffb53e");
                B(c,cx,cy+2,1,1,"#ffb53e");
                if(cx<0)B(c,cx-2,cy,1,1,"#ffb53e");
                else B(c,cx+2,cy,1,1,"#ffb53e");
            }else{
                B(c,cx-1,cy-1,1,1,"#ffb53e");
                B(c,cx+1,cy+1,1,1,"#ffb53e");
                B(c,cx+1,cy-1,1,1,"#ffb53e");
                B(c,cx-1,cy+1,1,1,"#ffb53e");
            }
        }
        return true;
    }

    return false;
}

/* значок над шлемом */
const ICONS={
    "!":["xx","xx","xx","..","xx"],
    "?":["xxx","..x",".x.","...",".x."],
    "...":["x.x.x"],
    "z":["xxx",".x.","xxx"],
    "#":["x.x",".x.","x.x"]
};

function moodIcon(c,d,p,M){
    const map=ICONS[M.icon];
    if(!map)return;
    const it=M.it||0;
    const pop=it<.12?it/.12:1+Math.sin(E.clamp((it-.12)*9,0,PI))*.25;
    const y=Math.round(-34-pop*2+Math.sin(p.time*4)*.7);

    if(M.icon==="z"){
        for(let i=0;i<3;i++){
            const f=(it*.42+i/3)%1;
            const x=Math.round(6+f*9+Math.sin(f*7)*2),yy=Math.round(-22-f*17);
            c.save();
            c.globalAlpha*=Math.sin(f*PI)*.9;
            const q=f>.5?3:2;
            B(c,x,yy,q,1,"#cfe3ff");B(c,x,yy+q,q,1,"#cfe3ff");
            for(let j=1;j<q;j++)B(c,x+q-1-j,yy+j,1,1,"#cfe3ff");
            c.restore();
        }
        return;
    }

    const u=2,w=map[0].length*u;
    for(const [ox,oy,col] of [[1,1,"#1a1026"],[-1,0,"#1a1026"],[0,-1,"#1a1026"],[0,0,M.icon==="!"?"#ffdf6b":"#eaf4ff"]]){
        for(let j=0;j<map.length;j++)for(let i=0;i<map[j].length;i++){
            if(map[j][i]==="x")B(c,-w/2+i*u+ox,y-map.length*u+10+j*u+oy,u,u,col);
        }
    }
}

/* собирает всё, что меняется в позе */
function stance(c,d,p,M,a){
    const Q={
        dx:0,dy:0,lean:0,sx:1,sy:1,breath:1,noSword:M.sword==="none",
        behind:null,legs:null,under:null,over:null,front:null
    };
    const t=p.time,k=soft(M.k||0),act=k>0?M.act:"";
    const f=d.facing;
    const calm=!(p.swing>0)&&!(d.dash>0);

    p.offhand=false;
    p.helm=null;

    /* меч: от руки к месту и обратно */
    const place=(x,y,angle,loose)=>{
        const reach=4+a.extension;
        const hx=Math.cos(a.angle)*reach,hy=-8+Math.sin(a.angle)*reach;
        let da=(angle-a.angle)%TAU;
        if(da>PI)da-=TAU;
        if(da<-PI)da+=TAU;
        a.at=[lerp(hx,x,k),lerp(hy,y,k)-Math.sin(k*PI)*4];
        a.angle+=da*k;
        a.loose=loose&&k>.55;
    };

    if(act==="sit"&&calm){
        const doze=M.t>9;
        const slow=Math.sin(t*(doze?1.1:1.7));

        Q.dy=4*k;
        Q.breath=.35;
        Q.sy=1+slow*.018*k;
        Q.lean=(doze?.10:-.05)*k;
        p.helm={
            x:0,
            y:doze?1+slow*.6:0,
            rot:doze?.13+slow*.025:Math.sin(M.t*.6)*.05,
            hold:k
        };

        Q.noSword=true;
        place(-f*9,0,f>0?PI-.03:.03,true);
        Q.behind=()=>{
            if(M.sword!=="none")weapon(c,d,p,a);
        };
        Q.legs=()=>{
            /* ноги вытянуты вперёд, носки вверх */
            const kick=M.t>3&&!doze?Math.max(0,Math.sin(M.t*2.4))*.9:0;
            for(const [side,x] of [[0,6],[1,9]]){
                const X=lerp(side?2:-2,x,k);
                B(c,-1,-4+side,X+2,3,"#101326");
                B(c,0,-3+side,X,1,side?"#829fc3":"#516a92");
                c.save();
                c.translate(X+3,-1-Math.round(side?kick:0));
                c.rotate(-PI/2*k);
                S(c,"boot",-1,-2);
                c.restore();
            }
        };
        p.offhand=true;
        const w=M.warm||0;
        Q.over=()=>{
            if(w>.05){
                const rub=Math.sin(t*5)*1.1;
                arm(c,3,-8,lerp(6,10,w),-8+rub);
                arm(c,1,-7,lerp(5,9,w),-5-rub);
            }else{
                /* одна рука на колене, другой опирается на землю */
                arm(c,3,-8,5,-6);
                arm(c,-3,-8,-7,-3);
            }
        };
    }

    if(act==="warm"&&calm){
        const rub=Math.sin(t*5.5);
        const lean=Math.sin(t*1.3)*.4;

        Q.noSword=true;
        place(-f*11,-19,PI/2,true);
        Q.behind=()=>{
            if(M.sword==="none")return;
            c.save();
            c.beginPath();
            c.rect(-40,-60,80,61);
            c.clip();
            weapon(c,d,p,a);
            c.restore();
            if(k>.9)for(const q of [-2,0,2])B(c,-f*11+q,0,1,1,"#c9b08a");
        };
        Q.lean=.07*k;
        p.offhand=true;
        p.helm={x:0,y:0,rot:.06+lean*.05,hold:k};
        Q.over=()=>{
            /* ладошки к огню, иногда трёт одну о другую */
            const close=Math.max(0,Math.sin(M.t*1.1));
            const y=close*1.2;
            arm(c,2,-7,lerp(5,10,k),-9+y+rub*.7);
            arm(c,2,-7,lerp(5,9,k),-5-y-rub*.7);
        };
    }

    if(act==="helmet"&&calm){
        const q=M.t;
        /* съехал → рука → два толчка → щелчок на место */
        const slip=q<.34?soft(q/.34):q<.62?1:q<.78?1-soft((q-.62)/.16)*.45:q<.9?.55:1-soft((q-.9)/.12);
        const down=q<.9?slip:q<1.02?slip:0;
        const over=q>1.02&&q<1.2?Math.sin((q-1.02)/.18*PI):0;
        const reach=soft((q-.3)/.2)*(1-soft((q-1.25)/.25));

        p.helm={x:down*1.2,y:down*3-over*1.4,rot:down*.2-over*.06,hold:1};
        p.offhand=reach>.02;
        Q.over=()=>{
            if(reach<=.02)return;
            arm(c,-4,-8,lerp(-6,-8,reach),lerp(-6,-13+down*2.4-over,reach));
        };
        if(q>1.02&&q<1.32)Q.front=()=>spark(c,f*7,-21,q<1.16?2:1,"#d9f2ff");
    }

    if(act==="triumph"&&calm){
        const q=M.t;
        const hop=q<.42?Math.abs(Math.sin(q/.42*PI))*7:0;
        const pump=q>.42&&q<2.4?Math.max(0,Math.sin((q-.42)*7.2))*1.4:0;

        Q.dy=-hop;
        Q.jump=-hop;
        Q.breath=.4;
        Q.lean=-.06*k;
        place(f*8,-23-pump,-PI/2+Math.sin(q*3)*.05,false);
        Q.noSword=true;
        p.offhand=true;
        p.helm={x:0,y:-pump*.4,rot:-.07*k,hold:k};
        Q.under=()=>arm(c,-4,-8,-7,-5);
        Q.front=()=>{
            const tip=-23-pump-25;
            weapon(c,d,p,a);
            /* блик на острие и расходящиеся лучи */
            if(k>.9){
                const g=(q*1.4)%1;
                c.save();
                c.globalCompositeOperation="lighter";
                for(let i=0;i<8;i++){
                    const an=i/8*TAU+q*.8;
                    const r=5+g*13;
                    c.globalAlpha=(1-g)*.8;
                    B(c,f*8+Math.cos(an)*r,tip+Math.sin(an)*r,i%2?1:2,i%2?1:2,"#ffe9a8");
                }
                c.globalAlpha=1;
                spark(c,f*8,tip,3+Math.round(Math.sin(q*12)),"#fff2c0");
                c.restore();
            }
        };
    }

    if(act==="nod"){
        const n=Math.max(0,Math.sin(M.t*7.4))*k;
        p.helm={x:n*.8,y:n*2.6,rot:n*.2,hold:k};
    }

    if(act==="flail"||act==="point"||act==="slump"||act==="reach"){
        p.offhand=true;
        const q=M.t;

        if(act==="flail"){
            /* руки мечутся: «что?! сколько?! я?!» */
            const s=Math.sin(q*15),s2=Math.cos(q*15);
            Q.dy=-Math.abs(Math.sin(q*7.5))*1.6*k;
            Q.lean=Math.sin(q*7.5)*.05*k;
            p.helm={x:0,y:0,rot:Math.sin(q*9)*.12*k,hold:k};
            Q.over=()=>{
                arm(c,4,-8,4+6*k,-8-(5+s*6)*k);
                arm(c,-4,-8,-4-6*k,-8-(5+s2*6)*k);
            };
        }
        if(act==="point"){
            /* показывает на себя: «кто, я?» */
            const tap=Math.sin(q*10)*.9;
            Q.over=()=>{
                arm(c,4,-8,lerp(6,2+tap,k),lerp(-5,-6,k));
                arm(c,-4,-8,-7-k,lerp(-5,-9,k));
            };
            p.helm={x:0,y:0,rot:-.05*k,hold:k};
        }
        if(act==="slump"){
            const sigh=Math.sin(Math.min(1,q/1.2)*PI);
            Q.dy=1.4*k-sigh*1.6;
            Q.lean=.1*k;
            p.helm={x:k,y:2*k-sigh*1.4,rot:.16*k,hold:k};
            Q.over=()=>{
                arm(c,3,-7,5,-3);
                arm(c,-4,-7,-6,-2);
            };
        }
        if(act==="reach"){
            Q.over=()=>arm(c,2,-8,lerp(5,10,k),lerp(-6,-9,k));
        }
        if(M.sword!=="none"&&act!=="reach"){
            Q.noSword=true;
            place(-f*11,-19,PI/2,true);
            Q.behind=()=>{
                c.save();c.beginPath();c.rect(-40,-60,80,61);c.clip();
                weapon(c,d,p,a);
                c.restore();
            };
        }
    }

    /* испуг и удивление: короткий отскок назад */
    if((M.eyes==="wide"||M.eyes==="shock")&&M.et<.3){
        const j=Math.sin(E.clamp(M.et/.3,0,1)*PI);
        Q.dx-=f*2.4*j;
        Q.dy-=3*j;
        Q.sy*=1+.09*j;
        Q.sx*=1-.06*j;
    }

    /* последнее сердце: согнулся, плечи ходят, пар из забрала */
    const g=M.pant||0;
    if(g>.02&&!(d.dash>0)){
        const cycle=(t*1.75)%1;
        const inn=cycle<.42?soft(cycle/.42):1-soft((cycle-.42)/.58);
        const still=1-E.clamp(p.movement*1.4,0,.75);

        Q.dy+=(1.5-inn*2.6)*g*still+(1-still)*g*.6;
        Q.sy*=1+inn*.07*g;
        Q.sx*=1-inn*.03*g;
        if(calm&&!Q.lean)Q.lean=(.15-inn*.07)*g*(.45+still*.55);
        if(!p.helm)p.helm={x:g,y:(1.4-inn*1.4)*g,rot:(.1-inn*.06)*g,hold:.3};

        const old=Q.front;
        Q.front=()=>{
            if(old)old();
            c.save();
            for(let i=0;i<4;i++){
                const q=((cycle-.44)/.56)-i*.13;
                if(q<=0||q>=1)continue;
                c.globalAlpha=(1-q)*.62*g;
                B(c,f*(7+q*9),-11-q*4+i*1.6,q>.4?2:3,q>.4?2:1,"#e6eefb");
            }
            /* капля пота */
            const s=(t*.8)%1;
            if(s<.55){
                c.globalAlpha=g*(1-s);
                B(c,-f*(8+s*3),-17+s*s*22,1,2,"#9fdcff");
            }
            c.restore();
        };
    }

    /* звёзды в глазах сыплют искрами вокруг шлема */
    if(M.eyes==="stars"){
        const old=Q.front;
        Q.front=()=>{
            if(old)old();
            for(let i=0;i<5;i++){
                const q=(M.et*.9+i*.2)%1;
                const an=i*2.4+Math.floor(M.et*.9+i*.2)*1.7;
                const r=9+q*9;
                c.save();
                c.globalAlpha*=Math.sin(q*PI);
                spark(c,Math.cos(an)*r,-14+Math.sin(an)*r*.8-q*4,q>.3&&q<.7?2:1,"#ffe36e");
                c.restore();
            }
        };
    }

    if(M.icon){
        const old=Q.front;
        Q.front=()=>{
            if(old)old();
            moodIcon(c,d,p,M);
        };
    }

    /* отсвет костра на доспехе */
    if(M.warm>.05){
        const old=Q.front;
        Q.front=()=>{
            if(old)old();
            c.save();
            c.globalCompositeOperation="lighter";
            c.globalAlpha*=M.warm*(.17+Math.sin(t*9)*.05);
            for(let i=0;i<5;i++)B(c,f>0?3+i:-4-i,-19+i,1,17-i*2,"#ff9a3c");
            c.restore();
        };
    }

    return Q;
}

/* =====================================================
   FINAL CHARACTER
===================================================== */

function drawKnight(c,d,p){
    let a=getAttack(d,p);
    /* характер: поза собирается отдельно и подмешивается к обычной */
    const M=d.mood||NO_MOOD;
    const Q=stance(c,d,p,M,a);
    ghosts(c,d,p);
    /* Прыжок: дуга (телепорт) и обычный физический прыжок */
    const leap=d.jumping>0
        ?Math.sin(Math.max(0,Math.min(1,d.jumpT||0))*PI)
        :0;
    const rise=d.physicsJump
        ?Math.min(1,Math.abs(d.vy||0)/420)
        :0;
    const vyAir=Math.min(1,Math.abs(d.vy||0)/340);
    const airT=Number(d.airT)||0;
    const landT=Number(d.landT)||0;
    const air=Math.max(leap,rise,airT>0?vyAir:.0);
    /* Поза «клинок вниз» в полёте и «воткнул меч» при приземлении */
    const dive=airT>.001;
    const planting=landT>0;
    const plantK=planting?Math.min(1,landT/.3):0;
    if(dive||planting){
        a={
            angle:PI/2-(dive?.22:.3),
            extension:11+plantK*2,
            power:.3,
            plunge:true
        };
    }
    c.translate(
        Math.round(d.x),
        Math.round(d.y)
    );
    c.scale(scale,scale);
    c.imageSmoothingEnabled=false;

    /* Shadow */

    /* в полёте (финал) тени под ногами нет */
    c.fillStyle=d.aloft?"#0000":"#080c197e";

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

    if(Q.behind)Q.behind();
    if(Q.dy)c.translate(0,Q.dy);
    scarf(c,d,p);
    if(Q.dy)c.translate(0,-Q.dy);
    /* Cartoon walking cycle */

    c.save();
    if(Q.jump)c.translate(0,Q.jump);
    c.scale(d.facing,1);
    const idle=(air>0?0:(p.idle||0));
    if(Q.legs&&!dive&&!planting&&air<=0){
        Q.legs();
    }else if(dive){
        /* «клинок вниз»: колени поджаты, тело в наклоне */
        leg(c,-1,-0.55*air);
        leg(c,1,0.85*air);
    }else if(planting){
        /* приземление: широкая стойка на одном колене */
        leg(c,-1,-0.75*plantK);
        leg(c,1,1.15*plantK);
    }else if(air>0){
        /* поджатые ноги в полёте */
        leg(c,-1,-0.35*air);
        leg(c,1,0.55*air);
    }else if(idle>3){
        /* притопывание ногой, когда рыцарь заскучал */
        const beat=(idle%2.6)/2.6;
        const tap=beat<.35
            ?Math.sin(beat/.35*PI)*.62
            :0;
        leg(c,-1,-p.stride);
        leg(c,1,p.stride+tap);
    }else{
        leg(c,-1,-p.stride);
        leg(c,1,p.stride);
    }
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
        bounce*.025-
        air*.07+
        plantK*.16;
    const squashY=
        1-
        hurt*.10-
        dash*.07+
        bounce*.035+
        air*.10-
        plantK*.15;

    const lean=

        p.lean*.44+

        Math.cos(
            d.angle
        )*a.power*1.5;

    const bob=

        p.bob*.68-

        bounce*.45;

    c.translate(
        Math.round(lean+Q.dx),
        Math.round(bob*Q.breath+Q.dy)
    );
    c.scale(squashX*Q.sx,squashY*Q.sy);
    if(Q.lean){
        c.translate(0,-5);
        c.rotate(Q.lean*d.facing);
        c.translate(0,5);
    }

    /* наклон корпуса в пикировании */
    if(dive){
        c.translate(0,-11);
        c.rotate(d.facing*.2*air);
        c.translate(0,11);
    }

    const behind=

        Math.sin(
            a.angle
        )<-.34;

    if(behind&&!Q.noSword){
        if(dive||planting)weaponPlunge(c,d,p,plantK);
        else weapon(c,d,p,a);
    }
    c.save();
    c.scale(d.facing,1);
    if(Q.under)Q.under();
    torso(c,d,p);
    head(c,d,p,a);
    if(Q.over)Q.over();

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

    if(!behind&&!Q.noSword){
        if(dive||planting)weaponPlunge(c,d,p,plantK);
        else weapon(c,d,p,a);
    }
    if(Q.front)Q.front();

    /* след скорости при падении и ударная волна при посадке */
    if(dive&&d.falling){
        c.save();
        c.globalAlpha*=.5;
        for(let i=0;i<3;i++){
            const sx=(i-1)*5+Math.sin(p.time*18+i)*1.2;
            const h=9+((p.time*30+i*7)%9);
            L(c,sx,-24-h,sx,-22,"#cfe3ff",1);
        }
        c.restore();
    }

    if(planting){
        c.save();
        c.globalAlpha*=plantK*.8;
        c.fillStyle="#ffe9b8";
        c.beginPath();
        c.ellipse(0,0,9+plantK*7,2.4+plantK*1.6,0,0,TAU);
        c.fill();
        c.restore();
    }
}

/* =====================================================
   PLUNGE SWORD (клинок вниз: прыжок и приземление)
===================================================== */

function weaponPlunge(c,d,p,plant){
    const w=swords[d.sword]||swords[0];
    const gx=Math.round(d.facing*3);
    const gy=-9;
    const reach=Math.round((w[4]||16)*.85)+Math.round(plant*4);
    const tip=gy+6+reach;

    c.save();

    /* рукоять и гарда — те же цвета, что у обычного меча */
    B(c,gx-1,gy-5,3,3,"#ebaf52");
    B(c,gx-1,gy-2,3,4,"#966735");
    B(c,gx-1,gy-2,1,4,"#6b4a2a");
    B(c,gx-4,gy+2,9,3,"#161526");
    B(c,gx-3,gy+2,7,2,"#ebaf52");
    B(c,gx-3,gy+2,7,1,"#fff0c0");

    /* клинок текущего меча: ширина w[5], цвета w[0..2] */
    const width=Math.max(2,(w[5]||2)+1);

    for(let i=0;i<reach;i++){
        const k=i/reach;
        const ww=Math.max(2,Math.round(width-k*1.2));
        const y=gy+3+i;
        const x=gx-Math.round(ww/2)+Math.round(plant*1.2*k);

        B(c,x,y,ww,1,w[2]);
        B(c,x+1,y,ww-2,1,w[1]);
        if(ww>2)B(c,x+1,y,1,1,w[0]);
    }

    /* самоцвет у гарды — как у обычного меча */
    B(c,gx-1,gy+1,3,2,w[3]);

    /* остриё */
    B(c,gx-1,tip,3,2,w[0]);

    if(plant>0){
        c.globalAlpha*=plant;
        c.fillStyle="#ffe9b8";
        c.beginPath();
        c.ellipse(gx,tip+1,4+plant*4,1.4+plant*1.2,0,0,TAU);
        c.fill();
        c.globalAlpha/=.9;
    }

    c.restore();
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

record.version="0.18.1-ABYSSAL-WINGS";

record.disabled=false;

record.calls=0;

record.failures=0;

record.totalTime=0;

E.gameVersion="0.18.1-alpha.1";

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

})();
