'use strict';
// Óxido · Palomas de la Ciudad sin luna (M5), idea de Facu. Prefijo PA_. Va después de mision5.js y antes de juego.js.
// Cada tanto cruza una bandadita por arriba (nunca en las arenas). Una de las palomas suelta una cagadita: una gota
// blanca, lenta y que se ve venir (una sombra chica en el piso marca dónde cae). Si te toca, no saca vida: queda una
// manchita blanca en el casco un rato y te frena medio segundo. Si cae al piso, deja una mancha blanca que, si la
// pisás, te frena un instante (como el barro). Con gracia: "¡PLOP!", sin nada más gráfico que un punto blanco.
const PA={on:false,cd:0,aves:[],gotas:[],manchas:[]};
const PA_MISION=4; // M5
ON_START.push(()=>{
  PA.on=levelIdx===PA_MISION;PA.cd=600;PA.aves=[];PA.gotas=[];PA.manchas=[];
  if(PA.on&&!L.paMul){const s0=L.speedMul;L.speedMul=function(o){const b=s0?s0.call(this,o):1;return(o&&o.paLento>0)?b*0.5:b;};L.paMul=1;}
});
function PA_bandada(){
  const n=3+((Math.random()*2)|0),dir=Math.random()<0.5?1:-1,y0=(typeof camY==='number'?camY:0)+24+Math.random()*18;
  for(let i=0;i<n;i++)PA.aves.push({x:dir>0?camX-20-i*14:camX+VW+20+i*14,y:y0+(i%2)*6,vx:dir*(1.5+Math.random()*0.3),f:Math.random()*6,suelta:i===1?(VW*(0.35+Math.random()*0.3)):-1,dir});
}
ON_STEP.push(()=>{
  if(!PA.on||state!=='play')return;
  for(const p of players)if(p.paLento>0)p.paLento--;
  if(--PA.cd<=0&&!lock&&!(bossRef&&!bossRef.gone)){PA_bandada();PA.cd=720+((Math.random()*360)|0);}
  for(const a of PA.aves){a.x+=a.vx;a.f+=0.35;
    if(a.suelta>=0){const enPant=a.x-camX;if((a.dir>0&&enPant>=a.suelta)||(a.dir<0&&enPant<=a.suelta)){a.suelta=-1;
      PA.gotas.push({x:a.x,y:a.y+3,vy:0.4,t:0});try{tone('triangle',1400,1100,0.05,0.02);}catch(e){}}}}
  PA.aves=PA.aves.filter(a=>a.x>camX-80&&a.x<camX+VW+80);
  for(const g of PA.gotas){g.t++;g.vy=Math.min(1.3,g.vy+0.03);g.y+=g.vy;g.x+=Math.sin(g.t/9)*0.2;
    for(const p of players){if(p.dead)continue;const o=p.ride||p;
      if(g.x>o.x-1&&g.x<o.x+(o.w||8)+1&&g.y>o.y&&g.y<o.y+8){g.fin=1;p.paLento=30;p.paMancha=240;
        parts.push({k:'txt',g:'habla',s:'¡PLOP!',x:o.x+4,y:o.y-4,life:40,maxl:40});try{noise(0.06,0.06,900);tone('sine',300,180,0.08,0.03);}catch(e){}}}
    if(!g.fin&&g.y>=GROUND-1){g.fin=1;PA.manchas.push({x:Math.round(g.x),t:600});try{noise(0.05,0.05,700);}catch(e){}}}
  PA.gotas=PA.gotas.filter(g=>!g.fin&&g.t<600);
  for(const m of PA.manchas){m.t--;for(const p of players)if(!p.dead&&!p.ride&&p.onGround&&Math.abs(p.x+4-m.x)<5&&!(p.paLento>0)){p.paLento=24;m.t=Math.min(m.t,90);}}
  PA.manchas=PA.manchas.filter(m=>m.t>0);
  for(const p of players)if(p.paMancha>0)p.paMancha--;
});
ON_DRAW.push(()=>{
  if(!PA.on)return;const K='#17141f';
  for(const m of PA.manchas){const a=Math.min(1,m.t/60);ctx.globalAlpha=a;ctx.fillStyle=K;ctx.fillRect(m.x-4,GROUND-2,9,2);ctx.fillStyle='#f4f0e6';ctx.fillRect(m.x-3,GROUND-2,7,1);ctx.fillRect(m.x-1,GROUND-3,3,1);ctx.globalAlpha=1;}
  for(const g of PA.gotas){const x=Math.round(g.x),y=Math.round(g.y),k=Math.min(1,(GROUND-g.y)/90);
    ctx.fillStyle=`rgba(18,12,24,${(0.35*(1-k)+0.1).toFixed(2)})`;ctx.fillRect(x-2,GROUND-1,5,1); // la sombra avisa dónde cae
    ctx.fillStyle=K;ctx.fillRect(x-1,y-1,3,4);ctx.fillStyle='#f4f0e6';ctx.fillRect(x,y,1,2);}
  for(const a of PA.aves){const x=Math.round(a.x),y=Math.round(a.y),ala=Math.sin(a.f)>0?-2:1,d=a.dir;
    ctx.fillStyle=K;ctx.fillRect(x-3,y-1,7,4);ctx.fillRect(x+d*3,y-2,2,2);
    ctx.fillStyle='#8a8e9a';ctx.fillRect(x-2,y,5,2);ctx.fillStyle='#b8bcc8';ctx.fillRect(x+d*3,y-1,1,1);ctx.fillStyle='#5f8a7a';ctx.fillRect(x+d*2-(d>0?0:1),y,1,1); // cuello tornasol
    ctx.fillStyle=K;ctx.fillRect(x-1,y+ala-1,3,2);ctx.fillStyle='#6e7280';ctx.fillRect(x,y+ala-1,1,1); // ala
    ctx.fillStyle='#e8964e';ctx.fillRect(x+d*5-(d>0?0:0),y-1,1,1);} // pico
  for(const p of players){if(!(p.paMancha>0)||p.dead)continue;const o=p.ride||p;ctx.fillStyle='#f4f0e6';ctx.fillRect(Math.round(o.x+3),Math.round(o.y),2,1);ctx.fillRect(Math.round(o.x+4),Math.round(o.y+1),1,1);}
});
