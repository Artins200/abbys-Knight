/* ============================================================
   ARTSBACK ENGINE II — LEVEL SELECT
   ------------------------------------------------------------------
   Главное меню → «ВЫБОР УРОВНЯ»: любая земля, любой босс и каждая
   часть финала отдельно. Это проверочный заход: рыцарь получает
   лучшее снаряжение в игре, а поход, золото и летопись игрока
   не меняются — ни при победе, ни при гибели.
   ============================================================ */
;(function levelSelect027(){

"use strict";

const TYPE = "level";
const LANDS = [
    ["ЗЕМЛИ ПАВШИХ", "Слепой Регент", "#d8a24a"],
    ["ШЕПЧУЩАЯ ЧАЩА", "Матерь Гнили", "#7fd06a"],
    ["ДОЛИНА ПЕПЛА", "Палач Пепла", "#ff7a3c"],
    ["БЕЛЫЕ ВЕРШИНЫ", "Королева Инея", "#7fd8ff"],
    ["ПОСЛЕДНЯЯ ГРАНИЦА", "Пожиратель Звёзд", "#c88aff"]
];

const FINALE = [
    ["castle", "Гибель замка", "сцена: крылья и прощание со спутником"],
    ["battle", "Бой на крыльях", "истинный облик Пожирателя"],
    ["duel", "Последняя схватка", "интерактивная катсцена ~3 минуты"],
    ["home", "Возвращение", "кузнец, выбор и две концовки"]
];

const L = {on:false, version:"0.28", go, menu:open};
let keep = null;
let queued = null;

/* ---------- летопись игрока в проверочном заходе не трогаем ---------- */

const saveBefore = save;

save = function(){
    if(runType === TYPE && !home07)return undefined;

    return saveBefore.apply(this, arguments);
};

function restore(){
    if(!keep)return;

    try{
        const old = JSON.parse(keep);

        for(const k of Object.keys(meta))if(!(k in old))delete meta[k];
        Object.assign(meta, old);
    }catch(error){}

    keep = null;
    L.on = false;
    runType = "normal";
}

/* закрыли окно посреди проверочного захода: на диск уходит настоящая летопись */
window.addEventListener("beforeunload", () => {
    if(!keep)return;

    restore();
    saveBefore();
});

/* ---------- лучшее снаряжение в игре ---------- */

const BEST = {
    hearts:16, level:20, weapon:12,
    sword:5,                              /* Чёрное солнце */
    /* осколок титана, глаз палача, челюсть Бездны, око слепого короля,
       зрачок бесконечности, раскалённая цепь */
    relics:[16, 23, 5, 36, 40, 38],
    /* по руне на каждый удар связки: повтор, раскол брони, клеймо, повтор, раскол */
    runes:[7, 21, 29, 43, 57],
    tech:[4, 5, 5, 3, 2],                 /* Тяжесть, Эхо, Разрыв, Сокрушение, Казнь */
    items:[1, 2, 5, 6, 7, 9]              /* в том числе костяное яйцо и вторая пружина */
};

function equip(){
    player.maxBase = BEST.hearts;
    player.maxBonusApplied = 0;
    player.max = BEST.hearts;
    player.hp = player.max;
    player.rage = 100;
    player.level = BEST.level;
    player.dashCharges = 2;
    weaponLevel = BEST.weapon;
    currentGold = 0;
    meta.stats = [12, 10, 10, 8];
    held = BEST.items.slice();
    learned = Array.from({length:30}, (_, i) => i);
    equipped = BEST.tech.slice();

    try{
        const st = state011();

        st.swords = [0, 1, 2, 3, 4, 5];
        st.sword = BEST.sword;
        st.owned = Array.from({length:41}, (_, i) => i);
        st.equipped = BEST.relics.slice();
        st.runes = Array.from({length:60}, (_, i) => i);
        st.activeRunes = BEST.runes.slice();
        st.gear = st.gear.map(() => 5);
        st.maximumBonus = 0;
        if(Array.isArray(st.mythics) && !st.mythics.length)st.mythics.push(1, 0);
        recalcMaximum011();
        player.hp = player.max;
    }catch(error){
        console.error("[LEVELS 0.28]", error);
    }

    stamina011 = 100;
}

function go(kind, r){
    r = Math.max(0, Math.min(4, Number(r) || 0));

    if(transition07)return;

    if(!keep)keep = JSON.stringify(meta);

    const scene = FINALE.find(v => v[0] === kind);

    travel07(() => {
        L.on = true;
        initialize07(TYPE);
        bosses07 = Array.from({length:r}, (_, i) => i);
        equip();

        if(kind === "road"){
            loadMap07(r, false, {x:115, y:410});
            checkpoint07 = {region:r, inside:false, map:"outside" + r, id:"start", x:115, y:410};
        }else{
            region07 = r;
            loadMap07(r, true, {hall08:bossHall08()});
            checkpoint07 = {region:r, inside:true, hall08:bossHall08()};
            if(scene)enemies = [];
        }

        equip();
        /* первый экран не должен начинаться ударом в лицо */
        player.inv = 1;
        if(scene)queued = kind;
    }, scene ? scene[1].toUpperCase() : LANDS[r][0]);
}

/* сцена финала начинается, когда переход уже закончился */
const updateBefore = update;

update = function(){
    if(queued && mode === "play" && !transition07){
        const kind = queued, F = window.ArtsBackFinale;

        queued = null;

        if(F && F[kind]){
            F[kind]();

            return undefined;
        }
    }

    return updateBefore.apply(this, arguments);
};

/* ---------- меню ---------- */

const STYLE = `
<style>
.lv027{display:grid;gap:6px;margin:0 0 10px;max-width:760px}
.lv027 .row27{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:5px 10px;background:#10152c;border:2px solid #2d3a63;border-left:5px solid var(--c)}
.lv027 b{display:block;color:var(--c);letter-spacing:1px;font-size:14px}
.lv027 small{display:block;color:#b8c4e6;font-size:13px;margin-top:1px}
.lv027 button{margin:0;min-width:108px;padding:8px 12px;font-size:13px}
.lv027.fin{grid-template-columns:repeat(auto-fit,minmax(168px,1fr))}
.lv027.fin button{text-align:left;padding:7px 10px;min-width:0;white-space:normal;line-height:1.3}
.lv027.fin button small{color:#c4b6e8}
.note27{color:#b8c4e6;font-size:13px;margin:0 0 8px;max-width:760px;line-height:1.4}
.h27{color:#ffe2a0;font-size:14px;letter-spacing:2px;margin:4px 0 6px}
</style>`;

function open(){
    menu("ВЫБОР УРОВНЯ", STYLE + `
        <p class="note27">Проверочный заход с лучшим снаряжением: Чёрное солнце, все руны и реликвии, 20-й уровень. R — ярость, потом ещё R — реликвия. Твой поход и золото не меняются.</p>
        <div class="lv027">
            ${LANDS.map(([land, boss, col], i) => `
                <div class="row27" style="--c:${col}">
                    <div><b>${i + 1}. ${land}</b><small>${boss}</small></div>
                    <button onclick="ArtsBackLevels.go('road',${i})">ДОРОГА</button>
                    <button class="primary" onclick="ArtsBackLevels.go('boss',${i})">БОСС</button>
                </div>`).join("")}
        </div>
        <div class="h27">ФИНАЛ ПО ЧАСТЯМ</div>
        <div class="lv027 fin">
            ${FINALE.map(([id, name, note]) => `<button onclick="ArtsBackLevels.go('${id}',4)">${name}<small>${note}</small></button>`).join("")}
        </div>
        <button onclick="mainMenu()">← НАЗАД</button>
    `, "levels027");
}

/* Проверочный заход не должен оставить свои Stats/Sнаряжение в обычном походе.
   Восстанавливаем снимок до любой нормальной, ежедневной или тренировочной загрузки. */
const initializeBeforeLevels = initialize07;

initialize07 = function(type, ...args){
    if(type !== TYPE && keep)restore();

    return initializeBeforeLevels.call(this, type, ...args);
};

const mainBefore = mainMenu;

mainMenu = function(){
    restore();

    const result = mainBefore.apply(this, arguments);
    const nav = document.querySelector(".navigation06");

    if(nav && !nav.querySelector("#levels027")){
        const b = document.createElement("button");

        b.id = "levels027";
        b.textContent = "ВЫБОР УРОВНЯ";
        b.onclick = open;

        /* сразу после кнопок похода */
        const plays = Array.from(nav.querySelectorAll("button")).filter(v =>
            /start\('normal'\)|continueCampaign/.test(v.getAttribute("onclick") || "") || v.id === "artsback-native-network-0141");
        const last = plays[plays.length - 1];

        if(last)last.after(b);
        else nav.appendChild(b);
    }

    return result;
};

window.ArtsBackLevels = L;

try{
    if(home07 && document.querySelector(".navigation06"))mainMenu();
}catch(error){}

console.info("[LEVELS 0.28] выбор уровня");

})();
