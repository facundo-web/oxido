'use strict';
// Óxido · Ritmo y verbos (propuesta B de Investigación, piezas 1 y 3: notas/investigacion/propuestas.md). Prefijo RI_.
// Va después de mundos.js (usa spawn) y antes de juego.js. La misión 1 no cambia: sigue enseñando.
//
// 1 · VERBOS COMBINADOS, NO MÁS VIDA. Cada enemigo tiene un "verbo": tira de lejos (soldado), lanza granada (granadero),
//     tapa con escudo, ataca de arriba (dron), entra por el costado, cae del techo. Cada misión presenta UNO NUEVO; en el
//     último tramo antes de cada arena vienen de a dos: el nuevo junto con uno conocido, cada uno de un lado. A cambio,
//     la vida de los enemigos crece la mitad que antes por misión (mundos.js: 2 % en vez de 4 %).
// 2 · TENSIÓN Y RESPIRO. Después de unos 25 s seguidos con enemigos en pantalla, 6 s de respiro: no entra nadie nuevo
//     (las oleadas de las arenas no esperan). Mundo 3: 20 s y 4 s. Final: 40 s y un respiro.
// Medición con el bot (golpes que habría recibido por minuto): notas/codigo/ritmo-11-dic.md.

// el verbo nuevo de cada misión (índice 1..9) y el conocido con el que se combina
const RI_VERBO=[null,
  ['grenadier','soldier'],   // M2: granada
  ['shield','grenadier'],    // M3: escudo
  ['drone','shield'],        // M4: de arriba
  ['costado','drone'],       // M5: por el costado
  ['techo','grenadier'],     // M6: del techo
  ['costado','shield'],      // M7
  ['techo','drone'],         // M8
  ['grenadier','costado'],   // M9
  ['techo','costado']];      // M10
const RI={par:0,ev:0,tension:0,respiro:0,tramo:-1,dosEn:0};
ON_START.push(()=>{Object.assign(RI,{par:0,ev:evIdx,tension:0,respiro:0,tramo:-1,dosEn:0});});
const RI_activo=()=>state==='play'&&levelIdx>0&&!(typeof IN!=='undefined'&&IN.activa);
// un enemigo de un verbo, del lado que toca (lado: 'R' o 'L')
function RI_item(v,lado,d){
  if(v==='costado')return{t:'soldier',x:'L',d};
  if(v==='techo')return{t:'soldier',x:camX+(lado==='L'?VW*0.3:VW*0.7),y:-24,d,techo:true};
  if(v==='drone')return{t:'drone',x:lado,d};
  return{t:v,x:lado,d};
}
ON_STEP.push(()=>{
  if(!RI_activo())return;
  // 1 · en el último tramo antes de la próxima arena, cada evento que entra suma un par: el verbo nuevo y uno conocido
  if(evIdx>RI.ev){const a=L.arenas&&L.arenas[arenaIdx],ev=levelEvents[evIdx-1];RI.ev=evIdx;
    if(a&&ev&&!lock&&ev.at>a.at-420&&ev.at<a.at){
      if(RI.tramo!==arenaIdx){RI.tramo=arenaIdx;RI.dosEn=0;}
      const vv=RI_VERBO[Math.min(levelIdx,RI_VERBO.length-1)];
      if(vv&&RI.dosEn<2){RI.dosEn++;RI.par++; // como mucho dos pares por tramo
        const nuevoL=Math.random()<0.5;
        spawnQ.push(RI_item(vv[0],nuevoL?'L':'R',30),RI_item(vv[1],nuevoL?'R':'L',55));}}}
  // 2 · tensión y respiro (nunca en las arenas)
  const m=mundoDe(levelIdx),tope=m===4?2400:m===3?1200:1500,dura=m===3?240:360;
  if(RI.respiro>0){RI.respiro--;if(!lock)for(const it of spawnQ)it.d=Math.max(it.d,2);return;} // los que esperan, esperan
  const hay=enemies.some(e=>!e.gone&&!e.dying&&!isBoss(e)&&e.type!=='turret'&&e.x+e.w>camX&&e.x<camX+VW);
  RI.tension=hay?RI.tension+1:Math.max(0,RI.tension-3);
  if(RI.tension>=tope&&!lock){RI.tension=0;RI.respiro=dura;}
});
// los que caen del techo: arrancan arriba de la pantalla y caen con una sombra que avisa dónde
{const sp0=spawn;spawn=function(it){const n=enemies.length;const r=sp0(it);
  if(it.techo)for(let i=n;i<enemies.length;i++){const e=enemies[i];if(!e)continue;e.y=(typeof camY==='number'?camY:0)-24;e.vy=0.5;e.onGround=false;e.techo=60;}
  return r;};}
ON_DRAW.push(()=>{
  for(const e of enemies){if(!e.techo||e.gone)continue;e.techo--;if(e.onGround){e.techo=0;continue;}
    const k=Math.min(1,(60-e.techo)/20),x=Math.round(e.x+e.w/2);ctx.fillStyle=`rgba(18,12,24,${(0.45*k).toFixed(2)})`;ctx.fillRect(x-5,GROUND-1,11,2);ctx.fillRect(x-3,GROUND-2,7,1);}
});
