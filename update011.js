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

    const wanted=

        Number(has011(7))+

        Number(has011(28))+

        Math.floor(s.gear[1]/2);

    const difference=wanted-(s.maximumBonus||0);

    if(!difference)return;

    player.max=Math.max(

        1,

        player.max+difference
    );

    /*
       Экипировка не лечит бесплатно
       при повторном снятии и надевании.
    */

    player.hp=Math.min(player.hp,player.max);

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






/* ARTSBACK_012_BEGIN */
;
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
/* ARTSBACK_012_END */
console.info(

    "%c ABYSS KNIGHT 0.11 — DIVINITY & DAMNATION ",

    "background:#211b39;color:#ffda88;padding:14px"
);

})();