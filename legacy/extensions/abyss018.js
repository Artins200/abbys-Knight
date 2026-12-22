/* ============================================================
   ABYSS KNIGHT 0.18 — ABYSSAL WINGS
   9 пунктов обновления (слой-патч поверх 0.13):
     1. Инвентарь: убраны вкладки «Снаряжение», «Правители»,
        «Мифические» (и скрытая «Вознесение»).
     2. Старые формы (демон / ангел / серафим) отключены,
        их HUD-элементы и шкала истощения убраны.
     3. Переработка формы/ультимейта (R): «Форма Бездны».
     4. Полёт на Space (удержание) с запасом крыльев.
     5. Новый базовый меч (id 0).
     6. Скелет-спутник — постоянный союзник.
     7. Ребаланс ИИ боссов (телеграфы, меньше спама).
     8. Баланс чисел (урон, выносливость, ярость, HP врагов).
     9. Диагностика window.artsBack018 + баннер версии.
   ============================================================ */
(function abyssalWings018(){
"use strict";
const VERSION018_ABYSS=true;
const TAG018="[ABYSS 018]";
let bootError018=null;
try{
/* =========================================================
   СНИМКИ ФУНКЦИЙ (все слои уже выполнены выше)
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
    physics:physics07,
    updateHero:updateHero07,
    requestJump:requestJump07,
    enemyAttack:enemyAttack07,
    bossSpecial:bossSpecial06,
    danger:danger06,
    spawnMap:spawnMapEnemy07,
    cost:cost011,
    prepareEnemy:prepareEnemy011,
    activateMythic:activateMythic011
};
/* =========================================================
   СОСТОЯНИЕ 0.18
   ========================================================= */
const FORM018_DUR=8;
const form018={
    active:false,
    time:0,
    max:FORM018_DUR,
    pulse:0,
    hits:0
};
const fly018={
    active:false,
    fuel:100,
    max:100,
    hold:false,
    holdT:0,
    drain:34,
    regen:26,
    lift:-112
};
const companion018={
    cd:0,
    shots:0
};
const counters018={
    baseSword:0,
    legacySword:0,
    bossSpecial:0,
    bossAttack:0,
    hazards:0
};
/* =========================================================
   1. ИНВЕНТАРЬ — УБИРАЕМ ЛИШНИЕ ВКЛАДКИ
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
    }catch(error){}
}
changeTab012=function(tab){
    return OLD018.change.call(this,normalizeTab018(tab));
};
open012=function(tab="swords"){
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
/* =========================================================
   2. СТАРЫЕ ФОРМЫ ОТКЛЮЧЕНЫ
   ========================================================= */
activateMythic011=function(){
    try{
        message011(
            "Мифические формы отключены с 0.18 · R — Форма Бездны",
            "#ffb37a"
        );
    }catch(error){}
};
try{
    const saved018=state011();
    if(saved018){
        if(saved018.mythic>=0)saved018.mythic=-1;
        saved018.exhaustion=0;
        saved018.cooldown=0;
    }
}catch(error){}
function disableOldForms018(){
    if(typeof form011!=="undefined"&&form011){
        form011=null;
    }
    if(typeof exhaustion011!=="undefined"&&exhaustion011>0){
        exhaustion011=0;
    }
}
/* =========================================================
   3. ФОРМА БЕЗДНЫ (УЛЬТИМЕЙТ R)
   ========================================================= */
ultimate=function(){
    if(home07||mode!=="play"||transition07)return;
    if(form018.active)return;
    if(player.rage<100){
        try{
            notice(
                "ЯРОСТЬ "+Math.floor(player.rage)+" / 100",
                "#d98ba4"
            );
        }catch(error){}
        return;
    }
    player.rage=0;
    form018.active=true;
    form018.time=form018.max;
    form018.pulse=.18;
    form018.hits=0;
    player.ult=Math.max(player.ult||0,form018.max);
    player.inv=Math.max(player.inv||0,.85);
    player.waveCD=0;
    player.jumpCD=0;
    try{
        stamina011=Math.min(100,(stamina011||0)+40);
    }catch(error){}
    try{
        blast(player.x,player.y,150,"#ff2d55");
        ring(player.x,player.y,72,"#ff7d9a",.52);
        area(player.x,player.y,150,damage()*2.4,-1,230);
        sparkBurst09(player.x,player.y-12,"#ff7d9a",26,190);
    }catch(error){}
    shake=Math.max(shake||0,7);
    sound(96,.9,"sawtooth",.05,28);
    sound(420,.5,"triangle",.04,880);
    try{
        notice("ФОРМА БЕЗДНЫ","#ff7d9a");
    }catch(error){}
};
function tickForm018(dt){
    if(!form018.active)return;
    form018.time-=dt;
    player.ult=Math.max(player.ult||0,form018.time);
    player.swordCD=Math.max(0,(player.swordCD||0)-dt*.35);
    form018.pulse-=dt;
    if(form018.pulse<=0){
        form018.pulse=.65;
        let targets=[];
        try{
            targets=nearby011(player.x,player.y,115);
        }catch(error){}
        for(const e of targets.slice(0,5)){
            if(!e||e.dead)continue;
            try{
                extraHit011(
                    e,
                    damage()*.55,
                    70,
                    Math.atan2(e.y-player.y,e.x-player.x)
                );
            }catch(error){}
        }
        try{
            ring(player.x,player.y,58,"#ff4d73",.32);
            sparkBurst09(player.x,player.y-12,"#ff86a3",5,90);
        }catch(error){}
    }
    if(form018.time<=0){
        form018.active=false;
        player.ult=0;
        try{
            blast(player.x,player.y,120,"#ff2d55");
            area(player.x,player.y,120,damage()*1.6,-1,190);
        }catch(error){}
        try{
            notice("ФОРМА УГАСЛА","#c792a8");
        }catch(error){}
        sound(70,.5,"sawtooth",.035,30);
    }
}
/* =========================================================
   4. ПОЛЁТ НА SPACE
   ========================================================= */
window.addEventListener("keyup",event=>{
    if(
        event.code==="Space"||
        event.code==="KeyW"||
        event.code==="ArrowUp"
    ){
        fly018.hold=false;
        fly018.holdT=0;
    }
},true);
window.addEventListener("blur",()=>{
    fly018.hold=false;
    fly018.holdT=0;
});
requestJump07=function(){
    /* Нажатие всегда даёт обычный прыжок; полёт — при удержании в воздухе */
    fly018.hold=true;
    return OLD018.requestJump.apply(this,arguments);
};
function stopFlight018(){
    fly018.active=false;
    fly018.holdT=0;
}
function flightPhysics018(a,dt){
    const target=fly018.lift;
    a.vy=(Number(a.vy)||0)+((target-(Number(a.vy)||0))*Math.min(1,dt*9));
    let minX=10;
    let maxX=worldW-10;
    try{
        if(encounter08&&!inside07){
            minX=encounter08.left+8;
            maxX=encounter08.right-8;
        }
    }catch(error){}
    a.x=clamp(a.x+(a.vx||0)*dt,minX,maxX);
    const oldY=a.y;
    a.y+=a.vy*dt;
    if(a.y<26){
        a.y=26;
        if(a.vy<0)a.vy=0;
    }
    let landed=null;
    if(a.vy>=0){
        for(const b of blocks07){
            if(
                a.x+6>b.x&&
                a.x-6<b.x+b.w&&
                oldY<=b.y+2&&
                a.y>=b.y
            ){
                if(!landed||b.y<landed.y)landed=b;
            }
        }
    }
    if(landed){
        a.y=landed.y;
        a.vy=0;
        grounded07=true;
        platform07=landed;
        coyote07=.105;
        doubleJump07=false;
        stopFlight018();
        return true;
    }
    grounded07=false;
    platform07=null;
    return false;
}
physics07=function(a,dt,isPlayer=false){
    if(
        isPlayer&&
        fly018.active&&
        typeof outdoorMode09==="function"&&
        outdoorMode09()
    ){
        return flightPhysics018(a,dt);
    }
    return OLD018.physics.apply(this,arguments);
};
updateHero07=function(dt){
    const result=OLD018.updateHero.apply(this,arguments);
    let outdoor=false;
    try{
        outdoor=outdoorMode09();
    }catch(error){}
    if(!outdoor||mode!=="play"){
        stopFlight018();
        fly018.hold=false;
        return result;
    }
    if(
        !fly018.hold||
        grounded07||
        player.jump>0
    ){
        if(fly018.active)stopFlight018();
        return result;
    }
    if(skyStrike07>0||player.dash>0){
        if(fly018.active)stopFlight018();
        return result;
    }
    fly018.holdT+=dt;
    if(!fly018.active&&fly018.holdT>.12){
        if(fly018.fuel>4){
            fly018.active=true;
            if(player.vy>60)player.vy=60;
            try{
                ring(player.x,player.y-10,30,"#9fe6ff",.3);
                sparkBurst09(player.x,player.y-12,"#bfefff",10,95);
            }catch(error){}
        }else{
            fly018.holdT=0;
        }
    }
    if(fly018.active){
        fly018.fuel=Math.max(0,fly018.fuel-fly018.drain*dt);
        if(Math.random()<.5){
            try{
                particle09(
                    player.x+(Math.random()-.5)*14,
                    player.y-4+Math.random()*8,
                    (Math.random()-.5)*18,
                    30+Math.random()*30,
                    "#a9e7ff",
                    .22+Math.random()*.16,
                    1,
                    20
                );
            }catch(error){}
        }
        if(fly018.fuel<=0){
            stopFlight018();
            try{
                notice("КРЫЛЬЯ УСТАЛИ","#9fcbe6");
            }catch(error){}
        }
    }
    return result;
};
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
        /* рукоять */
        box013(c,-7,-1,5,2,"#46301f");
        box013(c,-6,-1,1,2,"#8a5c34");
        box013(c,-4,-1,1,2,"#8a5c34");
        box013(c,-8,-2,2,4,"#8a6a3e");
        box013(c,-8,-2,2,1,"#e4c079");
        /* гарда */
        box013(c,2,-5,3,10,"#6f5432");
        box013(c,3,-4,2,8,"#c9a25a");
        box013(c,1,-6,2,2,"#c9a25a");
        box013(c,1,4,2,2,"#c9a25a");
        box013(c,2,-6,2,1,"#ffe6a8");
        box013(c,2,5,2,1,"#ffe6a8");
        /* самоцвет в гарде */
        disk013(c,4,0,1.8,"#7e1f33");
        disk013(c,4,0,1.1,"#ff5d76");
        disk013(c,3.6,-.5,.45,"#ffd9c0");
        /* клинок */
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
        /* острие */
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
   6. СКЕЛЕТ-СПУТНИК (ПОСТОЯННЫЙ СОЮЗНИК)
   ========================================================= */
const SKULL_PALETTE018={
    k:"#111329",
    w:"#dac7a7",
    W:"#fff0c2",
    r:"#8cf5ff",
    b:"#3d6c97",
    g:"#dca45c"
};
function companionTarget018(){
    let castle=false;
    try{
        castle=castleMode08();
    }catch(error){}
    if(castle){
        return {
            x:player.x-22,
            y:player.y+15
        };
    }
    return {
        x:player.x-(player.facing||1)*23,
        y:player.y-15
    };
}
function updateCompanion018(dt){
    if(home07||transition07||mode!=="play")return;
    if(has(6)){
        /* Костяное яйцо: базовая логика двигает и стреляет сама,
           мы только ускоряем перезарядку выстрела. */
        if(companion.cd>0){
            companion.cd=Math.max(0,companion.cd-dt*.55);
        }
        return;
    }
    const target=companionTarget018();
    const far=Math.hypot(companion.x-target.x,companion.y-target.y);
    if(far>420){
        companion.x=target.x;
        companion.y=target.y;
    }else{
        const rate=Math.min(1,dt*5);
        companion.x+=(target.x-companion.x)*rate;
        companion.y+=(target.y-companion.y)*rate;
    }
    companion018.cd-=dt;
    if(companion018.cd<=0){
        let nearest=null;
        let best=1e9;
        for(const e of enemies){
            if(e.dead||e.hp<=0)continue;
            if(!e.awake&&e.type==="mimic")continue;
            const d=Math.hypot(e.x-companion.x,e.y-companion.y);
            if(d<300&&d<best){
                best=d;
                nearest=e;
            }
        }
        if(nearest){
            try{
                fireShot(
                    companion.x,
                    companion.y,
                    Math.atan2(
                        nearest.y-companion.y,
                        nearest.x-companion.x
                    ),
                    225,true,
                    damage()*.55,
                    "#cfe9ff"
                );
            }catch(error){}
            companion018.shots++;
            companion018.cd=.95;
        }else{
            companion018.cd=.25;
        }
    }
}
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
        glow013(c,s.x,s.y-8,19,"#72ceff",.28);
        pixelArt(
            c,
            skullMap,
            SKULL_PALETTE018,
            s.x,
            s.y,
            1
        );
    }catch(error){}
}
function drawWings018(){
    if(!fly018.active)return;
    try{
        const p=playerPoint011();
        const flap=Math.sin(visualTime*16)*.4;
        glow013(c,p.x,p.y-16,44,"#7fd4ff",.22);
        c.save();
        c.translate(p.x,p.y-16);
        c.globalAlpha=.75;
        for(const side of [-1,1]){
            for(let i=0;i<4;i++){
                const len=16+i*7;
                const ang=(-.62+flap*.5+i*.16)*side;
                c.strokeStyle=i%2?"#d8f4ff":"#8ed8ff";
                c.lineWidth=2-i*.3;
                c.beginPath();
                c.moveTo(0,-2);
                c.lineTo(
                    Math.cos(ang)*len*side*(side<0?-1:1),
                    -Math.abs(Math.sin(ang))*len*.55
                );
                c.stroke();
            }
        }
        c.restore();
    }catch(error){}
}
/* =========================================================
   7. РЕБАЛАНС ИИ БОССОВ
   ========================================================= */
danger06=function(x,y,r,delay,col,type,amount=1){
    if(bossHazards06.length>=14)return;
    counters018.hazards++;
    return OLD018.danger(
        x,y,
        Math.min(r,52),
        Math.max(delay,.5),
        col,
        type,
        Math.min(amount,2)
    );
};
bossSpecial06=function(e){
    counters018.bossSpecial++;
    const phase=e.phase===2;
    const id=e.bossID06||0;
    e.specialCount06=(e.specialCount06||0)+1;
    if(id===0){
        const a=Math.atan2(player.y-e.y,player.x-e.x);
        for(let i=0;i<3;i++){
            danger06(
                e.x+Math.cos(a)*(50+i*44),
                e.y+Math.sin(a)*(50+i*44),
                24,.82+i*.2,
                "#ff9c61","regent",1
            );
        }
    }
    if(id===1){
        const count=phase?5:3;
        for(let i=0;i<count;i++){
            const a=i*TAU/count+gameTime;
            const d=i===0?0:random(40,100);
            danger06(
                player.x+Math.cos(a)*d,
                player.y+Math.sin(a)*d,
                phase?28:23,
                .95+i*.11,
                "#8bff69","poison",1
            );
        }
        if(enemies.length<12){
            for(let i=0;i<(phase?2:1);i++){
                spawnEnemy(
                    "small",
                    e.x+random(-26,26),
                    e.y+random(-20,20)
                );
            }
        }
    }
    if(id===2){
        const a=Math.atan2(player.y-e.y,player.x-e.x);
        for(const side of phase?[-.42,0,.42]:[0]){
            for(let j=1;j<=5;j++){
                const ang=a+side;
                danger06(
                    e.x+Math.cos(ang)*j*38,
                    e.y+Math.sin(ang)*j*38,
                    23,.55+j*.17,
                    "#ff6233","fire",1
                );
            }
        }
    }
    if(id===3){
        const count=phase?14:9;
        for(let i=0;i<count;i++){
            fireShot(
                e.x,e.y,
                i*TAU/count+gameTime*.18,
                phase?122:98,
                false,1,"#88eaff"
            );
        }
        for(let i=0;i<4;i++){
            const a=i*TAU/4+gameTime*.4;
            danger06(
                player.x+Math.cos(a)*54,
                player.y+Math.sin(a)*54,
                23,1.05,
                "#8eeaff","ice",1
            );
        }
        ring(e.x,e.y,86,"#8deaff",.5);
    }
    if(id===4){
        e.gravity06=phase?1.4:1.0;
        e.spiral06=phase?1.9:1.4;
        e.spiralTimer06=0;
        ring(e.x,e.y,150,"#cb79ff",.7);
        danger06(
            e.x,e.y,
            46,1.8,
            "#ce79ff","void",2
        );
    }
};
enemyAttack07=function(e){
    if(!e||e.attackKind07!=="boss"){
        return OLD018.enemyAttack.apply(this,arguments);
    }
    counters018.bossAttack++;
    const dir=e.direction07;
    const phase=e.phase===2;
    const id=e.bossID06||0;
    const col=BOSSES06[id].color;
    e.weak=1.65;
    e.attackIndex++;
    if(id===0){
        for(let i=-1;i<=1;i++){
            fireShot(
                e.x,e.y-10,
                e.aim+i*.24,
                140,false,1,col
            );
        }
        for(let i=1;i<=3;i++){
            danger06(
                e.x+dir*i*52,
                e.y,
                24,.42+i*.2,
                col,"regent",1
            );
        }
    }
    if(id===1){
        for(let i=-1;i<=1;i++){
            danger06(
                player.x+i*58,
                floorAt07(player.x+i*58,player.y),
                21,.9+Math.abs(i)*.12,
                col,"poison",1
            );
        }
        if(enemies.filter(q=>q.type==="small").length<4){
            for(let i=0;i<(phase?2:1);i++){
                const m=originalSpawn07(
                    "small",e.x+i*14,e.y
                );
                if(!m)continue;
                m.homeX07=e.x;
                m.homeY07=e.y;
                m.vy=-150;
            }
        }
    }
    if(id===2){
        for(let i=1;i<=5;i++){
            danger06(
                e.x+dir*40*i,
                e.y,
                21,.3+i*.17,
                col,"fire",1
            );
        }
        if(phase){
            for(let i=1;i<=4;i++){
                danger06(
                    e.x-dir*36*i,
                    e.y,
                    20,.42+i*.18,
                    col,"fire",1
                );
            }
        }
    }
    if(id===3){
        const n=phase?11:7;
        for(let i=0;i<n;i++){
            fireShot(
                e.x,e.y-8,
                PI+i*PI/(n-1),
                phase?140:118,
                false,1,col
            );
        }
        for(let i=-1;i<=1;i++){
            danger06(
                player.x+i*58,
                floorAt07(player.x+i*58,player.y),
                20,1.0,
                col,"ice",1
            );
        }
    }
    if(id===4){
        e.gravity06=phase?1.5:1.05;
        e.spiral06=phase?1.7:1.3;
        e.spiralTimer06=0;
        danger06(
            e.x,e.y,
            48,1.85,
            col,"void",2
        );
    }
    if(
        phase&&
        e.attackIndex%3===0
    ){
        e.resistant=e.frequency.indexOf(
            Math.max(...e.frequency)
        );
    }
    blast(e.x,e.y,38,col);
};
spawnMapEnemy07=function(type,x,y,id,variant=null){
    const e=OLD018.spawnMap.apply(this,arguments);
    if(e&&e.type==="boss"){
        const target=Math.floor(735*(1+region07*.26));
        const ratio=e.max>0?e.hp/e.max:1;
        e.max=target;
        e.hp=Math.max(1,Math.round(target*ratio));
    }
    return e;
};
/* =========================================================
   8. БАЛАНС ЧИСЕЛ
   ========================================================= */
const prevCost018=cost011;
cost011=function(amount){
    const value=prevCost018(amount)*.92;
    return form018.active?value*.55:value;
};
prepareEnemy011=function(e){
    if(!castleMode08())return;
    if(e.element011!==undefined)return;
    if(e.dead||e.type==="dummy")return;
    e.element011=region07;
    e.elementCD011=4+Math.random()*4.5;
    const boss=e.type==="boss";
    const elite=e.elite;
    const scale=boss
        ?1.32+region07*.1
        :1.12+region07*.085+(elite?.14:0);
    const ratio=e.max>0?e.hp/e.max:1;
    e.max=Math.ceil(e.max*scale);
    e.hp=Math.max(1,Math.round(e.max*ratio));
    e.speed*=1.05+region07*.028;
    if(region07===0&&!boss){
        e.shield=(e.shield||0)+Math.ceil(e.max*.1);
    }
};
damage=function(...args){
    let value=OLD018.damage.apply(this,args);
    if(!home07)value*=1.12;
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
            player.rage+(player.rage-before)*.25
        );
    }
    return result;
};
/* =========================================================
   9. ОБНОВЛЕНИЕ, ОТРИСОВКА, HUD
   ========================================================= */
