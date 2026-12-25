(function networkClient014(){

"use strict";

function boot(){

    if(window.__AB_NETWORK_014)return;

    window.__AB_NETWORK_014=true;

    const embedded=Boolean(
        document.getElementById("game")
    );

    const portal=document.createElement(
        "div"
    );

    portal.id="artsback-network-014";

    document.body.appendChild(portal);

    const root=portal.attachShadow({
        mode:"open"
    });

    root.innerHTML=`

<style>

:host{
    all:initial;
    font-family:Consolas,monospace;
    color:#e1e8f0;
}

*{
    box-sizing:border-box;
}

[hidden]{
    display:none !important;
}

#entry{
    position:fixed;
    right:24px;
    bottom:25px;
    z-index:8000;

    padding:13px 24px;

    background:
        linear-gradient(
            120deg,
            #3d2030,
            #181a2c
        );

    border:1px solid #c69b65;
    color:#ffe1a1;

    font: bold 15px Consolas;

    letter-spacing:1px;
    cursor:pointer;

    box-shadow:
        0 0 25px #bf324326;
}

#entry:hover{
    background:#582d3b;
}

#screen{
    position:fixed;
    inset:0;
    z-index:1000000;

    background:
        radial-gradient(
            ellipse at 50% 20%,
            #28203b,
            #101423 55%,
            #070a13
        );

    display:flex;

    align-items:center;
    justify-content:center;

    overflow:auto;
}

#lobby{
    width:min(680px,94vw);
    max-height:95vh;
    overflow:auto;

    padding:30px;

    border:1px solid #99734f;

    background:
        linear-gradient(
            145deg,
            #1a2033,
            #0d1322
        );

    box-shadow:
        0 0 0 5px #090d18,
        0 0 0 6px #4a372c,
        0 35px 100px #000b;
}

h1{
    margin:0;
    color:#efc184;

    font-size:31px;
    text-align:center;
    letter-spacing:3px;
}

.sub{
    color:#9d8ca9;
    text-align:center;
    font-size:12px;
    margin:12px 0 25px;
    letter-spacing:3px;
}

label{
    display:block;
    color:#9babc3;
    font-size:12px;
    margin:12px 0 6px;
}

input{
    width:100%;
    padding:13px;

    border:1px solid #43506a;

    background:#0b1120;
    color:#d7e7fa;

    font:15px Consolas;
    outline:none;
}

input:focus{
    border-color:#d7ac6d;
}

.row{
    display:flex;
    gap:12px;
    margin-top:15px;
}

button{
    flex:1;

    padding:14px;
    border:1px solid #5d5460;

    color:#eadcc8;
    background:#222b40;

    font:bold 14px Consolas;

    cursor:pointer;
}

button:hover{
    border-color:#edbe77;
    background:#34405d;
}

.red{
    background:#482230;
    border-color:#9d4352;
}

.gold{
    background:#473723;
    border-color:#9e7a44;
}

#message{
    color:#f2bb83;
    min-height:22px;
    margin-top:20px;
    text-align:center;
}

#roomInfo{
    text-align:center;
    font-size:20px;
    color:#ffe5ab;
    margin-top:20px;
}

#arena{
    width:100%;
    height:100%;

    display:flex;
    align-items:center;
    justify-content:center;
    background:#060913;
}

canvas{
    width:min(100vw,177.7778vh);
    height:auto;
    aspect-ratio:16/9;

    image-rendering:pixelated;
    cursor:crosshair;
}

#leave{
    position:fixed;
    right:14px;
    top:14px;

    padding:8px 12px;
    font-size:12px;

    opacity:.75;
}

.help{
    margin-top:18px;
    color:#8092af;
    font-size:12px;
    line-height:1.7;
}

</style>

<button id="entry" hidden>
    СЕТЕВАЯ ИГРА · F7
</button>

<div id="screen" hidden>

    <div id="lobby">

        <h1>КРОВАВАЯ КЛЯТВА</h1>

        <div class="sub">
            BOUND BY BLOOD
        </div>

        <label>ИМЯ РЫЦАРЯ</label>

        <input
            id="name"
            maxlength="18"
            value="Рыцарь"
        >

        <label>АДРЕС СЕРВЕРА</label>

        <input
            id="address"
            value="ws://127.0.0.1:8080"
        >

        <div class="row">

            <button id="coop" class="gold">
                СОЗДАТЬ КООП
            </button>

            <button id="pvp" class="red">
                СОЗДАТЬ ДУЭЛЬ
            </button>

        </div>

        <label>КОД КОМНАТЫ</label>

        <input
            id="code"
            maxlength="6"
            placeholder="ABC123"
        >

        <div class="row">

            <button id="join">
                ПРИСОЕДИНИТЬСЯ
            </button>

            <button id="back">
                НАЗАД
            </button>

        </div>

        <div id="roomInfo"></div>
        <div id="message"></div>

        <div class="help">
            WASD — движение · ЛКМ — меч<br>
            Q — рывок · SHIFT — парирование<br>
            ESC — покинуть сетевой режим<br>
            Сетевая альфа · 2 игрока
        </div>

    </div>

    <div id="arena" hidden>

        <canvas
            id="battle"
            width="640"
            height="360"
        ></canvas>

        <button id="leave">
            ВЫЙТИ
        </button>

    </div>

</div>
`;

    const $=id=>root.getElementById(id);

    const screen=$("screen");
    const canvas=$("battle");

    const c=canvas.getContext("2d");

    c.imageSmoothingEnabled=false;

    let socket=null;

    let online=false;
    let roomCode="";
    let myId=-1;

    let state=null;
    let ping=0;

    let mouseX=320;
    let mouseY=180;

    let attack=false;
    let dash=false;
    let parry=false;

    const keys=new Set();
    const drawn=new Map();
    const effects=[];

    if(!embedded){

        $("address").value=
            (location.protocol==="https:"?
                "wss://":"ws://")+
            location.host;
    }

    function mainVisible(){

        if(!embedded)return true;

        const element=
            document.querySelector(
                ".navigation06"
            )||
            document.querySelector(
                ".version06"
            );

        return Boolean(
            element&&
            element.getClientRects().length
        );
    }

    function open(){

        if(embedded&&!mainVisible())return;

        online=true;
        screen.hidden=false;
        $("entry").hidden=true;
    }

    function resetInput(){

        keys.clear();

        attack=false;
        dash=false;
        parry=false;
    }

    function lobby(message=""){

        state=null;
        roomCode="";

        drawn.clear();
        effects.length=0;

        resetInput();

        $("lobby").hidden=false;
        $("arena").hidden=true;

        $("roomInfo").textContent="";
        $("message").textContent=message;
    }

    function leave(){

        if(socket){

            const old=socket;

            socket=null;

            old.onclose=null;
            old.onmessage=null;

            old.close();
        }

        lobby();

        if(embedded){
            online=false;
            screen.hidden=true;
        }
    }

    function send(data){

        if(
            socket&&
            socket.readyState===WebSocket.OPEN
        ){
            socket.send(
                JSON.stringify(data)
            );
        }
    }

    function connect(action){

        if(socket){

            socket.onclose=null;
            socket.onmessage=null;

            socket.close();
            socket=null;
        }

        lobby("Подключение...");

        try{

            const address=new URL(
                $("address").value.trim()
            );

            if(
                address.protocol!=="ws:"&&
                address.protocol!=="wss:"
            ){
                throw new Error(
                    "Используй ws:// или wss://"
                );
            }

            const current=new WebSocket(
                address.href
            );

            socket=current;

            current.onopen=()=>{

                send({
                    ...action,

                    name:
                        $("name").value.trim()||
                        "Рыцарь"
                });
            };

            current.onmessage=event=>{

                if(socket!==current)return;

                let data;

                try{
                    data=JSON.parse(
                        event.data
                    );
                }catch{
                    return;
                }

                if(data.t==="notice"){

                    $("message").textContent=
                        data.message;
                }

                if(data.t==="joined"){

                    roomCode=data.code;
                    myId=data.id;

                    $("roomInfo").textContent=
                        "КОД МИРА: "+roomCode;

                    $("message").textContent=
                        "Ожидание второго рыцаря...";
                }

                if(data.t==="state"){

                    state=data;

                    if(data.state!=="waiting"){

                        $("arena").hidden=false;
                        $("lobby").hidden=true;
                    }

                    for(const effect of data.events||[]){
                        spawnEffect(effect);
                    }
                }

                if(data.t==="pong"){

                    ping=Math.round(
                        performance.now()-
                        data.time
                    );
                }

                if(data.t==="closed"){
                    lobby(data.message);
                }
            };

            current.onclose=()=>{

                if(socket!==current)return;

                socket=null;

                lobby(
                    "Соединение с сервером закрыто."
                );
            };

            current.onerror=()=>{

                $("message").textContent=
                    "Сервер недоступен.";
            };

        }catch(error){

            $("message").textContent=
                error.message;
        }
    }

    $("entry").onclick=open;

    $("back").onclick=leave;
    $("leave").onclick=leave;

    $("pvp").onclick=()=>connect({
        t:"create",
        mode:"pvp"
    });

    $("coop").onclick=()=>connect({
        t:"create",
        mode:"coop"
    });

    $("join").onclick=()=>connect({
        t:"join",
        code:$("code").value
            .trim()
            .toUpperCase()
    });

    window.addEventListener(
        "keydown",
        event=>{

                if (
                    online &&
                    state?.state === "playing" &&
                    !event.repeat &&
                    (
                        event.code === "Space" ||
                        event.code === "KeyR"
                    )
                ) {

                    event.preventDefault();

                    if (
                        socket?.readyState ===
                        WebSocket.OPEN
                    ) {

                        socket.send(JSON.stringify({

                            t: "ability015",

                            ability:
                                event.code === "Space"
                                    ? "jump"
                                    : "rage"
                        }));
                    }

                    event.stopImmediatePropagation();

                    return;
                }

            

            if(
                event.code==="F7"&&
                !online&&
                mainVisible()
            ){

                event.preventDefault();
                event.stopImmediatePropagation();

                open();
                return;
            }

            if(!online)return;

            if(event.code==="Escape"){

                event.preventDefault();
                event.stopImmediatePropagation();

                leave();
                return;
            }

            if(
                event.composedPath().some(
                    e=>e?.tagName==="INPUT"
                )
            )return;

            event.stopImmediatePropagation();

            if(event.repeat)return;

            keys.add(event.code);

            if(event.code==="KeyQ"){
                dash=true;
            }

            if(
                event.code==="ShiftLeft"||
                event.code==="ShiftRight"
            ){
                parry=true;
            }
        },
        true
    );

    window.addEventListener(
        "keyup",
        event=>{

            if(!online)return;

            keys.delete(event.code);
        },
        true
    );

    window.addEventListener(
        "blur",
        resetInput
    );

    canvas.addEventListener(
        "mousemove",
        event=>{

            const rect=
                canvas.getBoundingClientRect();

            mouseX=
                (event.clientX-rect.left)*
                640/rect.width;

            mouseY=
                (event.clientY-rect.top)*
                360/rect.height;
        }
    );

    canvas.addEventListener(
        "mousedown",
        event=>{

            if(event.button===0){
                attack=true;
            }
        }
    );

    canvas.addEventListener(
        "contextmenu",
        event=>event.preventDefault()
    );

    setInterval(()=>{

        if(!online&&embedded){
            $("entry").hidden=!mainVisible();
        }

    },350);

    setInterval(()=>{

        if(
            !online||
            state?.state!=="playing"
        )return;

        const me=state.players.find(
            p=>p.id===myId
        );

        if(!me)return;

        const x=
            Number(keys.has("KeyD"))-
            Number(keys.has("KeyA"));

        const y=
            Number(keys.has("KeyS"))-
            Number(keys.has("KeyW"));

        send({
            t:"input",

            x,y,

            a:Math.atan2(
                mouseY-me.y,
                mouseX-me.x
            ),

            attack,
            dash,
            parry
        });

        attack=false;
        dash=false;
        parry=false;

    },1000/30);

    setInterval(()=>{

        if(online){
            send({
                t:"ping",
                time:performance.now()
            });
        }

    },1000);

/* =====================================================
   PIXEL ART NETWORK RENDERER
===================================================== */

    function box(x,y,w,h,col){

        c.fillStyle=col;

        c.fillRect(
            Math.round(x),
            Math.round(y),
            Math.round(w),
            Math.round(h)
        );
    }

    function text(
        value,x,y,
        color="#ffffff",
        size=9,
        align="center"
    ){

        c.font="bold "+size+"px monospace";
        c.textAlign=align;
        c.textBaseline="middle";

        c.fillStyle="#090c18";

        c.fillText(
            value,x+1,y+1
        );

        c.fillStyle=color;

        c.fillText(
            value,x,y
        );
    }

    function glow(x,y,r,col,alpha){

        c.save();

        c.globalAlpha=alpha;

        c.globalCompositeOperation=
            "lighter";

        const g=c.createRadialGradient(
            x,y,0,x,y,r
        );

        g.addColorStop(0,col);
        g.addColorStop(1,col+"00");

        c.fillStyle=g;

        c.fillRect(
            x-r,y-r,r*2,r*2
        );

        c.restore();
    }

    function ring(x,y,r,col,width=1){

        c.strokeStyle=col;
        c.lineWidth=width;

        c.beginPath();

        c.arc(
            x,y,r,
            0,Math.PI*2
        );

        c.stroke();
    }

    function spawnEffect(effect){

        const amount=
            effect.type==="explosion"?
            48:
            effect.type==="parry"?
            30:12;

        for(let i=0;i<amount;i++){

            const a=Math.random()*Math.PI*2;

            const speed=
                20+Math.random()*115;

            effects.push({

                x:effect.x,
                y:effect.y-8,

                vx:Math.cos(a)*speed,
                vy:Math.sin(a)*speed,

                color:effect.color,

                life:.25+Math.random()*.35,

                size:Math.random()*2+1
            });
        }

        while(effects.length>400){
            effects.shift();
        }
    }

    const floor=document.createElement(
        "canvas"
    );

    floor.width=640;
    floor.height=360;

    const f=floor.getContext("2d");

    function tile(x,y,w,h,col){

        f.fillStyle=col;
        f.fillRect(x,y,w,h);
    }

    tile(0,0,640,360,"#111321");

    let randomSeed=4705;

    function rand(){

        randomSeed=
            (
                Math.imul(
                    randomSeed,1664525
                )+
                1013904223
            )>>>0;

        return randomSeed/4294967296;
    }

    const colors=[
        "#30364c",
        "#343951",
        "#363c55",
        "#2c334a",
        "#394057"
    ];

    for(let j=0;j<18;j++){

        for(let i=0;i<22;i++){

            const x=
                i*32-(j%2)*16;

            const y=j*21;

            const col=colors[
                Math.floor(rand()*colors.length)
            ];

            tile(x,y,31,20,col);

            tile(
                x,y,31,1,
                "#484d66"
            );

            for(let k=0;k<5;k++){

                tile(
                    x+Math.floor(rand()*29),
                    y+Math.floor(rand()*18),
                    2,1,
                    "#292f44"
                );
            }
        }
    }

    for(let j=0;j<4;j++){

        for(let i=0;i<18;i++){

            const x=i*40-(j%2)*20;

            tile(
                x,j*13,
                39,12,
                j%2?
                "#313449":
                "#3d425c"
            );

            tile(
                x,j*13,
                39,2,
                "#535875"
            );
        }
    }

    for(const x of [0,610]){

        tile(x,0,30,360,"#181e32");

        for(let y=0;y<360;y+=22){

            tile(
                x+2,y,
                26,20,
                "#353b53"
            );

            tile(
                x+3,y,
                24,2,
                "#505b78"
            );
        }
    }

    for(let x=0;x<640;x+=32){

        tile(
            x,333,
            31,27,
            "#252b42"
        );

        tile(
            x,333,
            31,4,
            "#525c78"
        );
    }

    tile(
        264,53,
        112,280,
        "#512437"
    );

    for(const x of [266,372]){

        tile(
            x,53,
            3,280,
            "#987044"
        );
    }

    for(let y=70;y<330;y+=20){

        for(const x of [271,365]){

            tile(
                x,y,
                3,3,
                "#b08b54"
            );
        }
    }

    for(const x of [68,168,464,564]){

        tile(
            x-13,4,
            26,52,
            "#25223b"
        );

        tile(
            x-10,6,
            20,46,
            "#793044"
        );

        tile(
            x-2,17,
            4,24,
            "#c59659"
        );

        tile(
            x-7,23,
            14,4,
            "#c59659"
        );
    }

    function environment(t){

        c.drawImage(floor,0,0);

        for(const x of [45,220,420,595]){

            const flicker=
                Math.sin(t*8+x)*2;

            glow(
                x,47,47+flicker,
                "#ff8b3d",.36
            );

            box(
                x-3,39,
                6,15,
                "#382632"
            );

            box(
                x-3,35,
                6,8,
                "#ed5a25"
            );

            box(
                x-2,31+flicker,
                4,9,
                "#ff9a3c"
            );

            box(
                x-1,32+flicker,
                2,6,
                "#ffe594"
            );
        }

        for(let i=0;i<40;i++){

            const x=
                (i*107+Math.sin(t+i)*8)%640;

            const y=
                330-
                ((i*53+t*9)%280);

            box(
                x,y,
                1,1,
                "#c6a174"
            );
        }
    }

    function knight(p,x,y,t){

            y -= window.ArtsBackAbilities015
                ?.height(p.id) || 0;

        

        /* ORIGINAL_KNIGHT_0141 */

        if(
            embedded&&
            p.hp>0&&
            window.ArtsBackRenderBridge0141
        ){

            const oldPosition=
                knight.positions0141||
                (knight.positions0141=new Map());

            const previous=
                oldPosition.get(p.id);

            const moving=Boolean(
                previous&&
                Math.hypot(
                    previous.x-x,
                    previous.y-y
                )>.08
            );

            oldPosition.set(
                p.id,{x,y}
            );

            c.save();

            c.fillStyle="#07091691";

            c.beginPath();

            c.ellipse(
                x,y,
                12,4,
                0,0,
                Math.PI*2
            );

            c.fill();

            c.restore();

            const painted=
                window.ArtsBackRenderBridge0141
                .knight(
                    c,p,x,y,t,moving
                );

            if(painted){

                const playerColor=
                    p.id===0?
                    "#75dfff":
                    "#ff996d";

                if(p.parry>0){

                    ring(
                        x,y-16,
                        23,
                        "#ffdb82",1.8
                    );

                    glow(
                        x,y-16,
                        32,
                        "#ffdf78",.4
                    );
                }

                if(p.swing>0){

                    c.save();

                    c.translate(
                        x,y-12
                    );

                    c.rotate(
                        p.angle
                    );

                    c.globalAlpha=
                        Math.min(
                            1,
                            p.swing/.15
                        );

                    for(let j=0;j<4;j++){

                        c.strokeStyle=
                            j===0?
                            "#fff8d6":
                            playerColor;

                        c.lineWidth=
                            1+j*.5;

                        c.beginPath();

                        c.arc(
                            0,0,
                            35+j*2,
                            -.91,
                            .91
                        );

                        c.stroke();

                        c.globalAlpha*=.63;
                    }

                    c.restore();
                }

                if(p.stun>0){

                    text(
                        "✦",
                        x,y-56,
                        "#ffdf7a",11
                    );
                }

                text(
                    p.name,

                    x,y-57,

                    p.id===myId?
                        "#fff2b1":
                        playerColor,

                    8
                );

                box(
                    x-17,
                    y-51,

                    34,3,
                    "#11172a"
                );

                box(
                    x-17,
                    y-51,

                    34*p.hp/p.max,

                    3,
                    playerColor
                );

                return;
            }
        }

        

        const color=
            p.id===0?
            "#40c8ed":
            "#ed7549";

        const dark=
            p.id===0?
            "#205071":
            "#772f39";

        const light=
            p.id===0?
            "#b2f4ff":
            "#ffde94";

        c.save();

        c.translate(
            Math.round(x),
            Math.round(y)
        );

        c.fillStyle="#0a0d19a0";

        c.beginPath();

        c.ellipse(
            0,1,12,4,
            0,0,Math.PI*2
        );

        c.fill();

        if(p.hp<=0){

            box(-10,-5,20,5,"#59647c");
            box(5,-9,8,7,"#9aabc3");

            c.restore();

            text(
                "ПАЛ",
                x,y-17,
                "#e78d92",8
            );

            return;
        }

        if(p.inv>0){
            c.globalAlpha=.65;
        }

        if(p.dash>0){

            glow(
                0,-10,24,
                color,.6
            );
        }

        const bob=Math.round(
            Math.sin(t*4+p.id)
        );

        c.translate(0,bob);

        for(let i=0;i<5;i++){

            box(
                -8+Math.sin(t*5+i)*2,
                -23+i*4,
                14,
                6,dark
            );
        }

        box(-6,-8,5,8,"#26344e");
        box(2,-8,5,8,"#26344e");

        box(-7,-3,6,3,"#7188a0");
        box(2,-3,6,3,"#7188a0");

        box(-7,-20,14,13,"#172238");

        box(-6,-19,12,10,"#657b97");
        box(-4,-19,8,8,"#9fb4c9");

        box(-10,-20,5,7,"#53637e");
        box(6,-20,5,7,"#53637e");

        box(-9,-20,4,3,"#b7cad8");
        box(6,-20,4,3,"#b7cad8");

        box(-7,-9,14,3,"#8f5b33");
        box(-2,-10,4,5,"#efc66e");

        box(-7,-31,14,12,"#172036");
        box(-6,-32,12,12,"#738aa5");
        box(-4,-33,8,3,"#c0d1dd");

        box(-5,-28,11,5,"#162033");
        box(-4,-27,9,2,light);

        box(-1,-31,2,10,"#acbbc8");

        box(-2,-36,5,5,color);
        box(-6,-37,7,3,color);
        box(-9,-35,5,3,dark);

        c.save();

        c.rotate(p.angle);

        if(p.swing>0){
            c.rotate(
                (p.swing/.19-.5)*2.35
            );
        }

        box(9,-2,25,4,"#485b7c");
        box(10,-2,23,2,"#c9e5f4");
        box(13,-2,18,1,"#ffffff");

        box(7,-5,3,10,"#eac372");
        box(4,-2,5,4,"#75472a");

        if(p.swing>0){

            c.strokeStyle=color;
            c.lineWidth=3;

            c.beginPath();

            c.arc(
                0,0,35,
                -.95,.95
            );

            c.stroke();
        }

        c.restore();

        if(p.parry>0){

            ring(
                0,-12,22,
                "#ffe995",2
            );

            glow(
                0,-12,29,
                "#ffd477",.45
            );
        }

        c.restore();

        text(
            p.name,
            x,y-50,
            p.id===myId?
            "#fff2b1":light,
            8
        );

        box(
            x-17,y-44,
            34,3,
            "#151a2b"
        );

        box(
            x-17,y-44,
            34*p.hp/p.max,
            3,color
        );
    }

    function bossRender(b,t){

        const x=b.x;
        const y=b.y;

        const col=
            b.phase===2?
                "#ff384f":
                "#a961ff";

        if(b.warn>0){

            const radius=
                b.phase===2?69:53;

            c.fillStyle="#fa30472a";

            c.beginPath();

            c.arc(
                b.tx,b.ty,
                radius,
                0,Math.PI*2
            );

            c.fill();

            ring(
                b.tx,b.ty,
                radius,
                "#ff684b",2
            );

            ring(
                b.tx,b.ty,
                radius*
                Math.min(1,b.warn),
                "#ffd19a",1
            );
        }

        


        /* ORIGINAL_BOSS_0141 */

        if(
            embedded&&
            window.ArtsBackRenderBridge0141
        ){

            const painted=
                window.ArtsBackRenderBridge0141
                .boss(c,b,t);

            if(painted){

                glow(
                    x,y-22,
                    47,col,.18
                );

                box(
                    180,36,
                    280,7,
                    "#160f21"
                );

                box(
                    181,37,
                    278*b.hp/b.max,
                    5,col
                );

                text(
                    "СЛЕПОЙ РЕГЕНТ",
                    320,28,
                    "#efd5a1",9
                );

                return;
            }
        }

        
glow(
            x,y-20,52,
            col,.32
        );

        for(const side of [-1,1]){

            for(let i=0;i<8;i++){

                box(
                    x+side*(11+i*2),
                    y-35+i*4+
                    Math.sin(t*3+i)*2,
                    8,9,
                    "#312544"
                );
            }

            box(
                x+side*20-5,
                y-41,
                15,15,
                "#52516e"
            );

            box(
                x+side*20-4,
                y-41,
                12,4,
                "#a68fb0"
            );

            for(let i=0;i<7;i++){

                box(
                    x+side*(8+i),
                    y-50-i*2,
                    4,6,
                    "#b59169"
                );
            }
        }

        box(
            x-15,y-39,
            30,35,
            b.hit>0?
            "#ffd2b1":
            "#28243e"
        );

        box(
            x-12,y-38,
            24,24,
            "#645879"
        );

        box(
            x-11,y-54,
            22,19,
            "#807091"
        );

        box(
            x-11,y-48,
            22,7,
            "#1c1631"
        );

        box(
            x-8,y-46,
            6,3,col
        );

        box(
            x+3,y-46,
            6,3,col
        );

        box(
            x-5,y-32,
            10,12,col
        );

        box(
            x-2,y-29,
            4,6,
            "#fff3ce"
        );

        glow(
            x,y-27,
            18,col,.6
        );

        box(
            180,36,
            280,7,
            "#160f21"
        );

        box(
            181,37,
            278*b.hp/b.max,
            5,col
        );

        text(
            "ХРАНИТЕЛЬ КРОВАВОЙ КЛЯТВЫ",
            320,28,
            "#f2d6ac",9
        );
    }

    let previousTime=performance.now();

    function frame(now){

        requestAnimationFrame(frame);

        const dt=Math.min(
            .05,
            (now-previousTime)/1000
        );

        previousTime=now;

        if(
            !online||
            !state||
            $("arena").hidden
        )return;

        const t=now/1000;

        environment(t);

                window.ArtsBackAbilities015
                    ?.drawHUD();

            

            window.ArtsBackAbilities015
                ?.drawWorld(t);

        

            if(
                typeof window.ArtsBackArenaLighting0141
                ==="function"
            ){

                window.ArtsBackArenaLighting0141(
                    t
                );
            }

            

        if(state.boss){
            bossRender(
                state.boss,t
            );
        }

        const sorted=[
            ...state.players
        ].sort(
            (a,b)=>a.y-b.y
        );

        for(const p of sorted){

            let visual=drawn.get(p.id);

            if(!visual){

                visual={
                    x:p.x,
                    y:p.y
                };

                drawn.set(
                    p.id,visual
                );
            }

            const interpolation=
                1-Math.exp(-dt*23);

            visual.x+=
                (p.x-visual.x)*
                interpolation;

            visual.y+=
                (p.y-visual.y)*
                interpolation;

            knight(
                p,
                visual.x,
                visual.y,
                t
            );
        }

        for(let i=effects.length-1;i>=0;i--){

            const e=effects[i];

            e.life-=dt;

            if(e.life<=0){

                effects.splice(i,1);
                continue;
            }

            e.x+=e.vx*dt;
            e.y+=e.vy*dt;
            e.vy+=dt*85;

            c.save();

            c.globalAlpha=
                Math.min(1,e.life*5);

            box(
                e.x,e.y,
                e.size,e.size,
                e.color
            );

            c.restore();
        }

        const me=state.players.find(
            p=>p.id===myId
        );

        if(me){

            box(
                10,9,104,9,
                "#101427"
            );

            box(
                12,11,
                100*me.hp/me.max,
                5,
                "#e2465e"
            );

            box(
                10,20,104,6,
                "#101427"
            );

            box(
                12,22,
                me.stamina,
                2,
                "#57d8b1"
            );
        }

        text(
            ping+" ms",
            625,17,
            "#9ebcce",
            8,"right"
        );

        if(state.mode==="pvp"){

            text(
                state.players
                    .map(p=>p.score)
                    .join("  :  "),

                320,16,
                "#ffe1a6",14
            );

        }else{

            text(
                "ВОЛНА "+state.wave,
                320,13,
                "#ffe1a6",10
            );
        }

        if(state.state==="countdown"){

            text(
                Math.max(
                    1,
                    Math.ceil(state.timer)
                ),
                320,175,
                "#ffe4a4",38
            );
        }

        if(
            state.state==="roundEnd"||
            state.state==="finished"
        ){

            box(
                110,149,
                420,52,
                "#0b1020e8"
            );

            text(
                state.result,
                320,174,
                "#ffd899",15
            );
        }
    }

    requestAnimationFrame(frame);

    if(!embedded){
        open();
        $("back").textContent="ОТКЛЮЧИТЬСЯ";
    }

    
(function integratedMenu0141(){

"use strict";

const VERSION0141_MENU=true;

const nativeButtonId=
    "artsback-native-network-0141";

const newStyle=document.createElement(
    "style"
);

newStyle.textContent=`

#entry{
    display:none !important;
}

#screen{
    background:
        linear-gradient(
            90deg,
            rgba(4,7,15,.81),
            rgba(6,9,19,.45),
            rgba(5,8,17,.17)
        ) !important;

    backdrop-filter:blur(2px);

    align-items:center !important;
    justify-content:flex-start !important;

    padding-left:clamp(35px,8vw,160px);
}

#screen:has(#arena:not([hidden])){
    padding:0 !important;
    justify-content:center !important;
    background:#070b15 !important;
    backdrop-filter:none;
}

#lobby{

    position:relative;

    width:min(490px,90vw) !important;

    max-height:90vh !important;

    padding:28px 30px !important;

    background:
        radial-gradient(
            ellipse at 10% 0%,
            #29364b65,
            transparent 65%
        ),
        linear-gradient(
            120deg,
            #111827ef,
            #0b101df2
        ) !important;

    border:1px solid #90704b !important;

    outline:1px solid #493a2c;

    outline-offset:4px;

    box-shadow:
        0 0 0 4px #080c16,
        0 24px 70px #000a,
        inset 0 0 55px #03060f70
        !important;
}

#lobby h1{

    font-family:Georgia,serif !important;

    font-size:26px !important;

    font-weight:normal !important;

    letter-spacing:4px !important;

    color:#f5d7a0 !important;

    text-shadow:
        0 2px #080a11,
        0 0 24px #e5b65d35;
}

#lobby .sub{

    color:#9c896b !important;

    letter-spacing:4px;

    font-size:11px !important;

    margin:9px 0 19px !important;
}

#lobby .row{

    display:flex !important;

    flex-direction:column !important;

    gap:7px !important;
}

#lobby button{

    position:relative;

    width:100%;

    text-align:left;

    padding:13px 19px 13px 34px !important;

    border:1px solid transparent !important;

    border-bottom:1px solid #75614261
        !important;

    background:
        linear-gradient(
            90deg,
            #2630447a,
            transparent
        ) !important;

    color:#c5cbd8 !important;

    font-size:15px !important;

    font-weight:normal !important;

    letter-spacing:1px;

    transition:
        color .18s,
        transform .18s,
        background .18s;
}

#lobby button:before{

    content:"◆";

    position:absolute;

    left:11px;
    top:50%;

    transform:translateY(-50%);

    color:#8d7955;

    font-size:9px;
}

#lobby button:hover{

    color:#ffe2a1 !important;

    transform:translateX(5px);

    background:
        linear-gradient(
            90deg,
            #72573266,
            transparent
        ) !important;
}

#lobby button:hover:before{

    color:#ffdb8d;

    text-shadow:
        0 0 10px #dd9d4c;
}

#lobby input{

    background:#090f1ccf !important;

    border:1px solid #48516a !important;

    padding:10px 12px !important;

    color:#dfd7bf !important;
}

#lobby input:focus{
    border-color:#b18b56 !important;
}

#lobby label{

    font-size:11px !important;

    color:#9f9c93 !important;

    letter-spacing:1px;
}

#roomInfo{

    color:#f0ce8a !important;

    letter-spacing:3px;

    padding:8px 0;
}

#roomInfo:empty{
    display:none;
}

#message{
    color:#c5a678 !important;
    font-size:12px;
}

#settings0141{

    background:#0a11206b;
    border-left:2px solid #a6824b;

    padding:5px 13px 15px;

    margin-top:10px;
}

#joinBox0141{

    padding:6px 0 12px;
}

#networkSeparator0141{

    display:flex;
    align-items:center;

    gap:13px;

    color:#b99a67;
    justify-content:center;

    margin:16px 0;
}

#networkSeparator0141:before,
#networkSeparator0141:after{

    content:"";

    height:1px;

    flex:1;

    background:
        linear-gradient(
            90deg,
            transparent,
            #a88755,
            transparent
        );
}

#code{

    text-align:center;

    font-size:20px !important;

    letter-spacing:6px;

    text-transform:uppercase;
}

#leave{

    background:#101522d9 !important;

    color:#bca883 !important;

    border:1px solid #766044 !important;

    font-size:11px !important;
}

.help{
    display:none !important;
}

@media(max-width:720px){

    #screen{

        justify-content:center !important;

        padding-left:0 !important;
    }

    #lobby{

        width:90vw !important;

        padding:18px !important;
    }
}

`;

root.appendChild(newStyle);

const lobby0141=$("lobby");

lobby0141.querySelector(
    "h1"
).textContent="СЕТЕВАЯ ИГРА";

lobby0141.querySelector(
    ".sub"
).textContent="BOUND BY BLOOD";

$("coop").textContent=
    "СОВМЕСТНОЕ СРАЖЕНИЕ";

$("pvp").textContent=
    "ДУЭЛЬ";

$("join").textContent=
    "ПРИСОЕДИНИТЬСЯ";

$("back").textContent=
    embedded?"НАЗАД":"ОТКЛЮЧИТЬСЯ";

const settings=document.createElement(
    "div"
);

settings.id="settings0141";

const nameInput=$("name");
const serverInput=$("address");
const codeInput=$("code");

const nameLabel=
    nameInput.previousElementSibling;

const serverLabel=
    serverInput.previousElementSibling;

const codeLabel=
    codeInput.previousElementSibling;

settings.append(
    nameLabel,
    nameInput,
    serverLabel,
    serverInput
);

settings.hidden=true;

const joinBox=document.createElement(
    "div"
);

joinBox.id="joinBox0141";

joinBox.append(
    codeLabel,
    codeInput,
    $("join")
);

joinBox.hidden=true;

const settingsButton=
    document.createElement("button");

settingsButton.textContent=
    "НАСТРОЙКИ СОЕДИНЕНИЯ";

settingsButton.onclick=()=>{

    settings.hidden=!settings.hidden;

    if(!settings.hidden){
        joinBox.hidden=true;
    }
};

const joinButton=document.createElement(
    "button"
);

joinButton.textContent=
    "ПРИСОЕДИНИТЬСЯ ПО КОДУ";

joinButton.onclick=()=>{

    joinBox.hidden=!joinBox.hidden;

    if(!joinBox.hidden){

        settings.hidden=true;
        codeInput.focus();
    }
};

const separator=document.createElement(
    "div"
);

separator.id="networkSeparator0141";
separator.textContent="◆";

const actionBox=
    $("coop").parentElement;

actionBox.append(
    joinButton,
    joinBox,

    settingsButton,
    settings
);

actionBox.before(separator);

const storageKey=
    "artsback_network_settings_0141";

try{

    const saved=JSON.parse(
        localStorage.getItem(
            storageKey
        )||"{}"
    );

    if(saved.name){
        nameInput.value=saved.name;
    }

    if(saved.address&&embedded){
        serverInput.value=saved.address;
    }

}catch{}

function saveSettings(){

    try{

        localStorage.setItem(
            storageKey,

            JSON.stringify({
                name:nameInput.value,
                address:serverInput.value
            })
        );

    }catch{}
}

nameInput.addEventListener(
    "change",saveSettings
);

serverInput.addEventListener(
    "change",saveSettings
);

codeInput.addEventListener(
    "keydown",
    event=>{

        if(event.key==="Enter"){
            $("join").click();
        }
    }
);

function restoreConnectionFields(){

    settings.hidden=true;
    joinBox.hidden=true;
}

$("back").addEventListener(
    "click",
    restoreConnectionFields
);

function integrateMenu(){

    if(!embedded)return;

    const navigation=
        document.querySelector(
            ".navigation06"
        );

    if(!navigation)return;

    if(
        navigation.querySelector(
            "#"+nativeButtonId
        )
    )return;

    const buttons=Array.from(
        navigation.querySelectorAll(
            "button"
        )
    );

    if(!buttons.length)return;

    const playButton=
        buttons.find(button=>
            /НОВАЯ ИГРА|ИГРАТЬ|НАЧАТЬ/i.test(
                button.textContent
            )
        )||
        buttons[0];

    const button=
        playButton.cloneNode(true);

    button.id=nativeButtonId;

    button.removeAttribute("onclick");
    button.removeAttribute("disabled");
    button.removeAttribute("autofocus");

    button.disabled=false;

    for(
        const element of
        button.querySelectorAll("[onclick]")
    ){
        element.removeAttribute(
            "onclick"
        );
    }

    button.querySelectorAll(
        "[id]"
    ).forEach(element=>{
        element.removeAttribute("id");
    });

    const walker=
        document.createTreeWalker(
            button,
            NodeFilter.SHOW_TEXT
        );

    let label=null;
    let node;

    while((node=walker.nextNode())){

        if(
            /НОВАЯ ИГРА|ИГРАТЬ|ПРОДОЛЖИТЬ|НАЧАТЬ/i
                .test(node.nodeValue)
        ){
            label=node;
            break;
        }
    }

    if(label){

        label.nodeValue=
            "СЕТЕВАЯ ИГРА";

    }else{

        button.textContent=
            "СЕТЕВАЯ ИГРА";
    }

    button.title="Сетевая игра";

    button.addEventListener(
        "click",
        event=>{

            event.preventDefault();
            event.stopImmediatePropagation();

            restoreConnectionFields();

            open();
        }
    );

    playButton.after(button);

    const version=
        document.querySelector(
            ".version06"
        );

    if(version){
        version.textContent=
            "ARTSBACK · 0.14.1 ALPHA";
    }

    const subtitle=
        document.querySelector(
            ".subtitle06"
        );

    if(subtitle){
        subtitle.textContent=
            "BOUND BY BLOOD";
    }
}

if(embedded){

    $("entry").hidden=true;

    integrateMenu();

    const menuRoot=
        document.getElementById("window")||
        document.body;

    const observer=
        new MutationObserver(
            ()=>integrateMenu()
        );

    observer.observe(
        menuRoot,
        {
            childList:true,
            subtree:true
        }
    );
}

window.abMenu0141=()=>({

    nativeButton:
        Boolean(
            document.getElementById(
                nativeButtonId
            )
        ),

    originalNavigation:
        Boolean(
            document.querySelector(
                ".navigation06"
            )
        ),

    online,

    originalRenderBridge:
        Boolean(
            window.ArtsBackRenderBridge0141
        )
});

})();

(function arenaLighting0141(){

"use strict";

const VERSION0141_LIGHTING=true;

const beams=[];

for(let i=0;i<5;i++){

    beams.push({
        x:70+i*124,
        width:29+i%3*11,
        phase:i*1.731
    });
}

const ambientParticles=[];

for(let i=0;i<85;i++){

    ambientParticles.push({

        x:(i*193.7)%640,

        y:(i*107.31)%360,

        phase:i*2.83,

        speed:2+i%7
    });
}

function drawLighting(t){

    c.save();

    try{

        c.globalCompositeOperation=
            "lighter";

        for(const beam of beams){

            const offset=
                Math.sin(
                    t*.25+beam.phase
                )*7;

            const gradient=
                c.createLinearGradient(
                    0,47,0,290
                );

            gradient.addColorStop(
                0,
                "#9cbcff24"
            );

            gradient.addColorStop(
                .5,
                "#738bce10"
            );

            gradient.addColorStop(
                1,
                "#6382c400"
            );

            c.fillStyle=gradient;

            c.beginPath();

            c.moveTo(
                beam.x,48
            );

            c.lineTo(
                beam.x+beam.width,
                48
            );

            c.lineTo(
                beam.x+
                beam.width+
                54+offset,
                295
            );

            c.lineTo(
                beam.x-12+offset,
                295
            );

            c.closePath();
            c.fill();
        }

        for(const p of ambientParticles){

            const x=
                p.x+
                Math.sin(
                    t*.55+p.phase
                )*7;

            const y=
                325-
                (
                    p.y+t*p.speed
                )%265;

            c.globalAlpha=
                .13+
                (
                    Math.sin(
                        t*1.6+p.phase
                    )+1
                )*.13;

            box(
                x,y,
                1,1,
                "#ffdc93"
            );
        }

        c.globalAlpha=1;

        for(const p of state.players||[]){

            if(p.hp<=0)continue;

            const color=
                p.id===0?
                    "#62bdf4":
                    "#ff8b4c";

            glow(
                p.x,
                p.y-12,
                36,
                color,.13
            );

            if(p.swing>0){

                glow(
                    p.x+
                    Math.cos(p.angle)*24,

                    p.y+
                    Math.sin(p.angle)*24,

                    34,

                    color,
                    .38
                );
            }
        }

        if(state.boss){

            glow(
                state.boss.x,
                state.boss.y-25,
                67,

                state.boss.phase===2?
                    "#ff344e":
                    "#6c96ff",

                .21
            );
        }

    }finally{
        c.restore();
    }

    const vignette=
        c.createRadialGradient(
            320,180,95,
            320,180,376
        );

    vignette.addColorStop(
        0,
        "#05091900"
    );

    vignette.addColorStop(
        .72,
        "#05091913"
    );

    vignette.addColorStop(
        1,
        "#020512ba"
    );

    c.fillStyle=vignette;

    c.fillRect(
        0,0,640,360
    );
}

window.ArtsBackArenaLighting0141=
    drawLighting;

})();


(function autoHostClient015() {

    "use strict";

    if (!embedded) return;

    if (!window.ArtsBackHost) return;

    let busy = false;

    let replay = false;

    async function requestStart(event) {

        if (replay) return;

        const address =
            $("address").value.trim();

        if (
            !/^ws:\/\/(?:127\.0\.0\.1|localhost):8080\/?$/i
                .test(address)
        ) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        if (busy) return;

        busy = true;

        const button = event.currentTarget;

        const oldText = button.textContent;

        button.disabled = true;

        button.textContent =
            "СОЗДАНИЕ МИРА...";

        try {

            const result =
                await window.ArtsBackHost
                    .startLocalServer();

            if (!result || !result.ok) {

                throw new Error(
                    result?.error ||
                    "Локальный сервер недоступен."
                );
            }

            $("address").value =
                result.address;

            button.disabled = false;

            replay = true;

            button.click();

        } catch (error) {

            $("message").textContent =
                error.message;

        } finally {

            replay = false;

            busy = false;

            button.disabled = false;

            button.textContent = oldText;
        }
    }

    $("coop").addEventListener(
        "click",
        requestStart,
        true
    );

    $("pvp").addEventListener(
        "click",
        requestStart,
        true
    );

    window.abHost015 = () => ({
        automatic: true,
        busy
    });
})();

(function clientAbilities015() {

    "use strict";

    const TAU015 = Math.PI * 2;

    function active015() {

        return Boolean(
            online &&
            socket &&
            socket.readyState === WebSocket.OPEN &&
            state &&
            state.state === "playing"
        );
    }

    function cast015(ability) {

        if (!active015()) return;

        socket.send(JSON.stringify({
            t: "ability015",
            ability
        }));
    }

    const battle015 = $("battle");

    battle015.addEventListener(
        "contextmenu",

        event => {

            if (online) {
                event.preventDefault();
            }
        }
    );

    battle015.addEventListener(
        "mousedown",

        event => {

            if (
                event.button === 2 &&
                active015()
            ) {

                event.preventDefault();

                cast015("wave");
            }
        },

        true
    );

    window.addEventListener(
        "keydown",

        event => {

            if (
                !active015() ||
                event.repeat
            ) return;

            if (
                event.composedPath().some(
                    element =>
                        element?.tagName === "INPUT"
                )
            ) return;

            if (event.code === "Space") {

                event.preventDefault();

                cast015("jump");
            }

            if (event.code === "KeyR") {

                event.preventDefault();

                cast015("rage");
            }
        },

        true
    );

    function abilitiesFor015(id) {

        return state?.abilities015
            ?.players?.find(
                a => a.id === id
            );
    }

    function circle015(
        x,
        y,
        radius,
        color,
        width = 1
    ) {

        c.strokeStyle = color;

        c.lineWidth = width;

        c.beginPath();

        c.arc(
            x,
            y,
            Math.max(.1, radius),
            0,
            TAU015
        );

        c.stroke();
    }

    function light015(
        x,
        y,
        radius,
        color,
        alpha
    ) {

        c.save();

        c.globalCompositeOperation = "lighter";

        c.globalAlpha *= alpha;

        const gradient =
            c.createRadialGradient(
                x, y, 0,
                x, y, radius
            );

        gradient.addColorStop(0, color);

        gradient.addColorStop(
            1,
            color + "00"
        );

        c.fillStyle = gradient;

        c.fillRect(
            x - radius,
            y - radius,
            radius * 2,
            radius * 2
        );

        c.restore();
    }

    function seal015(
        x,
        y,
        radius,
        t,
        color
    ) {

        c.save();

        c.translate(x, y);

        c.rotate(t * .7);

        c.globalAlpha *= .83;

        circle015(
            0, 0,
            radius,
            color,
            1
        );

        circle015(
            0, 0,
            radius - 5,
            color,
            .7
        );

        for (let i = 0; i < 12; i++) {

            const angle =
                i / 12 * TAU015;

            c.save();

            c.rotate(angle);

            c.fillStyle = color;

            c.fillRect(
                radius - 4,
                -1,
                4,
                2
            );

            c.restore();
        }

        for (let i = 0; i < 3; i++) {

            c.rotate(
                Math.PI / 3
            );

            c.strokeStyle = color;

            c.lineWidth = .7;

            c.beginPath();

            for (let j = 0; j < 3; j++) {

                const angle =
                    j / 3 * TAU015;

                const px =
                    Math.cos(angle) *
                    (radius - 8);

                const py =
                    Math.sin(angle) *
                    (radius - 8);

                if (j === 0) {
                    c.moveTo(px, py);
                } else {
                    c.lineTo(px, py);
                }
            }

            c.closePath();

            c.stroke();
        }

        c.restore();
    }

    function drawProjectile015(shot) {

        c.save();

        c.translate(
            shot.x,
            shot.y - 9
        );

        c.rotate(shot.angle);

        c.globalCompositeOperation =
            "lighter";

        light015(
            0,
            0,
            34,
            shot.color,
            .4
        );

        for (let j = 0; j < 6; j++) {

            c.globalAlpha =
                1 - j / 6;

            c.lineWidth =
                j === 0 ? 2 : 1.5;

            c.strokeStyle =
                j === 0
                    ? "#e6fbff"
                    : shot.color;

            c.beginPath();

            c.arc(
                -10 - j * 3,
                0,
                16,
                -1.17,
                1.17
            );

            c.stroke();
        }

        c.restore();
    }

    function drawEffect015(effect) {

        const progress =
            1 - effect.life / effect.duration;

        const amount =
            effect.type === "impact"
                ? 42
                : 22;

        c.save();

        c.globalCompositeOperation =
            "lighter";

        c.globalAlpha =
            Math.max(
                0,
                1 - progress
            );

        const radius =
            effect.radius *
            Math.pow(progress, .65);

        circle015(
            effect.x,
            effect.y,
            radius,
            effect.color,
            2
        );

        circle015(
            effect.x,
            effect.y,
            radius * .78,
            "#fff0bc",
            1
        );

        light015(
            effect.x,
            effect.y,
            effect.radius,
            effect.color,
            .3
        );

        for (let i = 0; i < amount; i++) {

            const angle =
                i * 2.399963 +
                effect.id * .291;

            const variation =
                .45 +
                ((i * 37) % 100) / 100;

            const distance =
                radius * variation;

            const x =
                effect.x +
                Math.cos(angle) * distance;

            const y =
                effect.y +
                Math.sin(angle) * distance -
                Math.sin(progress * Math.PI) *
                (7 + i % 19);

            c.fillStyle =
                i % 3 === 0
                    ? "#fff2c3"
                    : effect.color;

            const size =
                i % 4 === 0
                    ? 2
                    : 1;

            c.fillRect(
                Math.round(x),
                Math.round(y),
                size,
                size
            );
        }

        c.restore();
    }

    function drawWorld015(t) {

        const data = state?.abilities015;

        if (!data) return;

        for (const p of state.players) {

            const a = abilitiesFor015(p.id);

            if (!a || p.hp <= 0) continue;

            if (a.jump > 0) {

                c.save();

                c.globalAlpha = .65;

                seal015(
                    a.jumpX,
                    a.jumpY,
                    59,
                    t * 2,
                    "#ffd086"
                );

                c.restore();

                light015(
                    a.jumpX,
                    a.jumpY,
                    72,
                    "#ffad51",
                    .15
                );

                c.fillStyle = "#04091399";

                c.beginPath();

                c.ellipse(
                    p.x,
                    p.y,
                    10,
                    4,
                    0,
                    0,
                    TAU015
                );

                c.fill();
            }

            if (a.rage > 0) {

                light015(
                    p.x,
                    p.y - 15,
                    42,
                    "#ff481f",
                    .41
                );

                for (let i = 0; i < 12; i++) {

                    const phase =
                        (t * 1.4 + i * .183) % 1;

                    const x =
                        p.x +
                        Math.sin(
                            i * 3.34 + t
                        ) * 13;

                    const y =
                        p.y - phase * 42;

                    c.fillStyle =
                        i % 2
                            ? "#ff7a29"
                            : "#ffdb71";

                    c.fillRect(
                        Math.round(x),
                        Math.round(y),
                        1,
                        2
                    );
                }
            }
        }

        for (const shot of data.projectiles) {
            drawProjectile015(shot);
        }

        for (const effect of data.effects) {
            drawEffect015(effect);
        }
    }

    function playerHeight015(id) {

        const a = abilitiesFor015(id);

        if (!a || a.jump <= 0) {
            return 0;
        }

        const f =
            1 - a.jump / a.jumpDuration;

        return Math.sin(
            f * Math.PI
        ) * 57;
    }

    function drawHUD015() {

        const a = abilitiesFor015(myId);

        if (!a) return;

        const skills = [

            {
                name: "ПКМ",
                cd: a.waveCD,
                max: 3.8,
                color: "#76d7ff"
            },

            {
                name: "SPACE",
                cd: a.jumpCD,
                max: 8.5,
                color: "#ffda8c"
            },

            {
                name: "R",
                cd: a.rageCD,
                max: 30,
                color: "#ff774c"
            }
        ];

        c.save();

        c.textAlign = "center";

        c.textBaseline = "middle";

        c.font = "bold 8px monospace";

        for (let i = 0; i < skills.length; i++) {

            const skill = skills[i];

            const x = 247 + i * 50;

            const y = 337;

            c.fillStyle = "#09101ddd";

            c.fillRect(
                x,
                y,
                46,
                20
            );

            c.strokeStyle =
                skill.cd <= 0
                    ? skill.color
                    : "#45516a";

            c.strokeRect(
                x + .5,
                y + .5,
                45,
                19
            );

            const progress =
                1 - skill.cd / skill.max;

            c.fillStyle = skill.color;

            c.fillRect(
                x + 2,
                y + 17,
                42 * Math.max(
                    0,
                    Math.min(1, progress)
                ),
                2
            );

            c.fillStyle =
                skill.cd <= 0
                    ? skill.color
                    : "#bac4d3";

            c.fillText(
                skill.cd <= 0
                    ? skill.name
                    : skill.cd.toFixed(1),

                x + 23,
                y + 9
            );
        }

        c.restore();
    }

    window.ArtsBackAbilities015 = {

        drawWorld: drawWorld015,

        drawHUD: drawHUD015,

        height: playerHeight015,

        report() {

            return {

                active: active015(),

                player:
                    abilitiesFor015(myId) ||
                    null,

                synchronized:
                    Boolean(state?.abilities015),

                projectiles:
                    state?.abilities015
                        ?.projectiles?.length || 0
            };
        }
    };

    window.abAbilities015 = () =>
        window.ArtsBackAbilities015.report();
})();

window.abNetwork014=()=>({

        connected:
            socket?.readyState===
            WebSocket.OPEN,

        room:roomCode,
        id:myId,
        ping,

        state:state?.state||null,

        players:
            state?.players?.length||0
    });
}

if(document.readyState==="loading"){

    document.addEventListener(
        "DOMContentLoaded",boot,
        {once:true}
    );

}else{
    boot();
}

})();
