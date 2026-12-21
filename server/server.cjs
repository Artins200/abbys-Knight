(function networkServer014(){

"use strict";

const http=require("node:http");
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");

const {
    WebSocketServer,
    WebSocket
}=require("ws");

const ROOT=path.resolve(__dirname,"..");

const config=JSON.parse(
    fs.readFileSync(
        path.join(ROOT,"config","network.json"),
        "utf8"
    )
);

const PORT=Number(
    process.env.PORT||config.port||8080
);

const HOST=
    process.env.HOST||
    config.host||
    "127.0.0.1";

const rooms=new Map();

const WIDTH=640;
const HEIGHT=360;

const DT=1/60;
const MAX_ROOMS=64;

let ticks=0;

function clamp(n,a,b){
    return Math.max(a,Math.min(b,n));
}

function distance(a,b){
    return Math.hypot(
        a.x-b.x,
        a.y-b.y
    );
}

function send(socket,data){

    if(
        socket.readyState!==WebSocket.OPEN||
        socket.bufferedAmount>262144
    )return;

    socket.send(JSON.stringify(data));
}

function broadcast(room,data){
    for(const socket of room.clients){
        send(socket,data);
    }
}

function notify(socket,message){
    send(socket,{
        t:"notice",
        message
    });
}

function generateCode(){

    const alphabet=
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code;

    do{
        code="";

        for(let i=0;i<6;i++){
            code+=alphabet[
                crypto.randomInt(
                    alphabet.length
                )
            ];
        }
    }while(rooms.has(code));

    return code;
}

function player(id,name){

    return {
        id,
        name,

        x:id===0?165:475,
        y:200,

        hp:10,
        max:10,

        stamina:100,

        angle:id===0?0:Math.PI,

        cd:0,
        dash:0,
        dashCD:0,
        dashX:0,
        dashY:0,

        parry:0,
        parryCD:0,

        inv:0,
        stun:0,
        swing:0,

        score:0,

        input:{
            x:0,
            y:0,
            a:0
        },

        requestAttack:false,
        requestDash:false,
        requestParry:false
    };
}

function makeBoss(wave=1){

    return {
        x:320,
        y:135,

        hp:80+wave*25,
        max:80+wave*25,

        angle:0,
        cd:1.7,

        warn:0,
        tx:0,
        ty:0,

        phase:1,
        hit:0
    };
}

function createRoom(socket,mode){

    if(socket.room)return;

    if(rooms.size>=MAX_ROOMS){
        notify(socket,"Сервер заполнен.");
        return;
    }

    const code=generateCode();

    const room={
        code,
        mode:mode==="coop"?"coop":"pvp",

        clients:[],
        players:[],

        state:"waiting",

        timer:0,
        wave:1,
        boss:null,

        events:[],
        winner:"",
        result:""
    };

    rooms.set(code,room);

    join(socket,room);

    console.log(
        "[ROOM CREATED]",
        code,
        room.mode
    );
}

function join(socket,room){

    if(socket.room)return;

    if(!room||room.clients.length>=2){
        notify(
            socket,
            "Комната не найдена или заполнена."
        );
        return;
    }

    const id=room.clients.length;

    socket.room=room;
    socket.playerId=id;

    room.clients.push(socket);

    room.players.push(
        player(id,socket.playerName)
    );

    send(socket,{
        t:"joined",
        code:room.code,
        id,
        mode:room.mode
    });

    if(room.clients.length===2){

        room.state="countdown";
        room.timer=3;

        if(room.mode==="coop"){
            room.boss=makeBoss();
        }

        broadcast(room,{
            t:"notice",
            message:"Оба рыцаря подключены."
        });
    }

    console.log(
        "[JOIN]",
        room.code,
        socket.playerName
    );
}

function leave(socket){

    const room=socket.room;

    if(!room)return;

    socket.room=null;

    for(const other of room.clients){

        other.room=null;

        if(other!==socket){
            send(other,{
                t:"closed",
                message:
                    "Второй игрок покинул комнату."
            });
        }
    }

    rooms.delete(room.code);

    console.log(
        "[ROOM CLOSED]",
        room.code
    );
}

function effect(room,type,x,y,color){

    if(room.events.length>=40)return;

    room.events.push({
        type,x,y,color
    });
}

function damage(room,target,amount,attacker){

    if(
        target.hp<=0||
        target.inv>0
    )return;

    if(target.parry>0){

        target.stamina=Math.min(
            100,target.stamina+22
        );

        if(attacker&&attacker.id!==undefined){
            attacker.stun=.55;
        }

        effect(
            room,
            "parry",
            target.x,
            target.y,
            "#ffe487"
        );

        return;
    }

    target.hp=Math.max(
        0,target.hp-amount
    );

    target.inv=.43;

    effect(
        room,
        "hit",
        target.x,
        target.y,
        "#ff4969"
    );
}

function attack(room,p){

    if(
        p.cd>0||
        p.dash>0||
        p.stamina<17||
        p.stun>0||
        p.hp<=0||
        p.parry>0
    )return;

    p.stamina-=17;
    p.cd=.38;
    p.swing=.19;

    effect(
        room,
        "slash",
        p.x,
        p.y,
        p.id===0?
            "#74ddff":
            "#ffb46d"
    );

    function reachable(target,radius){

        const d=distance(p,target);

        if(d>radius)return false;

        const a=Math.atan2(
            target.y-p.y,
            target.x-p.x
        );

        return (
            Math.cos(a-p.angle)>.28||
            d<16
        );
    }

    if(room.mode==="pvp"){

        const target=
            room.players[1-p.id];

        if(
            target&&
            reachable(target,52)
        ){
            damage(
                room,target,1,p
            );
        }

    }else if(room.boss){

        const boss=room.boss;

        if(
            boss.hp>0&&
            reachable(boss,64)
        ){

            boss.hp=Math.max(
                0,boss.hp-5
            );

            boss.hit=.1;

            effect(
                room,
                "hit",
                boss.x,
                boss.y,
                "#ffba69"
            );
        }
    }
}

function updatePlayer(room,p,dt){

            if (p.ab015?.jump > 0) {

                p.requestAttack = false;
                p.requestDash = false;
                p.requestParry = false;

                return;
            }

        

    for(const key of [
        "cd",
        "dash",
        "dashCD",
        "parry",
        "parryCD",
        "inv",
        "stun",
        "swing"
    ]){
        p[key]=Math.max(
            0,p[key]-dt
        );
    }

    const wantsAttack=p.requestAttack;
    const wantsDash=p.requestDash;
    const wantsParry=p.requestParry;

    p.requestAttack=false;
    p.requestDash=false;
    p.requestParry=false;

    if(p.hp<=0)return;

    p.stamina=Math.min(
        100,
        p.stamina+dt*22
    );

    if(p.stun>0)return;

    const input=p.input;

    p.angle=input.a;

    let dx=input.x;
    let dy=input.y;

    const length=
        Math.hypot(dx,dy);

    if(length>1){
        dx/=length;
        dy/=length;
    }

    if(
        wantsDash&&
        p.dashCD<=0&&
        p.stamina>=24&&
        p.parry<=0
    ){

        p.stamina-=24;

        p.dash=.16;
        p.dashCD=1.45;
        p.inv=.2;

        p.dashX=length?
            dx:Math.cos(p.angle);

        p.dashY=length?
            dy:Math.sin(p.angle);

        effect(
            room,
            "dash",
            p.x,p.y,
            "#82ceff"
        );
    }

    if(
        wantsParry&&
        p.parryCD<=0&&
        p.stamina>=18&&
        p.dash<=0
    ){

        p.parry=.19;
        p.parryCD=1.1;
        p.stamina-=18;
    }

    if(wantsAttack){
        attack(room,p);
    }

    if(p.dash>0){

        p.x+=p.dashX*395*dt;
        p.y+=p.dashY*395*dt;

    }else{

        const speed=
            p.parry>0?35:122;

        p.x+=dx*speed*dt;
        p.y+=dy*speed*dt;
    }

    p.x=clamp(p.x,38,602);
    p.y=clamp(p.y,72,323);
}

function updateBoss(room,dt){

    const boss=room.boss;

    if(!boss||boss.hp<=0)return;

    const targets=room.players.filter(
        p=>p.hp>0
    );

    if(!targets.length)return;

    targets.sort(
        (a,b)=>
            distance(a,boss)-
            distance(b,boss)
    );

    const target=targets[0];

    const a=Math.atan2(
        target.y-boss.y,
        target.x-boss.x
    );

    boss.angle=a;

    boss.phase=
        boss.hp<boss.max*.5?2:1;

    boss.hit=Math.max(
        0,boss.hit-dt
    );

    if(boss.warn>0){

        boss.warn-=dt;

        if(boss.warn<=0){

            const radius=
                boss.phase===2?69:53;

            for(const p of targets){

                if(
                    Math.hypot(
                        p.x-boss.tx,
                        p.y-boss.ty
                    )<radius
                ){
                    damage(
                        room,p,2,boss
                    );
                }
            }

            effect(
                room,
                "explosion",
                boss.tx,
                boss.ty,
                "#ff583d"
            );

            boss.cd=
                boss.phase===2?
                    1.15:1.75;
        }

        return;
    }

    boss.cd-=dt;

    if(distance(boss,target)>32){

        const speed=
            boss.phase===2?
            67:43;

        boss.x+=Math.cos(a)*speed*dt;
        boss.y+=Math.sin(a)*speed*dt;
    }

    if(boss.cd<=0){

        boss.tx=target.x;
        boss.ty=target.y;

        boss.warn=
            boss.phase===2?
            .65:.95;
    }
}

function resetRound(room){

    room.players=room.players.map(
        previous=>{

            const p=player(
                previous.id,
                previous.name
            );

            p.score=previous.score;

            return p;
        }
    );

    if(room.mode==="coop"){
        room.boss=makeBoss(
            room.wave
        );
    }

    room.state="countdown";
    room.timer=3;
    room.result="";
    room.winner="";
}

function updateRoom(room,dt){

            if (UpdateAbilities015) {
                UpdateAbilities015(room, dt);
            }

        

    if(room.clients.length<2)return;

    if(room.state==="finished")return;

    if(room.state==="countdown"){

        room.timer-=dt;

        if(room.timer<=0){
            room.state="playing";
        }

        return;
    }

    if(room.state==="roundEnd"){

        room.timer-=dt;

        if(room.timer<=0){
            resetRound(room);
        }

        return;
    }

    for(const p of room.players){
        updatePlayer(room,p,dt);
    }

    if(room.mode==="pvp"){

        const alive=room.players.filter(
            p=>p.hp>0
        );

        if(alive.length<2){

            if(alive.length===1){

                alive[0].score++;

                room.winner=alive[0].name;

                room.result=
                    "ПОБЕДИЛ "+room.winner;

                if(alive[0].score>=3){

                    room.state="finished";

                    room.result=
                        "ПОБЕДА В ДУЭЛИ: "+
                        room.winner;

                    return;
                }

            }else{
                room.result="НИЧЬЯ";
            }

            room.state="roundEnd";
            room.timer=2.5;
        }

    }else{

        updateBoss(room,dt);

        if(room.boss?.hp<=0){

            room.result=
                "ПРАВИТЕЛЬ ПОВЕРЖЕН";

            room.wave++;

            room.state="roundEnd";
            room.timer=3;

        }else if(
            room.players.every(
                p=>p.hp<=0
            )
        ){

            room.state="finished";
            room.result="ОБА РЫЦАРЯ ПАЛИ";
        }
    }
}

function snapshot(room){

    broadcast(room,{

        t:"state",

            abilities015:
                SnapshotAbilities015
                    ? SnapshotAbilities015(room)
                    : null,

        

        tick:ticks,

        state:room.state,
        timer:room.timer,

        mode:room.mode,
        wave:room.wave,

        result:room.result,

        players:room.players.map(
            p=>({
                id:p.id,
                name:p.name,

                x:p.x,
                y:p.y,

                hp:p.hp,
                max:p.max,

                stamina:p.stamina,

                angle:p.angle,

                dash:p.dash,
                parry:p.parry,
                stun:p.stun,
                swing:p.swing,
                inv:p.inv,

                score:p.score
            })
        ),

        boss:room.boss,

        events:room.events.splice(0)
    });
}

/* Local browser client for a second test player */

const clientCode=fs.readFileSync(
    path.join(
        ROOT,
        "multiplayer",
        "client",
        "NetworkClient.js"
    ),
    "utf8"
);

const server=http.createServer(
    (req,res)=>{

        if(req.url==="/health"){

            res.writeHead(200,{
                "Content-Type":"application/json"
            });

            res.end(
                JSON.stringify({
                    online:true,
                    version:"014-alpha",
                    rooms:rooms.size
                })
            );

            return;
        }

        if(req.url==="/client.js"){

            res.writeHead(200,{
                "Content-Type":
                    "text/javascript; charset=utf-8"
            });

            res.end(clientCode);
            return;
        }

        if(req.url==="/"){

            res.writeHead(200,{
                "Content-Type":
                    "text/html; charset=utf-8"
            });

            res.end(
                '<!doctype html>'+
                '<html lang="ru">'+
                '<meta charset="utf-8">'+
                '<title>Abyss Knight Network Test</title>'+
                '<body style="background:#080d19">'+
                '<script src="/client.js"></script>'+
                '</body></html>'
            );

            return;
        }

        res.writeHead(404);
        res.end();
    }
);



        let UpdateAbilities015 = null;
        let SnapshotAbilities015 = null;
        
const wss=new WebSocketServer({
    server,
    maxPayload:4096,
    perMessageDeflate:false
});

wss.on("connection",socket=>{

    if(wss.clients.size>150){
        socket.close(1013);
        return;
    }

    socket.playerName="Рыцарь";

    socket.room=null;
    socket.alive=true;
    socket.rate=0;

    socket.on("pong",()=>{
        socket.alive=true;
    });

    socket.on("error",()=>{
        leave(socket);
    });

    socket.on("close",()=>{
        leave(socket);
    });

    socket.on("message",buffer=>{

        socket.rate++;

        if(socket.rate>120){
            socket.close(
                1008,
                "Rate limit"
            );

            return;
        }

        let data;

        try{
            data=JSON.parse(
                buffer.toString()
            );
        }catch{
            return;
        }

        if(
            !data||
            typeof data!=="object"||
            Array.isArray(data)
        )return;

        if(
            data.t==="create"||
            data.t==="join"
        ){

            const name=
                String(data.name||"Рыцарь")
                .replace(
                    /[^\p{L}\p{N} _-]/gu,
                    ""
                )
                .trim()
                .slice(0,18);

            socket.playerName=
                name||"Рыцарь";
        }

        switch(data.t){

            case "create":

                createRoom(
                    socket,
                    data.mode
                );

                break;

            case "join":{

                const code=
                    String(data.code||"")
                    .toUpperCase()
                    .trim();

                join(
                    socket,
                    rooms.get(code)
                );

                break;
            }

            case "leave":

                leave(socket);

                send(socket,{
                    t:"closed",
                    message:"Вы покинули комнату."
                });

                break;

            case "ping":

                send(socket,{
                    t:"pong",
                    time:Number(data.time)||0
                });

                break;

            case "input":{

                const room=socket.room;

                if(
                    !room||
                    room.state!=="playing"
                )return;

                const p=
                    room.players[
                        socket.playerId
                    ];

                if(!p)return;

                p.input.x=clamp(
                    Number(data.x)||0,
                    -1,1
                );

                p.input.y=clamp(
                    Number(data.y)||0,
                    -1,1
                );

                p.input.a=clamp(
                    Number(data.a)||0,
                    -Math.PI,
                    Math.PI
                );

                if(data.attack===true){
                    p.requestAttack=true;
                }

                if(data.dash===true){
                    p.requestDash=true;
                }

                if(data.parry===true){
                    p.requestParry=true;
                }

                break;
            }
        }
    });

    send(socket,{
        t:"hello",
        version:"014-alpha"
    });
});

setInterval(()=>{

    for(const socket of wss.clients){
        socket.rate=0;
    }

},1000);

setInterval(()=>{

    for(const socket of wss.clients){

        if(!socket.alive){
            socket.terminate();
            continue;
        }

        socket.alive=false;
        socket.ping();
    }

},20000);

let last=performance.now();
let accumulator=0;

setInterval(()=>{

    const now=performance.now();

    accumulator+=Math.min(
        .1,
        (now-last)/1000
    );

    last=now;

    while(accumulator>=DT){

        ticks++;

        for(const room of rooms.values()){

            updateRoom(room,DT);

            if(ticks%3===0){
                snapshot(room);
            }
        }

        accumulator-=DT;
    }

},8);

server.on("error",error=>{

    console.error(
        "Server error:",
        error.message
    );

    process.exitCode=1;
});


(function serverAbilities015() {

    "use strict";

    let nextEffectId = 1;

    function getAbilities(p) {

        if (!p.ab015) {

            p.ab015 = {

                waveCD: 0,

                jumpCD: 0,

                rageCD: 0,

                rage: 0,

                jump: 0,

                jumpDuration: .78,

                jumpX: p.x,
                jumpY: p.y,

                originX: p.x,
                originY: p.y,

                requestedWave: false,
                requestedJump: false,
                requestedRage: false
            };
        }

        return p.ab015;
    }

    function getWorld(room) {

        if (!room.abilities015) {

            room.abilities015 = {

                projectiles: [],
                effects: []
            };
        }

        return room.abilities015;
    }

    function effect015(
        room,
        type,
        x,
        y,
        color,
        radius,
        duration
    ) {

        const world = getWorld(room);

        if (world.effects.length >= 60) {
            world.effects.shift();
        }

        world.effects.push({

            id: nextEffectId++,

            type,
            x,
            y,
            color,
            radius,

            life: duration,

            duration
        });
    }

    function clamp015(value, min, max) {

        return Math.max(
            min,
            Math.min(max, value)
        );
    }

    function deal015(
        room,
        attacker,
        target,
        amount
    ) {

        if (target.hp <= 0) return;

        if (room.mode === "coop") {

            target.hp = Math.max(
                0,
                target.hp - amount
            );

            target.hit = .13;

            return;
        }

        if (getAbilities(target).jump > 0) {
            return;
        }

        damage(
            room,
            target,
            amount,
            attacker
        );
    }

    function targets015(room, attacker) {

        if (room.mode === "coop") {

            return room.boss
                ? [room.boss]
                : [];
        }

        return room.players.filter(
            p => p.id !== attacker.id
        );
    }

    function wave015(room, p) {

        const a = getAbilities(p);

        if (
            a.waveCD > 0 ||
            a.jump > 0 ||
            p.stamina < 22 ||
            p.stun > 0 ||
            p.dash > 0 ||
            p.parry > 0 ||
            p.hp <= 0
        ) return;

        a.waveCD = 3.8;

        p.stamina -= 22;

        const angle = p.angle;

        const world = getWorld(room);

        world.projectiles.push({

            id: nextEffectId++,

            owner: p.id,

            x: p.x + Math.cos(angle) * 18,

            y: p.y + Math.sin(angle) * 18,

            vx: Math.cos(angle) * 310,

            vy: Math.sin(angle) * 310,

            angle,

            radius: 11,

            life: 1.6,

            color: p.id === 0
                ? "#68d9ff"
                : "#ff9462"
        });

        effect015(
            room,
            "cast",
            p.x,
            p.y,
            "#b6e7ff",
            29,
            .25
        );
    }

    function jump015(room, p) {

        const a = getAbilities(p);

        if (
            a.jumpCD > 0 ||
            a.jump > 0 ||
            p.stun > 0 ||
            p.dash > 0 ||
            p.parry > 0 ||
            p.stamina < 30 ||
            p.hp <= 0
        ) return;

        p.stamina -= 30;

        a.jumpCD = 8.5;

        a.jump = a.jumpDuration;

        a.originX = p.x;
        a.originY = p.y;

        a.jumpX = clamp015(
            p.x + Math.cos(p.angle) * 125,
            38,
            602
        );

        a.jumpY = clamp015(
            p.y + Math.sin(p.angle) * 125,
            72,
            323
        );

        p.inv = Math.max(
            p.inv,
            a.jumpDuration + .12
        );

        effect015(
            room,
            "takeoff",
            p.x,
            p.y,
            "#edcc8a",
            32,
            .33
        );
    }

    function rage015(room, p) {

        const a = getAbilities(p);

        if (
            a.rageCD > 0 ||
            a.jump > 0 ||
            p.hp <= 0 ||
            p.stun > 0
        ) return;

        a.rage = 5;

        a.rageCD = 30;

        p.stamina = 100;

        a.waveCD = 0;

        effect015(
            room,
            "rage",
            p.x,
            p.y,
            "#ff632e",
            72,
            .62
        );
    }

    function updateAbilities015(room, dt) {

        const world = getWorld(room);

        if (room.state !== "playing") {

            world.projectiles.length = 0;
            world.effects.length = 0;

            return;
        }

        for (const p of room.players) {

            const a = getAbilities(p);

            a.waveCD = Math.max(
                0,
                a.waveCD - dt
            );

            a.jumpCD = Math.max(
                0,
                a.jumpCD - dt
            );

            a.rageCD = Math.max(
                0,
                a.rageCD - dt
            );

            a.rage = Math.max(
                0,
                a.rage - dt
            );

            if (p.hp <= 0) {

                a.jump = 0;

                a.requestedWave = false;
                a.requestedJump = false;
                a.requestedRage = false;

                continue;
            }

            if (a.requestedRage) {
                rage015(room, p);
            }

            if (a.requestedJump) {
                jump015(room, p);
            }

            if (a.requestedWave) {
                wave015(room, p);
            }

            a.requestedWave = false;
            a.requestedJump = false;
            a.requestedRage = false;

            if (a.rage > 0) {

                p.stamina = Math.min(
                    100,
                    p.stamina + dt * 22
                );

                p.cd = Math.max(
                    0,
                    p.cd - dt * .5
                );
            }

            if (a.jump > 0) {

                a.jump = Math.max(
                    0,
                    a.jump - dt
                );

                const progress =
                    1 - a.jump / a.jumpDuration;

                p.x = a.originX +
                    (a.jumpX - a.originX) *
                    progress;

                p.y = a.originY +
                    (a.jumpY - a.originY) *
                    progress;

                p.requestAttack = false;
                p.requestDash = false;
                p.requestParry = false;

                p.inv = Math.max(
                    p.inv,
                    .14
                );

                if (a.jump <= 0) {

                    p.x = a.jumpX;
                    p.y = a.jumpY;

                    effect015(
                        room,
                        "impact",
                        p.x,
                        p.y,
                        "#ffe0a0",
                        59,
                        .56
                    );

                    for (
                        const target of
                        targets015(room, p)
                    ) {

                        if (
                            Math.hypot(
                                target.x - p.x,
                                target.y - p.y
                            ) <= 59
                        ) {

                            deal015(
                                room,

                                p,

                                target,

                                room.mode === "coop"
                                    ? 17
                                    : 2
                            );
                        }
                    }
                }
            }
        }

        for (const shot of world.projectiles) {

            shot.life -= dt;

            shot.x += shot.vx * dt;
            shot.y += shot.vy * dt;

            const owner = room.players.find(
                p => p.id === shot.owner
            );

            if (!owner || owner.hp <= 0) {

                shot.life = 0;
                continue;
            }

            if (
                shot.x < 30 ||
                shot.x > 610 ||
                shot.y < 60 ||
                shot.y > 332
            ) {

                shot.life = 0;

                effect015(
                    room,
                    "spark",
                    shot.x,
                    shot.y,
                    shot.color,
                    21,
                    .26
                );

                continue;
            }

            for (
                const target of
                targets015(room, owner)
            ) {

                if (target.hp <= 0) continue;

                if (
                    room.mode !== "coop" &&
                    getAbilities(target).jump > 0
                ) continue;

                const radius =
                    room.mode === "coop"
                        ? 31
                        : 20;

                if (
                    Math.hypot(
                        target.x - shot.x,
                        target.y - shot.y
                    ) < radius
                ) {

                    deal015(
                        room,

                        owner,

                        target,

                        room.mode === "coop"
                            ? 10
                            : 2
                    );

                    shot.life = 0;

                    effect015(
                        room,
                        "spark",
                        shot.x,
                        shot.y,
                        shot.color,
                        34,
                        .34
                    );

                    break;
                }
            }
        }

        world.projectiles =
            world.projectiles.filter(
                shot => shot.life > 0
            );

        for (const effect of world.effects) {

            effect.life -= dt;
        }

        world.effects = world.effects.filter(
            effect => effect.life > 0
        );
    }

    function snapshot015(room) {

        const world = getWorld(room);

        return {

            players: room.players.map(p => {

                const a = getAbilities(p);

                return {

                    id: p.id,

                    waveCD: a.waveCD,

                    jumpCD: a.jumpCD,

                    rageCD: a.rageCD,

                    rage: a.rage,

                    jump: a.jump,

                    jumpDuration: a.jumpDuration,

                    jumpX: a.jumpX,

                    jumpY: a.jumpY
                };
            }),

            projectiles: world.projectiles,

            effects: world.effects
        };
    }

    wss.on("connection", socket => {

        let lastAbility015 = 0;

        socket.on("message", raw => {

            try {

                const packet = JSON.parse(
                    raw.toString()
                );

                if (packet.t !== "ability015") {
                    return;
                }

                const now = Date.now();

                if (now - lastAbility015 < 55) {
                    return;
                }

                lastAbility015 = now;

                const room = socket.room;

                if (
                    !room ||
                    room.state !== "playing"
                ) return;

                const p = room.players.find(
                    player =>
                        player.id === socket.playerId
                );

                if (!p || p.hp <= 0) return;

                const a = getAbilities(p);

                switch (packet.ability) {

                    case "wave":
                        a.requestedWave = true;
                        break;

                    case "jump":
                        a.requestedJump = true;
                        break;

                    case "rage":
                        a.requestedRage = true;
                        break;
                }

            } catch {}
        });
    });

    UpdateAbilities015 = updateAbilities015;

    SnapshotAbilities015 = snapshot015;

    console.log(
        "[ARTSBACK] Server abilities 0.15 ready."
    );
})();


        server.on("error", error => {

            console.error(
                "[ARTSBACK SERVER]",
                error.message
            );
        });

        
server.listen(PORT,HOST,()=>{

    console.log("");
    console.log("==================================");
    console.log("     ARTSBACK NETWORK SERVER");
    console.log("      BOUND BY BLOOD 0.14");
    console.log("==================================");
    console.log("");

    console.log("Host:",HOST);
    console.log("Port:",PORT);

    console.log("Simulation: 60 Hz");
    console.log("Snapshots: 20 Hz");

    console.log("");
    console.log(
        "Test client: http://127.0.0.1:"+PORT
    );
    console.log("");
    console.log("Waiting for players...");
});

})();