function hygiene018(){
    try{
        const st=state011();
        if(st){
            if(st.mythic>=0)st.mythic=-1;
            if(st.exhaustion)st.exhaustion=0;
            if(st.cooldown)st.cooldown=0;
        }
    }catch(error){}
}
update=function(dt){
    const result=OLD018.update.call(this,dt);
    disableOldForms018();
    hygiene018();
    tickForm018(dt);
    if(!fly018.active){
        let grounded=false;
        try{
            grounded=grounded07;
        }catch(error){}
        fly018.fuel=Math.min(
            fly018.max,
            fly018.fuel+dt*(grounded?26:7)
        );
    }
    if(home07||!player||player.hp<=0){
        if(form018.active||player?.ult>0){
            form018.active=false;
            form018.time=0;
            form018.hits=0;
            if(player)player.ult=0;
        }
    }
    try{
        if(typeof stamina011!=="undefined"){
            const extra=form018.active?9:3;
            stamina011=Math.min(100,(stamina011||0)+dt*extra);
        }
    }catch(error){}
    try{
        updateCompanion018(dt);
    }catch(error){}
    if(form018.active&&Math.random()<.5){
        try{
            burst(player.x,player.y,"#ff4d73",1,40);
        }catch(error){}
    }
    let outdoorNow=false;
    try{
        outdoorNow=outdoorMode09();
    }catch(error){}
    if(
        home07||
        transition07||
        mode!=="play"||
        !outdoorNow
    ){
        if(fly018.active||fly018.hold)stopFlight018();
        fly018.hold=false;
    }
    return result;
};
drawWorld=function(...args){
    const result=OLD018.drawWorld.apply(this,args);
    if(!home07&&!transition07){
        try{
            drawCompanion018();
            drawWings018();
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
    if(!home07&&!transition07&&form018.active){
        try{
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
        /* запас крыльев — только на дорогах */
        let outdoor=false;
        try{
            outdoor=outdoorMode09();
        }catch(error){}
        if(outdoor&&!home07){
            c.fillStyle="#0b1125";
            c.fillRect(8,45,82,4);
            c.fillStyle="#23324a";
            c.fillRect(9,46,80,2);
            const fuelW=Math.round(
                80*clamp(fly018.fuel/fly018.max,0,1)
            );
            c.fillStyle=fly018.active?"#9fe6ff":"#5a93b5";
            c.fillRect(9,46,fuelW,2);
            c.fillStyle="#bfe4f7";
            c.fillText(
                fly018.active?
                    "ПОЛЁТ "+
                    Math.ceil(fly018.fuel):
                    "КРЫЛЬЯ",
                9,50
            );
        }
        /* шкала формы бездны */
        if(form018.active){
            const w=96;
            c.fillStyle="#120a16";
            c.fillRect(7,56,w+2,6);
            c.fillStyle="#3a1e2c";
            c.fillRect(8,57,w,4);
            c.fillStyle="#ff4d73";
            c.fillRect(
                8,57,
                Math.round(w*clamp(form018.time/form018.max,0,1)),
                4
            );
            c.fillStyle="#ffd0da";
            c.fillText(
                "ФОРМА БЕЗДНЫ "+
                Math.ceil(form018.time),
                8,64
            );
        }
        c.restore();
    }catch(error){}
    return result;
};
/* =========================================================
   ГЛАВНОЕ МЕНЮ И ЗАГОЛОВОК
   ========================================================= */
function decorate018(){
    try{
        const subtitle018=document.querySelector(".subtitle06");
        if(subtitle018)subtitle018.textContent="ABYSSAL WINGS";
        const version018=document.querySelector(".version06");
        if(version018)version018.textContent="ARTSBACK · 0.18.0";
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
   ДИАГНОСТИКА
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
            vx:Math.round(player.vx),
            vy:Math.round(player.vy),
            grounded:grounded07,
            swordId:Number(data012().sword)||0,
            stats:meta&&Array.isArray(meta.stats)?meta.stats.slice():null
        };
    }catch(error){}
    let enemyInfo018=null;
    try{
        const alive=enemies.filter(e=>!e.dead);
        const boss=alive.find(e=>e.type==="boss");
        enemyInfo018={
            alive:alive.length,
            boss:boss?{
                name:BOSSES06[boss.bossID06||0].name,
                hp:Math.round(boss.hp),
                max:Math.round(boss.max),
                phase:boss.phase,
                x:Math.round(boss.x),
                y:Math.round(boss.y),
                specialCD:Math.round(boss.specialCD06*10)/10,
                resistant:boss.resistant
            }:null
        };
    }catch(error){}
    return {
        version:"0.18.0-alpha.1",
        title:"ABYSSAL WINGS",
        form:form018.active?
            Math.round(form018.time*10)/10:
            0,
        formDuration:form018.max,
        flight:{
            active:fly018.active,
            fuel:Math.round(fly018.fuel),
            hold:fly018.hold
        },
        companion:{
            hasEgg:has(6),
            shots:companion018.shots,
            x:Math.round(companion.x),
            y:Math.round(companion.y)
        },
        tabs:tabs012.map(t=>t[0]),
        removedTabs:REMOVED_TABS018.slice(),
        oldFormsDisabled:true,
        bossHazards:typeof bossHazards06!=="undefined"?
            bossHazards06.length:
            0,
        player:player018,
        enemies:enemyInfo018,
        counters:Object.assign({},counters018),
        bootError:bootError018
    };
};
}catch(error){
    bootError018=error&&error.message?
        error.message:
        String(error);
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
    "%c ABYSS KNIGHT 0.18 — ABYSSAL WINGS ",
    "background:#1b1430;color:#9fe6ff;padding:15px;"+
    "border:1px solid #ff7d9a;font-weight:bold"
);
})();
