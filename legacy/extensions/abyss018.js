/* ============================================================
   ABYSS KNIGHT 0.18 — ABYSSAL WINGS (build 2)
   Слой-патч поверх 0.13:
     1. Инвентарь: только «Мечи / Реликвии / Руны / Техники»,
        панель переведена в пиксельный стиль.
     2. Боссы: больше HP, броня, расширенные наборы атак.
     3. Старые формы-мифики стали одноразовыми ультами
        (демон: прыжок + череп + волна; ангел: крылья + нимб).
     4. Меч id 0 — новый клинок.
     5. Скелет-спутник — слабая поддержка, а не убийца всего.
     6. Награды: меч + способность сразу за босса,
        мифики — редкий дроп из сундуков (одноразовые).
     7. Баланс: убрана неуязвимость в воздухе, слабее сплэш
        и электричество, злее враги.
     8. Диагностика window.artsBack018.
   ============================================================ */
(function abyssalWings018(){
"use strict";
const VERSION018_ABYSS=true;
const TAG018="[ABYSS 018]";
let bootError018=null;
try{
/* =========================================================
   СНИМКИ ФУНКЦИЙ
   ========================================================= */
const OLD018={
    update,
    drawHUD,
    drawWorld,
    drawHero07,
    ultimate,
    damage,
    hit,
    onAttack,
    kill,
    open:open012,
    change:changeTab012,
    render:render012,
    sword:drawSword05,
    main:mainMenu,
    enemyAttack:enemyAttack07,
    bossSpecial:bossSpecial06,
    danger:danger06,
    spawnMap:spawnMapEnemy07,
    spawn:spawnEnemy,
    cost:cost011,
    prepareEnemy:prepareEnemy011,
    activateMythic:activateMythic011
};
/* =========================================================
   СОСТОЯНИЕ
   ========================================================= */
const BOSS_NAMES018=[
    "Слепой регент",
    "Матерь гнили",
    "Палач пепла",
    "Королева инея",
    "Пожиратель звёзд"
];
function bossName018(id){
    return BOSS_NAMES018[
        Math.max(0,Math.min(4,Math.round(Number(id)||0)))
    ];
}
const counters018={
    baseSword:0,
    legacySword:0,
    bossSpecial:0,
    bossAttack:0,
    hazards:0,
    mythicCasts:0,
    bossKills:0,
    chestMythic:0
};
const FORM018_DUR=8;
const form018={
    active:false,
    time:0,
    max:FORM018_DUR,
    pulse:0,
    hits:0
};
const myth018={
    id:-1,
    timer:0,
    dur:0,
    kind:"",
    x:0,
    y:0,
    wave:0,
    spikes:[]
};
const companion018={
    shots:0
};
const bossUI018={
    intro:0,
    introName:"",
    introMax:1.8,
    flash:0,
    track:null
};
/* =========================================================
   1. ИНВЕНТАРЬ — ВКЛАДКИ И ПИКСЕЛЬНЫЙ СТИЛЬ
   ========================================================= */
const REMOVED_TABS018=["gear","boss","myth","seraph"];
const KEPT_TABS018=["swords","relics","runes","tech"];
for(let i=tabs012.length-1;i>=0;i--){
    if(REMOVED_TABS018.includes(tabs012[i]?.[0])){
        tabs012.splice(i,1);
    }
}
function normalizeTab018(tab){
    let value=String(tab||"").toLowerCase();
    if(value==="seraph")value="myth";
    if(!value||REMOVED_TABS018.includes(value)||!KEPT_TABS018.includes(value)){
        return "swords";
    }
    return value;
}
const PIXEL_CSS018=`
:host{
    font-family:"Courier New",Courier,monospace!important;
    color:#dfe9ff!important;
}
*{
    border-radius:0!important;
    transition:none!important;
    text-shadow:none!important;
    font-family:"Courier New",Courier,monospace!important;
}
#screen,#launcher{
    background:
        repeating-linear-gradient(
            0deg,
            #0a1020 0 3px,
            #0c1428 3px 6px
        )!important;
    border:2px solid #5b7099!important;
    box-shadow:
        0 0 0 2px #111a2c,
        0 0 0 4px #2a3c5c,
        0 8px 0 #070b16!important;
}
header{
    border-bottom:2px solid #5b7099!important;
    background:#101a2e!important;
}
h1,strong,small,.heading strong{
    letter-spacing:1px!important;
    font-weight:700!important;
    color:#ffe6a8!important;
}
button{
    background:#1b2740!important;
    border:2px solid #5b7099!important;
    box-shadow:
        inset -2px -2px 0 #0b1322,
        inset 2px 2px 0 #3d5478!important;
    padding:8px!important;
}
button:hover:not(:disabled){
    background:#243356!important;
    transform:none!important;
}
button:active:not(:disabled){
    transform:translateY(2px)!important;
    box-shadow:
        inset 2px 2px 0 #0b1322!important;
}
button.active,button.slot.active{
    border-color:#ffd479!important;
    background:#2b2740!important;
}
button:disabled{
    filter:none!important;
    opacity:.45!important;
}
nav button{
    text-align:left!important;
}
.slot,.grid button,.weaponGrid button,.filters button{
    image-rendering:pixelated;
}
canvas{
    image-rendering:pixelated;
}
.corner{
    display:none!important;
}
.badge,.state,.money{
    background:#101a2e!important;
    border:2px solid #5b7099!important;
    padding:2px 5px!important;
}
#footer{
    border-top:2px solid #5b7099!important;
}
`;
function pixelPanel018(){
    if(!root012)return;
    try{
        if(root012.getElementById("pixel018"))return;
        const style=document.createElement("style");
        style.id="pixel018";
        style.textContent=PIXEL_CSS018;
        root012.appendChild(style);
    }catch(error){}
}
function sanitize018(){
    if(!root012)return;
    try{
        root012.querySelectorAll(
            '[data-action="tab"][data-value="gear"],'+
            '[data-action="tab"][data-value="boss"],'+
            '[data-action="tab"][data-value="myth"],'+
            '[data-action="tab"][data-value="seraph"],'+
            '[data-action="gearSelect"],'+
            '[data-action="upgrade"][data-id],'+
            '[data-action="equipMyth"],'+
            '[data-action="unlockMyth"],'+
            '[data-action="mythTab"],'+
            '[data-action="seraphTab"],'+
            '[data-action="seraph"],'+
            '[data-action="bossSword"],'+
            '[data-action="bossRelic"],'+
            '[data-action="filter"][data-value="myth"]'
        ).forEach(element=>element.remove());
        pixelPanel018();
    }catch(error){}
}
changeTab012=function(tab){
    return OLD018.change.call(this,normalizeTab018(tab));
};
open012=function(tab="swords"){
    pixelPanel018();
    return OLD018.open.call(this,normalizeTab018(tab));
};
render012=function(...args){
    if(!KEPT_TABS018.includes(tab012)){
        tab012="swords";
    }
    const result=OLD018.render.apply(this,args);
    sanitize018();
    return result;
};
window.openArsenal012=function(tab="swords"){
    return open012(normalizeTab018(tab));
};
window.inventory011=function(tab="swords"){
    return open012(normalizeTab018(tab));
};
pixelPanel018();
/* =========================================================
   2. СТАРЫЕ ФОРМЫ ОТКЛЮЧЕНЫ
   ========================================================= */
function disableOldForms018(){
    try{
        if(typeof form011!=="undefined"&&form011){
            form011=null;
        }
    }catch(error){}
    try{
        if(typeof exhaustion011!=="undefined"&&exhaustion011){
            exhaustion011=0;
        }
    }catch(error){}
}
activateMythic011=function(){
    try{
        message011("Формы больше не включаются · R — ультимейт");
    }catch(error){}
    return false;
};
/* =========================================================
   3. УЛЬТИМЕЙТ R — ФОРМА БЕЗДНЫ
   ========================================================= */
function startForm018(){
    if(home07||mode!=="play"||transition07)return false;
    if(form018.active)return false;
    if((player.rage||0)<100)return false;
    form018.active=true;
    form018.time=FORM018_DUR;
    form018.pulse=0;
    form018.hits=0;
    player.rage=0;
    player.ult=FORM018_DUR;
    try{
        blast(player.x,player.y,140,"#ff2d55");
        ring(player.x,player.y,180,"#ff5d7c",.5);
        area(player.x,player.y,150,damage()*2.2,3,220);
        sound(90,.5,"sawtooth",.05,60);
        notice("ФОРМА БЕЗДНЫ","#ff8aa4");
    }catch(error){}
    return true;
}
function tickForm018(dt){
    if(!form018.active)return;
    form018.time-=dt;
    form018.pulse-=dt;
    if(form018.pulse<=0){
        form018.pulse=.62;
        try{
            let hitCount=0;
            for(const e of enemies){
                if(e.dead)continue;
                const d=Math.hypot(e.x-player.x,e.y-player.y);
                if(d>118)continue;
                hit(
                    e,
                    damage()*.5,
                    3,60,
                    Math.atan2(e.y-player.y,e.x-player.x)
                );
                hitCount++;
                if(hitCount>=5)break;
            }
            ring(player.x,player.y,116,"#ff6b86",.28);
        }catch(error){}
    }
    if(form018.time<=0){
        form018.active=false;
        form018.time=0;
        try{
            player.ult=0;
            blast(player.x,player.y,130,"#ff2d55");
            area(player.x,player.y,124,damage()*1.6,3,200);
            notice("ФОРМА УГАСЛА","#c792a8");
            sound(70,.5,"sawtooth",.035,30);
        }catch(error){}
    }
}
ultimate=function(...args){
    try{
        const st=state011();
        if(st&&Array.isArray(st.mythics)&&st.mythics.length){
            const id=st.mythics.includes(st.mythic)?st.mythic:st.mythics[0];
            if(castMythic018(id))return true;
        }
    }catch(error){}
    if(startForm018())return true;
    return OLD018.ultimate.apply(this,args);
};
/* =========================================================
   4. МИФИКИ — ОДНОРАЗОВЫЕ УЛЬТЫ
   ========================================================= */
function autoEquipMythic018(){
    try{
        const st=state011();
        if(!st||!Array.isArray(st.mythics))return;
        if(st.mythics.length&&!st.mythics.includes(st.mythic)){
            st.mythic=st.mythics[0];
        }
        if(!st.mythics.length)st.mythic=-1;
    }catch(error){}
}
function grantMythic018(id=null){
    try{
        const st=state011();
        if(!st)return false;
        if(!Array.isArray(st.mythics))st.mythics=[];
        const pick=id===null?(Math.random()<.5?0:1):id;
        st.mythics.push(pick);
        st.mythic=pick;
        try{
            persist011();
        }catch(error){}
        try{
            message011(
                pick===0?
                    "Мифик: ДЕМОНИЧЕСКАЯ ЯРОСТЬ (R)":
                    "Мифик: АНГЕЛЬСКАЯ БЛАГОДАТЬ (R)",
                pick===0?"#ff8aa4":"#ffe6a8"
            );
        }catch(error){}
        counters018.chestMythic++;
        return true;
    }catch(error){
        return false;
    }
}
function castMythic018(id){
    if(home07||mode!=="play"||transition07)return false;
    if(myth018.timer>0)return false;
    let st=null;
    try{
        st=state011();
    }catch(error){}
    if(!st||!Array.isArray(st.mythics))return false;
    const index=st.mythics.indexOf(id);
    if(index<0)return false;
    st.mythics.splice(index,1);
    st.mythic=st.mythics.length?st.mythics[0]:-1;
    myth018.id=id;
    myth018.timer=1.45;
    myth018.dur=1.45;
    myth018.wave=0;
    myth018.spikes=[];
    counters018.mythicCasts++;
    try{
        if(id===0){
            myth018.kind="demon";
            player.vy=-330;
            player.jump=0;
            player.dash=0;
            ring(player.x,player.y,40,"#ff5f7a",.3);
            sound(120,.3,"sawtooth",.05,70);
        }else{
            myth018.kind="angel";
            ring(player.x,player.y,60,"#ffe6a8",.4);
            sound(540,.35,"sine",.05,1180);
        }
    }catch(error){}
    return true;
}
function tickMythic018(dt){
    if(myth018.timer<=0)return;
    const before=myth018.timer;
    myth018.timer=Math.max(0,myth018.timer-dt);
    const elapsed=myth018.dur-myth018.timer;
    if(myth018.kind==="demon"){
        if(before>.62&&myth018.timer<=.62){
            try{
                const p=playerPoint011();
                myth018.x=p.x;
                myth018.y=p.y-68;
                blast(player.x,player.y-20,120,"#ff385f");
                sound(90,.4,"square",.05,50);
            }catch(error){}
        }
        if(before>.42&&myth018.timer<=.42){
            try{
                myth018.wave=.5;
                const skullY=player.y-46;
                blast(player.x,skullY,150,"#ff5d7c");
                ring(player.x,skullY,90,"#ff8aa4",.5);
                ring(player.x,skullY,150,"#ff5d7c",.7);
                area(player.x,skullY,150,damage()*5.2,3,300);
                area(player.x,player.y,120,damage()*2.2,3,220);
                shake=Math.max(shake||0,10);
                sound(70,.55,"sawtooth",.06,32);
            }catch(error){}
        }
    }else if(myth018.kind==="angel"){
        if(before>.55&&myth018.timer<=.55){
            try{
                myth018.wave=.5;
                const p=playerPoint011();
                myth018.x=p.x;
                myth018.y=p.y-40;
                blast(player.x,player.y,170,"#ffe6a8");
                ring(player.x,player.y,120,"#fff3c0",.55);
                ring(player.x,player.y,190,"#ffe6a8",.8);
                area(player.x,player.y,175,damage()*2.6,3,180);
                try{
                    heal011(2);
                }catch(error){}
                sound(660,.45,"sine",.05,1240);
            }catch(error){}
        }
    }
    if(myth018.wave>0)myth018.wave=Math.max(0,myth018.wave-dt);
    if(myth018.timer<=0){
        myth018.id=-1;
        myth018.kind="";
    }
}
function drawMythic018(){
    if(myth018.timer<=0&&myth018.wave<=0)return;
    const p=playerPoint011();
    const t=visualTime;
    if(myth018.kind==="demon"){
        /* дьявольские рога у героя */
        c.save();
        c.globalAlpha=.95;
        for(const side of [-1,1]){
            c.strokeStyle="#ff5d7c";
            c.lineWidth=2;
            c.beginPath();
            c.moveTo(p.x+side*4,p.y-26);
            c.quadraticCurveTo(
                p.x+side*9,p.y-33,
                p.x+side*7,p.y-40
            );
            c.stroke();
            c.strokeStyle="#ffd0da";
            c.lineWidth=1;
            c.beginPath();
            c.moveTo(p.x+side*4,p.y-27);
            c.quadraticCurveTo(
                p.x+side*8,p.y-33,
                p.x+side*6,p.y-38
            );
            c.stroke();
        }
        glow013(c,p.x,p.y-30,34,"#ff385f",.28);
        c.restore();
        /* череп над ареной */
        if(myth018.x||myth018.y){
            const float=Math.sin(t*7)*3;
            const sx=myth018.x-12;
            const sy=myth018.y-24+float;
            c.save();
            c.globalAlpha=.92;
            glow013(c,sx+12,sy+12,44,"#ff2d55",.3);
            try{
                pixelArt(c,skullMap,{
                    k:"#2a0b16",
                    w:"#ffd9d0",
                    W:"#fff2ee",
                    r:"#ff4d6b",
                    b:"#7c1d33",
                    g:"#ffb3a0"
                },sx,sy,1);
            }catch(error){}
            c.restore();
        }
        /* волна от черепа */
        if(myth018.wave>0){
            const k=1-myth018.wave/.5;
            c.save();
            c.globalAlpha=.6*(1-k);
            c.strokeStyle="#ff5d7c";
            c.lineWidth=3;
            c.beginPath();
            c.ellipse(
                p.x,p.y-40,
                40+k*130,
                18+k*58,
                0,0,TAU
            );
            c.stroke();
            c.strokeStyle="#ffd0da";
            c.lineWidth=1;
            c.beginPath();
            c.ellipse(
                p.x,p.y-40,
                24+k*96,
                12+k*44,
                0,0,TAU
            );
            c.stroke();
            c.restore();
        }
    }
    if(myth018.kind==="angel"){
        /* крылья за спиной */
        c.save();
        c.globalAlpha=.8;
        for(const side of [-1,1]){
            const flap=Math.sin(t*6)*.18;
            for(let i=0;i<5;i++){
                const len=26+i*10;
                const ang=(-1.15+flap+i*.2);
                c.fillStyle=i%2?"#fff6d8":"#ffe6a8";
                c.beginPath();
                c.moveTo(p.x,p.y-18);
                c.quadraticCurveTo(
                    p.x+side*len*.7,
                    p.y-30-Math.sin(ang)*len*.5,
                    p.x+side*len,
                    p.y-6-Math.sin(ang)*len*.3
                );
                c.quadraticCurveTo(
                    p.x+side*len*.6,
                    p.y-2,
                    p.x,p.y-14
                );
                c.closePath();
                c.fill();
            }
        }
        /* нимб */
        const haloY=p.y-40+Math.sin(t*3)*1.5;
        c.strokeStyle="#fff3c0";
        c.lineWidth=3;
        c.beginPath();
        c.ellipse(p.x,haloY,13,4.5,0,0,TAU);
        c.stroke();
        c.strokeStyle="#ffffff";
        c.lineWidth=1;
        c.beginPath();
        c.ellipse(p.x,haloY,10,3.2,0,0,TAU);
        c.stroke();
        glow013(c,p.x,haloY,30,"#ffe6a8",.3);
        c.restore();
        if(myth018.wave>0){
            const k=1-myth018.wave/.55;
            c.save();
            c.globalAlpha=.5*(1-k);
            c.strokeStyle="#ffe6a8";
            c.lineWidth=3;
            c.beginPath();
            c.arc(p.x,p.y-16,30+k*150,0,TAU);
            c.stroke();
            c.restore();
        }
    }
}
/* =========================================================
   5. НОВЫЙ БАЗОВЫЙ МЕЧ (id 0)
   ========================================================= */
function drawBaseSword018(x,y,a,level){
    if(!Number.isFinite(a))return;
    const lv=Math.max(0,Number(level)||0);
    const L=24+Math.min(6,Math.floor(lv));
    c.save();
    try{
        c.translate(Math.round(x),Math.round(y));
        c.rotate(a);
        box013(c,-7,-1,5,2,"#46301f");
        box013(c,-6,-1,1,2,"#8a5c34");
        box013(c,-4,-1,1,2,"#8a5c34");
        box013(c,-8,-2,2,4,"#8a6a3e");
        box013(c,-8,-2,2,1,"#e4c079");
        box013(c,2,-5,3,10,"#6f5432");
        box013(c,3,-4,2,8,"#c9a25a");
        box013(c,1,-6,2,2,"#c9a25a");
        box013(c,1,4,2,2,"#c9a25a");
        box013(c,2,-6,2,1,"#ffe6a8");
        box013(c,2,5,2,1,"#ffe6a8");
        disk013(c,4,0,1.8,"#7e1f33");
        disk013(c,4,0,1.1,"#ff5d76");
        disk013(c,3.6,-.5,.45,"#ffd9c0");
        for(let i=0;i<L;i++){
            const f=i/L;
            const hw=Math.max(.7,2.5*Math.pow(1-f,.72));
            box013(c,5+i,-hw,1,hw*2,"#41618a");
            box013(c,5+i,-hw+.5,1,Math.max(.8,hw*1.15),"#a9cde9");
            box013(c,5+i,-hw+.5,1,.7,"#f4fbff");
            if(i>2&&i<L*.56){
                box013(c,5+i,-.5,1,1,"#33506f");
            }
        }
        box013(c,5+L,-.8,1.6,1.6,"#e9f7ff");
        box013(c,5+L+.6,-.4,1.2,.8,"#ffffff");
        if(lv>0){
            for(let i=4;i<L-4;i+=6){
                box013(c,5+i,-.5,1,1,"#bfe6ff");
            }
            glow013(c,5+L*.7,0,10+Math.min(6,lv),"#8fd0ff",.22);
        }
        if(lv>=4){
            glow013(c,5+L*.5,0,16,"#d8f2ff",.3);
        }
    }finally{
        c.restore();
    }
}
drawSword05=function(x,y,a,level){
    let id=0;
    try{
        if(!home07){
            id=Number(data012().sword)||0;
        }
    }catch(error){
        id=0;
    }
    if(!Number.isFinite(a))return;
    if(id===0){
        counters018.baseSword++;
        drawBaseSword018(x,y,a,level);
        return;
    }
    counters018.legacySword++;
    return OLD018.sword.apply(this,arguments);
};
/* =========================================================
   6. СКЕЛЕТ-СПУТНИК — СЛАБАЯ ПОДДЕРЖКА
   ========================================================= */
const SKULL_PALETTE018={
    k:"#111329",
    w:"#dac7a7",
    W:"#fff0c2",
    r:"#8cf5ff",
    b:"#3d6c97",
    g:"#dca45c"
};
function drawCompanion018(){
    if(home07||transition07)return;
    if(has(6))return;
    try{
        let s;
        if(castleMode08()){
            s=project(
                companion.x,
                companion.y,
                7+Math.sin(visualTime*5)*2
            );
        }else{
            s=project(
                companion.x,
                companion.y,
                Math.sin(visualTime*5)*2
            );
        }
        glow013(c,s.x,s.y-8,16,"#72ceff",.2);
        pixelArt(c,skullMap,SKULL_PALETTE018,s.x,s.y,1);
    }catch(error){}
}
/* =========================================================
   7. БОССЫ — БОЛЬШЕ HP, БРОНЯ, БОЛЬШЕ АТАК
   ========================================================= */
function power018(){
    /* «Сила» игрока: уровень + клинок + реликвии.
       Враги подстраиваются под неё, но очень умеренно. */
    let level=1;
    let weapon=0;
    let owned=0;
    try{
        level=Math.max(1,player.level||1);
        weapon=Math.max(0,Number(weaponLevel)||0);
        const st=state011();
        owned=Array.isArray(st?.owned)?st.owned.length:0;
    }catch(error){}
    return Math.min(
        26,
        (level-1)+
        weapon*.8+
        Math.min(10,owned*.45)
    );
}
function bossHealth018(region){
    const regionScale=Math.max(0,Number(region)||0);
    return Math.round(
        900+
        regionScale*300+
        power018()*56
    );
}
function scaleBoss018(e){
    if(!e||e.type!=="boss")return e;
    let region=0;
    try{
        region=Number(region07)||0;
    }catch(error){}
    const target=bossHealth018(region);
    const ratio=e.max>0?e.hp/e.max:1;
    e.max=target;
    e.hp=Math.max(1,Math.round(target*ratio));
    e.cd=Math.max(.9,Number(e.cd)||1.4);
    return e;
}
spawnEnemy=function(type,...rest){
    const e=OLD018.spawn.apply(this,[type,...rest]);
    if(e&&e.type==="boss"){
        scaleBoss018(e);
        bossIntro018(e);
    }
    return e;
};
function bossIntro018(e){
    try{
        const id=Math.max(0,Math.min(4,Math.round(e.bossID06||0)));
        const names=[
            "СЛЕПОЙ РЕГЕНТ",
            "МАТЕРЬ ГНИЛИ",
            "ПАЛАЧ ПЕПЛА",
            "КОРОЛЕВА ИНЕЯ",
            "ПОЖИРАТЕЛЬ ЗВЁЗД"
        ];
        bossUI018.intro=bossUI018.introMax;
        bossUI018.introName=names[id];
        bossUI018.flash=.5;
        bossUI018.track=e;
        try{
            shake=Math.max(shake||0,7);
            ring(e.x,e.y,120,"#ffdede",.6);
            blast(e.x,e.y,110,"#ff8f8f");
            sound(80,.6,"sawtooth",.06,40);
        }catch(error){}
    }catch(error){}
}
spawnMapEnemy07=function(type,...rest){
    const e=OLD018.spawnMap.apply(this,[type,...rest]);
    if(e&&e.type==="boss")scaleBoss018(e);
    return e;
};
danger06=function(x,y,r,delay,col,type,amount=1){
    if(bossHazards06.length>=12)return;
    counters018.hazards++;
    return OLD018.danger(
        x,y,
        Math.min(r,50),
        Math.max(delay,.48),
        col,
        type,
        Math.min(amount,2)
    );
};
function bossFan018(e,count,spread,speed,col){
    for(let i=0;i<count;i++){
        const a=e.aim+(i-(count-1)/2)*spread;
        fireShot(e.x,e.y-10,a,speed,false,1,col);
    }
}
bossSpecial06=function(e){
    counters018.bossSpecial++;
    const phase=e.phase===2;
    const id=e.bossID06||0;
    e.specialCount06=(e.specialCount06||0)+1;
    const step=e.specialCount06%3;
    if(id===0){
        if(step===0){
            const a=Math.atan2(player.y-e.y,player.x-e.x);
            for(let i=0;i<3;i++){
                danger06(
                    e.x+Math.cos(a)*(46+i*40),
                    e.y+Math.sin(a)*(46+i*40),
                    22,.8+i*.18,
                    "#ff9c61","regent",1
                );
            }
        }else if(step===1){
            bossFan018(e,phase?5:3,.22,phase?170:140,"#ffb15c");
        }else{
            e.rush06=.55;
            e.rushDir06=player.x<e.x?-1:1;
            danger06(
                e.x+e.rushDir06*70,e.y,
                26,.62,"#ff9c61","regent",1
            );
        }
    }
    if(id===1){
        if(step===0){
            const count=phase?4:3;
            for(let i=0;i<count;i++){
                const a=i*TAU/count+gameTime;
                danger06(
                    player.x+Math.cos(a)*(i===0?0:62),
                    player.y+Math.sin(a)*(i===0?0:62),
                    phase?26:22,
                    .95+i*.1,
                    "#8bff69","poison",1
                );
            }
        }else if(step===1){
            if(enemies.filter(q=>q.type==="small").length<4){
                for(let i=0;i<(phase?2:1);i++){
                    const m=OLD018.spawn.call(this,"small",
                        e.x+random(-24,24),e.y+random(-16,16));
                    if(m){
                        m.vy=-170;
                        m.homeX07=e.x;
                        m.homeY07=e.y;
                    }
                }
            }
            ring(e.x,e.y,60,"#8bff69",.5);
        }else{
            for(let i=-1;i<=1;i++){
                danger06(
                    player.x+i*46,
                    floorAt07(player.x+i*46,player.y),
                    18,.85,"#a8ff7a","spore",1
                );
            }
        }
    }
    if(id===2){
        if(step===0){
            const a=Math.atan2(player.y-e.y,player.x-e.x);
            for(const side of phase?[-.4,0,.4]:[0]){
                for(let j=1;j<=4;j++){
                    const ang=a+side;
                    danger06(
                        e.x+Math.cos(ang)*j*40,
                        e.y+Math.sin(ang)*j*40,
                        21,.5+j*.16,
                        "#ff6233","fire",1
                    );
                }
            }
        }else if(step===1){
            bossFan018(e,phase?7:5,.16,phase?200:165,"#ff8a3d");
        }else{
            e.rush06=.7;
            e.rushDir06=player.x<e.x?-1:1;
            for(let i=1;i<=3;i++){
                danger06(
                    e.x+e.rushDir06*46*i,
                    e.y,
                    20,.28+i*.14,
                    "#ff6233","fire",1
                );
            }
        }
    }
    if(id===3){
        if(step===0){
            const count=phase?14:9;
            for(let i=0;i<count;i++){
                fireShot(
                    e.x,e.y,
                    i*TAU/count+gameTime*.18,
                    phase?122:98,
                    false,1,"#88eaff"
                );
            }
            ring(e.x,e.y,86,"#8deaff",.5);
        }else if(step===1){
            for(let i=0;i<4;i++){
                const a=i*TAU/4+gameTime*.4;
                danger06(
                    player.x+Math.cos(a)*54,
                    player.y+Math.sin(a)*54,
                    22,1.0,
                    "#8eeaff","ice",1
                );
            }
        }else{
            for(let i=0;i<(phase?5:4);i++){
                const a=-PI/2+(i-(phase?2:1.5))*.22;
                fireShot(e.x,e.y-16,a,phase?150:130,false,1,"#b6f4ff");
            }
        }
    }
    if(id===4){
        if(step===0){
            e.gravity06=phase?1.4:1.0;
            e.spiral06=phase?1.9:1.4;
            e.spiralTimer06=0;
            ring(e.x,e.y,150,"#cb79ff",.7);
        }else if(step===1){
            for(let i=0;i<(phase?10:7);i++){
                fireShot(
                    e.x,e.y-18,
                    i*TAU/(phase?10:7)+gameTime*.3,
                    phase?130:110,
                    false,1,"#ce79ff"
                );
            }
        }
        danger06(
            e.x,e.y,
            44,1.6,
            "#ce79ff","void",2
        );
    }
    return;
};
function bossSpecialPattern018(e,id,phase){
    const col=[
        "#ff9960","#7df574","#ff5934","#6edfff","#c373ff"
    ][clamp(id,0,4)];
    if(id===0){
        const step=(e.attackIndex||0)%3;
        if(step===0){
            const a=Math.atan2(player.y-e.y,player.x-e.x);
            for(let i=0;i<3;i++){
                danger06(
                    e.x+Math.cos(a)*(44+i*38),
                    e.y+Math.sin(a)*(44+i*38),
                    22,.72+i*.16,
                    "#ff9c61","regent",1
                );
            }
        }else if(step===1){
            for(let i=0;i<(phase?5:3);i++){
                fireShot(
                    e.x,e.y-10,
                    e.aim+(i-(phase?2:1))*.22,
                    phase?175:150,
                    false,1,col
                );
            }
        }else{
            e.rush06=.5;
            e.rushDir06=player.x<e.x?-1:1;
            danger06(
                e.x+e.rushDir06*64,e.y,
                24,.55,col,"regent",1
            );
        }
    }
    if(id===1){
        const step=(e.attackIndex||0)%3;
        if(step===0){
            const n=phase?4:3;
            for(let i=0;i<n;i++){
                const a=i*TAU/n+gameTime;
                danger06(
                    player.x+Math.cos(a)*(i===0?0:58),
                    player.y+Math.sin(a)*(i===0?0:58),
                    phase?26:22,
                    .9+i*.1,
                    col,"poison",1
                );
            }
        }else if(step===1){
            if(enemies.filter(q=>q.type==="small").length<4){
                for(let i=0;i<(phase?2:1);i++){
                    const m=OLD018.spawn.call(this,"small",
                        e.x+random(-24,24),e.y+random(-16,16));
                    if(m){
                        m.vy=-170;
                        m.homeX07=e.x;
                        m.homeY07=e.y;
                    }
                }
            }
            ring(e.x,e.y,60,col,.5);
        }else{
            danger06(
                player.x,player.y,
                phase?32:26,.75,col,"spore",1
            );
        }
    }
    if(id===2){
        const step=(e.attackIndex||0)%3;
        if(step===0){
            const a=Math.atan2(player.y-e.y,player.x-e.x);
            for(const side of phase?[-.4,0,.4]:[0]){
                for(let j=1;j<=4;j++){
                    const ang=a+side;
                    danger06(
                        e.x+Math.cos(ang)*j*38,
                        e.y+Math.sin(ang)*j*38,
                        20,.46+j*.15,
                        col,"fire",1
                    );
                }
            }
        }else if(step===1){
            for(let i=1;i<=4;i++){
                danger06(
                    e.x+e.direction07*36*i,
                    e.y,
                    18,.24+i*.13,
                    col,"fire",1
                );
            }
        }else{
            for(let i=-1;i<=1;i++){
                fireShot(
                    e.x,e.y-14,
                    -PI/2+i*.3,
                    phase?210:185,
                    false,1,col
                );
            }
        }
    }
    if(id===3){
        const step=(e.attackIndex||0)%3;
        if(step===0){
            const n=phase?14:9;
            for(let i=0;i<n;i++){
                fireShot(
                    e.x,e.y,
                    i*TAU/n+gameTime*.18,
                    phase?122:98,
                    false,1,col
                );
            }
            ring(e.x,e.y,86,col,.5);
        }else if(step===1){
            for(let i=0;i<4;i++){
                const a=i*TAU/4+gameTime*.4;
                danger06(
                    player.x+Math.cos(a)*52,
                    player.y+Math.sin(a)*52,
                    21,.95,col,"ice",1
                );
            }
        }else{
            for(let i=0;i<(phase?5:4);i++){
                const a=-PI/2+(i-(phase?2:1.5))*.2;
                fireShot(e.x,e.y-16,a,phase?155:135,false,1,"#b6f4ff");
            }
        }
    }
    if(id===4){
        const step=(e.attackIndex||0)%3;
        if(step===0){
            e.gravity06=phase?1.4:1.0;
            e.spiral06=phase?1.9:1.4;
            e.spiralTimer06=0;
            ring(e.x,e.y,150,col,.7);
        }else if(step===1){
            const n=phase?10:7;
            for(let i=0;i<n;i++){
                fireShot(
                    e.x,e.y-18,
                    i*TAU/n+gameTime*.3,
                    phase?130:110,
                    false,1,col
                );
            }
        }
        danger06(e.x,e.y,44,1.5,col,"void",2);
    }
}
enemyAttack07=function(e){
    if(!e||e.attackKind07!=="boss"){
        return OLD018.enemyAttack.apply(this,arguments);
    }
    counters018.bossAttack++;
    const phase=e.phase===2;
    const id=e.bossID06||0;
    const col=[
        "#ff9960","#7df574","#ff5934","#6edfff","#c373ff"
    ][Math.max(0,Math.min(4,id))]||"#ff9960";
    e.weak=1.65;
    e.attackIndex++;
    const pattern=e.attackIndex%4;
    if(id===0){
        if(pattern===0){
            bossFan018(e,3,.24,150,col);
        }else if(pattern===1){
            for(let i=1;i<=3;i++){
                danger06(
                    player.x+Math.cos(i*2.1)*40,
                    player.y+Math.sin(i*2.1)*40,
                    24,.5+i*.22,
                    col,"regent",1
                );
            }
        }else if(pattern===2){
            const dir=e.direction07;
            e.rush06=.42;
            e.rushDir06=dir;
            danger06(e.x+dir*60,e.y,24,.4,col,"regent",1);
        }else{
            bossFan018(e,phase?5:3,.2,phase?185:155,col);
        }
    }
    if(id===1){
        if(pattern===0){
            for(let i=-1;i<=1;i++){
                danger06(
                    player.x+i*46,
                    floorAt07(player.x+i*46,player.y),
                    19,.8+Math.abs(i)*.1,
                    col,"poison",1
                );
            }
        }else if(pattern===1){
            for(let i=0;i<(phase?2:1);i++){
                const m=OLD018.spawn.call(this,"small",e.x+i*14,e.y);
                if(m){
                    m.homeX07=e.x;
                    m.homeY07=e.y;
                    m.vy=-150;
                }
            }
        }else if(pattern===2){
            danger06(
                player.x,player.y,
                phase?34:28,.7,col,"spore",1
            );
        }else{
            bossFan018(e,3,.2,130,"#8bff69");
        }
    }
    if(id===2){
        if(pattern===0){
            for(let i=1;i<=4;i++){
                danger06(
                    e.x+e.direction07*38*i,
                    e.y,
                    19,.26+i*.14,
                    col,"fire",1
                );
            }
        }else if(pattern===1){
            bossFan018(e,phase?6:4,.18,phase?200:165,col);
        }else if(pattern===2){
            for(let i=-1;i<=1;i++){
                fireShot(
                    e.x,e.y-14,
                    -PI/2+i*.32,
                    phase?210:180,
                    false,1,col
                );
            }
        }else{
            e.rush06=.45;
            e.rushDir06=e.direction07;
        }
    }
    if(id===3){
        if(pattern===0){
            const n=phase?11:7;
            for(let i=0;i<n;i++){
                fireShot(
                    e.x,e.y-8,
                    PI+i*PI/(n-1),
                    phase?140:118,
                    false,1,col
                );
            }
        }else if(pattern===1){
            for(let i=0;i<(phase?6:5);i++){
                const a=-PI/2+(i-(phase?2.5:2))*.2;
                fireShot(e.x,e.y-16,a,phase?160:140,false,1,"#b6f4ff");
            }
        }else if(pattern===2){
            for(let i=-1;i<=1;i++){
                danger06(
                    player.x+i*44,
                    floorAt07(player.x+i*44,player.y),
                    18,.95,col,"ice",1
                );
            }
        }else{
            ring(e.x,e.y,70,"#8eeaff",.45);
            bossFan018(e,phase?5:3,.3,phase?150:130,"#b6f4ff");
        }
    }
    if(id===4){
        if(pattern===0){
            e.gravity06=phase?1.5:1.05;
            e.spiral06=phase?1.7:1.3;
            e.spiralTimer06=0;
        }else if(pattern===1){
            for(let i=0;i<(phase?8:6);i++){
                fireShot(
                    e.x,e.y-18,
                    i*TAU/(phase?8:6)+gameTime*.4,
                    phase?125:105,
                    false,1,"#ce79ff"
                );
            }
        }
        danger06(e.x,e.y,44,1.6,col,"void",2);
    }
    if(e.attackIndex%3===0){
        try{
            bossSpecialPattern018(e,id,phase);
        }catch(error){}
    }
    if(phase&&e.attackIndex%3===0){
        e.resistant=e.frequency.indexOf(
            Math.max(...e.frequency)
        );
    }
    blast(e.x,e.y,38,col);
};
/* =========================================================
   8. БАЛАНС
   ========================================================= */
const prevCost018=cost011;
cost011=function(amount){
    const value=prevCost018(amount)*.9;
    return form018.active?value*.6:value;
};
prepareEnemy011=function(e){
    if(!castleMode08())return;
    if(e.element011!==undefined)return;
    if(e.dead||e.type==="dummy")return;
    e.element011=region07;
    e.elementCD011=4+Math.random()*4.5;
    const boss=e.type==="boss";
    const elite=e.elite;
    /* мягкая адаптация: +сила игрока, но с потолком */
    const adaptive=Math.min(
        .5,
        power018()*.016
    );
    const scale=boss
        ?1
        :1.08+region07*.07+adaptive+(elite?.14:0);
    const ratio=e.max>0?e.hp/e.max:1;
    e.max=Math.ceil(e.max*scale);
    e.hp=Math.max(1,Math.round(e.max*ratio));
    e.speed*=1.05+region07*.028;
    if(region07===0&&!boss){
        e.shield=(e.shield||0)+Math.ceil(e.max*.06);
    }
};
damage=function(...args){
    const value=OLD018.damage.apply(this,args);
    return value;
};
hit=function(e,value,kind=0,knock=0,a=0){
    const result=OLD018.hit.apply(this,arguments);
    if(form018.active&&e&&!e.dead){
        form018.hits++;
        if(form018.hits>=10){
            form018.hits=0;
            try{
                heal011(1);
                sparkBurst09(player.x,player.y-14,"#ffb3c2",8,70);
            }catch(error){}
        }
    }
    return result;
};
onAttack=function(...args){
    const before=player.rage||0;
    const result=OLD018.onAttack.apply(this,args);
    if(!home07&&(player.rage||0)>before){
        player.rage=Math.min(
            100,
            player.rage+(player.rage-before)*.2
        );
    }
    return result;
};
/* =========================================================
   9. НАГРАДЫ ЗА БОССА И МИФИКИ ИЗ СУНДУКОВ
   ========================================================= */
function grantBossLoadout018(){
    try{
        const st=state011();
        if(!st)return;
        let region=0;
        try{
            region=Number(region07)||0;
        }catch(error){}
        if(!Array.isArray(st.bossKills))st.bossKills=[];
        if(!st.bossKills.includes(region)){
            st.bossKills.push(region);
        }
        const swordId=region+1;
        if(!Array.isArray(st.swords))st.swords=[0];
        if(!st.swords.includes(swordId))st.swords.push(swordId);
        st.sword=swordId;
        const relicId=36+region;
        if(!Array.isArray(st.owned))st.owned=[];
        if(!st.owned.includes(relicId))st.owned.push(relicId);
        if(st.bossRewards&&st.bossRewards[region]){
            st.bossRewards[region]={pending:false,chosen:"both"};
        }
        counters018.bossKills++;
        try{
            message011(
                "ТРОФЕЙ: МЕЧ + СПОСОБНОСТЬ",
                "#ffe6a8"
            );
            persist011();
        }catch(error){}
    }catch(error){}
}
kill=function(e){
    const result=OLD018.kill.apply(this,arguments);
    if(e&&e.type==="boss"&&!e.__reward018){
        e.__reward018=true;
        grantBossLoadout018();
    }
    return result;
};
/* мифики из сундуков: перехватываем takeChest07 */
let chestTake018=null;
try{
    Object.defineProperty(window,"takeChest07",{
        configurable:true,
        get(){
            return function(index){
                try{
                    if(Math.random()<.1&&chestTake018){
                        grantMythic018();
                    }
                }catch(error){}
                if(chestTake018)return chestTake018(index);
            };
        },
        set(fn){
            chestTake018=fn;
        }
    });
}catch(error){}
/* =========================================================
   10. ОБНОВЛЕНИЕ И ОТРИСОВКА
   ========================================================= */
function hygiene018(){
    try{
        const st=state011();
        if(st){
            if(st.exhaustion)st.exhaustion=0;
            if(st.cooldown)st.cooldown=0;
        }
    }catch(error){}
    autoEquipMythic018();
}
function bossCadence018(){
    try{
        for(const e of enemies){
            if(e.dead||e.type!=="boss")continue;
            const cap=e.phase===2?1.0:1.4;
            if(e.cd>cap)e.cd=cap;
        }
    }catch(error){}
}
/* 0.21: враги бьют ощутимее (мягко, чтобы не «перекрутить») */
try{
    if(typeof hurt==="function"){
        const OLD_HURT018=hurt;
        hurt=function(amount,...rest){
            const scaled=Math.max(1,Math.round((Number(amount)||0)*1.18));
            return OLD_HURT018.call(this,scaled,...rest);
        };
        window.__OLD_HURT018=OLD_HURT018;
    }
}catch(error){}
/* 0.22: во время уворота босс получает меньше урона */
try{
    if(typeof hit==="function"&&!window.__HIT_WRAP018){
        window.__HIT_WRAP018=true;
        const OLD_HIT018B=hit;
        hit=function(e,value,...rest){
            if(e&&Number(e.dodgeT018)>0){
                value=Math.max(1,Math.round((Number(value)||0)*.35));
            }
            return OLD_HIT018B.call(this,e,value,...rest);
        };
    }
}catch(error){}

/* 0.22: босс-дуэлянт — держит дистанцию, кружит, уворачивается от замаха */
function duel018(dt){
    try{
        if(!castleMode08())return;
        const t=visualTime;
        for(const e of enemies){
            if(e.dead||e.type!=="boss")continue;
            const dx=player.x-e.x;
            const adx=Math.abs(dx);
            const dy=Math.abs(player.y-e.y);
            if(dy>110)continue;
            const dir=Math.sign(dx)||1;
            const warn=Number(e.warn)||0;
            const recover=Number(e.recovery07)||0;
            if(warn<=0&&recover<=0){
                const want=84;
                let target=0;
                if(adx>want+22)target=dir*52;
                else if(adx<want-30)target=-dir*30;
                else target=Math.sin(t*2.1+(e.id||0)*1.7)*24;
                e.vx+=(target-(e.vx||0))*Math.min(1,dt*6);
                if(adx>40)e.direction07=dir;
            }
            e.dodgeCD018=(Number(e.dodgeCD018)||0)-dt;
            if(Number(e.dodgeT018)>0)e.dodgeT018=Math.max(0,Number(e.dodgeT018)-dt);
            if(
                Number(player.swing)>0.22&&
                adx<96&&dy<56&&
                e.dodgeCD018<=0&&warn<=0
            ){
                e.dodgeCD018=1.15;
                e.dodgeT018=.3;
                e.vx=-dir*245;
                if(e.vy>=-1&&Math.random()<.65)e.vy=-235;
                e.cd=Math.min(Number(e.cd)||.6,.45);
                try{
                    ring(e.x,e.y,26,"#9fd0ff",.3);
                    burst(e.x,e.y,"#b9c6dc",7,60);
                }catch(error){}
            }
        }
    }catch(error){}
}
function pressure018(dt){
    try{
        for(const e of enemies){
            if(e.dead||e.type==="boss")continue;
            if(e.cd>0)e.cd=Math.max(0,e.cd-dt*.14);
        }
    }catch(error){}
}
update=function(dt){
    const result=OLD018.update.call(this,dt);
    try{
        /* флаг способности на пробел: нужен рендеру рыцаря (поза «клинок вниз») */
        window.__jumpPose019=
            Number(skyStrike07)>0||
            Number(player.jump)>0;
    }catch(error){}
    disableOldForms018();
    hygiene018();
    bossCadence018();
    pressure018(dt);
    duel018(dt);
    if(bossUI018.intro>0){
        bossUI018.intro=Math.max(0,bossUI018.intro-dt);
    }
    if(bossUI018.flash>0){
        bossUI018.flash=Math.max(0,bossUI018.flash-dt);
    }
    tickForm018(dt);
    tickMythic018(dt);
    if(home07||!player||player.hp<=0){
        if(form018.active||player?.ult>0){
            form018.active=false;
            form018.time=0;
            form018.hits=0;
            if(player)player.ult=0;
        }
        myth018.timer=0;
        myth018.wave=0;
        myth018.kind="";
    }
    try{
        if(typeof stamina011!=="undefined"){
            const extra=form018.active?9:3;
            stamina011=Math.min(100,(stamina011||0)+dt*extra);
        }
    }catch(error){}
    if(form018.active&&Math.random()<.5){
        try{
            burst(player.x,player.y,"#ff4d73",1,40);
        }catch(error){}
    }
    return result;
};
drawWorld=function(...args){
    const result=OLD018.drawWorld.apply(this,args);
    if(!home07&&!transition07){
        try{
            drawCompanion018();
            if(bossUI018.flash>0){
                c.save();
                c.globalAlpha=bossUI018.flash*.9;
                c.fillStyle="#ffdede";
                c.fillRect(0,0,VW,VH);
                c.restore();
            }
            if(form018.active){
                const p=playerPoint011();
                glow013(
                    c,
                    p.x,p.y-14,
                    52+Math.sin(visualTime*5)*5,
                    "#ff2d55",
                    .2
                );
            }
        }catch(error){}
    }
    return result;
};
drawHero07=function(...args){
    const result=OLD018.drawHero07.apply(this,args);
    if(!home07&&!transition07){
        try{
            if(form018.active){
                const p=playerPoint011();
                c.save();
                c.globalAlpha=.5;
                c.strokeStyle="#ff8aa4";
                c.lineWidth=1;
                c.beginPath();
                c.arc(
                    p.x,
                    p.y-12,
                    24+Math.sin(visualTime*7)*3,
                    0,TAU
                );
                c.stroke();
                c.restore();
            }
            drawMythic018();
        }catch(error){}
    }
    return result;
};
drawHUD=function(...args){
    const result=OLD018.drawHUD.apply(this,args);
    if(home07)return result;
    try{
        c.save();
        c.font="bold 7px monospace";
        c.textAlign="left";
        c.textBaseline="top";
        const st=state011();
        const charge=st&&Array.isArray(st.mythics)?st.mythics.length:0;
        c.fillStyle="#0b1125";
        c.fillRect(7,45,74,6);
        c.fillStyle=charge?"#3a2740":"#1a2133";
        c.fillRect(8,46,72,4);
        if(charge){
            c.fillStyle=st.mythics[0]===0?"#ff5d7c":"#ffe6a8";
            c.fillRect(8,46,72,4);
            c.fillStyle="#f7e9ff";
            c.fillText(
                (st.mythics[0]===0?"ДЕМОН":"АНГЕЛ")+" · R",
                8,53
            );
        }else{
            c.fillStyle="#5c6f92";
            c.fillText("МИФИК · НЕТ",8,53);
        }
        /* Полоса HP босса и его имя */
        let boss=null;
        try{
            boss=enemies.find(e=>e.type==="boss"&&!e.dead)||null;
        }catch(error){}
        if(boss){
            const w=150;
            const x=Math.round((VW-w)/2);
            const y=14;
            const frac=clamp(boss.hp/Math.max(1,boss.max),0,1);
            c.fillStyle="#080a14";
            c.fillRect(x-2,y-2,w+4,10);
            c.fillStyle="#241a2c";
            c.fillRect(x,y,w,6);
            c.fillStyle=boss.phase===2?"#ff4d6b":"#ffb15c";
            c.fillRect(x,y,Math.round(w*frac),6);
            c.fillStyle="#ffd9a0";
            c.fillRect(x,y,Math.round(w*frac),1);
            for(let i=1;i<4;i++){
                c.fillStyle="#080a14";
                c.fillRect(x+Math.round(w*i/4),y,1,6);
            }
            c.fillStyle="#ffe6c0";
            c.textAlign="center";
            c.fillText(
                bossName018(boss.bossID06).toUpperCase(),
                x+w/2,
                1
            );
            c.textAlign="left";
        }
        /* Вступление босса */
        if(bossUI018.intro>0&&bossUI018.introName){
            const k=1-bossUI018.intro/bossUI018.introMax;
            const fade=Math.min(1,k*4)*Math.min(1,(1-k)*4);
            c.save();
            c.globalAlpha=fade;
            c.textAlign="center";
            c.font="bold 12px monospace";
            c.fillStyle="#080a14";
            c.fillRect(0,VH/2-30,VW,34);
            c.fillStyle="#ff5d7c";
            c.fillRect(0,VH/2-30,VW,1);
            c.fillRect(0,VH/2+3,VW,1);
            c.fillStyle="#ffe6c0";
            c.fillText(bossUI018.introName,VW/2,VH/2-16);
            c.font="bold 6px monospace";
            c.fillStyle="#ff9db0";
            c.fillText("ПРАВИТЕЛЬ ПРОБУДИЛСЯ",VW/2,VH/2-6);
            c.restore();
            c.textAlign="left";
        }
        if(form018.active){
            const w=96;
            c.fillStyle="#120a16";
            c.fillRect(7,62,w+2,6);
            c.fillStyle="#3a1e2c";
            c.fillRect(8,63,w,4);
            c.fillStyle="#ff4d73";
            c.fillRect(
                8,63,
                Math.round(w*clamp(form018.time/form018.max,0,1)),
                4
            );
            c.fillStyle="#ffd0da";
            c.fillText("ФОРМА БЕЗДНЫ "+Math.ceil(form018.time),8,70);
        }
        c.restore();
    }catch(error){}
    return result;
};
/* =========================================================
   11. МЕНЮ И ЗАГОЛОВОК
   ========================================================= */
function decorate018(){
    try{
        const subtitle018=document.querySelector(".subtitle06");
        if(subtitle018)subtitle018.textContent="ABYSSAL WINGS";
        const version018=document.querySelector(".version06");
        if(version018)version018.textContent="ARTSBACK · 0.22";
        document.title="Abyss Knight — Abyssal Wings";
    }catch(error){}
}
decorate018();
mainMenu=function(...args){
    const result=OLD018.main.apply(this,args);
    decorate018();
    sanitize018();
    return result;
};
/* =========================================================
   12. ДИАГНОСТИКА
   ========================================================= */
window.artsBack018=function(){
    let player018=null;
    try{
        player018={
            x:Math.round(player.x),
            y:Math.round(player.y),
            hp:player.hp,
            max:player.max,
            level:player.level,
            rage:Math.round(player.rage),
            stamina:Math.round(stamina011),
            grounded:grounded07,
            vy:Math.round(player.vy||0),
            jump:Math.round((player.jump||0)*100)/100,
            jumpCD:Math.round((player.jumpCD||0)*10)/10,
            inv:Math.round((player.inv||0)*100)/100,
            swordId:Number(data012().sword)||0
        };
    }catch(error){}
    let enemyInfo018=null;
    try{
        const alive=enemies.filter(e=>!e.dead);
        const boss=alive.find(e=>e.type==="boss");
        enemyInfo018={
            alive:alive.length,
            boss:boss?{
                name:bossName018(boss.bossID06),
                hp:Math.round(boss.hp),
                max:Math.round(boss.max),
                phase:boss.phase,
                resistant:boss.resistant,
                cd:Math.round((boss.cd||0)*100)/100,
                warn:Math.round((boss.warn||0)*100)/100,
                kind:boss.attackKind07||null,
                d:Math.round(Math.hypot(boss.x-player.x,boss.y-player.y))
            }:null
        };
    }catch(error){}
    let myth=null;
    try{
        const st=state011();
        myth={
            charges:Array.isArray(st.mythics)?st.mythics.slice():[],
            equipped:st.mythic
        };
    }catch(error){}
    return {
        version:"0.22.0-alpha.1",
        form:form018.active?Math.round(form018.time*10)/10:0,
        mythics:myth,
        mythicCast:myth018.kind||null,
        tabs:tabs012.map(t=>t[0]),
        bossHazards:typeof bossHazards06!=="undefined"?bossHazards06.length:0,
        power:power018(),
        player:player018,
        enemies:enemyInfo018,
        counters:Object.assign({},counters018),
        bootError:bootError018
    };
};
/* Отладочный доступ (F9 / консоль) */
try{
    window.artsBack018Dev={
        grant:grantMythic018,
        cast:castMythic018,
        state(){
            try{
                return state011();
            }catch(error){
                return null;
            }
        },
        rage(value=100){
            try{
                player.rage=clamp(Number(value)||0,0,100);
                return player.rage;
            }catch(error){
                return null;
            }
        },
        slay(){
            try{
                const b=enemies.find(e=>e.type==="boss"&&!e.dead);
                if(!b)return false;
                hit(b,9e9,0);
                return true;
            }catch(error){
                return false;
            }
        },
        boss(id=0){
            try{
                const e=spawnEnemy(
                    "boss",
                    player.x+150,
                    player.y
                );
                if(e){
                    e.bossID06=id;
                    e.cd=.2;
                    e.specialCD06=.2;
                }
                return !!e;
            }catch(error){
                return false;
            }
        }
    };
}catch(error){}
}catch(error){
    bootError018=error&&error.message?error.message:String(error);
    try{
        console.error(TAG018,"Ошибка инициализации:",error);
    }catch(inner){}
}
try{
    if(window.ArtsBackRuntime){
        window.ArtsBackRuntime.begin("Abyss 0.18");
        window.ArtsBackRuntime.complete("Abyss 0.18");
    }
}catch(error){}
console.info(
    "%c ABYSS KNIGHT 0.22 — ABYSSAL WINGS ",
    "background:#1b1430;color:#9fe6ff;padding:15px;"+
    "border:1px solid #ff7d9a;font-weight:bold"
);
})();
