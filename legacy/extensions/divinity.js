(function divinity011(){

"use strict";

const VERSION011=true;

const old011={

    update,
    drawWorld,
    drawHUD,
    mainMenu,

    hit,
    hurt,
    kill,
    damage,

    sword,
    dash,
    waveAttack,

    updatePlayer,
    updateEnemies,

    onAttack,

    openReward:openReward08,
    drawReward:drawReward08,
    interaction:castleInteraction08,

    enterHall:enterHall08,

    frame:window.realmFrame07,

    hero:drawHero07,
    castlePlayer:drawPlayer,

    enemy:drawEnemy,

    load:loadMap07,

    takeReward:window.takeHallReward08
};

const colors011=[

    "#ffcf76",
    "#87e77a",
    "#ff7144",
    "#80eaff",
    "#db86ff"
];

const equipment011=[

    ["Шлем","Критическая устойчивость",120],

    ["Броня","Дополнительное здоровье",165],

    ["Оружие","Базовый урон",180],

    ["Сапоги","Регенерация выносливости",130],

    ["Амулет","Магический урон",175],

    ["Плащ","Сокращение усталости",145],

    ["Щит","Защита",155],

    ["Кольцо","Получение ярости",170]
];

const swords011=[

    {
        name:"Рыцарский клинок",
        color:"#bfe6ff",
        damage:1,
        cost:14,
        speed:1,
        desc:"Сбалансированное оружие рыцаря."
    },

    {
        name:"Клинок павшей короны",
        color:"#ffdb80",
        damage:1.25,
        cost:16,
        speed:1,
        desc:"Каждый четвёртый удар порождает призрачное лезвие."
    },

    {
        name:"Шип разложения",
        color:"#80ed87",
        damage:1.12,
        cost:13,
        speed:.93,
        desc:"Обычные удары отравляют противников."
    },

    {
        name:"Палач королей",
        color:"#ff7844",
        damage:1.8,
        cost:21,
        speed:1.45,
        desc:"Массивный клинок с медленными сокрушительными ударами."
    },

    {
        name:"Последняя метель",
        color:"#83ebff",
        damage:1.2,
        cost:15,
        speed:.95,
        desc:"Каждый пятый удар замораживает противника."
    },

    {
        name:"Чёрное солнце",
        color:"#d787ff",
        damage:1.43,
        cost:18,
        speed:1.12,
        desc:"Каждый четвёртый удар притягивает ближайших врагов."
    }
];

const runeNames011=[

    "Кровожадность",

    "Детонация",

    "Ледяные оковы",

    "Чумная печать",

    "Грозовая связь",

    "Адское клеймо",

    "Отражение",

    "Призрачное эхо",

    "Пожиратель",

    "Раскол брони",

    "Импульс",

    "Сингулярность"
];

const runeInfo011=[

    "Восстанавливает сердце. Перезарядка 18 секунд.",

    "Наносит дополнительный урон врагам рядом.",

    "Замораживает цель.",

    "Отравляет противника.",

    "Поражает несколько ближайших целей.",

    "Поджигает противника.",

    "Даёт щит. Перезарядка 22 секунды.",

    "Наносит повторный удар.",

    "Восстанавливает ярость.",

    "Делает врага уязвимым.",

    "Отбрасывает врагов.",

    "Притягивает противников к цели."
];

const runeIconIds011=[

    26,7,13,6,8,0,9,11,24,17,3,25
];

const relics011=[

    ["Пепельный зуб","18% поджечь цель.","#ff8055",0],

    ["Кровь василиска","18% отравить цель.","#80ea72",6],

    ["Слеза зимы","12% заморозить противника.","#8cecff",1],

    ["Око бури","15% вызвать электрическую цепь.","#ffe480",2],

    ["Печать охотника","+25% урона по элите.","#ffc67a",4],

    ["Челюсть Бездны","+35% урона по раненым.","#d77dff",25],

    ["Багровая игла","10% получить сердце после убийства.","#ff607d",26],

    ["Кость великана","+1 к максимальному здоровью.","#ffe4b7",4],

    ["Осколок зеркала","12% повторного удара.","#cda1ff",5],

    ["Чёрная соль","+3 ярости за убийство.","#bd97ec",24],

    ["Колокол павших","Взрыв после каждой пятой смерти.","#ffbe73",7],

    ["Корень жизни","Лечение после трёх новых зачисток.","#92ef92",18],

    ["Сердце вулкана","+35% урона по горящим.","#ff7246",14],

    ["Вечная мерзлота","+40% урона по замороженным.","#a5f4ff",27],

    ["Печать грозы","Усиленная цепь молний.","#ffdf67",8],

    ["Пустой сосуд","Щит после каждых 12 убийств.","#98bfff",9],

    ["Осколок титана","+12% базового урона.","#ffd592",21],

    ["Перо ветра","+25% регенерации выносливости.","#a9edff",12],

    ["Мясницкий крюк","Притягивание при каждом шестом ударе.","#de7c8c",18],

    ["Кристалл ярости","+25% урона при полной ярости.","#ff535c",22],

    ["Волчий клык","+15% обычного урона.","#dce5f1",19],

    ["Лунный камень","Регенерация выносливости после убийства.","#b6caff",20],

    ["Пыль кометы","Каждый восьмой удар вызывает взрыв.","#ffb06e",24],

    ["Глаз палача","+20% урона по боссам.","#ff787c",26],

    ["Перо серафима","Дополнительное лечение при превращении.","#ffe99c",29],

    ["Бронзовая печать","Снижение расхода выносливости.","#e0b477",9],

    ["Плач ведьмы","Усиленное отравление.","#b5ee7e",6],

    ["Пламенная цепь","Каждый седьмой удар поджигает площадь.","#ff9455",7],

    ["Хрустальное сердце","+1 к максимальному здоровью.","#79e3ff",1],

    ["Ледяная корона","Увеличенная длительность заморозки.","#a2eeff",27],

    ["Голодная звезда","+30% урона при двух сердцах.","#ea77ff",25],

    ["Звёздный песок","Убийства сокращают откат мифической формы.","#de91ff",23],

    ["Клинок призрака","Каждая десятая атака наносит дополнительный удар.","#ca9bff",19],

    ["Серебряное перо","Ускорение восстановления после серии.","#cce5ff",12],

    ["Пепел мученика","После полученного урона восстанавливает ярость.","#ff9472",14],

    ["Полночный осколок","+15% урона при низкой выносливости.","#cea0ff",15],

    ["Око слепого короля","Секретная. +22% урона и щит при входе в новые залы.","#ffdd76",29],

    ["Сердце древнего древа","Секретная. Отравление при каждом ударе.","#85ed82",18],

    ["Раскалённая цепь","Секретная. Поджигание при каждом ударе.","#ff7952",22],

    ["Слеза вечной зимы","Секретная. Каждый четвёртый удар замораживает.","#98edff",27],

    ["Зрачок бесконечности","Секретная. +35% урона и усиление притягивания.","#e28aff",25]
];

const mythics011=[

    {

        name:"Сердце первородной Бездны",

        color:"#ff4067",

        desc:"Демон · 10 секунд · Урон ×4.5 · Цена: 3 сердца.",

        icon:26
    },

    {

        name:"Осколок небесного престола",

        color:"#ffe59b",

        desc:"Ангел · 10 секунд · Регенерация · Затем −55% урона на 25 секунд.",

        icon:29
    }
];

let transforming011=null;

let form011=null;

let exhaustion011=0;

let mythAttack011=0;

let stamina011=100;

let staminaDelay011=0;

let spam011=0;

let spamTimer011=0;

let attackCounter011=0;

let lastHitTarget011=null;

let internal011=false;

let melee011=false;

let sequence011=0;

let charges011={};

let elementWarnings011=[];

let activeTab011="gear";

let selectedRuneSlot011=0;

let lastMap011="";

let pendingChest011=null;

let menuOrigin011="play";

let frost011=0;

const iconCache011=new Map();

/* =========================================================
   CAMPAIGN DATA
   ========================================================= */

function state011(){

    if(!picked07.__divinity011){

        picked07.__divinity011={

            version:11,

            swords:[0],

            sword:0,

            owned:[],

            equipped:[],

            runes:[],

            activeRunes:[-1,-1,-1,-1,-1],

            mythics:[],

            mythic:-1,

            bossRewards:{},

            bossKills:[],

            gear:[0,0,0,0,0,0,0,0],

            xp:0,

            maximumBonus:0,

            killCounter:0,

            rooms:0,

            roomGrants:{},

            cooldown:0,

            exhaustion:0
        };
    }

    const s=picked07.__divinity011;

    return s;
}

function has011(id){

    const s=state011();

    return s.equipped.includes(id);
}

function activeSword011(){

    return swords011[state011().sword]||swords011[0];
}

function persist011(){

    if(

        !home07&&

        !training&&

        runType==="normal"

    ){

        commit08();
    }
}

function message011(text,color="#ffe3a2"){

    const node=document.createElement("div");

    node.className="noticeDiv011";

    node.textContent=text;

    node.style.color=color;

    document.body.appendChild(node);

    setTimeout(()=>node.remove(),2400);
}

function heal011(amount){

    player.hp=Math.min(

        player.max,

        player.hp+amount
    );
}

function recalcMaximum011(){

    const s=state011();

    /*
       Максимум = база похода + bonus снаряжения.
       Раньше мы прибавляли разницу к player.max каждый раз:
       после загрузки/проверочного захода это давало лишние сердца.
       maxBonusApplied показывает, какой бонус уже входит в player.max.
    */

    const savedBonus=Number(s.maximumBonus)||0;
    const oldBonus=Number.isFinite(player.maxBonusApplied)?
        player.maxBonusApplied:savedBonus;
    let base=Number(player.maxBase);

    if(!Number.isFinite(base)){

        /* Миграция старых сохранений: текущий максимум уже включает bonus. */

        base=(Number(player.max)||6)-oldBonus;

    }else if(Number.isFinite(player.max) && player.max!==base+oldBonus){

        /* Сердца, полученные предметами/прокачкой между пересчётами,
           относятся к базе, а не теряются и не прибавляются дважды. */

        base+=Number(player.max)-(base+oldBonus);
    }

    base=Math.max(1,Math.round(base));

    const gear=Math.max(

        0,

        Math.min(5,Math.floor(Number(s.gear[1])||0))
    );

    const wanted=Math.min(

        4,

        Number(has011(7))+

        Number(has011(28))+

        Math.floor(gear/2)
    );

    const next=Math.max(1,base+wanted);
    const old=Number(player.max)||next;

    player.maxBase=base;
    player.maxBonusApplied=wanted;
    player.max=next;

    /* Экипировка не лечит бесплатно при повторном снятии и надевании. */

    if(player.hp>old)player.hp=next;
    else player.hp=Math.min(player.hp,next);

    s.maximumBonus=wanted;
}

/* =========================================================
   RARER CHESTS
   ========================================================= */

function newChestAllowed011(){

    if(!castleMode08())return false;

    const data=hallData08();

    if(data.reward)return false;

    if(hall08===bossHall08())return false;

    if(

        Array.isArray(data.choices)&&

        data.choices.length

    )return true;

    if(typeof data.chest011==="boolean"){

        return data.chest011;
    }

    if(hall08===101||hall08===102){

        data.chest011=true;

        return true;
    }

    if(hall08===0){

        data.chest011=false;

        return false;
    }

    const region=region07;

    const seedBase=worldSeed07+":rare-room-011:"+region;

    const possible=[];

    for(let i=1;i<bossHall08();i++){

        const rnd=generator(

            hash(seedBase+":"+i)
        );

        if(rnd()<.17){

            possible.push({

                id:i,

                score:rnd()
            });
        }
    }

    possible.sort(

        (a,b)=>a.score-b.score
    );

    const allowed=possible.slice(

        0,

        2+Math.floor(region/2)
    );

    if(hall08===100||hall08===103){

        const rnd=generator(

            hash(seedBase+":seal:"+hall08)
        );

        data.chest011=rnd()<.25;

    }else{

        data.chest011=allowed.some(

            entry=>entry.id===hall08
        );
    }

    return data.chest011;
}

function rewardReady011(){

    return (

        castleMode08()&&

        roomCleared&&

        newChestAllowed011()
    );
}

drawReward08=function(...args){

    if(!rewardReady011())return;

    return old011.drawReward.apply(this,args);
};

castleInteraction08=function(...args){

    const result=old011.interaction.apply(

        this,args
    );

    if(!castleMode08())return result;

    if(!rewardReady011()){

        rewardNear08=false;

        return result;
    }

    if(

        Math.hypot(

            player.x-worldW/2,

            player.y-worldH/2

        )<46

    ){

        rewardNear08=true;

        nearDoor08=null;
    }

    return result;
};

function chestChoices011(){

    const s=state011();

    const data=hallData08();

    if(Array.isArray(data.newChoices011)){

        return data.newChoices011;
    }

    const pool=[];

    for(let id=0;id<36;id++){

        if(!s.owned.includes(id)){

            pool.push(id);
        }
    }

    const random011=generator(

        hash(

            worldSeed07+

            ":relic011:"+

            hallKey08()
        )
    );

    const choices=[];

    const count=hall08>=100?3:2;

    while(pool.length&&choices.length<count){

        const index=Math.floor(

            random011()*pool.length
        );

        choices.push(

            pool.splice(index,1)[0]
        );
    }

    data.newChoices011=choices;

    return choices;
}

openReward08=function(){

    if(!rewardReady011())return;

    const data=hallData08();

    /*
       Существующие награды старой версии
       сохраняют ранее сгенерированные варианты.
    */

    if(

        Array.isArray(data.choices)&&

        data.choices.length&&

        !data.newChoices011

    ){

        return old011.openReward();
    }

    const rng=generator(

        hash(worldSeed07+":reward-style:"+hallKey08())
    );

    const choices=chestChoices011();

    if(

        (!choices.length||rng()<.32)&&

        !data.forcedNew011

    ){

        data.newChoices011=null;

        return old011.openReward();
    }

    data.forcedNew011=true;

    pendingChest011={

        key:hallKey08(),

        choices:[...choices],

        taken:false
    };

    persist011();

    menu(

        "ДРЕВНЕЕ НАСЛЕДИЕ",

        `

        <div class="grid011">

            ${choices.map((id,index)=>{

                const item=relics011[id];

                return `

                <button

                    class="card011"

                    style="--accent011:${item[2]}"

                    onclick="chooseChest011(${index})"
                >

                    ${iconHTML011("relic",id)}

                    <strong>${item[0]}</strong>

                    <small>${item[1]}</small>

                </button>

                `;

            }).join("")}

        </div>

        <div class="actions011">

            <button onclick="chooseChest011(-1)">

                ЗОЛОТО · 35

            </button>

            <button onclick="closeChest011()">

                ПОЗЖЕ

            </button>

        </div>

        `,

        "chest011"
    );

    paintIcons011();
};

window.closeChest011=function(){

    pendingChest011=null;

    resume();
};

window.chooseChest011=function(index){

    if(panel!=="chest011")return;

    const session=pendingChest011;

    if(!session||session.taken)return;

    if(!rewardReady011())return;

    if(session.key!==hallKey08())return;

    if(!Number.isInteger(index))return;

    if(index<-1||index>=session.choices.length)return;

    const s=state011();

    const data=hallData08();

    const id=session.choices[index];

    if(index>=0&&s.owned.includes(id)){

        data.newChoices011=null;

        pendingChest011=null;

        openReward08();

        return;
    }

    session.taken=true;

    data.reward=true;

    data.reward011=index===-1?"gold":id;

    if(index===-1){

        currentGold+=35;

    }else{

        s.owned.push(id);

        if(s.equipped.length<6){

            s.equipped.push(id);
        }

        message011(

            relics011[id][0],

            relics011[id][2]
        );
    }

    pendingChest011=null;

    recalcMaximum011();

    persist011();

    resume();
};

/* =========================================================
   COMBAT UTILITIES
   ========================================================= */

function nearby011(x,y,radius){

    const r2=radius*radius;

    return enemies.filter(e=>{

        if(e.dead||e.hp<=0)return false;

        const dx=e.x-x;

        const dy=e.y-y;

        return dx*dx+dy*dy<=r2;
    });
}

function extraHit011(e,value,knock=0,angle=0){

    if(!e||e.dead||e.hp<=0)return;

    const before=internal011;

    internal011=true;

    try{

        old011.hit(

            e,

            value,

            2,

            knock,

            angle
        );

    }finally{

        internal011=before;
    }
}

function explosion011(x,y,radius,value){

    for(const e of nearby011(x,y,radius)){

        const angle=Math.atan2(

            e.y-y,

            e.x-x
        );

        extraHit011(e,value,65,angle);
    }

    try{

        sparkBurst09(

            x,y,

            "#ffaf67",

            12
        );

    }catch(error){}
}

function pull011(x,y,radius,strength){

    for(const enemy of nearby011(x,y,radius)){

        if(enemy.type==="boss")continue;

        const a=Math.atan2(

            y-enemy.y,

            x-enemy.x
        );

        enemy.vx=Math.cos(a)*strength;

        enemy.vy=Math.sin(a)*strength;
    }
}

function chain011(target,value){

    const targets=nearby011(

        target.x,target.y,

        120
    ).filter(e=>e!==target);

    const count=has011(14)?5:3;

    for(const e of targets.slice(0,count)){

        extraHit011(

            e,

            value*(has011(14)?1.35:1)
        );
    }
}

function grantRune011(){

    const s=state011();

    const available=[];

    for(let i=0;i<60;i++){

        if(!s.runes.includes(i)){

            available.push(i);
        }
    }

    if(!available.length){

        currentGold+=20;

        return;
    }

    const id=available[

        Math.floor(Math.random()*available.length)
    ];

    s.runes.push(id);

    const slot=Math.floor(id/12);

    if(s.activeRunes[slot]<0){

        s.activeRunes[slot]=id;
    }

    message011(

        "Новая руна · "+runeNames011[id%12],

        "#e2a5ff"
    );
}

function applyRune011(slot,target){

    if(!target)return;

    const s=state011();

    const id=s.activeRunes[slot];

    if(id<0||!s.runes.includes(id))return;

    if(

        !Array.isArray(equipped)||

        equipped[slot]<0

    )return;

    const type=id%12;

    const strength=1+slot*.15;

    const base=old011.damage();

    const x=target.x;

    const y=target.y;

    switch(type){

        case 0:

            if(!charges011.heal){

                heal011(1);

                charges011.heal=18;
            }

            break;

        case 1:

            explosion011(

                x,y,

                49,

                base*.6*strength
            );

            break;

        case 2:

            target.freeze=Math.max(

                target.freeze||0,

                target.type==="boss"?.2:.85*strength
            );

            break;

        case 3:

            target.poison=Math.max(

                target.poison||0,

                3*strength
            );

            break;

        case 4:

            chain011(

                target,

                base*.65*strength
            );

            break;

        case 5:

            target.burn=Math.max(

                target.burn||0,

                2.5*strength
            );

            break;

        case 6:

            if(!charges011.shield){

                player.shield=Math.max(

                    player.shield||0,

                    1
                );

                charges011.shield=22;
            }

            break;

        case 7:

            extraHit011(

                target,

                base*.55*strength
            );

            break;

        case 8:

            player.rage=Math.min(

                100,

                player.rage+5+slot
            );

            break;

        case 9:

            target.weak=Math.max(

                target.weak||0,

                1.3*strength
            );

            break;

        case 10:

            for(const e of nearby011(x,y,65)){

                if(e.type==="boss")continue;

                const a=Math.atan2(

                    e.y-player.y,

                    e.x-player.x
                );

                e.vx+=Math.cos(a)*150;

                e.vy+=Math.sin(a)*150;
            }

            break;

        case 11:

            pull011(

                x,y,

                125,

                has011(40)?230:145
            );

            break;
    }
}

/* =========================================================
   COMBINATION EXTENSION
   ========================================================= */

onAttack=function(...args){

    if(internal011){

        return;
    }

    const before=player.combo||0;

    const target=args.find(

        value=>value&&

        typeof value==="object"&&

        Number.isFinite(value.x)&&

        Number.isFinite(value.y)&&

        Number.isFinite(value.hp)

    )||lastHitTarget011;

    const result=old011.onAttack.apply(

        this,args
    );

    if(

        target&&

        player.combo!==before

    ){

        applyRune011(

            before%5,

            target
        );
    }

    return result;
};

/* =========================================================
   HARDCORE COMBAT
   ========================================================= */

function cost011(amount){

    return amount*(has011(25)?.82:1);
}

function spend011(amount){

    const cost=cost011(amount);

    stamina011=Math.max(

        0,

        stamina011-cost
    );

    staminaDelay011=.42;
}

function require011(amount){

    if(training||form011)return true;

    return stamina011>=cost011(amount);
}

damage=function(...args){

    let value=old011.damage.apply(this,args);

    if(home07)return value;

    const s=state011();

    value*=activeSword011().damage;

    value*=1+s.gear[2]*.065;

    if(has011(16))value*=1.12;

    if(has011(19)&&player.rage>=95)value*=1.25;

    if(has011(30)&&player.hp<=2)value*=1.3;

    if(has011(35)&&stamina011<25)value*=1.15;

    if(has011(36))value*=1.22;

    if(has011(40))value*=1.35;

    if(form011?.type===0)value*=4.5;

    if(form011?.type===1)value*=1.65;

    if(exhaustion011>0)value*=.45;

    return value;
};

sword=function(...args){

    const weapon=activeSword011();

    if(!require011(weapon.cost))return;

    const before=player.swordCD||0;

    melee011=true;

    let result;

    try{

        result=old011.sword.apply(this,args);

    }finally{

        melee011=false;
    }

    if(

        before<=0&&

        player.swordCD>0

    ){

        if(!training&&!form011){

            spend011(weapon.cost);
        }

        player.swordCD*=weapon.speed;

        if(form011?.type===0){

            player.swordCD*=.58;
        }

        spam011++;

        spamTimer011=

            has011(33)?.65:.95;

        sequence011++;
    }

    return result;
};

waveAttack=function(...args){

    if(!require011(24))return;

    const before=player.waveCD||0;

    const result=old011.waveAttack.apply(

        this,args
    );

    if(before<=0&&player.waveCD>0){

        if(!training&&!form011){

            spend011(24);
        }

        spam011=0;

        spamTimer011=0;
    }

    return result;
};

dash=function(...args){

    if(!require011(22))return;

    const before=player.dash||0;

    const result=old011.dash.apply(

        this,args
    );

    if(

        before<=0&&

        player.dash>0&&

        !training&&

        !form011

    ){

        spend011(22);
    }

    return result;
};

hit=function(e,value,kind=0,knock=0,a=0){

    if(!e||e.dead)return;

    if(internal011){

        return old011.hit(

            e,value,kind,knock,a
        );
    }

    const s=state011();

    if(

        melee011&&

        !form011

    ){

        const penalty=Math.min(

            .6,

            Math.max(0,spam011-2)*.12
        );

        value*=1-penalty;

        if(has011(20))value*=1.15;
    }

    if(!melee011){

        value*=1+s.gear[4]*.05;
    }

    if(e.elite&&has011(4))value*=1.25;

    if(e.type==="boss"&&has011(23))value*=1.2;

    if(

        has011(5)&&

        e.hp<e.max*.35

    )value*=1.35;

    if(has011(12)&&e.burn>0)value*=1.35;

    if(has011(13)&&e.freeze>0)value*=1.4;

    lastHitTarget011=e;

    const before=e.hp;

    const result=old011.hit(

        e,value,kind,knock,a
    );

    if(e.hp>=before)return result;

    attackCounter011++;

    if(e.dead)return result;

    const count=attackCounter011;

    const freezeScale=has011(29)?1.5:1;

    const weapon=s.sword;

    if(

        weapon===2||

        has011(37)||

        (has011(1)&&Math.random()<.18)

    ){

        e.poison=Math.max(

            e.poison||0,

            has011(26)?6:3.5
        );
    }

    if(

        has011(38)||

        (has011(0)&&Math.random()<.18)

    ){

        e.burn=Math.max(

            e.burn||0,

            3
        );
    }

    if(

        (weapon===4&&count%5===0)||

        (has011(39)&&count%4===0)||

        (has011(2)&&Math.random()<.12)

    ){

        e.freeze=Math.max(

            e.freeze||0,

            e.type==="boss"

                ?.18

                :.68*freezeScale
        );
    }

    if(

        has011(3)&&

        Math.random()<.15

    ){

        chain011(e,value*.55);
    }

    if(

        (weapon===1&&count%4===0)||

        (has011(8)&&Math.random()<.12)||

        (has011(32)&&count%10===0)

    ){

        extraHit011(e,value*.6);
    }

    if(

        (weapon===5&&count%4===0)||

        (has011(18)&&count%6===0)

    ){

        pull011(

            e.x,e.y,

            115,

            has011(40)?240:150
        );
    }

    if(has011(22)&&count%8===0){

        explosion011(

            e.x,e.y,

            52,

            value*.7
        );
    }

    if(has011(27)&&count%7===0){

        for(const target of nearby011(

            e.x,e.y,65

        )){

            target.burn=Math.max(

                target.burn||0,

                2.7
            );
        }
    }

    return result;
};

hurt=function(amount,reason,...args){

    const s=state011();

    const before=player.hp;

    if(form011?.type===0){

        amount+=1;
    }

    if(

        amount>1&&

        s.gear[6]>0&&

        Math.random()<s.gear[6]*.055

    ){

        amount--;
    }

    const result=old011.hurt.call(

        this,

        amount,

        reason,

        ...args
    );

    if(player.hp<before){

        if(has011(34)){

            player.rage=Math.min(

                100,

                player.rage+12
            );
        }

        player.inv+=s.gear[0]*.025;
    }

    return result;
};

/* =========================================================
   BOSS REWARDS AND DROPS
   ========================================================= */

kill=function(e,...args){

    if(!e||e.dead)return;

    const boss=e.type==="boss";

    const elite=e.elite;

    const x=e.x;

    const y=e.y;

    const region=region07;

    const result=old011.kill.call(

        this,e,...args
    );

    if(!e.dead)return result;

    if(training)return result;

    const s=state011();

    s.killCounter++;

    if(

        has011(6)&&

        Math.random()<.1

    ){

        heal011(1);
    }

    if(has011(9)){

        player.rage=Math.min(

            100,

            player.rage+3
        );
    }

    if(has011(21)){

        stamina011=Math.min(

            100,

            stamina011+16
        );
    }

    if(

        has011(15)&&

        s.killCounter%12===0

    ){

        player.shield=Math.max(

            player.shield||0,

            1
        );
    }

    if(has011(31)){

        s.cooldown=Math.max(

            0,

            s.cooldown-1.3
        );
    }

    if(

        has011(10)&&

        s.killCounter%5===0&&

        !internal011

    ){

        explosion011(

            x,y,

            55,

            old011.damage()*.7
        );
    }

    player.rage=Math.min(

        100,

        player.rage+s.gear[7]*.4
    );

    if(

        boss||

        (elite&&Math.random()<.28)||

        Math.random()<.035

    ){

        grantRune011();
    }

    if(boss){

        if(!s.bossKills.includes(region)){

            s.bossKills.push(region);

            if(!s.bossRewards[region]){

                s.bossRewards[region]={

                    pending:true,

                    chosen:null
                };
            }

            message011(

                "Наследие правителя · J",

                "#ffdc85"
            );

            persist011();
        }
    }

    return result;
};

window.bossPrize011=function(region,type){

    const s=state011();

    const reward=s.bossRewards[region];

    if(!reward||!reward.pending)return;

    if(!s.bossKills.includes(region))return;

    if(type!=="sword"&&type!=="relic")return;

    reward.pending=false;

    reward.chosen=type;

    if(type==="sword"){

        const id=region+1;

        if(!s.swords.includes(id)){

            s.swords.push(id);
        }

        s.sword=id;

    }else{

        const id=36+region;

        if(!s.owned.includes(id)){

            s.owned.push(id);
        }

        if(

            s.equipped.length<6&&

            !s.equipped.includes(id)

        ){

            s.equipped.push(id);
        }
    }

    persist011();

    window.inventory011("boss");
};

/* =========================================================
   ELEMENTAL ENEMIES
   ========================================================= */

function prepareEnemy011(e){

    if(!castleMode08())return;

    if(e.element011!==undefined)return;

    if(e.dead||e.type==="dummy")return;

    e.element011=region07;

    e.elementCD011=

        3.5+Math.random()*4;

    const boss=e.type==="boss";

    const elite=e.elite;

    const scale=boss

        ?1.5+region07*.12

        :1.22+region07*.11+(elite?.2:0);

    const ratio=e.max>0

        ?e.hp/e.max

        :1;

    e.max=Math.ceil(e.max*scale);

    e.hp=Math.max(

        1,

        Math.round(e.max*ratio)
    );

    e.speed*=1.09+region07*.035;

    if(region07===0&&!boss){

        e.shield=(e.shield||0)+

            Math.ceil(e.max*.12);
    }
}

function updateElements011(dt){

    if(!castleMode08()){

        elementWarnings011.length=0;

        return;
    }

    for(const e of enemies){

        if(e.dead)continue;

        prepareEnemy011(e);

        if(

            e.type==="dummy"||

            e.awake===false||

            e.freeze>0

        )continue;

        e.elementCD011-=dt;

        if(e.elementCD011>0)continue;

        if(elementWarnings011.length>=4){

            e.elementCD011=.8;

            continue;
        }

        const range=Math.hypot(

            player.x-e.x,

            player.y-e.y
        );

        if(range>230)continue;

        e.elementCD011=

            6+Math.random()*4-

            region07*.3;

        if(region07===0){

            if(e.elite||e.type==="boss"){

                e.shield=Math.max(

                    e.shield||0,

                    Math.ceil(e.max*.08)
                );
            }

            continue;
        }

        elementWarnings011.push({

            x:player.x,

            y:player.y,

            element:region07,

            timer:1.25,

            max:1.25,

            radius:region07===4?50:35
        });
    }

    for(let i=elementWarnings011.length-1;i>=0;i--){

        const w=elementWarnings011[i];

        w.timer-=dt;

        if(w.timer>0)continue;

        const dx=w.x-player.x;

        const dy=w.y-player.y;

        const distance=Math.hypot(dx,dy);

        if(

            distance<w.radius&&

            player.jump<=0&&

            player.dash<=0

        ){

            const reasons=[

                "Священная кара",

                "Ядовитый выброс",

                "Пепельный разлом",

                "Ледяная ловушка",

                "Разрыв Бездны"
            ];

            hurt(

                w.element===2?2:1,

                reasons[w.element]
            );

            if(w.element===3){

                frost011=1.8;
            }

            if(w.element===4){

                const a=Math.atan2(dy,dx);

                player.vx+=Math.cos(a)*150;

                player.vy+=Math.sin(a)*150;
            }
        }

        elementWarnings011.splice(i,1);
    }
}

function drawElements011(){

    if(!castleMode08())return;

    const {b,gem,ring}=painter010(c);

    for(const e of enemies){

        if(

            e.dead||

            e.element011===undefined||

            e.type==="boss"

        )continue;

        const p=project(e.x,e.y);

        if(

            p.x<-25||

            p.x>VW+25||

            p.y<-25||

            p.y>VH+45

        )continue;

        const col=colors011[e.element011];

        const y=p.y-25-(e.r||8)*.3;

        gem(p.x,y,3,4,"#10152c");

        gem(p.x,y,2,3,col);

        b(p.x-1,y-1,1,1,"#ffffff");

        if(e.elite){

            b(p.x-5,y,2,1,col);

            b(p.x+4,y,2,1,col);
        }
    }

    for(const w of elementWarnings011){

        const p=project(w.x,w.y);

        const col=colors011[w.element];

        c.save();

        c.translate(p.x,p.y);

        c.scale(1,.68);

        c.fillStyle=col+"28";

        c.beginPath();

        c.arc(

            0,0,

            w.radius,

            0,

            Math.PI*2
        );

        c.fill();

        c.strokeStyle=col;

        c.lineWidth=2;

        c.stroke();

        c.beginPath();

        c.arc(

            0,0,

            w.radius*(1-w.timer/w.max),

            0,

            Math.PI*2
        );

        c.stroke();

        c.restore();
    }
}

/* =========================================================
   MYTHIC TRANSFORMATIONS
   ========================================================= */

function mythicCapacity011(){

    const count=state011().bossKills.length;

    if(count>=3)return 2;

    if(count>=1)return 1;

    return 0;
}

window.unlockMythic011=function(id){

    const s=state011();

    if(!mythics011[id])return;

    if(s.mythics.includes(id))return;

    if(s.mythics.length>=mythicCapacity011())return;

    s.mythics.push(id);

    s.mythic=id;

    persist011();

    window.inventory011("myth");
};

window.equipMythic011=function(id){

    const s=state011();

    if(!s.mythics.includes(id))return;

    if(form011||transforming011)return;

    s.mythic=id;

    persist011();

    window.inventory011("myth");
};

function activateMythic011(){

    if(home07||mode!=="play")return;

    if(transition07||transforming011||form011)return;

    const s=state011();

    const id=s.mythic;

    if(!s.mythics.includes(id)){

        message011(

            "Мифическая реликвия не экипирована"
        );

        return;
    }

    if(s.cooldown>0){

        message011(

            "Перезарядка · "+

            Math.ceil(s.cooldown)+" сек."
        );

        return;
    }

    if(id===0&&player.hp<=3){

        message011(

            "Для превращения необходимо более трёх сердец",

            "#ff8294"
        );

        return;
    }

    if(player.jump>0||player.dash>0)return;

    if(id===0){

        player.hp-=3;
    }

    s.cooldown=150;

    if(id===1){

        /*
           Сохраняем обязательство истощения,
           чтобы перезапуск не отменял побочку.
        */

        s.exhaustion=25;
    }

    persist011();

    clearInput();

    transforming011={

        type:id,

        time:0,

        duration:2.8
    };

    mode="menu";

    panel="transformation011";

    const overlay=document.getElementById("overlay");

    if(overlay)overlay.style.display="none";

    sound(

        id===0?82:340,

        1.1,

        id===0?"sawtooth":"triangle",

        .035,

        id===0?25:890
    );
}

function finishTransformation011(){

    const type=transforming011.type;

    transforming011=null;

    form011={

        type,

        remaining:10,

        heal:1.5
    };

    mythAttack011=.15;

    stamina011=100;

    player.inv=Math.max(player.inv,1.15);

    if(type===1){

        heal011(has011(24)?3:2);
    }

    const color=mythics011[type].color;

    try{

        sparkBurst09(

            player.x,

            player.y,

            color,

            35
        );

    }catch(error){}

    sound(

        type===0?105:600,

        .55,

        "triangle",

        .05,

        type===0?38:1100
    );

    resume();

    persist011();
}

function updateForm011(dt){

    const s=state011();

    s.cooldown=Math.max(

        0,

        (s.cooldown||0)-dt
    );

    if(!form011){

        exhaustion011=Math.max(

            0,

            (s.exhaustion||0)-dt
        );

        s.exhaustion=exhaustion011;

        return;
    }

    const f=form011;

    f.remaining-=dt;

    mythAttack011-=dt;

    if(f.type===1){

        f.heal-=dt;

        if(f.heal<=0){

            f.heal+=1.5;

            heal011(1);
        }
    }

    if(mythAttack011<=0){

        mythAttack011=f.type===0?.52:.9;

        const targets=nearby011(

            player.x,

            player.y,

            f.type===0?105:88
        );

        const count=f.type===0?4:2;

        for(const e of targets.slice(0,count)){

            extraHit011(

                e,

                old011.damage()*

                (f.type===0?2.2:.65),

                80,

                Math.atan2(

                    e.y-player.y,

                    e.x-player.x
                )
            );
        }
    }

    if(f.remaining<=0){

        const type=f.type;

        form011=null;

        if(type===1){

            exhaustion011=25;

            s.exhaustion=25;

            message011(

                "Небесное истощение · 25 секунд",

                "#d5b4ed"
            );
        }

        persist011();
    }
}

/* =========================================================
   DEMON SPRITE
   ========================================================= */

function demon011(ctx,x,y,t,scale=1){

    const {

        b,l,disk,gem,polygon

    }=painter010(ctx);

    const K="#08091a";

    const D="#21142e";

    const M="#43203e";

    const R="#b42850";

    const C="#ff365d";

    const H="#ffb19d";

    ctx.save();

    ctx.translate(

        Math.round(x),

        Math.round(y)
    );

    ctx.scale(scale,scale);

    glow010(ctx,0,-31,35,C);

    /*
       Восемь сегментированных щупалец.
    */

    for(let i=0;i<8;i++){

        const side=i%2===0?-1:1;

        const index=Math.floor(i/2);

        let px=side*7;

        let py=-23;

        for(let j=1;j<=14;j++){

            const f=j/14;

            const xx=

                side*(

                    7+

                    f*(25+index*4)+

                    Math.sin(

                        f*5+

                        t*3+

                        i

                    )*f*9
                );

            const yy=

                -23-

                f*(index*11)+

                Math.sin(

                    f*4+

                    i+

                    t*2.4

                )*f*12;

            const w=Math.max(

                1,

                Math.ceil(6*(1-f))
            );

            l(px,py,xx,yy,K,w+2);

            l(px,py,xx,yy,D,w);

            if(j%3===0){

                b(xx,yy,2,2,R);
            }

            px=xx;

            py=yy;
        }

        gem(px,py,2,4,C);
    }

    const bounce=Math.sin(t*3)*1.3;

    ctx.translate(0,bounce);

    /* Ноги */

    for(const side of [-1,1]){

        const xx=side*9;

        b(xx-6,-20,12,20,K);

        b(xx-5,-18,10,15,D);

        b(xx-3,-17,5,12,M);

        b(xx-6,-5,14,5,K);

        for(let j=0;j<3;j++){

            b(

                xx-5+j*4,

                -3,

                2,3,

                "#9a7188"
            );
        }
    }

    /* Тело */

    polygon(

        [

            -20,-40,

            -9,-47,

            9,-47,

            20,-40,

            14,-18,

            8,-11,

            -8,-11,

            -14,-18

        ],

        K
    );

    polygon(

        [

            -17,-39,

            -8,-44,

            8,-44,

            17,-39,

            12,-20,

            6,-14,

            -6,-14,

            -12,-20

        ],

        D
    );

    for(const side of [-1,1]){

        disk(side*18,-36,9,K);

        disk(side*18,-36,7,M);

        b(side*20-5,-33,10,20,K);

        b(side*20-4,-32,8,17,D);

        for(let i=0;i<4;i++){

            l(

                side*(7+i),

                -38+i*5,

                side*15,

                -35+i*5,

                M,3
            );

            l(

                side*(8+i),

                -38+i*5,

                side*15,

                -35+i*5,

                R
            );
        }

        for(let i=0;i<3;i++){

            l(

                side*19+i-1,

                -16,

                side*(22+i*2),

                -8+i,

                "#b493a3",2
            );
        }
    }

    /* Пульсирующее ядро */

    gem(0,-31,8,12,K);

    gem(0,-31,6,10,R);

    gem(0,-31,4,7,C);

    gem(0,-32,2,4,H);

    /* Голова */

    disk(0,-48,12,K);

    disk(0,-48,10,D);

    b(-9,-52,18,11,M);

    for(const side of [-1,1]){

        polygon(

            [

                side*6,-53,

                side*14,-57,

                side*19,-67,

                side*18,-55,

                side*11,-48

            ],

            K
        );

        l(

            side*9,-54,

            side*16,-61,

            R,2
        );

        l(

            side*16,-61,

            side*19,-67,

            "#dc8791"
        );

        b(

            side<0?-8:2,

            -51,

            6,3,

            C
        );

        b(

            side<0?-6:3,

            -51,

            3,1,

            "#fff2ce"
        );
    }

    b(-6,-44,12,4,K);

    for(let i=0;i<4;i++){

        b(-5+i*3,-44,1,2,"#dbaeb5");
    }

    for(let i=0;i<12;i++){

        const f=(t*.65+i*.137)%1;

        const xx=Math.sin(i*13+t)*28;

        b(

            xx,

            -5-f*60,

            1,

            i%2?2:3,

            i%2?C:R
        );
    }

    ctx.restore();
}

/* =========================================================
   ANGEL WINGS
   ========================================================= */

function wings011(ctx,x,y,t,scale=1){

    const {

        b,l,gem,star,polygon

    }=painter010(ctx);

    ctx.save();

    ctx.translate(

        Math.round(x),

        Math.round(y)
    );

    ctx.scale(scale,scale);

    glow010(

        ctx,

        0,-22,

        34,

        "#ffc869"
    );

    for(const side of [-1,1]){

        const flap=Math.sin(t*3)*4;

        for(let i=0;i<9;i++){

            const baseY=-28+i*2;

            const endX=

                side*(36-i*2.1);

            const endY=

                -54+

                i*5+

                flap;

            polygon(

                [

                    side*5,baseY,

                    endX,endY,

                    endX-side*3,endY+9,

                    side*8,baseY+6

                ],

                "#927c6d"
            );

            polygon(

                [

                    side*6,baseY,

                    endX-side,endY+2,

                    endX-side*4,endY+8,

                    side*9,baseY+5

                ],

                i%2

                    ?"#f5e8c7"

                    :"#e3f0ff"
            );

            l(

                side*8,baseY+2,

                endX-side*2,endY+5,

                "#ffffff"
            );
        }

        l(

            side*8,-29,

            side*29,-43+flap,

            "#e5b257",2
        );

        gem(side*10,-25,3,4,"#e9b951");
    }

    for(let i=0;i<10;i++){

        const f=(t*.33+i*.19)%1;

        const xx=Math.sin(i*7+t)*31;

        const yy=-5-f*50;

        star(

            xx,yy,

            i%3===0?2:1,

            "#fff4b5"
        );
    }

    ctx.restore();
}

function halo011(ctx,x,y,t,broken=false){

    const {b,star}=painter010(ctx);

    const col=broken?"#a587ac":"#ffdc78";

    for(let i=0;i<36;i++){

        if(broken&&i>8&&i<17)continue;

        const a=i/36*Math.PI*2;

        b(

            x+Math.cos(a)*12,

            y-42+

            Math.sin(a)*3+

            Math.sin(t*3),

            2,2,

            col
        );
    }

    if(!broken){

        star(

            x+8,

            y-44,

            2,

            "#fff9ce"
        );
    }
}

/* =========================================================
   TRANSFORMATION RENDERING
   ========================================================= */

function playerPoint011(){

    return project(

        player.x,

        player.y,

        0
    );
}

function paintFormBody011(){

    const p=playerPoint011();

    demon011(

        c,p.x,p.y,

        visualTime
    );
}

drawPlayer=function(...args){

    if(

        form011?.type===0&&

        castleMode08()

    ){

        paintFormBody011();

        return;
    }

    if(

        form011?.type===1&&

        castleMode08()

    ){

        const p=playerPoint011();

        wings011(c,p.x,p.y,visualTime);
    }

    const result=old011.castlePlayer.apply(

        this,args
    );

    if(

        form011?.type===1&&

        castleMode08()

    ){

        const p=playerPoint011();

        halo011(c,p.x,p.y,visualTime);
    }

    return result;
};

drawHero07=function(...args){

    if(form011?.type===0){

        paintFormBody011();

        return;
    }

    const p=playerPoint011();

    if(form011?.type===1){

        wings011(c,p.x,p.y,visualTime);
    }

    const result=old011.hero.apply(

        this,args
    );

    if(form011?.type===1){

        halo011(c,p.x,p.y,visualTime);
    }

    return result;
};

function cinematic011(){

    const tr=transforming011;

    if(!tr)return;

    const f=Math.min(

        1,

        tr.time/tr.duration
    );

    const p=playerPoint011();

    const demon=tr.type===0;

    const base=demon?"#ff335e":"#ffe090";

    const {b,l,gem,star}=painter010(c);

    c.save();

    c.fillStyle=demon

        ?"rgba(9,3,19,.72)"

        :"rgba(25,27,46,.60)";

    c.fillRect(0,0,VW,VH);

    const radius=12+f*75;

    glow010(

        c,

        p.x,p.y-25,

        radius,

        base
    );

    if(!demon){

        c.fillStyle="#ffe7a444";

        c.beginPath();

        c.moveTo(p.x-20,0);

        c.lineTo(p.x+20,0);

        c.lineTo(p.x+48,p.y);

        c.lineTo(p.x-48,p.y);

        c.fill();

        wings011(

            c,p.x,p.y,

            tr.time,

            Math.min(1,f*1.6)
        );

        halo011(

            c,p.x,p.y,

            tr.time
        );

    }else{

        demon011(

            c,p.x,p.y,

            tr.time,

            Math.min(1,f*1.4)
        );
    }

    for(let i=0;i<28;i++){

        const a=

            i/28*Math.PI*2+

            tr.time*1.8;

        const r=18+f*37;

        const x=p.x+Math.cos(a)*r;

        const y=p.y-26+Math.sin(a)*r*.73;

        gem(

            x,y,

            i%3===0?2:1,

            i%3===0?4:2,

            base
        );
    }

    for(let i=0;i<38;i++){

        const a=i*2.399;

        const k=(f*1.4+i*.17)%1;

        star(

            p.x+Math.cos(a)*k*90,

            p.y-25+Math.sin(a)*k*64,

            1,

            i%2?base:"#ffffff"
        );
    }

    const bars=12*Math.sin(f*Math.PI);

    b(0,0,VW,bars,"#080b18");

    b(0,VH-bars,VW,bars,"#080b18");

    if(f>.8){

        c.fillStyle=

            "rgba(255,240,217,"+

            Math.sin((f-.8)*5*Math.PI)*.65+

            ")";

        c.fillRect(0,0,VW,VH);
    }

    c.restore();
}

/* =========================================================
   INVENTORY ICONS
   ========================================================= */

function iconHTML011(type,id){

    return `

        <canvas

            width="32"

            height="32"

            class="icon011"

            data-type011="${type}"

            data-id011="${id}"

        ></canvas>

    `;
}

function makeIcon011(type,id){

    const key=type+":"+id;

    if(iconCache011.has(key)){

        return iconCache011.get(key);
    }

    const tile=document.createElement("canvas");

    tile.width=32;

    tile.height=32;

    const ctx=tile.getContext("2d");

    ctx.imageSmoothingEnabled=false;

    const {

        b,l,gem,disk,star,ring,polygon

    }=painter010(ctx);

    if(type==="sword"){

        const color=swords011[id].color;

        b(2,2,28,28,"#0c142a");

        b(3,3,26,26,"#273754");

        b(4,4,24,24,"#141e38");

        glow010(ctx,16,16,15,color);

        const width=id===3?5:3;

        l(7,24,24,5,"#080c1a",width+2);

        l(7,24,24,5,"#647997",width);

        l(7,24,24,5,color,width-1);

        l(7,24,24,5,"#ffffff");

        l(6,18,14,26,"#734432",3);

        l(6,18,14,26,"#ffd784",2);

        gem(7,25,3,3,"#e5b15f");

        for(let i=0;i<id;i++){

            star(

                12+i*3,

                18-i*3,

                1,

                color
            );
        }

    }else if(type==="myth"){

        const item=mythics011[id];

        b(2,2,28,28,"#0a1229");

        glow010(ctx,16,16,15,item.color);

        ring(16,16,12,item.color);

        if(id===0){

            disk(12,13,6,"#8e2347");

            disk(20,13,6,"#8e2347");

            polygon(

                [6,14,26,14,16,26],

                "#b6264c"
            );

            gem(16,15,5,8,"#ff365f");

            gem(15,14,2,5,"#ffb7a3");

            for(let i=0;i<4;i++){

                l(

                    10+i*4,10,

                    8+i*5,4,

                    "#a52855",2
                );
            }

        }else{

            for(const side of [-1,1]){

                for(let i=0;i<4;i++){

                    l(

                        16+side*3,

                        14+i*2,

                        16+side*(11-i),

                        7+i*4,

                        "#fff4cf",2
                    );
                }
            }

            gem(16,16,5,10,"#e5ad55");

            gem(16,16,3,7,"#fff4c6");

            star(16,15,3,"#ffffff");
        }

    }else if(type==="gear"){

        const color="#ffcf79";

        b(2,2,28,28,"#12203a");

        b(3,3,26,26,"#30425e");

        b(4,4,24,24,"#151e36");

        if(id===0){

            disk(16,14,9,"#8b9fbd");

            b(7,13,18,11,"#7186a6");

            b(8,14,16,4,"#111a30");

            b(10,15,12,1,"#6be4ff");

            b(15,7,2,17,color);

        }else if(id===1){

            polygon(

                [6,8,12,6,16,10,20,6,26,8,22,25,10,25],

                "#869ab9"
            );

            gem(16,16,5,7,color);

        }else if(id===2){

            l(7,24,24,7,"#b6ddff",3);

            l(7,18,14,25,color,2);

        }else if(id===3){

            b(9,7,12,16,"#8c6647");

            b(9,19,18,7,"#a9835a");

            b(9,9,12,3,color);

        }else if(id===4){

            ring(16,13,9,color);

            gem(16,21,6,7,"#93e8ff");

        }else if(id===5){

            polygon(

                [12,6,20,6,27,26,16,22,5,26],

                "#b4314b"
            );

            b(10,7,12,3,color);

        }else if(id===6){

            polygon(

                [7,7,25,7,23,20,16,27,9,20],

                "#8196b5"
            );

            gem(16,15,5,7,color);

        }else{

            ring(16,17,9,color);

            gem(16,8,5,5,"#e889fa");
        }

    }else{

        const source=type==="rune"

            ?techniqueIcon010(runeIconIds011[id%12])

            :techniqueIcon010(relics011[id][3]);

        if(source){

            ctx.drawImage(source,0,0);
        }

        if(type==="relic"){

            const col=relics011[id][2];

            gem(24,24,4,5,"#0a1125");

            gem(24,24,3,4,col);

            b(23,22,1,2,"#ffffff");

            for(let i=0;i<(id%4)+1;i++){

                b(5+i*3,27,2,1,col);
            }
        }
    }

    iconCache011.set(key,tile);

    return tile;
}

function paintIcons011(){

    document.querySelectorAll(

        "canvas.icon011"

    ).forEach(canvas=>{

        const type=canvas.dataset.type011;

        const id=Number(canvas.dataset.id011);

        const ctx=canvas.getContext("2d");

        ctx.imageSmoothingEnabled=false;

        ctx.drawImage(

            makeIcon011(type,id),

            0,0
        );
    });
}

/* =========================================================
   INVENTORY
   ========================================================= */

function gearPrice011(index){

    const s=state011();

    return Math.floor(

        equipment011[index][2]*

        Math.pow(1.7,s.gear[index])
    );
}

window.upgradeGear011=function(index){

    if(runType==="daily")return;

    const s=state011();

    if(!equipment011[index])return;

    if(s.gear[index]>=5)return;

    const price=gearPrice011(index);

    if(currentGold+meta.gold<price)return;

    const fromCurrent=Math.min(

        currentGold,price
    );

    currentGold-=fromCurrent;

    meta.gold-=price-fromCurrent;

    s.gear[index]++;

    recalcMaximum011();

    save();

    persist011();

    window.inventory011("gear");
};

window.equipSword011=function(id){

    const s=state011();

    if(!s.swords.includes(id))return;

    s.sword=id;

    persist011();

    window.inventory011("swords");
};

window.equipRelic011=function(id){

    const s=state011();

    if(!s.owned.includes(id))return;

    const index=s.equipped.indexOf(id);

    if(index>=0){

        s.equipped.splice(index,1);

    }else{

        if(s.equipped.length>=6){

            message011(

                "Сначала освободите слот реликвии"
            );

            return;
        }

        s.equipped.push(id);
    }

    recalcMaximum011();

    persist011();

    window.inventory011("relics");
};

window.runeSlot011=function(slot){

    if(slot<0||slot>4)return;

    selectedRuneSlot011=slot;

    window.inventory011("runes");
};

window.equipRune011=function(id){

    const s=state011();

    if(!s.runes.includes(id))return;

    const slot=Math.floor(id/12);

    if(slot!==selectedRuneSlot011)return;

    s.activeRunes[slot]=

        s.activeRunes[slot]===id?-1:id;

    persist011();

    window.inventory011("runes");
};

function gearView011(){

    const s=state011();

    return `

    <div class="stats011">

        <span>Золото · ${currentGold+meta.gold}</span>

        <span>Здоровье · ${player.hp}/${player.max}</span>

        <span>Уровень · ${player.level}</span>

    </div>

    <div class="gearGrid011">

    ${equipment011.map((item,index)=>{

        const level=s.gear[index];

        const price=gearPrice011(index);

        return `

            <button

                class="card011"

                style="--accent011:#f2c579"

                onclick="upgradeGear011(${index})"

                ${

                    level>=5||

                    currentGold+meta.gold<price||

                    runType==="daily"

                    ?"disabled":""
                }

            >

                ${iconHTML011("gear",index)}

                <strong>

                    ${item[0]} +${level}

                </strong>

                <small>${item[1]}</small>

                <span>

                    ${level>=5?"МАКСИМУМ":price+" ЗОЛОТА"}

                </span>

            </button>

        `;

    }).join("")}

    </div>

    `;
}

function swordsView011(){

    const s=state011();

    return `

    <div class="grid011">

    ${swords011.map((weapon,id)=>{

        const owned=s.swords.includes(id);

        const equipped=s.sword===id;

        return `

        <button

            class="card011 ${equipped?"selected011":""}"

            style="--accent011:${weapon.color}"

            onclick="equipSword011(${id})"

            ${owned?"":"disabled"}

        >

            ${iconHTML011("sword",id)}

            <strong>${weapon.name}</strong>

            <small>${weapon.desc}</small>

            <span>

                ${owned?

                    equipped?"ЭКИПИРОВАНО":

                    "УРОН ×"+weapon.damage:

                    "НЕ НАЙДЕНО"
                }

            </span>

        </button>

        `;

    }).join("")}

    </div>

    `;
}

function relicView011(){

    const s=state011();

    return `

    <div class="stats011">

        <span>Экипировано ${s.equipped.length}/6</span>

        <span>Коллекция ${s.owned.length}/41</span>

    </div>

    <div class="grid011">

    ${s.owned.map(id=>{

        const item=relics011[id];

        if(!item)return "";

        const selected=s.equipped.includes(id);

        return `

        <button

            class="card011 ${selected?"selected011":""}"

            style="--accent011:${item[2]}"

            onclick="equipRelic011(${id})"

        >

            ${iconHTML011("relic",id)}

            <strong>${item[0]}</strong>

            <small>${item[1]}</small>

            <span>

                ${selected?"СНЯТЬ":"ЭКИПИРОВАТЬ"}

            </span>

        </button>

        `;

    }).join("")}

    </div>

    ${s.owned.length?"":`

        <div class="empty011">

            Новые реликвии ещё не найдены.

        </div>

    `}

    `;
}

function runeView011(){

    const s=state011();

    const slot=selectedRuneSlot011;

    return `

    <div class="stats011">

        <span>Изучено ${s.runes.length}/60</span>

    </div>

    <div class="tabs011">

        ${[0,1,2,3,4].map(i=>`

            <button

                class="${i===slot?"chosen011":""}"

                onclick="runeSlot011(${i})"

            >

                ${["I","II","III","IV","V"][i]}

            </button>

        `).join("")}

    </div>

    <div class="grid011">

    ${runeNames011.map((name,i)=>{

        const id=slot*12+i;

        const owned=s.runes.includes(id);

        const active=s.activeRunes[slot]===id;

        return `

        <button

            class="card011 ${active?"selected011":""}"

            style="--accent011:#cf9bff"

            onclick="equipRune011(${id})"

            ${owned?"":"disabled"}

        >

            ${iconHTML011("rune",id)}

            <strong>${name}</strong>

            <small>${runeInfo011[i]}</small>

            <span>

                ${owned?

                    active?"АКТИВНО":"УСТАНОВИТЬ":

                    "ЗАКРЫТО"
                }

            </span>

        </button>

        `;

    }).join("")}

    </div>

    `;
}

function bossView011(){

    const s=state011();

    let html="";

    for(let i=0;i<5;i++){

        const info=s.bossRewards[i];

        const boss=BOSSES06[i];

        const sword=swords011[i+1];

        const item=relics011[36+i];

        html+=`

        <div class="bossRow011">

            <div class="bossName011">

                ${boss?.name||"Правитель "+(i+1)}

            </div>

            ${info?.pending?`

                <div class="grid011">

                    <button

                        class="card011"

                        style="--accent011:${sword.color}"

                        onclick="bossPrize011(${i},'sword')"

                    >

                        ${iconHTML011("sword",i+1)}

                        <strong>${sword.name}</strong>

                        <small>${sword.desc}</small>

                        <span>ВЫБРАТЬ МЕЧ</span>

                    </button>

                    <button

                        class="card011"

                        style="--accent011:${item[2]}"

                        onclick="bossPrize011(${i},'relic')"

                    >

                        ${iconHTML011("relic",36+i)}

                        <strong>${item[0]}</strong>

                        <small>${item[1]}</small>

                        <span>ВЫБРАТЬ РЕЛИКВИЮ</span>

                    </button>

                </div>

            `:`

                <div class="empty011">

                    ${info?

                        "Награда получена":

                        "Правитель не побеждён"
                    }

                </div>

            `}

        </div>

        `;
    }

    return html;
}

function mythView011(){

    const s=state011();

    const available=mythicCapacity011();

    return `

    <div class="stats011">

        <span>

            Мифические реликвии · ${s.mythics.length}/2

        </span>

        <span>

            Правители · ${s.bossKills.length}/5

        </span>

    </div>

    <div class="mythGrid011">

    ${mythics011.map((item,id)=>{

        const owned=s.mythics.includes(id);

        const active=s.mythic===id;

        const canUnlock=

            !owned&&

            available>s.mythics.length;

        return `

        <button

            class="card011 mythCard011 ${active?"selected011":""}"

            style="--accent011:${item.color}"

            onclick="${

                owned?

                "equipMythic011("+id+")":

                "unlockMythic011("+id+")"
            }"

            ${owned||canUnlock?"":"disabled"}

        >

            ${iconHTML011("myth",id)}

            <span>МИФИЧЕСКАЯ</span>

            <strong>${item.name}</strong>

            <small>${item.desc}</small>

            <span>

                ${active?

                    "ЭКИПИРОВАНО · X":

                    owned?

                    "ЭКИПИРОВАТЬ":

                    canUnlock?

                    "ПРИНЯТЬ СИЛУ":

                    "ЗАПЕЧАТАНО"
                }

            </span>

        </button>

        `;

    }).join("")}

    </div>

    <div class="empty011">

        Первая сила открывается после победы
        над одним правителем, вторая — над тремя.

    </div>

    `;
}

window.inventory011=function(tab="gear"){

    if(home07)return;

    if(transforming011)return;

    if(panel!=="inventory011"){

        menuOrigin011=

            panel==="pause"?"pause":"play";
    }

    activeTab011=tab;

    const s=state011();

    const views={

        gear:gearView011,

        swords:swordsView011,

        relics:relicView011,

        runes:runeView011,

        boss:bossView011,

        myth:mythView011
    };

    const tabs=[

        ["gear","СНАРЯЖЕНИЕ"],

        ["swords","МЕЧИ"],

        ["relics","РЕЛИКВИИ"],

        ["runes","РУНЫ"],

        ["boss","ПРАВИТЕЛИ"],

        ["myth","МИФИЧЕСКИЕ"]
    ];

    const pending=Object.values(

        s.bossRewards

    ).filter(v=>v.pending).length;

    menu(

        "АРСЕНАЛ РЫЦАРЯ",

        `

        <div class="inventory011">

            <div class="tabs011">

            ${tabs.map(([id,title])=>`

                <button

                    class="${tab===id?"chosen011":""}"

                    onclick="inventory011('${id}')"

                >

                    ${title}

                    ${id==="boss"&&pending?

                        " · "+pending:

                        ""
                    }

                </button>

            `).join("")}

            </div>

            <div class="scroll011">

                ${(views[tab]||views.gear)()}

            </div>

            <div class="actions011">

                <button onclick="closeInventory011()">

                    ВЕРНУТЬСЯ

                </button>

            </div>

        </div>

        `,

        "inventory011"
    );

    paintIcons011();
};

window.closeInventory011=function(){

    if(menuOrigin011==="pause"){

        pauseMenu();

    }else{

        resume();
    }
};

/* =========================================================
   ROOM PROGRESSION
   ========================================================= */

function newRoomProgress011(){

    if(!castleMode08()||!roomCleared)return;

    const s=state011();

    const key=hallKey08();

    if(s.roomGrants[key])return;

    s.roomGrants[key]=true;

    s.rooms++;

    if(

        has011(11)&&

        s.rooms%3===0

    ){

        heal011(1);
    }

    persist011();
}

enterHall08=function(...args){

    elementWarnings011.length=0;

    pendingChest011=null;

    const region=region07;

    const id=Number(args[0]||0);

    const key="castle08:"+region+":"+id;

    const first=!picked07[key]?.visited;

    const result=old011.enterHall.apply(

        this,args
    );

    if(castleMode08()){

        for(const e of enemies){

            prepareEnemy011(e);
        }

        if(!first&&roomCleared){

            state011().roomGrants[hallKey08()]=true;
        }

        if(first&&has011(36)){

            player.shield=Math.max(

                player.shield||0,

                1
            );
        }

        newChestAllowed011();
    }

    return result;
};

loadMap07=function(...args){

    elementWarnings011.length=0;

    pendingChest011=null;

    spam011=0;

    spamTimer011=0;

    stamina011=100;

    const result=old011.load.apply(

        this,args
    );

    const s=state011();

    exhaustion011=s.exhaustion||0;

    /*
       Старые победы над правителями
       учитываются при миграции сохранения.
    */

    if(Array.isArray(bosses07)){

        for(const id of bosses07){

            if(

                Number.isInteger(id)&&

                id>=0&&id<5&&

                !s.bossKills.includes(id)

            ){

                s.bossKills.push(id);

                if(!s.bossRewards[id]){

                    s.bossRewards[id]={

                        pending:true,

                        chosen:null
                    };
                }
            }
        }
    }

    recalcMaximum011();

    return result;
};

/* =========================================================
   UPDATE
   ========================================================= */

update=function(dt){

    if(home07||mode!=="play"){

        return old011.update(dt);
    }

    const s=state011();

    staminaDelay011=Math.max(

        0,

        staminaDelay011-dt
    );

    spamTimer011=Math.max(

        0,

        spamTimer011-dt*(

            1+s.gear[5]*.08
        )
    );

    if(spamTimer011<=0){

        spam011=0;
    }

    if(staminaDelay011<=0){

        let regen=27+s.gear[3]*2;

        if(has011(17))regen*=1.25;

        stamina011=Math.min(

            100,

            stamina011+dt*regen
        );
    }

    for(const key of Object.keys(charges011)){

        charges011[key]=Math.max(

            0,

            charges011[key]-dt
        );
    }

    frost011=Math.max(0,frost011-dt);

    updateForm011(dt);

    const result=old011.update(dt);

    if(mode!=="play")return result;

    if(frost011>0&&castleMode08()){

        player.vx*=.87;

        player.vy*=.87;
    }

    updateElements011(dt);

    if(mode==="play"){

        newRoomProgress011();
    }

    return result;
};

/* =========================================================
   WORLD AND HUD
   ========================================================= */

drawWorld=function(...args){

    const result=old011.drawWorld.apply(

        this,args
    );

    if(home07)return result;

    drawElements011();

    if(exhaustion011>0&&!form011){

        const p=playerPoint011();

        halo011(

            c,p.x,p.y,

            visualTime,

            true
        );
    }

    if(

        !form011&&

        state011().sword>0

    ){

        const p=playerPoint011();

        const weapon=activeSword011();

        const {b,star}=painter010(c);

        const a=player.angle||0;

        const x=p.x+Math.cos(a)*20;

        const y=p.y-15+Math.sin(a)*15;

        c.save();

        c.globalAlpha=.65;

        star(

            x,y,

            1,

            weapon.color
        );

        c.restore();
    }

    return result;
};

drawHUD=function(...args){

    const result=old011.drawHUD.apply(

        this,args
    );

    if(home07)return result;

    const {b}=painter010(c);

    const s=state011();

    c.save();

    /* Выносливость */

    b(8,36,82,6,"#0b1125");

    b(9,37,80,4,"#30394f");

    const width=Math.floor(stamina011*.8);

    const col=stamina011<24

        ?"#e4765e"

        :"#65ce9a";

    b(9,37,width,4,col);

    b(9,37,width,1,"#ccf5c8");

    /* Мифическая реликвия */

    if(s.mythic>=0){

        const item=mythics011[s.mythic];

        const x=VW-33;

        const y=VH-66;

        b(x-2,y-2,27,27,"#0a1024");

        b(x-1,y-1,25,25,item.color);

        b(x,y,23,23,"#131d35");

        c.drawImage(

            makeIcon011("myth",s.mythic),

            x+1,y+1,

            21,21
        );

        if(s.cooldown>0&&!form011){

            c.fillStyle="#080d20bb";

            c.fillRect(x,y,23,23);

            c.fillStyle="#ffffff";

            c.textAlign="center";

            c.font="bold 8px monospace";

            c.fillText(

                String(Math.ceil(s.cooldown)),

                x+11,

                y+14
            );
        }

        c.fillStyle="#ffdc96";

        c.font="bold 8px monospace";

        c.textAlign="center";

        c.fillText("X",x+11,y+32);
    }

    if(form011){

        const width=142;

        const x=(VW-width)/2;

        const col=mythics011[form011.type].color;

        b(x-2,8,width+4,8,"#080e20");

        b(x,10,width,4,"#25324d");

        b(

            x,10,

            width*(form011.remaining/10),

            4,col
        );

        c.font="bold 8px monospace";

        c.textAlign="center";

        c.fillStyle=col;

        c.fillText(

            form011.type===0

                ?"БЕЗДНА"

                :"ВОЗНЕСЕНИЕ",

            VW/2,24
        );

    }else if(exhaustion011>0){

        c.fillStyle="#d6a5ef";

        c.font="bold 8px monospace";

        c.textAlign="center";

        c.fillText(

            "ИСТОЩЕНИЕ · "+

            Math.ceil(exhaustion011),

            VW/2,14
        );
    }

    c.restore();

    return result;
};

window.realmFrame07=function(dt){

    if(transforming011){

        transforming011.time+=dt;

        drawWorld();

        cinematic011();

        if(

            transforming011.time>=

            transforming011.duration

        ){

            finishTransformation011();
        }

        return;
    }

    return old011.frame.call(this,dt);
};

/* =========================================================
   KEYBOARD
   ========================================================= */

window.addEventListener(

    "keydown",

    function(e){

        if(

            e.target instanceof HTMLInputElement||

            e.target instanceof HTMLTextAreaElement

        )return;

        if(transforming011){

            e.preventDefault();

            e.stopImmediatePropagation();

            return;
        }

        if(e.repeat||transition07)return;

        if(panel==="inventory011"){

            if(

                e.code==="Escape"||

                e.code==="KeyJ"

            ){

                e.preventDefault();

                e.stopImmediatePropagation();

                window.closeInventory011();
            }

            return;
        }

        if(panel==="chest011"){

            if(e.code==="Escape"){

                e.preventDefault();

                e.stopImmediatePropagation();

                window.closeChest011();

                return;
            }

            const index=[

                "Digit1",

                "Digit2",

                "Digit3"

            ].indexOf(e.code);

            if(index>=0){

                e.preventDefault();

                e.stopImmediatePropagation();

                window.chooseChest011(index);
            }

            return;
        }

        if(mode!=="play")return;

        if(e.code==="KeyJ"){

            e.preventDefault();

            e.stopImmediatePropagation();

            window.inventory011("gear");

            return;
        }

        if(e.code==="KeyV"){

            e.preventDefault();

            e.stopImmediatePropagation();

            window.inventory011("swords");

            return;
        }

        if(e.code==="KeyX"){

            e.preventDefault();

            e.stopImmediatePropagation();

            activateMythic011();

            return;
        }
    },

    true
);

/* =========================================================
   STYLES
   ========================================================= */

const style011=document.createElement("style");

style011.textContent=`

#window:has(.inventory011){

    width:min(1150px,96vw)!important;

    max-width:96vw!important;

    max-height:94vh!important;

    overflow:auto!important;
}

.inventory011{

    padding:6px;
}

.tabs011{

    display:flex;

    flex-wrap:wrap;

    align-items:center;

    justify-content:center;

    gap:8px;

    margin:12px 0 18px;
}

#window .tabs011 button{

    width:auto!important;

    min-width:72px!important;

    flex:1;

    padding:12px 9px!important;

    margin:0!important;

    font-size:11px!important;
}

#window button.chosen011{

    color:#ffe4a6!important;

    background:

        linear-gradient(

            #86613e,

            #493039

        )!important;

    border-color:#d6a460!important;

    box-shadow:

        inset 0 0 0 2px #edb95744,

        0 0 14px #ffb45022!important;
}

.scroll011{

    max-height:61vh;

    overflow:auto;

    padding:8px 12px 18px;

    scrollbar-width:thin;

    scrollbar-color:#a98659 #10172b;
}

.grid011,

.gearGrid011{

    display:grid;

    grid-template-columns:

        repeat(auto-fit,minmax(min(180px,100%),1fr));

    gap:16px;

    padding:8px;
}

.gearGrid011{

    grid-template-columns:

        repeat(4,minmax(0,1fr));
}

#window button.card011{

    display:flex!important;

    position:relative;

    flex-direction:column;

    align-items:center;

    justify-content:flex-start;

    gap:12px;

    width:100%!important;

    min-width:0!important;

    margin:0!important;

    padding:18px 12px!important;

    min-height:208px!important;

    white-space:normal!important;

    text-align:center!important;

    background:

        radial-gradient(

            ellipse at 50% 0%,

            #374464,

            #1b253f

        )!important;

    border:3px solid #0d1328!important;

    box-shadow:

        inset 0 0 0 2px #536283,

        0 5px #0a1124!important;

    transition:

        transform .15s,

        filter .15s;
}

#window button.card011:hover:not(:disabled){

    transform:translateY(-4px);

    filter:brightness(1.14);
}

#window button.card011:disabled{

    opacity:.56;

    cursor:not-allowed;
}

#window button.card011.selected011{

    outline:2px solid var(--accent011);

    outline-offset:1px;

    box-shadow:

        inset 0 0 0 2px #b18b59,

        0 0 20px #ffd78730!important;
}

.card011 strong{

    color:var(--accent011);

    font-size:15px;

    line-height:1.35;
}

.card011 small{

    color:#c1cee5;

    font-size:12px;

    line-height:1.55;
}

.card011 span{

    margin-top:auto;

    font-size:10px;

    letter-spacing:1px;

    color:#f5d59a;
}

#window canvas.icon011{

    position:static!important;

    inset:auto!important;

    width:74px!important;

    height:74px!important;

    min-width:0!important;

    min-height:0!important;

    max-width:none!important;

    max-height:none!important;

    background:transparent!important;

    image-rendering:pixelated!important;

    transform:none!important;

    pointer-events:none!important;

    border:none!important;

    margin:3px!important;
}

.mythGrid011{

    display:grid;

    grid-template-columns:1fr 1fr;

    gap:25px;

    margin:20px;
}

#window button.mythCard011{

    min-height:315px!important;

    box-shadow:

        inset 0 0 0 2px var(--accent011),

        0 5px #0b1225!important;
}

#window .mythCard011 canvas{

    width:120px!important;

    height:120px!important;

    animation:floatMyth011 3s ease-in-out infinite;
}

.mythCard011 strong{

    font-size:20px;

    color:var(--accent011);
}

@keyframes floatMyth011{

    0%,100%{

        translate:0 0;
    }

    50%{

        translate:0 -7px;
    }
}

.stats011{

    display:flex;

    flex-wrap:wrap;

    align-items:center;

    justify-content:space-around;

    gap:12px;

    padding:15px;

    color:#ffdc94;

    background:#141d35;

    border:2px solid #485879;

    font-size:13px;
}

.actions011{

    display:flex;

    justify-content:center;

    flex-wrap:wrap;

    gap:12px;

    margin-top:18px;
}

.actions011 button{

    flex:1;

    min-width:145px;
}

.bossRow011{

    padding:15px;

    margin:15px 0;

    background:#151f38;

    border:2px solid #4a5a7a;
}

.bossName011{

    text-align:center;

    color:#f5ce84;

    font:700 19px Georgia,serif;

    margin-bottom:12px;
}

.empty011{

    padding:22px;

    text-align:center;

    font-size:13px;

    line-height:1.7;

    color:#9fb3d2;
}

.noticeDiv011{

    position:fixed;

    z-index:10000;

    top:17%;

    left:50%;

    transform:translateX(-50%);

    padding:13px 23px;

    background:#10182eea;

    border:2px solid #98764d;

    box-shadow:

        0 0 0 3px #0c1328,

        0 12px 30px #080d1f77;

    text-align:center;

    font:bold 14px monospace;

    pointer-events:none;

    animation:notice011 2.4s forwards;
}

@keyframes notice011{

    0%{

        opacity:0;

        margin-top:12px;
    }

    15%,75%{

        opacity:1;

        margin-top:0;
    }

    100%{

        opacity:0;

        margin-top:-12px;
    }
}

@media(max-width:800px){

    .gearGrid011{

        grid-template-columns:

            repeat(2,minmax(0,1fr));
    }

    .mythGrid011{

        grid-template-columns:1fr;
    }
}

`;

document.head.appendChild(style011);

/* =========================================================
   MENU
   ========================================================= */

mainMenu=function(...args){

    transforming011=null;

    form011=null;

    elementWarnings011.length=0;

    const result=old011.mainMenu.apply(

        this,args
    );

    const title=document.querySelector(".subtitle06");

    const version=document.querySelector(".version06");

    if(title){

        title.textContent="DIVINITY & DAMNATION";
    }

    if(version){

        version.textContent="ARTSBACK · 0.11";
    }

    return result;
};

/* =========================================================
   DIAGNOSTICS
   ========================================================= */

window.artsBack011=function(){

    const s=state011();

    return {

        version:"0.11",

        region:region07,

        castle:castleMode08(),

        currentHall:castleMode08()?hall08:null,

        stamina:Math.round(stamina011),

        attackPenalty:Math.min(

            .6,

            Math.max(0,spam011-2)*.12
        ),

        sword:activeSword011().name,

        ownedRelics:s.owned.length,

        equippedRelics:s.equipped.length,

        runes:s.runes.length,

        bosses:s.bossKills,

        bossRewards:s.bossRewards,

        mythics:s.mythics,

        activeMythic:s.mythic,

        form:form011,

        cooldown:s.cooldown,

        exhaustion:exhaustion011,

        elementalHazards:elementWarnings011.length,

        chest:castleMode08()?{

            available:rewardReady011(),

            claimed:!!hallData08().reward,

            near:rewardNear08

        }:null
    };
};







/* Arsenal is linked by Reborn */

console.info(

    "%c ABYSS KNIGHT 0.11 — DIVINITY & DAMNATION ",

    "background:#211b39;color:#ffda88;padding:14px"
);

})();