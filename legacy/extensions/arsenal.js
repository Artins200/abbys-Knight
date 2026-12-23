(function fallenSeraph012(){

"use strict";

const VERSION012_SERAPH=true;

const old012={

    main:mainMenu,

    damage,

    updateForm:updateForm011,

    activate:activateMythic011,

    finish:finishTransformation011,

    cinematic:cinematic011,

    player:drawPlayer,

    hero:drawHero07,

    world:drawWorld,

    frame:window.realmFrame07,

    inventory:window.inventory011,

    closeInventory:window.closeInventory011,

    upgrade:window.upgradeGear011,

    sword:window.equipSword011,

    relic:window.equipRelic011,

    rune:window.equipRune011,

    boss:window.bossPrize011,

    myth:window.equipMythic011,

    unlock:window.unlockMythic011,

    die,

    initialize:initialize07
};

const GOLD012="#edc277";

const DARK012="#11172c";

const WHITE012="#fff0c6";

const PURPLE012="#d7a0ff";

let tab012="gear";

let selection012=0;

let filter012="all";

let runeSlot012=0;

let opened012=false;

let origin012="play";

let seraphPulse012=0;

let seraphHeal012=0;

let seraphFlash012=0;

let lastFrame012=0;

let lastPreview012=0;

let savedOverlay012=null;

const iconCache012=new Map();

const host012=document.createElement("div");

host012.id="artsback-arsenal-012";

document.body.appendChild(host012);

const root012=host012.attachShadow({

    mode:"open"
});

/* =========================================================
   INVENTORY STYLES
   ========================================================= */

root012.innerHTML=`

<style>

:host{

    all:initial;

    font-family:Consolas,monospace;

    color:#e0e7f5;
}

*{

    box-sizing:border-box;
}

[hidden]{

    display:none!important;
}

button{

    appearance:none;

    font-family:inherit;

    color:inherit;

    cursor:pointer;

    border:1px solid #596886;

    padding:10px;

    background:

        linear-gradient(

            #303e60,

            #1d2946
        );

    box-shadow:

        inset 0 2px #69789744,

        inset 0 -3px #111a31,

        0 3px #0b1124;

    transition:

        filter .14s,

        transform .14s;
}

button:hover:not(:disabled){

    filter:brightness(1.22);

    transform:translateY(-2px);
}

button:active:not(:disabled){

    transform:translateY(1px);
}

button:disabled{

    cursor:not-allowed;

    opacity:.5;
}

button:focus-visible{

    outline:2px solid #ffde85;

    outline-offset:3px;
}

canvas{

    display:block;

    position:static;

    image-rendering:pixelated;

    background:transparent;

    border:none;

    pointer-events:none;
}

#screen{

    position:fixed;

    inset:0;

    z-index:100000;

    display:grid;

    place-items:center;

    padding:3vh 3vw;

    background:

        radial-gradient(

            ellipse at center,

            #101a32ba,

            #030715e8
        );

    user-select:none;
}

#frame{

    width:min(1260px,95vw);

    height:min(820px,93vh);

    min-height:300px;

    display:flex;

    flex-direction:column;

    position:relative;

    background:

        radial-gradient(

            ellipse at 55% 0%,

            #354366,

            transparent 60%
        ),

        linear-gradient(

            #202b48,

            #11192e
        );

    border:4px solid #0a1123;

    outline:2px solid #d3a35d;

    box-shadow:

        0 0 0 6px #66492f,

        0 0 0 9px #11172a,

        0 30px 100px #000b,

        inset 0 0 0 3px #53617c;

    animation:open012 .2s ease-out;
}

@keyframes open012{

    from{

        opacity:0;

        transform:scale(.96) translateY(12px);
    }

    to{

        opacity:1;

        transform:scale(1);
    }
}

.corner{

    position:absolute;

    width:17px;

    height:17px;

    background:#e5b76b;

    border:3px solid #674329;

    transform:rotate(45deg);

    z-index:3;

    pointer-events:none;
}

.c1{top:-9px;left:-9px;}

.c2{top:-9px;right:-9px;}

.c3{bottom:-9px;left:-9px;}

.c4{bottom:-9px;right:-9px;}

header{

    display:flex;

    align-items:center;

    justify-content:space-between;

    gap:15px;

    min-height:74px;

    padding:14px 25px;

    background:

        linear-gradient(

            #354567,

            #222f4d
        );

    border-bottom:2px solid #92734e;
}

header h1{

    margin:0;

    color:#ffe2a0;

    font:700 clamp(17px,2.1vw,27px) Georgia,serif;

    letter-spacing:2px;

    text-shadow:0 3px #644431;
}

header small{

    display:block;

    margin-top:5px;

    color:#94a9cb;

    font-size:10px;

    letter-spacing:3px;
}

.money{

    margin-left:auto;

    color:#ffdb86;

    font-size:15px;

    white-space:nowrap;
}

.close{

    width:38px;

    height:38px;

    padding:0;

    font-size:23px;

    color:#ffdd9e;

    background:#402c3e;

    border-color:#95665d;
}

.layout{

    flex:1;

    min-height:0;

    display:grid;

    grid-template-columns:205px minmax(0,1fr);
}

nav{

    min-height:0;

    overflow:auto;

    display:flex;

    flex-direction:column;

    gap:8px;

    padding:18px 12px;

    background:

        linear-gradient(

            90deg,

            #151e35,

            #1a2541
        );

    border-right:2px solid #425475;
}

nav button{

    display:flex;

    align-items:center;

    gap:10px;

    min-height:51px;

    padding:8px;

    text-align:left;

    font-weight:bold;

    font-size:12px;

    color:#bac8df;
}

nav button canvas{

    width:30px;

    height:30px;
}

nav .active{

    color:#ffe4a5;

    border-color:#dbad63;

    background:

        linear-gradient(

            105deg,

            #765437,

            #493642
        );

    box-shadow:

        inset 4px 0 #f5c479,

        0 3px #101324;
}

nav .badge{

    margin-left:auto;

    color:#ffbd67;
}

main{

    min-width:0;

    min-height:0;

    padding:20px;

    overflow:auto;

    scrollbar-width:thin;

    scrollbar-color:#a88b5c #131b30;
}

.heading{

    display:flex;

    align-items:center;

    justify-content:space-between;

    gap:12px;

    border-bottom:1px solid #536583;

    padding:5px 0 15px;

    margin-bottom:18px;
}

.heading strong{

    color:#ffdc97;

    font:700 20px Georgia,serif;
}

.heading span{

    color:#a2b7d7;

    font-size:12px;
}

.split{

    display:grid;

    grid-template-columns:minmax(0,1fr) 265px;

    gap:20px;

    align-items:start;
}

.grid{

    display:grid;

    grid-template-columns:

        repeat(auto-fill,minmax(74px,1fr));

    gap:12px;

    padding:5px;
}

.tile{

    aspect-ratio:1;

    min-width:0;

    display:grid;

    place-items:center;

    position:relative;

    padding:5px;

    border:2px solid #536684;

    background:

        radial-gradient(

            ellipse at center,

            #344368,

            #19233f
        );

    box-shadow:

        inset 0 0 0 3px #111a30,

        0 4px #0c1326;
}

.tile canvas{

    width:100%;

    height:auto;

    max-width:78px;
}

.tile.locked canvas{

    filter:grayscale(.8) brightness(.52);
}

.tile.locked{

    border-color:#3b4a65;
}

.tile.selected{

    outline:2px solid var(--color,#ffdc8e);

    outline-offset:3px;

    z-index:2;
}

.tile.equipped{

    border-color:#e8b962;

    box-shadow:

        inset 0 0 0 3px #503e32,

        0 0 14px #ffb85a44;
}

.mark{

    position:absolute;

    bottom:3px;

    right:4px;

    font:bold 11px monospace;

    color:#ffd575;

    text-shadow:0 2px #111425;
}

.detail{

    position:sticky;

    top:0;

    display:flex;

    flex-direction:column;

    align-items:center;

    padding:21px 16px;

    min-height:300px;

    text-align:center;

    background:

        radial-gradient(

            ellipse at 50% 0%,

            #36476c,

            #18213b 75%
        );

    border:2px solid #52627e;

    box-shadow:

        inset 0 0 0 3px #151e35;
}

.detail .large{

    width:130px;

    height:130px;

    display:grid;

    place-items:center;

    margin:8px 0 19px;

    border:2px solid var(--color,#d8ac63);

    background:#11192f;

    box-shadow:

        0 0 0 4px #0b1126,

        0 0 0 5px #52627e,

        0 0 24px #8796ff20;
}

.detail .large canvas{

    width:112px;

    height:112px;
}

.detail h2{

    margin:7px 0 10px;

    color:var(--color,#ffe2a4);

    font:700 20px Georgia,serif;

    line-height:1.3;
}

.detail p{

    color:#bdcce6;

    font-size:13px;

    line-height:1.7;

    margin:8px 0 16px;
}

.detail .state{

    margin:8px 0 18px;

    color:#b0c6df;

    font-size:11px;

    line-height:1.6;
}

.action{

    width:100%;

    padding:13px;

    margin-top:auto;

    color:#ffe4a3;

    background:

        linear-gradient(

            #866240,

            #523a37
        );

    border-color:#cb9d58;

    font-weight:bold;

    font-size:12px;
}

.filters{

    display:flex;

    gap:8px;

    flex-wrap:wrap;

    padding:0 0 17px;
}

.filters button{

    padding:9px 12px;

    font-size:11px;
}

.filters .active{

    border-color:#e5b869;

    color:#ffdc94;

    background:#654931;
}

.slots{

    display:grid;

    grid-template-columns:repeat(6,minmax(0,1fr));

    gap:12px;

    margin:12px 0 22px;
}

.slot{

    min-width:0;

    min-height:63px;

    display:grid;

    place-items:center;

    border:2px solid #53617b;

    background:

        radial-gradient(

            #283654,

            #121b31
        );

    color:#667b9b;

    font-size:20px;
}

.slot canvas{

    width:56px;

    height:56px;
}

.runeChain{

    display:grid;

    grid-template-columns:repeat(5,minmax(0,1fr));

    gap:13px;

    margin-bottom:23px;
}

.runeChain button{

    min-width:0;

    min-height:135px;

    display:flex;

    flex-direction:column;

    align-items:center;

    gap:7px;

    color:#bdcce7;
}

.runeChain .active{

    border-color:#ffcf77;

    background:

        linear-gradient(

            #5f4a42,

            #302e48
        );
}

.runeChain canvas{

    width:51px;

    height:51px;
}

.runeChain small{

    font-size:10px;

    line-height:1.35;

    color:#d2b2f7;

    text-align:center;
}

.runeChain strong{

    font-size:11px;

    color:#f0d19a;
}

.gear{

    display:grid;

    grid-template-columns:

        minmax(120px,1fr)

        minmax(155px,1.5fr)

        minmax(120px,1fr);

    gap:18px;

    align-items:center;
}

.gearColumn{

    display:grid;

    gap:13px;
}

.gearSlot{

    display:flex;

    align-items:center;

    gap:10px;

    min-height:82px;

    text-align:left;

    padding:10px;
}

.gearSlot canvas{

    width:50px;

    height:50px;

    flex-shrink:0;
}

.gearSlot strong{

    display:block;

    font-size:12px;

    color:#ffe0a1;
}

.gearSlot small{

    display:block;

    margin-top:6px;

    font-size:10px;

    color:#a4bad8;
}

.preview{

    display:flex;

    flex-direction:column;

    align-items:center;

    justify-content:center;

    min-height:330px;

    background:

        radial-gradient(

            ellipse at center,

            #3d4e76,

            #17223c 75%
        );

    border:2px solid #52627f;

    box-shadow:

        inset 0 0 50px #0c1329;
}

.preview canvas{

    width:min(100%,270px);

    aspect-ratio:1;

    height:auto;
}

.preview strong{

    margin:12px;

    color:#ffe2a5;

    text-align:center;
}

.gearDescription{

    margin-top:18px;

    display:flex;

    align-items:center;

    justify-content:space-between;

    flex-wrap:wrap;

    gap:12px;

    padding:15px;

    background:#131c32;

    border:1px solid #53617e;
}

.gearDescription p{

    font-size:13px;

    color:#c0cee5;
}

.weaponGrid{

    display:grid;

    grid-template-columns:

        repeat(auto-fit,minmax(126px,1fr));

    gap:14px;
}

.weaponCard{

    min-width:0;

    display:flex;

    flex-direction:column;

    align-items:center;

    justify-content:center;

    gap:12px;

    min-height:185px;

    padding:14px 8px;
}

.weaponCard canvas{

    width:94px;

    height:94px;
}

.weaponCard strong{

    font-size:12px;

    line-height:1.4;

    color:var(--color);
}

.weaponCard small{

    color:#a2b3cf;

    font-size:10px;
}

.weaponCard.locked canvas{

    filter:grayscale(.7) brightness(.65);
}

.weaponCard.selected{

    outline:2px solid var(--color);

    outline-offset:2px;
}

.boss{

    padding:16px;

    margin:12px 0 20px;

    background:#161f37;

    border:1px solid #52617d;
}

.boss h3{

    color:#ffdb94;

    text-align:center;

    margin:4px 0 16px;
}

.dual{

    display:grid;

    grid-template-columns:1fr 1fr;

    gap:16px;
}

.dual .detail{

    position:relative;
}

.seraph{

    display:grid;

    grid-template-columns:1fr 1fr;

    gap:24px;

    align-items:center;

    padding:18px;

    background:

        radial-gradient(

            ellipse at 25% 50%,

            #553858,

            #171c37 70%
        );

    border:2px solid #836e72;
}

.seraph canvas{

    width:100%;

    max-width:400px;

    margin:auto;
}

.seraph h2{

    color:#ffdfa2;

    font:700 25px Georgia,serif;
}

.seraph p{

    color:#c2cce4;

    font-size:13px;

    line-height:1.7;
}

.requirement{

    padding:10px;

    margin:8px 0;

    background:#131b32;

    color:#c98b99;

    border-left:3px solid #8d526c;

    font-size:12px;
}

.requirement.ok{

    color:#9be7ad;

    border-left-color:#6cb38b;
}

footer{

    display:flex;

    justify-content:space-around;

    align-items:center;

    gap:14px;

    flex-wrap:wrap;

    padding:15px;

    background:#121b32;

    border-top:1px solid #5f6a83;

    color:#b6c7e4;

    font-size:12px;
}

footer b{

    color:#f7d48e;
}

#launcher{

    position:fixed;

    z-index:1500;

    right:14px;

    top:21%;

    width:48px;

    height:48px;

    padding:4px;

    border:2px solid #bd935b;

    background:#17233eeb;
}

#launcher canvas{

    width:34px;

    height:34px;
}

#launcher span{

    position:absolute;

    bottom:-8px;

    right:-5px;

    background:#111a30;

    color:#ffdc94;

    padding:2px 4px;

    font:bold 10px monospace;
}

@media(max-width:950px){

    .layout{

        grid-template-columns:155px minmax(0,1fr);
    }

    nav button{

        font-size:10px;

        gap:6px;
    }

    .split{

        grid-template-columns:minmax(0,1fr) 215px;
    }

    .gear{

        gap:9px;
    }

    .gearSlot{

        flex-direction:column;

        text-align:center;
    }

    main{

        padding:14px;
    }
}

@media(max-width:720px){

    .layout{

        display:flex;

        flex-direction:column;
    }

    nav{

        flex-direction:row;

        overflow:auto;

        flex-shrink:0;

        padding:10px;
    }

    nav button{

        flex-shrink:0;
    }

    .split,.dual,.seraph{

        grid-template-columns:1fr;
    }

    .detail{

        position:static;
    }

    .runeChain{

        gap:5px;
    }

    .runeChain canvas{

        width:36px;

        height:36px;
    }

    .runeChain button{

        padding:5px;
    }
}

</style>

<button id="launcher" hidden title="Арсенал · I">

    <canvas width="32" height="32"></canvas>

    <span>I</span>

</button>

<div id="screen" hidden>

    <div id="frame">

        <i class="corner c1"></i>

        <i class="corner c2"></i>

        <i class="corner c3"></i>

        <i class="corner c4"></i>

        <header>

            <div>

                <h1>АРСЕНАЛ РЫЦАРЯ</h1>

                <small>THE FALLEN SERAPH</small>

            </div>

            <div class="money" id="money"></div>

            <button class="close" data-action="close">×</button>

        </header>

        <div class="layout">

            <nav id="navigation"></nav>

            <main id="content"></main>

        </div>

        <footer id="footer"></footer>

    </div>

</div>

`;

const get012=id=>root012.getElementById(id);

const screen012=get012("screen");

const content012=get012("content");

const launcher012=get012("launcher");

/* =========================================================
   DATA
   ========================================================= */

const tabs012=[

    ["gear","СНАРЯЖЕНИЕ","gear",1],

    ["swords","МЕЧИ","sword",1],

    ["relics","РЕЛИКВИИ","old",7],

    ["runes","РУНЫ","tech",25],

    ["tech","ТЕХНИКИ","tech",0],

    ["boss","ПРАВИТЕЛИ","old",13],

    ["myth","МИФИЧЕСКИЕ","myth",0],

    ["seraph","ВОЗНЕСЕНИЕ","seraph",0]
];

function esc012(value){

    return String(value)

        .replace(/&/g,"&amp;")

        .replace(/</g,"&lt;")

        .replace(/>/g,"&gt;")

        .replace(/"/g,"&quot;");
}

function icon012(type,id){

    return `

        <canvas

            width="32"

            height="32"

            data-icon="${type}"

            data-id="${id}"

        ></canvas>
    `;
}

function heading012(title,info=""){

    return `

        <div class="heading">

            <strong>${title}</strong>

            <span>${info}</span>

        </div>
    `;
}

function data012(){

    const s=state011();

    if(typeof s.seraphUnlocked012!=="boolean"){

        s.seraphUnlocked012=false;
    }

    if(!Array.isArray(s.swords)){

        s.swords=[0];
    }

    if(!Array.isArray(s.owned)){

        s.owned=[];
    }

    if(!Array.isArray(s.equipped)){

        s.equipped=[];
    }

    if(!Array.isArray(s.runes)){

        s.runes=[];
    }

    if(!Array.isArray(s.activeRunes)){

        s.activeRunes=[-1,-1,-1,-1,-1];
    }

    if(!Array.isArray(s.mythics)){

        s.mythics=[];
    }

    return s;
}

/* =========================================================
   UNIQUE SWORD SPRITES
   ========================================================= */

function swordSprite012(id){

    const canvas=document.createElement("canvas");

    canvas.width=48;

    canvas.height=48;

    const ctx=canvas.getContext("2d");

    const {

        b,l,disk,gem,star,polygon

    }=painter010(ctx);

    const weapon=swords011[id]||swords011[0];

    const color=weapon.color;

    const K="#090e20";

    const G="#c38743";

    const Y="#ffe098";

    const W="#effaff";

    glow010(ctx,24,23,22,color);

    ctx.save();

    ctx.translate(23,25);

    ctx.rotate(.65);

    b(-2,8,5,14,K);

    b(-1,9,3,12,"#844e3c");

    for(let i=0;i<4;i++){

        b(-1,9+i*3,3,1,G);
    }

    gem(0,21,4,4,K);

    gem(0,21,3,3,G);

    gem(0,21,1,2,color);

    switch(id){

        case 0:

            polygon(

                [-4,7,-4,-16,0,-23,4,-16,4,7],

                K
            );

            polygon(

                [-3,6,-3,-16,0,-21,3,-16,3,6],

                "#8ca5c1"
            );

            b(-2,-16,2,21,W);

            b(1,-15,1,20,"#607b9c");

            break;

        case 1:

            polygon(

                [-6,8,-6,-14,0,-24,6,-14,6,8],

                K
            );

            polygon(

                [-5,7,-5,-14,0,-22,5,-14,5,7],

                G
            );

            polygon(

                [-3,6,-3,-14,0,-19,3,-14,3,6],

                "#acc0d8"
            );

            b(-1,-17,2,22,Y);

            for(let i=0;i<3;i++){

                gem(0,-12+i*6,2,3,"#f6c15a");
            }

            for(const side of [-1,1]){

                polygon(

                    [side*4,4,side*9,-1,side*6,8],

                    Y
                );
            }

            break;

        case 2:

            polygon(

                [-5,8,-4,-8,1,-18,8,-22,5,-13,4,6],

                "#133c31"
            );

            polygon(

                [-3,7,-2,-8,2,-16,7,-20,3,-10,2,6],

                "#5ec982"
            );

            l(0,5,1,-13,"#d8ff91",2);

            for(let i=0;i<4;i++){

                const y=-11+i*5;

                polygon(

                    [-3,y,-8,y-3,-3,y+4],

                    "#9de875"
                );
            }

            break;

        case 3:

            polygon(

                [-8,7,-8,-16,-3,-22,8,-18,8,7],

                K
            );

            b(-7,-16,14,22,"#34334a");

            b(-7,-16,3,22,"#7b5260");

            b(5,-16,2,22,"#a06761");

            l(-3,-17,3,-10,"#ff633d",2);

            l(3,-10,-3,-4,"#ff9d49",2);

            l(-3,-4,2,4,"#ff542e",2);

            b(-6,-13,2,3,"#ffb365");

            break;

        case 4:

            polygon(

                [-5,7,-3,-13,0,-24,4,-13,5,7],

                "#367da4"
            );

            polygon(

                [-3,6,-2,-13,0,-22,2,-13,3,6],

                "#8deaff"
            );

            b(-1,-16,1,21,W);

            for(let i=0;i<3;i++){

                gem(

                    i%2?-4:4,

                    -8+i*5,

                    3,5,

                    "#d8faff"
                );
            }

            break;

        case 5:

            polygon(

                [-7,7,-6,-11,-2,-22,2,-13,7,-20,6,7],

                "#201438"
            );

            l(-5,5,-4,-11,"#d079ff",2);

            l(4,5,5,-15,"#b17dfc",2);

            disk(0,-4,6,"#b35cff");

            disk(0,-4,4,"#090b1c");

            gem(0,-4,1,3,"#edb6ff");

            b(0,-17,1,6,"#e4a8ff");

            break;
    }

    b(-11,5,23,5,K);

    b(-10,6,21,3,G);

    b(-9,6,19,1,Y);

    gem(-10,7,3,4,G);

    gem(10,7,3,4,G);

    gem(0,7,5,5,K);

    gem(0,7,4,4,G);

    gem(0,7,2,3,color);

    ctx.restore();

    star(36,8,2,color);

    return canvas;
}

/* =========================================================
   ICON RENDERER
   ========================================================= */

function getIcon012(type,id){

    const key=type+":"+id;

    if(iconCache012.has(key)){

        return iconCache012.get(key);
    }

    let image;

    if(type==="sword"){

        image=swordSprite012(id);

    }else if(type==="old"){

        image=document.createElement("canvas");

        image.width=32;

        image.height=32;

        drawRelic09(image,id);

    }else if(type==="tech"){

        image=techniqueIcon010(id);

    }else if(type==="seraph"){

        image=document.createElement("canvas");

        image.width=48;

        image.height=48;

        seraphSprite012(

            image.getContext("2d"),

            24,41,0,.46
        );

    }else{

        image=makeIcon011(type,id);
    }

    if(image){

        iconCache012.set(key,image);
    }

    return image;
}

function paint012(){

    root012.querySelectorAll(

        "canvas[data-icon]"

    ).forEach(canvas=>{

        const image=getIcon012(

            canvas.dataset.icon,

            Number(canvas.dataset.id)
        );

        if(!image)return;

        canvas.width=image.width;

        canvas.height=image.height;

        const ctx=canvas.getContext("2d");

        ctx.imageSmoothingEnabled=false;

        ctx.drawImage(image,0,0);
    });
}

/* =========================================================
   KNIGHT PREVIEW
   ========================================================= */

function knightPreview012(ctx,t){

    const s=data012();

    const {

        b,l,gem,disk,polygon

    }=painter010(ctx);

    const K="#0a1126";

    const D="#293957";

    const A="#6683a5";

    const S="#aac6de";

    const W="#e1f3ff";

    const G="#c18847";

    const Y="#ffda84";

    const glow=swords011[s.sword]?.color||"#87dafa";

    ctx.clearRect(0,0,128,128);

    glow010(ctx,65,62,54,glow);

    ctx.fillStyle="#10152d";

    ctx.beginPath();

    ctx.ellipse(64,110,40,9,0,0,Math.PI*2);

    ctx.fill();

    b(25,109,78,6,"#263450");

    b(30,108,68,2,"#7a8eaf");

    ctx.save();

    ctx.translate(

        63,

        103+Math.sin(t*2.3)*1.1
    );

    for(let i=0;i<19;i++){

        const f=i/18;

        const wave=Math.sin(t*3+f*4)*3;

        b(

            -17-i*.72+wave,

            -52+i*2.8,

            32+i*.55,

            5,

            i%3===0?"#ac2945":"#76203d"
        );
    }

    for(const side of [-1,1]){

        const x=side*8;

        b(x-7,-27,14,26,K);

        b(x-6,-25,12,22,D);

        b(x-5,-23,10,17,A);

        b(x-5,-22,3,15,S);

        b(x-6,-8,14,8,K);

        b(x-5,-7,12,5,A);

        b(x-5,-7,12,1,W);

        gem(x,-21,5,6,D);

        gem(x,-21,4,5,S);

        gem(x,-21,2,3,G);
    }

    polygon(

        [-19,-57,19,-57,15,-29,8,-21,-9,-21,-16,-30],

        K
    );

    polygon(

        [-17,-55,17,-55,13,-30,7,-23,-8,-23,-14,-30],

        A
    );

    for(let i=0;i<5;i++){

        b(-13,-51+i*5,26,4,D);

        b(-12,-51+i*5,24,3,A);

        b(-11,-51+i*5,21,1,S);
    }

    gem(0,-42,9,12,D);

    gem(0,-42,7,10,G);

    gem(0,-42,5,8,"#204064");

    gem(0,-42,3,6,glow);

    for(const side of [-1,1]){

        const x=side*18;

        disk(x,-51,10,K);

        disk(x,-51,9,D);

        disk(x,-52,7,A);

        b(x-7,-55,14,3,S);

        b(x-7,-51,14,2,G);

        b(x-5,-46,10,23,K);

        b(x-4,-45,8,21,A);

        b(x-4,-44,3,19,S);

        b(x-5,-30,10,3,G);
    }

    b(-15,-77,30,25,K);

    b(-12,-82,24,8,K);

    b(-14,-75,28,21,A);

    b(-11,-80,22,9,S);

    b(-9,-80,17,2,W);

    b(-12,-70,24,8,K);

    b(-10,-68,20,3,"#40c6f5");

    b(-8,-68,16,1,"#c3ffff");

    b(-12,-61,24,6,D);

    for(let i=0;i<6;i++){

        b(-10+i*4,-61,2,6,A);
    }

    b(-2,-79,4,24,G);

    b(-1,-78,1,23,Y);

    gem(0,-80,5,5,G);

    gem(0,-80,3,3,glow);

    for(let i=0;i<11;i++){

        b(

            -2-i*1.7,

            -85-Math.sin(i*.3+t*2)*2,

            8,5,

            i%3===0?"#ec4960":"#ae263f"
        );
    }

    polygon(

        [-29,-44,-12,-41,-13,-21,-23,-13,-31,-22],

        G
    );

    polygon(

        [-27,-41,-14,-39,-15,-22,-23,-16,-29,-23],

        D
    );

    gem(-22,-29,5,8,Y);

    gem(-22,-29,3,6,glow);

    ctx.drawImage(

        getIcon012("sword",s.sword),

        6,-58,

        54,54
    );

    ctx.restore();
}

/* =========================================================
   GEAR
   ========================================================= */

function gear012(){

    const s=data012();

    const index=Math.max(

        0,

        Math.min(7,selection012)
    );

    const slot=i=>`

        <button

            class="gearSlot"

            data-action="gearSelect"

            data-id="${i}"

        >

            ${icon012("gear",i)}

            <div>

                <strong>${equipment011[i][0]}</strong>

                <small>УРОВЕНЬ ${s.gear[i]}/5</small>

            </div>

        </button>
    `;

    const item=equipment011[index];

    const price=gearPrice011(index);

    return `

        ${heading012(

            "Снаряжение",

            "Улучшения экипировки"
        )}

        <div class="gear">

            <div class="gearColumn">

                ${[0,1,2,3].map(slot).join("")}

            </div>

            <div class="preview">

                <canvas

                    id="knightPreview"

                    width="128"

                    height="128"
                ></canvas>

                <strong>

                    ${esc012(activeSword011().name)}

                </strong>

            </div>

            <div class="gearColumn">

                ${[4,5,6,7].map(slot).join("")}

            </div>

        </div>

        <div class="gearDescription">

            <div>

                <strong>${item[0]} +${s.gear[index]}</strong>

                <p>${item[1]}</p>

            </div>

            <button

                data-action="upgrade"

                data-id="${index}"

                ${

                    s.gear[index]>=5||

                    currentGold+meta.gold<price||

                    runType==="daily"

                        ?"disabled":""
                }

            >

                ${s.gear[index]>=5?

                    "МАКСИМУМ":

                    "УЛУЧШИТЬ · "+price
                }

            </button>

        </div>

    `;
}

/* =========================================================
   EQUIPMENT DESCRIPTION
   ========================================================= */

function detail012({

    type,

    id,

    name,

    color,

    description,

    state,

    button,

    action,

    argument,

    disabled=false

}){

    return `

        <div

            class="detail"

            style="--color:${color||GOLD012}"

        >

            <div class="large">

                ${icon012(type,id)}

            </div>

            <h2>${esc012(name)}</h2>

            <p>${esc012(description)}</p>

            <div class="state">${esc012(state||"")}</div>

            ${button?`

                <button

                    class="action"

                    data-action="${action}"

                    data-id="${argument??id}"

                    ${disabled?"disabled":""}

                >

                    ${esc012(button)}

                </button>

            `:""}

        </div>
    `;
}

/* =========================================================
   SWORDS
   ========================================================= */

function swords012(){

    const s=data012();

    const id=Math.min(

        swords011.length-1,

        Math.max(0,selection012)
    );

    const selected=swords011[id];

    const owned=s.swords.includes(id);

    const bossName=

        id>0?

        BOSSES06[id-1]?.name:

        "";

    return `

        ${heading012(

            "Королевская оружейная",

            s.swords.length+" / "+swords011.length
        )}

        <div class="split">

            <div class="weaponGrid">

                ${swords011.map((weapon,i)=>`

                    <button

                        class="weaponCard

                            ${s.swords.includes(i)?"":"locked"}

                            ${id===i?"selected":""}"

                        style="--color:${weapon.color}"

                        data-action="select"

                        data-id="${i}"

                    >

                        ${icon012("sword",i)}

                        <strong>

                            ${esc012(weapon.name)}

                        </strong>

                        <small>

                            ${s.sword===i?

                                "ЭКИПИРОВАНО":

                                s.swords.includes(i)?

                                "ДОСТУПНО":

                                "ЗАПЕЧАТАНО"
                            }

                        </small>

                    </button>

                `).join("")}

            </div>

            ${detail012({

                type:"sword",

                id,

                name:selected.name,

                color:selected.color,

                description:

                    selected.desc+

                    " Урон ×"+selected.damage+

                    ". Расход: "+selected.cost+" выносливости.",

                state:owned?

                    "Оружие получено":

                    "Награда правителя: "+bossName,

                button:s.sword===id?

                    "ЭКИПИРОВАНО":

                    owned?

                    "ЭКИПИРОВАТЬ":

                    "НЕ ПОЛУЧЕНО",

                action:"equipSword",

                disabled:!owned||s.sword===id
            })}

        </div>
    `;
}

/* =========================================================
   RELICS
   ========================================================= */

function relicCollection012(){

    const s=data012();

    const list=[];

    for(let i=0;i<ITEMS.length;i++){

        const item=ITEMS[i];

        list.push({

            type:"old",

            id:i,

            key:"old"+i,

            name:item[0],

            desc:item[1],

            color:item[2]||GOLD012,

            owned:has(i)||active===i,

            equipped:has(i)||active===i,

            category:"old"
        });
    }

    for(let i=0;i<relics011.length;i++){

        const item=relics011[i];

        list.push({

            type:"relic",

            id:i,

            key:"new"+i,

            name:item[0],

            desc:item[1],

            color:item[2],

            owned:s.owned.includes(i),

            equipped:s.equipped.includes(i),

            category:i>=36?"secret":"new"
        });
    }

    for(let i=0;i<2;i++){

        const item=mythics011[i];

        list.push({

            type:"myth",

            id:i,

            key:"myth"+i,

            name:item.name,

            desc:item.desc,

            color:item.color,

            owned:s.mythics.includes(i),

            equipped:s.mythic===i,

            category:"myth"
        });
    }

    return list;
}

function relics012(){

    const s=data012();

    const all=relicCollection012();

    const filtered=all.filter(item=>

        filter012==="all"||

        item.category===filter012
    );

    const index=Math.min(

        filtered.length-1,

        Math.max(0,selection012)
    );

    const item=filtered[index];

    const filters=[

        ["all","ВСЕ"],

        ["old","ДРЕВНИЕ"],

        ["new","НОВЫЕ"],

        ["secret","СЕКРЕТНЫЕ"],

        ["myth","МИФИЧЕСКИЕ"]
    ];

    let description="";

    if(item){

        let state="";

        if(!item.owned){

            if(item.category==="secret"){

                state=

                    "Получается за победу над правителем: "+

                    (BOSSES06[item.id-36]?.name||"Неизвестен");

            }else if(item.category==="myth"){

                state="Получается во вкладке «Мифические».";

            }else{

                state="Можно получить из сундука.";
            }

        }else if(item.category==="old"){

            state="Действует в первоначальной системе реликвий.";

        }else{

            state=item.equipped?

                "Экипировано":

                "Находится в коллекции";
        }

        description=detail012({

            type:item.type,

            id:item.id,

            name:item.name,

            color:item.color,

            description:item.desc,

            state,

            button:item.category==="old"

                ?""

                :item.category==="myth"

                    ?"МИФИЧЕСКИЕ"

                    :!item.owned

                        ?"НЕ ПОЛУЧЕНО"

                        :item.equipped

                            ?"СНЯТЬ"

                            :"ЭКИПИРОВАТЬ",

            action:item.category==="myth"

                ?"mythTab"

                :"equipRelic",

            disabled:

                !item.owned&&

                item.category!=="myth"
        });
    }

    return `

        ${heading012(

            "Коллекция реликвий",

            all.filter(i=>i.owned).length+

            " / "+all.length
        )}

        <div class="slots">

            ${Array.from({length:6},(_,i)=>{

                const id=s.equipped[i];

                return `

                    <button

                        class="slot"

                        data-action="removeRelic"

                        data-id="${id??-1}"

                        ${id===undefined?"disabled":""}

                    >

                        ${id===undefined?

                            "+":

                            icon012("relic",id)
                        }

                    </button>
                `;

            }).join("")}

        </div>

        <div class="filters">

            ${filters.map(([value,title])=>`

                <button

                    class="${filter012===value?"active":""}"

                    data-action="filter"

                    data-value="${value}"

                >

                    ${title}

                </button>

            `).join("")}

        </div>

        <div class="split">

            <div class="grid">

                ${filtered.map((item,i)=>`

                    <button

                        title="${esc012(item.name)}"

                        class="tile

                            ${item.owned?"":"locked"}

                            ${index===i?"selected":""}

                            ${item.equipped?"equipped":""}"

                        style="--color:${item.color}"

                        data-action="select"

                        data-id="${i}"

                    >

                        ${icon012(item.type,item.id)}

                        <span class="mark">

                            ${item.equipped?"✓":item.owned?"":"?"}

                        </span>

                    </button>

                `).join("")}

            </div>

            ${description}

        </div>
    `;
}

/* =========================================================
   VISUAL RUNE EDITOR
   ========================================================= */

function runes012(){

    const s=data012();

    const slot=runeSlot012;

    const local=Math.max(

        0,

        Math.min(11,selection012)
    );

    const id=slot*12+local;

    const owned=s.runes.includes(id);

    const active=s.activeRunes[slot]===id;

    const slots=["I","II","III","IV","V"];

    return `

        ${heading012(

            "Руническая последовательность",

            s.runes.length+" / 60"
        )}

        <div class="runeChain">

            ${slots.map((number,index)=>{

                const technique=equipped[index];

                const rune=s.activeRunes[index];

                const techniqueName=

                    techniqueInfo010[technique]?.[0]||

                    "Нет техники";

                const runeName=rune>=0?

                    runeNames011[rune%12]:

                    "Нет руны";

                return `

                    <button

                        class="${slot===index?"active":""}"

                        data-action="runeSlot"

                        data-id="${index}"

                    >

                        <strong>${number}</strong>

                        ${technique>=0?

                            icon012("tech",technique):

                            icon012("gear",4)
                        }

                        <strong>

                            ${esc012(techniqueName)}

                        </strong>

                        <small>

                            ${esc012(runeName)}

                        </small>

                    </button>

                `;

            }).join("")}

        </div>

        ${heading012(

            "Руны звена "+slots[slot],

            equipped[slot]>=0?

                "Техника установлена":

                "Сначала изучите технику"
        )}

        <div class="split">

            <div class="grid">

                ${runeNames011.map((name,i)=>{

                    const runeId=slot*12+i;

                    const unlocked=

                        s.runes.includes(runeId);

                    const chosen=

                        s.activeRunes[slot]===runeId;

                    return `

                        <button

                            class="tile

                                ${unlocked?"":"locked"}

                                ${chosen?"equipped":""}

                                ${local===i?"selected":""}"

                            style="--color:#db9aff"

                            data-action="select"

                            data-id="${i}"

                            title="${esc012(name)}"

                        >

                            ${icon012("rune",runeId)}

                            <span class="mark">

                                ${chosen?"✓":unlocked?"":"?"}

                            </span>

                        </button>

                    `;

                }).join("")}

            </div>

            ${detail012({

                type:"rune",

                id,

                name:runeNames011[local],

                color:"#daa0ff",

                description:runeInfo011[local],

                state:owned?

                    "Изучено · Звено "+slots[slot]:

                    "Выпадает из противников, элиты и правителей.",

                button:!owned?

                    "НЕ ИЗУЧЕНО":

                    active?

                    "СНЯТЬ РУНУ":

                    "УСТАНОВИТЬ РУНУ",

                action:"equipRune",

                disabled:!owned
            })}

        </div>
    `;
}

/* =========================================================
   TECHNIQUES
   ========================================================= */

function techniques012(){

    const id=Math.max(

        0,

        Math.min(29,selection012)
    );

    const info=techniqueInfo010[id];

    const owned=isLearned010(id);

    const current=equipped.includes(id);

    const source=TECH[id];

    const description=

        typeof source?.desc==="string"

            ?source.desc

            :"Основная техника комбинации. Устанавливается в звено "+

                (Math.floor(id/6)+1)+".";

    return `

        ${heading012(

            "Основные техники",

            techniqueInfo010.filter(

                (_,i)=>isLearned010(i)

            ).length+" / 30"
        )}

        <div class="split">

            <div class="grid">

            ${techniqueInfo010.map((item,i)=>`

                <button

                    class="tile

                        ${isLearned010(i)?"":"locked"}

                        ${equipped.includes(i)?"equipped":""}

                        ${id===i?"selected":""}"

                    style="--color:${item[2]}"

                    data-action="select"

                    data-id="${i}"

                    title="${esc012(item[0])}"

                >

                    ${icon012("tech",i)}

                    <span class="mark">

                        ${equipped.includes(i)?

                            "✓":

                            isLearned010(i)?"":"?"
                        }

                    </span>

                </button>

            `).join("")}

            </div>

            ${detail012({

                type:"tech",

                id,

                name:info[0],

                color:info[2],

                description,

                state:current?

                    "Активная техника":

                    owned?

                    "Изучено":

                    "Не изучено",

                button:"РЕДАКТОР КОМБИНАЦИЙ",

                action:"combo"
            })}

        </div>
    `;
}

/* =========================================================
   BOSS REWARDS
   ========================================================= */

function bosses012(){

    const s=data012();

    let html=heading012(

        "Наследие правителей",

        s.bossKills.length+" / 5"
    );

    for(let i=0;i<5;i++){

        const boss=BOSSES06[i];

        const reward=s.bossRewards[i];

        const sword=swords011[i+1];

        const relic=relics011[i+36];

        const available=!!reward?.pending;

        const status=!reward?

            "Правитель не побеждён":

            available?

            "Выберите одну награду":

            "Награда уже получена";

        html+=`

            <div class="boss">

                <h3>${esc012(boss?.name||"Правитель")}</h3>

                <div class="dual">

                    ${detail012({

                        type:"sword",

                        id:i+1,

                        name:sword.name,

                        color:sword.color,

                        description:sword.desc,

                        state:status,

                        button:reward?.chosen==="sword"?

                            "ПОЛУЧЕНО":

                            "ВЫБРАТЬ МЕЧ",

                        action:"bossSword",

                        argument:i,

                        disabled:!available
                    })}

                    ${detail012({

                        type:"relic",

                        id:i+36,

                        name:relic[0],

                        color:relic[2],

                        description:relic[1],

                        state:status,

                        button:reward?.chosen==="relic"?

                            "ПОЛУЧЕНО":

                            "ВЫБРАТЬ РЕЛИКВИЮ",

                        action:"bossRelic",

                        argument:i,

                        disabled:!available
                    })}

                </div>

            </div>
        `;
    }

    return html;
}

/* =========================================================
   MYTHICS
   ========================================================= */

function mythics012(){

    const s=data012();

    const available=

        mythicCapacity011()>

        s.mythics.length;

    return `

        ${heading012(

            "Мифические реликвии",

            s.mythics.length+" / 2"
        )}

        <div class="dual">

            ${mythics011.slice(0,2).map((item,id)=>{

                const owned=s.mythics.includes(id);

                const active=s.mythic===id;

                return detail012({

                    type:"myth",

                    id,

                    name:item.name,

                    color:item.color,

                    description:item.desc,

                    state:active?

                        "Активная форма · X":

                        owned?

                        "Пробуждена":

                        available?

                        "Доступно пробуждение":

                        "Победите больше правителей",

                    button:active?

                        "ЭКИПИРОВАНО":

                        owned?

                        "ЭКИПИРОВАТЬ":

                        available?

                        "ПРОБУДИТЬ":

                        "ЗАПЕЧАТАНО",

                    action:owned?

                        "equipMyth":

                        "unlockMyth",

                    disabled:active||(!owned&&!available)
                });

            }).join("")}

        </div>

        <div class="gearDescription">

            <p>

                Две противоположные силы могут породить третью.

            </p>

            <button data-action="seraphTab">

                ВОЗНЕСЕНИЕ

            </button>

        </div>
    `;
}

/* =========================================================
   SERAPH UNLOCK
   ========================================================= */

function seraphRequirements012(){

    const s=data012();

    return [

        [

            "Победить трёх правителей",

            new Set(s.bossKills).size>=3
        ],

        [

            "Пробудить Сердце Бездны",

            s.mythics.includes(0)
        ],

        [

            "Пробудить Небесный престол",

            s.mythics.includes(1)
        ],

        [

            "Изучить руны всех пяти звеньев",

            [0,1,2,3,4].every(slot=>

                s.runes.some(id=>

                    Math.floor(id/12)===slot
                )
            )
        ]
    ];
}

function seraphView012(){

    const s=data012();

    const list=seraphRequirements012();

    const ready=list.every(item=>item[1]);

    const unlocked=s.seraphUnlocked012;

    const active=s.mythic===2;

    return `

        ${heading012(

            "Запретное вознесение",

            "Секретная форма"
        )}

        <div class="seraph">

            <canvas

                width="160"

                height="160"

                id="seraphPreview"

            ></canvas>

            <div>

                <h2>Падший серафим</h2>

                <p>

                    Существо, отвергнутое небесами
                    и самой Бездной.

                </p>

                <p>

                    15 секунд · Урон ×5<br>

                    Автоматические атаки света и тьмы<br>

                    Лечение каждые 2.5 секунды<br>

                    Цена: 2 сердца<br>

                    Перезарядка: 240 секунд<br>

                    Расплата: −55% урона на 20 секунд

                </p>

                ${list.map(([name,ok])=>`

                    <div class="requirement ${ok?"ok":""}">

                        ${ok?"✓":"◇"} ${name}

                    </div>

                `).join("")}

                <button

                    class="action"

                    data-action="seraph"

                    ${active||(!ready&&!unlocked)?"disabled":""}

                >

                    ${active?

                        "ЭКИПИРОВАНО · X":

                        unlocked?

                        "ЭКИПИРОВАТЬ":

                        ready?

                        "ОБЪЕДИНИТЬ ДВЕ СИЛЫ":

                        "РИТУАЛ НЕДОСТУПЕН"
                    }

                </button>

            </div>

        </div>
    `;
}

/* =========================================================
   INVENTORY NAVIGATION
   ========================================================= */

function render012(){

    if(!opened012)return;

    const s=data012();

    const views={

        gear:gear012,

        swords:swords012,

        relics:relics012,

        runes:runes012,

        tech:techniques012,

        boss:bosses012,

        myth:mythics012,

        seraph:seraphView012
    };

    const pending=Object.values(

        s.bossRewards

    ).filter(v=>v?.pending).length;

    get012("navigation").innerHTML=

        tabs012.map(([id,label,type,icon])=>`

            <button

                class="${tab012===id?"active":""}"

                data-action="tab"

                data-value="${id}"

            >

                ${icon012(type,icon)}

                ${label}

                ${id==="boss"&&pending?

                    `<span class="badge">${pending}</span>`:

                    ""
                }

            </button>

        `).join("");

    get012("money").textContent=

        (currentGold+meta.gold)+" ЗОЛОТА";

    content012.innerHTML=

        (views[tab012]||views.gear)();

    get012("footer").innerHTML=`

        <span>

            УРОН

            <b>${Math.round(damage())}</b>

        </span>

        <span>

            ЗДОРОВЬЕ

            <b>${player.hp}/${player.max}</b>

        </span>

        <span>

            УРОВЕНЬ

            <b>${player.level}</b>

        </span>

        <span>

            РУНЫ

            <b>${s.runes.length}/60</b>

        </span>

        <span>ESC · НАЗАД</span>
    `;

    paint012();

    preview012(performance.now()/1000);
}

function preview012(t){

    const knight=get012("knightPreview");

    if(knight){

        knightPreview012(

            knight.getContext("2d"),

            t
        );
    }

    const seraph=get012("seraphPreview");

    if(seraph){

        const ctx=seraph.getContext("2d");

        ctx.clearRect(0,0,160,160);

        glow010(ctx,80,78,70,"#ae5bba");

        seraphSprite012(

            ctx,80,127,t,1.42
        );
    }
}

function changeTab012(tab){

    tab012=tab;

    selection012=0;

    if(tab==="swords"){

        selection012=data012().sword;
    }

    content012.scrollTop=0;

    render012();
}

function open012(tab="gear"){

    if(home07||transition07||transforming011)return;

    if(!opened012){

        origin012=

            panel==="pause"?"pause":"play";

        const overlay=document.getElementById("overlay");

        if(overlay){

            savedOverlay012={

                display:overlay.style.display,

                hidden:overlay.hidden
            };

            overlay.style.display="none";
        }

        clearInput();

        opened012=true;

        mode="menu";

        panel="arsenal012";

        screen012.hidden=false;

        launcher012.hidden=true;
    }

    changeTab012(tab);
}

function close012(){

    if(!opened012)return;

    opened012=false;

    screen012.hidden=true;

    const overlay=document.getElementById("overlay");

    if(overlay&&savedOverlay012){

        overlay.style.display=savedOverlay012.display;

        overlay.hidden=savedOverlay012.hidden;
    }

    savedOverlay012=null;

    clearInput();

    if(origin012==="pause"){

        pauseMenu();

    }else{

        resume();
    }
}

function refresh012(){

    const scroll=content012.scrollTop;

    render012();

    content012.scrollTop=scroll;
}

window.inventory011=function(tab="gear"){

    /*
       Старые обработчики предметов вызывают
       inventory011 после экипировки.
       Теперь они возвращаются в новое окно.
    */

    if(opened012){

        if(tab012===tab){

            refresh012();

        }else{

            changeTab012(tab);
        }

        return;
    }

    open012(tab);
};

window.closeInventory011=close012;

window.openArsenal012=open012;

inventoryMenu=function(){

    open012("relics");
};

/* =========================================================
   CLICK HANDLERS
   ========================================================= */

root012.addEventListener("click",event=>{

    const button=event.target.closest("button");

    if(!button||button.disabled)return;

    if(button===launcher012){

        open012("gear");

        return;
    }

    const action=button.dataset.action;

    const id=Number(button.dataset.id);

    const value=button.dataset.value;

    if(!action)return;

    switch(action){

        case "close":

            close012();

            break;

        case "tab":

            changeTab012(value);

            break;

        case "select":

        case "gearSelect":

            selection012=id;

            refresh012();

            break;

        case "filter":

            filter012=value;

            selection012=0;

            refresh012();

            break;

        case "upgrade":

            old012.upgrade(id);

            refresh012();

            break;

        case "equipSword":

            old012.sword(id);

            refresh012();

            break;

        case "equipRelic":

        case "removeRelic":

            if(id>=0){

                old012.relic(id);

                refresh012();
            }

            break;

        case "runeSlot":

            runeSlot012=id;

            selectedRuneSlot011=id;

            selection012=0;

            refresh012();

            break;

        case "equipRune":

            selectedRuneSlot011=runeSlot012;

            old012.rune(id);

            refresh012();

            break;

        case "bossSword":

            old012.boss(id,"sword");

            refresh012();

            break;

        case "bossRelic":

            old012.boss(id,"relic");

            refresh012();

            break;

        case "equipMyth":

            old012.myth(id);

            refresh012();

            break;

        case "unlockMyth":

            old012.unlock(id);

            refresh012();

            break;

        case "mythTab":

            changeTab012("myth");

            break;

        case "seraphTab":

            changeTab012("seraph");

            break;

        case "seraph":{

            const s=data012();

            if(form011||transforming011)return;

            const ready=seraphRequirements012()

                .every(item=>item[1]);

            if(!ready&&!s.seraphUnlocked012)return;

            s.seraphUnlocked012=true;

            s.mythic=2;

            persist011();

            sound(

                320,.45,

                "triangle",.035,860
            );

            refresh012();

            break;
        }

        case "combo":

            close012();

            comboMenu();

            break;
    }
});

/* =========================================================
   SERAPH SPRITE
   ========================================================= */

function seraphSprite012(ctx,x,y,t,scale=1){

    const {

        b,l,disk,gem,star,polygon

    }=painter010(ctx);

    const K="#080b1a";

    const D="#241934";

    const M="#493157";

    const G="#ba8048";

    const Y="#ffdc87";

    const W="#fff5d2";

    const RED="#ff3e69";

    const BLUE="#8ceaff";

    ctx.save();

    ctx.translate(x,y);

    ctx.scale(scale,scale);

    const bob=Math.sin(t*2.7)*1.7;

    ctx.translate(0,bob);

    glow010(ctx,-15,-35,31,"#cb345f");

    glow010(ctx,15,-35,31,"#ffce72");

    /* Чёрные щупальца */

    for(let i=0;i<5;i++){

        const side=i%2===0?-1:1;

        let px=side*7;

        let py=-23;

        for(let j=1;j<=12;j++){

            const f=j/12;

            const xx=side*(

                8+f*(20+i*3)+

                Math.sin(t*2+i+f*5)*6
            );

            const yy=

                -25+

                Math.sin(t*2.5+i+f*5)*10+

                f*(11-i*4);

            const width=Math.max(

                1,

                Math.ceil(4*(1-f))
            );

            l(px,py,xx,yy,K,width+2);

            l(px,py,xx,yy,D,width);

            if(j%4===0){

                b(xx,yy,2,2,Y);
            }

            px=xx;

            py=yy;
        }

        gem(px,py,2,3,i%2?Y:RED);
    }

    /* Разноцветные крылья */

    for(const side of [-1,1]){

        const dark=side<0;

        const flap=Math.sin(t*2.8)*6;

        const outline=dark?

            "#07091b":

            "#9d7857";

        const main=dark?

            "#291d40":

            "#e3edf8";

        const high=dark?

            "#65507b":

            "#fff9d9";

        for(let i=0;i<12;i++){

            const f=i/11;

            const baseY=-43+i*1.7;

            const endX=side*(

                46-i*1.55
            );

            const endY=

                -69+

                i*5.2+

                flap*(1-f*.5);

            polygon(

                [

                    side*7,baseY,

                    endX,endY,

                    endX-side*4,endY+12,

                    side*9,baseY+7
                ],

                outline
            );

            polygon(

                [

                    side*8,baseY,

                    endX-side,endY+2,

                    endX-side*5,endY+10,

                    side*10,baseY+5
                ],

                i%2===0?main:high
            );

            l(

                side*10,

                baseY+1,

                endX-side*3,

                endY+5,

                high
            );

            if(i%3===0){

                gem(

                    endX-side*5,

                    endY+6,

                    1,2,

                    dark?RED:Y
                );
            }
        }

        l(

            side*8,-40,

            side*36,-54+flap,

            G,2
        );

        l(

            side*8,-41,

            side*36,-55+flap,

            Y
        );

        gem(side*13,-37,5,7,G);

        gem(side*13,-37,3,5,dark?RED:BLUE);
    }

    /* Разорванный плащ */

    for(let i=0;i<13;i++){

        const xx=-13+i*2;

        const wave=Math.sin(t*3+i*.5)*2;

        b(

            xx+wave,

            -32,

            4,

            26-(i%4)*2,

            i<6?

                "#481b42":

                "#7d654f"
        );
    }

    /* Ноги */

    for(const side of [-1,1]){

        const xx=side*8;

        b(xx-6,-24,12,23,K);

        b(xx-5,-22,10,19,D);

        b(xx-4,-21,8,15,M);

        b(xx-5,-8,12,7,K);

        b(xx-4,-7,10,5,D);

        b(xx-4,-7,10,1,G);

        gem(xx,-17,4,6,G);

        gem(xx,-17,3,5,D);

        gem(xx,-17,1,3,side<0?RED:BLUE);
    }

    /* Корпус */

    polygon(

        [

            -18,-46,

            18,-46,

            15,-27,

            8,-17,

            -8,-17,

            -15,-27
        ],

        K
    );

    polygon(

        [

            -16,-44,

            16,-44,

            13,-28,

            7,-19,

            -7,-19,

            -13,-28
        ],

        M
    );

    for(let i=0;i<5;i++){

        b(

            -13+i,

            -41+i*4,

            26-i*2,

            3,

            D
        );

        b(

            -12+i,

            -41+i*4,

            24-i*2,

            1,

            G
        );
    }

    for(const side of [-1,1]){

        disk(side*17,-42,9,K);

        disk(side*17,-42,8,D);

        disk(side*17,-43,6,M);

        b(side*17-7,-43,14,3,G);

        b(side*17-6,-43,12,1,Y);

        b(side*19-4,-37,9,20,K);

        b(side*19-3,-36,7,18,D);

        b(side*19-3,-35,2,16,G);

        gem(side*17,-44,3,5,side<0?RED:BLUE);

        l(

            side*12,-42,

            side*5,-32,

            Y,2
        );
    }

    /* Ядро */

    gem(0,-34,8,11,K);

    gem(0,-34,7,10,G);

    gem(0,-34,5,8,D);

    gem(-1,-34,3,6,RED);

    gem(1,-34,3,6,BLUE);

    gem(0,-34,2,4,W);

    star(0,-34,3,W);

    /* Шлем */

    b(-11,-59,22,17,K);

    b(-8,-62,16,6,K);

    b(-10,-57,20,14,D);

    b(-8,-60,16,7,M);

    b(-8,-57,16,1,G);

    b(-9,-54,18,6,K);

    b(-8,-53,7,3,RED);

    b(1,-53,7,3,BLUE);

    b(-6,-53,4,1,"#ffffff");

    b(3,-53,4,1,"#ffffff");

    b(-1,-59,2,17,G);

    b(-1,-58,1,15,Y);

    for(let i=0;i<5;i++){

        b(-6+i*3,-47,1,5,K);
    }

    /* Рога */

    for(const side of [-1,1]){

        polygon(

            [

                side*7,-57,

                side*15,-63,

                side*18,-73,

                side*18,-60,

                side*10,-52
            ],

            K
        );

        l(

            side*9,-57,

            side*16,-65,

            G,2
        );

        l(

            side*16,-65,

            side*18,-73,

            Y
        );
    }

    /* Расколотый нимб */

    for(let i=0;i<48;i++){

        if(

            (i>=9&&i<=13)||

            (i>=30&&i<=33)

        )continue;

        const a=i/48*Math.PI*2+t*.34;

        const xx=Math.cos(a)*18;

        const yy=-71+Math.sin(a)*5;

        b(

            xx,yy,

            2,2,

            i<24?Y:"#f09aa1"
        );
    }

    /* Парящие осколки */

    for(let i=0;i<12;i++){

        const a=t*.7+i*Math.PI/6;

        const xx=Math.cos(a)*39;

        const yy=-36+Math.sin(a)*26;

        gem(

            xx,yy,

            1,3,

            i%2?RED:Y
        );
    }

    ctx.restore();
}

/* =========================================================
   SERAPH TRANSFORMATION
   ========================================================= */

function activateSeraph012(){

    if(

        home07||

        mode!=="play"||

        transition07||

        transforming011||

        form011

    )return;

    const s=data012();

    if(!s.seraphUnlocked012)return;

    if(s.cooldown>0){

        message011(

            "Перезарядка · "+

            Math.ceil(s.cooldown)+" сек."
        );

        return;
    }

    if(player.hp<=2){

        message011(

            "Для вознесения требуется более двух сердец",

            "#ff8397"
        );

        return;
    }

    if(player.dash>0||player.jump>0)return;

    player.hp-=2;

    s.cooldown=240;

    s.exhaustion=20;

    persist011();

    clearInput();

    transforming011={

        type:2,

        time:0,

        duration:3.5
    };

    const overlay=document.getElementById("overlay");

    if(overlay){

        overlay.style.display="none";
    }

    mode="menu";

    panel="transformation011";

    sound(

        78,1.2,

        "sawtooth",.035,32
    );

    sound(

        310,1.8,

        "triangle",.035,970
    );
}

activateMythic011=function(){

    if(data012().mythic===2){

        return activateSeraph012();
    }

    return old012.activate();
};

finishTransformation011=function(){

    if(transforming011?.type!==2){

        return old012.finish();
    }

    transforming011=null;

    form011={

        type:2,

        remaining:15,

        heal:2.5
    };

    seraphPulse012=.15;

    seraphHeal012=2.5;

    seraphFlash012=.6;

    stamina011=100;

    player.inv=Math.max(player.inv,1.3);

    resume();

    persist011();

    sound(

        520,.7,

        "triangle",.045,1200
    );
};

damage=function(...args){

    const result=old012.damage.apply(

        this,args
    );

    if(form011?.type===2){

        return result*5;
    }

    return result;
};

updateForm011=function(dt){

    if(form011?.type!==2){

        return old012.updateForm(dt);
    }

    const s=data012();

    s.cooldown=Math.max(

        0,

        s.cooldown-dt
    );

    form011.remaining-=dt;

    seraphPulse012-=dt;

    seraphHeal012-=dt;

    seraphFlash012=Math.max(

        0,

        seraphFlash012-dt
    );

    if(seraphHeal012<=0){

        seraphHeal012+=2.5;

        heal011(1);
    }

    if(seraphPulse012<=0){

        seraphPulse012=.5;

        seraphFlash012=.22;

        const targets=nearby011(

            player.x,

            player.y,

            135
        );

        for(const e of targets.slice(0,5)){

            if(e.dead)continue;

            const a=Math.atan2(

                e.y-player.y,

                e.x-player.x
            );

            extraHit011(

                e,

                old011.damage()*2.4,

                100,

                a
            );
        }

        try{

            sparkBurst09(

                player.x,

                player.y-15,

                "#ffcf74",

                10
            );

        }catch(error){}
    }

    if(form011.remaining<=0){

        form011=null;

        exhaustion011=20;

        s.exhaustion=20;

        message011(

            "Расплата равновесия · 20 секунд",

            "#dda1f7"
        );

        persist011();
    }
};

/*
   0.11 обращается к mythics011[form.type]
   при рисовании HUD. Добавляем служебное
   описание секретной формы для совместимости.

   В коллекции при этом остаются
   только две исходные реликвии.
*/

if(!mythics011[2]){

    mythics011[2]={

        name:"Падший серафим",

        color:"#ffd58b",

        desc:"Слияние небес и Бездны.",

        icon:29
    };
}

drawPlayer=function(...args){

    if(

        form011?.type===2&&

        castleMode08()

    ){

        const p=playerPoint011();

        seraphSprite012(

            c,p.x,p.y,

            visualTime,

            1
        );

        return;
    }

    return old012.player.apply(

        this,args
    );
};

drawHero07=function(...args){

    if(form011?.type===2){

        const p=playerPoint011();

        seraphSprite012(

            c,p.x,p.y,

            visualTime,

            1
        );

        return;
    }

    return old012.hero.apply(

        this,args
    );
};

/* =========================================================
   SERAPH CINEMATIC
   ========================================================= */

cinematic011=function(){

    if(transforming011?.type!==2){

        return old012.cinematic();
    }

    const tr=transforming011;

    const t=tr.time;

    const f=Math.min(1,t/tr.duration);

    const p=playerPoint011();

    const {

        b,l,gem,star

    }=painter010(c);

    c.save();

    const darkness=Math.min(

        .85,

        f*3
    );

    c.fillStyle=

        "rgba(5,7,18,"+darkness+")";

    c.fillRect(0,0,VW,VH);

    const distance=Math.max(

        0,

        90*(1-f*1.5)
    );

    glow010(

        c,p.x-distance,

        p.y-28,

        55,

        "#dc3158"
    );

    glow010(

        c,p.x+distance,

        p.y-28,

        55,

        "#ffe39d"
    );

    if(f<.67){

        const left=getIcon012("myth",0);

        const right=getIcon012("myth",1);

        c.drawImage(

            left,

            p.x-distance-15,

            p.y-42,

            30,30
        );

        c.drawImage(

            right,

            p.x+distance-15,

            p.y-42,

            30,30
        );
    }

    for(let i=0;i<64;i++){

        const a=i/64*Math.PI*2+

            t*(i%2?1.1:-1.1);

        const r=

            22+

            Math.abs(

                Math.cos(f*Math.PI)
            )*43;

        const x=p.x+Math.cos(a)*r;

        const y=p.y-31+Math.sin(a)*r*.75;

        const color=i%2?

            "#ff4768":

            "#ffda86";

        gem(

            x,y,

            1,

            i%4===0?4:2,

            color
        );
    }

    if(f>=.38){

        c.save();

        c.globalAlpha=Math.min(

            1,

            (f-.38)*3
        );

        seraphSprite012(

            c,

            p.x,

            p.y,

            t,

            .35+Math.min(

                .65,

                (f-.38)*1.6
            )
        );

        c.restore();
    }

    if(f>.55){

        for(let i=0;i<12;i++){

            const a=i*Math.PI/6+t*.35;

            const radius=30+f*130;

            c.save();

            c.globalAlpha=.18;

            l(

                p.x,p.y-30,

                p.x+Math.cos(a)*radius,

                p.y-30+Math.sin(a)*radius,

                i%2?"#ffe9ab":"#e94b78",

                2
            );

            c.restore();
        }
    }

    const bars=Math.sin(f*Math.PI)*18;

    b(0,0,VW,bars,"#070a16");

    b(0,VH-bars,VW,bars,"#070a16");

    if(f>.8){

        const flash=

            Math.sin(

                (f-.8)/.2*Math.PI
            );

        c.fillStyle=

            "rgba(255,240,209,"+

            Math.max(0,flash)*.6+

            ")";

        c.fillRect(0,0,VW,VH);
    }

    if(f>.56&&f<.94){

        c.font="bold 12px Georgia";

        c.textAlign="center";

        c.fillStyle="#ffe6a5";

        c.fillText(

            "ПАДШИЙ СЕРАФИМ",

            VW/2,

            VH-28
        );
    }

    c.restore();
};

/* =========================================================
   SECRET FORM ATTACK EFFECTS
   ========================================================= */

drawWorld=function(...args){

    const result=old012.world.apply(

        this,args
    );

    if(

        home07||

        form011?.type!==2||

        seraphFlash012<=0

    )return result;

    const p=playerPoint011();

    const {

        l,gem

    }=painter010(c);

    c.save();

    c.globalAlpha=Math.min(

        1,

        seraphFlash012*4
    );

    const targets=nearby011(

        player.x,

        player.y,

        135
    ).slice(0,5);

    targets.forEach((enemy,i)=>{

        const target=project(

            enemy.x,

            enemy.y
        );

        const color=i%2?

            "#ff4269":

            "#ffdc82";

        const startX=p.x+(i%2?-12:12);

        const startY=p.y-37;

        const endX=target.x;

        const endY=target.y-10;

        let px=startX;

        let py=startY;

        for(let j=1;j<=9;j++){

            const f=j/9;

            const wave=

                Math.sin(

                    visualTime*17+j*1.4+i

                )*

                Math.sin(f*Math.PI)*7;

            const x=

                startX+(endX-startX)*f+wave;

            const y=

                startY+(endY-startY)*f+wave*.6;

            l(px,py,x,y,color,2);

            l(px,py,x,y,"#fff5d5");

            px=x;

            py=y;
        }

        gem(endX,endY,3,5,color);
    });

    c.restore();

    return result;
};

/* =========================================================
   HUD CORRECTION FOR 15 SECOND FORM
   ========================================================= */

const oldHUD012=drawHUD;

drawHUD=function(...args){

    const result=oldHUD012.apply(this,args);

    if(form011?.type!==2)return result;

    const {b}=painter010(c);

    const width=142;

    const x=(VW-width)/2;

    c.save();

    b(x-5,6,width+10,21,"#11172c");

    b(x,9,width,5,"#3c3046");

    const remaining=Math.max(

        0,

        Math.min(1,form011.remaining/15)
    );

    b(x,9,width*remaining,5,"#e6a562");

    b(x,9,width*remaining,2,"#ffe6a3");

    c.font="bold 8px monospace";

    c.textAlign="center";

    c.fillStyle="#ffe3a3";

    c.fillText(

        "ПАДШИЙ СЕРАФИМ",

        VW/2,23
    );

    c.restore();

    return result;
};

/* =========================================================
   WINDOW LIFECYCLE
   ========================================================= */

window.realmFrame07=function(dt){

    const result=old012.frame.call(

        this,dt
    );

    launcher012.hidden=!(

        mode==="play"&&

        !home07&&

        !transition07&&

        !opened012&&

        !transforming011
    );

    if(opened012){

        const now=performance.now();

        if(now-lastPreview012>1000/30){

            lastPreview012=now;

            preview012(now/1000);
        }
    }

    return result;
};

window.addEventListener(

    "keydown",

    function(e){

        if(

            e.target instanceof HTMLInputElement||

            e.target instanceof HTMLTextAreaElement

        )return;

        if(e.repeat)return;

        if(opened012){

            if(

                e.code==="Escape"||

                e.code==="KeyI"||

                e.code==="KeyJ"

            ){

                e.preventDefault();

                e.stopImmediatePropagation();

                close012();

                return;
            }

            if(e.code==="KeyV"){

                e.preventDefault();

                e.stopImmediatePropagation();

                changeTab012("swords");

                return;
            }

            if(e.code==="KeyN"){

                e.preventDefault();

                e.stopImmediatePropagation();

                changeTab012("runes");

                return;
            }

            return;
        }

        if(

            mode!=="play"||

            home07||

            transforming011||

            transition07

        )return;

        const map={

            KeyI:"gear",

            KeyJ:"gear",

            KeyV:"swords",

            KeyN:"runes",

            KeyL:"relics"
        };

        if(map[e.code]){

            e.preventDefault();

            e.stopImmediatePropagation();

            open012(map[e.code]);
        }
    },

    true
);

/* =========================================================
   RESET TEMPORARY STATE
   ========================================================= */

function resetTemporary012(){

    form011=null;

    transforming011=null;

    seraphPulse012=0;

    seraphHeal012=0;

    seraphFlash012=0;

    exhaustion011=0;

    stamina011=100;

    charges011={};

    spam011=0;

    spamTimer011=0;

    lastHitTarget011=null;

    pendingChest011=null;

    pendingReward010=null;

    elementWarnings011.length=0;
}

initialize07=function(...args){

    resetTemporary012();

    const result=old012.initialize.apply(

        this,args
    );

    exhaustion011=data012().exhaustion||0;

    return result;
};

die=function(...args){

    if(form011?.type===2){

        data012().exhaustion=20;
    }

    form011=null;

    transforming011=null;

    return old012.die.apply(

        this,args
    );
};

mainMenu=function(...args){

    opened012=false;

    screen012.hidden=true;

    launcher012.hidden=true;

    resetTemporary012();

    const result=old012.main.apply(

        this,args
    );

    const subtitle=document.querySelector(

        ".subtitle06"
    );

    const version=document.querySelector(

        ".version06"
    );

    if(subtitle){

        subtitle.textContent="THE FALLEN SERAPH";
    }

    if(version){

        version.textContent="ARTSBACK · 0.12";
    }

    return result;
};

/* =========================================================
   LAUNCHER ICON
   ========================================================= */

const buttonCanvas012=launcher012.querySelector(

    "canvas"
);

buttonCanvas012.getContext("2d").drawImage(

    makeIcon011("gear",1),

    0,0
);

/* =========================================================
   DEVELOPER DIAGNOSTICS
   ========================================================= */

window.artsBack012=function(){

    const s=data012();

    return {

        version:"0.12",

        inventoryVisible:opened012,

        currentTab:tab012,

        inventoryHost:!!document.getElementById(

            "artsback-arsenal-012"
        ),

        drawnIcons:root012.querySelectorAll(

            "canvas[data-icon]"
        ).length,

        cachedSprites:iconCache012.size,

        totalSwords:swords011.length,

        ownedSwords:s.swords,

        totalRelics:relicCollection012().length,

        newRelics:s.owned,

        equippedRelics:s.equipped,

        learnedRunes:s.runes,

        activeRunes:s.activeRunes,

        bossKills:s.bossKills,

        mythics:s.mythics,

        activeMythic:s.mythic,

        seraphUnlocked:s.seraphUnlocked012,

        requirements:seraphRequirements012(),

        transformation:transforming011,

        form:form011
    };
};

/*
   Проверка визуала через тренировочный режим.
   Не записывает предметы в обычную кампанию.
*/

window.previewSeraph012=function(){

    if(!training){

        console.warn(

            "Предпросмотр доступен только на полигоне."
        );

        return;
    }

    const s=data012();

    s.seraphUnlocked012=true;

    s.mythic=2;

    s.cooldown=0;

    player.hp=player.max;

    if(opened012){

        close012();
    }

    activateSeraph012();
};

window.previewInventory012=function(){

    if(!training){

        console.warn(

            "Предпросмотр доступен только на полигоне."
        );

        return;
    }

    const s=data012();

    s.swords=[0,1,2,3,4,5];

    s.owned=Array.from(

        {length:relics011.length},

        (_,i)=>i
    );

    s.runes=Array.from(

        {length:60},

        (_,i)=>i
    );

    s.mythics=[0,1];

    s.seraphUnlocked012=true;

    open012("runes");
};

console.info(

    "%c ABYSS KNIGHT 0.12 — THE FALLEN SERAPH ",

    "background:#28203e;color:#ffdc91;padding:14px"
);

})();