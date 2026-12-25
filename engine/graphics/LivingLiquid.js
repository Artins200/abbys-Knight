(function livingLiquid014(){

"use strict";

const originalLiquid=liquid013;
const originalCinema=cinematic011;

const SIZE=96;

const buffer=document.createElement(
    "canvas"
);

buffer.width=SIZE;
buffer.height=SIZE;

const ctx=buffer.getContext(
    "2d",
    {willReadFrequently:true}
);

const image=ctx.createImageData(
    SIZE,SIZE
);

const pixels=image.data;

const field=new Float32Array(
    SIZE*SIZE
);

const blobs=[];

let lastTime=-1;
let lastType=-1;
let lastVelocity=0;

for(let i=0;i<17;i++){

    blobs.push({
        phase:i*2.399963,
        speed:.8+(i%5)*.17,

        orbit:
            7+(i%7)*2.3,

        radius:
            4+(i%4)*1.5
    });
}

function addBlob(x,y,r){

    const range=r*2.2;

    const left=Math.max(
        0,Math.floor(x-range)
    );

    const right=Math.min(
        SIZE-1,Math.ceil(x+range)
    );

    const top=Math.max(
        0,Math.floor(y-range)
    );

    const bottom=Math.min(
        SIZE-1,Math.ceil(y+range)
    );

    const rr=r*r;

    for(let py=top;py<=bottom;py++){

        const dy=py-y;

        for(let px=left;px<=right;px++){

            const dx=px-x;

            const d=
                (dx*dx+dy*dy)/
                (rr*4.84);

            if(d>=1)continue;

            const v=1-d;

            field[
                py*SIZE+px
            ]+=v*v*v;
        }
    }
}

function generate(t,type,velocity){

    if(
        lastType===type&&
        Math.abs(t-lastTime)<1/45&&
        Math.abs(
            velocity-lastVelocity
        )<.08
    )return;

    lastTime=t;
    lastType=type;
    lastVelocity=velocity;

    field.fill(0);
    pixels.fill(0);

    const sin=Math.sin;
    const cos=Math.cos;

    addBlob(
        48-velocity*3,
        48+sin(t*2.7)*2,
        15
    );

    addBlob(
        48+sin(t*1.7)*4,
        61,
        16
    );

    addBlob(
        48+cos(t*2)*3,
        35+sin(t*2.8)*3,
        12
    );

    for(let i=0;i<blobs.length;i++){

        const b=blobs[i];

        const a=
            t*b.speed+b.phase;

        const pulse=
            sin(t*2.3+b.phase);

        const x=
            48+
            cos(a)*
            (b.orbit+pulse*3)-
            velocity*
            (5+sin(a)*5);

        const y=
            49+
            sin(a*1.31)*
            (b.orbit+4)+
            cos(t*3+b.phase)*2;

        addBlob(
            x,y,

            b.radius*
            (1+pulse*.17)
        );
    }

    for(let i=0;i<8;i++){

        const f=
            (t*.48+i*.137)%1;

        const x=
            48+
            sin(i*8+t*1.7)*
            (19+f*9);

        const y=
            74-f*55;

        addBlob(
            x,y,
            2.4+
            sin(f*Math.PI)*1.7
        );
    }

    for(let y=1;y<SIZE-1;y++){

        for(let x=1;x<SIZE-1;x++){

            const i=y*SIZE+x;

            const v=field[i];

            if(v<.39)continue;

            const dx=
                field[i-1]-
                field[i+1];

            const dy=
                field[i-SIZE]-
                field[i+SIZE];

            const normal=
                Math.hypot(dx,dy)+.001;

            const light=
                Math.max(
                    0,
                    (-dx*.8-dy*.6)/
                    normal
                );

            const edge=
                Math.max(
                    0,
                    1-(v-.39)*3.2
                );

            const ripple=
                sin(
                    x*.24+
                    sin(y*.2+t*2)*2+
                    t*3.6
                )*
                cos(
                    y*.31-t*2.7
                );

            const shine=
                Math.pow(light,9)*
                (.35+edge*.65);

            const caustic=
                Math.pow(
                    Math.max(
                        0,ripple
                    ),
                    5
                );

            const boundary=
                48+
                sin(y*.2+t*2)*5+
                cos(y*.11-t*2.3)*4;

            const white=
                type===1||
                (
                    type===2&&
                    x>boundary
                );

            const k=i*4;

            if(white){

                pixels[k]=
                    199+
                    light*27+
                    shine*42+
                    caustic*24;

                pixels[k+1]=
                    205+
                    light*26+
                    shine*38+
                    caustic*18;

                pixels[k+2]=
                    224+
                    light*16+
                    shine*23-
                    edge*32;

            }else{

                pixels[k]=
                    5+
                    light*9+
                    shine*48+
                    caustic*20+
                    edge*21;

                pixels[k+1]=
                    4+
                    light*6+
                    shine*24+
                    caustic*4;

                pixels[k+2]=
                    13+
                    light*13+
                    shine*39+
                    caustic*20+
                    edge*16;
            }

            if(
                type===2&&
                Math.abs(x-boundary)<1.2
            ){

                pixels[k]=255;
                pixels[k+1]=198;
                pixels[k+2]=94;
            }

            pixels[k+3]=255;
        }
    }

    ctx.putImageData(
        image,0,0
    );
}

liquid013=function(
    target,x,y,t,
    type=0,
    scale=1,
    cinematic=false
){

    const velocity=cinematic?
        0:
        Math.max(
            -1,
            Math.min(
                1,
                (Number(player?.vx)||0)/190
            )
        );

    try{

        generate(
            t,type,velocity
        );

        target.save();

        try{

            target.translate(
                Math.round(x),
                Math.round(y)
            );

            target.scale(
                scale,scale
            );

            target.imageSmoothingEnabled=false;

            const palette=
                material013(
                    type,0,0,t
                );

            const glowColor=
                type===0?
                "#e31848":
                "#ffcf72";

            glow013(
                target,
                0,-21,
                55,
                glowColor,
                .35
            );

            ellipse013(
                target,
                0,1,
                28,6,
                "rgba(3,5,12,.6)"
            );

            orbit013(
                target,type,t
            );

            const energy=
                Math.min(
                    1,
                    (Number(player?.swing)||0)/
                    .18
                );

            const tentacleCount=
                qualityCache<2?6:10;

            for(
                let i=0;
                i<tentacleCount;
                i++
            ){

                tendril013(
                    target,
                    type,
                    t,i,
                    energy
                );
            }

            target.drawImage(
                buffer,
                -48,-74
            );

            floating013(
                target,
                type,t
            );

            const aim=
                Number(player?.angle)||0;

            for(let i=0;i<20;i++){

                const a=
                    i*2.39+
                    Math.sin(t+i)*.12;

                const r=
                    8+(i%5)*2.4;

                const ex=
                    Math.cos(a)*r+
                    Math.sin(t*1.7+i)*1.6-
                    velocity*3;

                const ey=
                    -25+
                    Math.sin(a)*r*1.16+
                    Math.cos(t*1.4+i)*1.5;

                if(
                    Math.abs(ex)<8&&
                    Math.abs(ey+28)<6
                )continue;

                const px=Math.round(
                    ex+48
                );

                const py=Math.round(
                    ey+74
                );

                if(
                    field[
                        py*SIZE+px
                    ]<.7
                )continue;

                const pal=
                    material013(
                        type,ex,ey,t
                    );

                eye013(
                    target,
                    ex,ey,

                    1.8+(i%4)*.45,

                    pal,
                    t*(.8+i%3*.2),
                    i+1,
                    aim
                );
            }

            glow013(
                target,
                0,-27,
                15,
                palette.glow,
                .46
            );

            eye013(
                target,
                -velocity*2,
                -27+
                Math.sin(t*2)*1.5,

                6.3,
                palette,
                t,1.3,
                aim,true
            );

            for(let i=0;i<12;i++){

                const f=
                    (t*.8+i*.137)%1;

                const dx=
                    Math.sin(i*7+t)*22;

                const dy=
                    -10-f*47;

                target.save();

                target.globalAlpha*=
                    Math.sin(f*Math.PI)*.7;

                box013(
                    target,
                    dx,dy,
                    1,2,
                    type===0?
                        "#dd365f":
                        "#fff9c2"
                );

                target.restore();
            }

        }finally{
            target.restore();
        }

    }catch(error){

        console.error(
            "[LIVING LIQUID]",
            error
        );

        return originalLiquid.apply(
            this,arguments
        );
    }
};

cinematic011=function(...args){

    const result=
        originalCinema.apply(
            this,args
        );

    const tr=transforming011;

    if(!tr)return result;

    const f=Math.max(
        0,
        Math.min(
            1,
            tr.time/tr.duration
        )
    );

    const x=VW/2;
    const y=VH/2;

    const color=
        tr.type===0?
        "#ff285e":
        "#ffda83";

    c.save();

    try{

        c.globalCompositeOperation=
            "lighter";

        const amount=
            qualityCache===0?
            32:
            qualityCache===1?
            65:120;

        for(let i=0;i<amount;i++){

            const a=
                i*2.39996+
                tr.time*.4;

            const progress=
                (f*2+i*.137)%1;

            const r=
                (1-progress)*
                (65+i%15*6);

            const px=
                x+Math.cos(a)*r;

            const py=
                y+Math.sin(a)*r*.7;

            const col=
                tr.type===2&&i%2?
                "#ef3463":
                color;

            c.globalAlpha=
                Math.sin(f*Math.PI)*
                Math.sin(progress*Math.PI)*
                .65;

            box013(
                c,px,py,
                i%3===0?2:1,
                i%4===0?3:1,
                col
            );
        }

        for(let i=0;i<3;i++){

            const progress=
                (f-.55-i*.075)*3.4;

            if(
                progress<0||
                progress>1
            )continue;

            c.globalAlpha=
                (1-progress)*.65;

            c.strokeStyle=color;

            c.lineWidth=
                2.5-progress*2;

            c.beginPath();

            c.ellipse(
                x,y,
                10+progress*VW*.55,
                5+progress*VH*.55,
                0,0,Math.PI*2
            );

            c.stroke();
        }

        if(f>.62&&f<.92){

            const power=
                Math.sin(
                    (f-.62)/.3*Math.PI
                );

            c.globalAlpha=power*.25;

            for(let i=0;i<16;i++){

                const a=
                    i*Math.PI/8+
                    tr.time*.23;

                line013(
                    c,x,y,

                    x+Math.cos(a)*VW*.6,
                    y+Math.sin(a)*VH*.6,

                    color,
                    i%3===0?2:1
                );
            }
        }

    }finally{
        c.restore();
    }

    return result;
};

window.abLiquid014=()=>({

    renderer:"Metaballs",

    resolution:SIZE,

    blobs:blobs.length,

    lastType,

    active:Boolean(form011)
});

console.info(
    "[ARTSBACK] Living Liquid Renderer 0.14"
);

})();
