'use strict';
// Óxido · Final, créditos y post-créditos (Guion, notas/guion/codigo-final.md). Prefijo FI_.
// Va después de historia.js, oliver.js y mision10.js, antes de juego.js. Cuando cae EL CUSTODIO (misión 10), antes del
// festejo "¡TERMINASTE LAS 10 MISIONES!", el juego espera (juego.js: FI_paso) y pasan cuatro partes, cada una salteable con
// una tecla, clic o toque (sin saltear el festejo):
//   1 · QUE VUELVA A GIRAR (18 s): engranaje de 10 huecos en la pared, EL TASADOR atado con su diente, 9 dientes que
//       vuelan desde la placa con un clic cada uno, el último lo pone el que juega con su frase, el engranaje gira, cae el
//       óxido y todo se pone dorado; EL CUSTODIO se sienta como piedra y OLIVER se le sube a la cabeza.
//   2 · EL MUNDO SIN ÓXIDO (30 s): la familia camina; atrás pasan las 10 misiones, cada una con cómo quedó su villano, y
//       los créditos arriba (los de publicar/web/creditos.html, que mantiene Publicación).
//   3 · VUELVO EN 5 MINUTOS (8 s): el templo de noche y las sogas vacías de EL TASADOR; a lo lejos, la bocina del camión.
//   4 · LA PUERTITA (8 s): la puerta con 10 huecos de piñón; se prenden tantos como engranajes dorados juntaste.
// Los fondos de créditos y post-créditos son de reserva (colores de cada misión): segunda vuelta de Arte si hace falta.
const FI={on:false,hecho:false,parte:0,t:0,toque:false,n:0,globos:[]};
const FI_DUR=[0,1080,1800,480,480],FI_CABEZA=46; // alto de la cabeza de EL CUSTODIO sentado, para OLIVER
ON_START.push(()=>{FI.on=false;FI.hecho=false;FI.parte=0;FI.t=0;});
// empieza un momento después de la caída de EL CUSTODIO (solo en la misión 10, primera vuelta o no)
ON_STEP.push(()=>{
  if(levelIdx!==M10_IDX||state!=='play'||FI.on||FI.hecho||typeof HIS_villano==='undefined'||!HIS_villano)return;
  if(T-HIS_villano.t>=40){FI.on=true;FI.parte=1;FI.t=0;FI.globos=[];FI_DUR[2]=180*LEVELS.length;for(const k in pressed)pressed[k]=false;
    if(typeof HIS!=='undefined'){HIS.sueltos.length=0;HIS.activos.length=0;HIS.fila.length=0;}
    banner=null;toasts.length=0;FI.cx=HIS_villano.x;FI_sacaJefe();} // se van los avisos del ataque; EL CUSTODIO queda donde cayó // con el juego quieto, los globos del juego quedarían congelados
});
addEventListener('pointerdown',()=>{if(FI.on)FI.toque=true;});
// durante el final no se dibuja el jefe de verdad: EL CUSTODIO es el dibujo de arte-historia2.js (arrodillado y después sentado)
{const d0=EN_drawEnemy;EN_drawEnemy=function(e){if(FI.on&&e&&e.isVillain)return;return d0(e);};}
{const d0=drawBossAny;drawBossAny=function(e){if(FI.on&&e&&e.isVillain)return;return d0(e);};}
function FI_paso(){
  if(!FI.on)return false;FI.t++;banner=null;toasts.length=0; // ningún aviso del ataque durante el final
  const salta=FI.t>12&&(Object.keys(pressed).some(k=>pressed[k])||FI.toque);FI.toque=false;
  if(salta)for(const k in pressed)pressed[k]=false;
  if(salta||FI.t>=FI_DUR[FI.parte]){FI.parte++;FI.t=0;if(FI.parte>=FI_DUR.length){FI.on=false;FI.hecho=true;FI_cierraJefe();}}
  if(FI.parte===1){const t=FI.t,f=TX.historia&&TX.historia.final; // los globos del final se arman acá (todos los cuadros), no al dibujar
    if(t===240&&f&&f.tasador)FI.globos.push({s:f.tasador,x:()=>FI_tasX(FI.t),y:GROUND-26,t0:t,dur:130}); // sigue a EL TASADOR mientras camina
    if(t===540&&f&&f.ultimoDiente){const u=f.ultimoDiente,s=u[HIS_nombre(P)]||u.facu;if(s)FI.globos.push({s,x:P.x+4,y:P.y-4,t0:t,dur:120});}}
  FI_sonido();return true;
}
// al terminar el final, la muerte de EL CUSTODIO (que quedó frenada con el juego) no se vuelve a ver: se cierra en
// silencio, sin barra, explosión ni avisos, y sigue el festejo (Pruebas, tanda eef7e79)
// Al ARRANCAR el final, EL CUSTODIO sale del juego (estuviera muriendo, cambiando de fase o peleando): no se actualiza
// ni se dibuja más y sus avisos quedan bloqueados (Pruebas, e1d950c: SE DESARMA y SE APAGA salían después de la escena).
// Al terminar, el premio del jefe y el festejo, como si su muerte hubiera terminado.
function FI_sacaJefe(){
  FI.jefe=null;for(const e of enemies)if(e&&e.isVillain&&!e.gone){e.gone=true;FI.jefe=FI.jefe||e;}
  if(bossRef&&bossRef.isVillain){FI.jefe=FI.jefe||bossRef;bossRef.gone=true;bossRef=null;}
  eproj.length=0;if(typeof MO_fila!=='undefined')MO_fila.length=0;FI_barre();
}
// el campo queda limpio para la escena: sin enemigos que quedaban, balas, granadas, humo, restos ni chapitas en el aire
function FI_barre(){for(const e of enemies)if(e)e.gone=true;if(typeof spawnQ!=='undefined')spawnQ.length=0;eproj.length=0;if(typeof wrecks!=='undefined')wrecks.length=0;if(typeof MO_restos!=='undefined')MO_restos.length=0;if(typeof grens!=='undefined')grens=[];parts=parts.filter(q=>q.k==='txt'&&q.g);
  if(typeof RC_chapas!=='undefined')RC_chapas.length=0;if(typeof RC_vuelos!=='undefined')RC_vuelos.length=0;if(typeof RC_cnt!=='undefined')for(const k in RC_cnt)if(RC_cnt[k])RC_cnt[k].hold=0;}
function FI_cierraJefe(){
  banner=null;toasts.length=0;if(typeof MO_fila!=='undefined')MO_fila.length=0;eproj.length=0;
  if(FI.jefe)try{eachPlayer(p=>{if(!p.dead)p.hp=Math.min(maxHp,p.hp+2);});}catch(e){}FI.jefe=null; // el premio del jefe, callado: sin lluvia de monedas ni cartel (la historia ya cerró)
  FI_barre();if(!winT)winT=1;
}
const FI_tapaJefe=()=>levelIdx===M10_IDX&&(FI.on||FI.hecho);
const FI_esAviso=s=>typeof TX!=='undefined'&&TX.jefes&&TX.jefes.custodio&&Object.values(TX.jefes.custodio).includes(s);
// red de seguridad: con el final arrancado, ningún aviso de EL CUSTODIO (ni el que esperaba en la fila) llega a verse
function FI_limpiaAvisos(){if(banner&&FI_esAviso(banner.s))banner=null;
  if(typeof MO_fila!=='undefined')for(let i=MO_fila.length-1;i>=0;i--)if(MO_fila[i]&&FI_esAviso(MO_fila[i][1]))MO_fila.splice(i,1);}
ON_STEP.push(()=>{if(FI_tapaJefe())FI_limpiaAvisos();if(FI.hecho&&levelIdx===M10_IDX)FI_limpiaPremios();});
// después de la escena, el cierre del último tramo (+500) y sus chapitas no se ven: los puntos ya están sumados, el
// marcador los muestra de una (Pruebas, 648fc0b: TRAMO 3 y la lluvia de tuercas salían justo antes del festejo)
function FI_limpiaPremios(){
  if(typeof PC_aviso!=='undefined')PC_aviso=null;for(const e of enemies)if(e)e.gone=true;if(typeof spawnQ!=='undefined')spawnQ.length=0;eproj.length=0; // tampoco llegan enemigos nuevos
  if(typeof RC_chapas!=='undefined'&&RC_chapas.length)RC_chapas.length=0;
  if(typeof RC_cnt!=='undefined')for(const k in RC_cnt)if(RC_cnt[k])RC_cnt[k].hold=0;
  if(!(typeof M10!=='undefined'&&M10.fest))parts=parts.filter(q=>q.k==='txt');
}
{const u0=updEnemy;updEnemy=function(e){if(e&&e.isVillain&&FI_tapaJefe()){e.gone=true;return;}return u0.apply(this,arguments);};}
ON_START.push(()=>{if(FI.banOk)return;FI.banOk=true; // setBanner está en juego.js, que carga después
  const s0=setBanner;setBanner=function(s){if(FI_tapaJefe()&&FI_esAviso(s))return;return s0.apply(this,arguments);};});
function FI_sonido(){const t=FI.t;try{
  if(FI.parte===1){if(t>=300&&t<540&&FI_cuantos(t)>FI_cuantos(t-1))tone('square',1600,1200,0.03,0.04);
    if(t===600)tone('square',900,1300,0.05,0.05);
    if(t===660){noise(0.4,0.12,1200);tone('square',220,90,0.4,0.06);later(220,()=>tone('square',260,110,0.3,0.05));}}
  if(FI.parte===3&&t===360&&typeof HIS_bocina==='function')HIS_bocina();
  if(FI.parte===4&&t===150&&FI_engr()>=10)tone('sine',660,990,0.3,0.05);
}catch(e){}}
// dientes ya puestos en el engranaje de la pared (9 vuelan entre 5 s y 9 s, cada vez más rápido; el 10 a los 10 s)
function FI_cuantos(t){if(t<300)return 0;if(t>=600)return 10;const k=(t-300)/240;return Math.min(9,Math.floor(9*Math.sqrt(k)+0.0001));}
const FI_tasX=t=>Math.min(camX+VW*0.62-60,camX+20+Math.max(0,t-180)*0.6); // EL TASADOR entra caminando atado
const FI_engr=()=>typeof ENG_total==='function'?ENG_total():0;
const FI_R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};

// ---------- 1 · QUE VUELVA A GIRAR (en el mundo, en la arena de EL CUSTODIO) ----------
ON_DRAW.push(()=>{
  if(!FI.on||FI.parte!==1)return;const t=FI.t,cx=camX+VW*0.62,cy=GROUND-74,n=FI_cuantos(t);
  if(typeof H2_engranajePared==='function')try{H2_engranajePared(cx,cy,n,3);}catch(e){}
  if(t>=660&&typeof LUZ_halo==='function')LUZ_halo(cx,cy,60,'#ffd060',0.35+0.15*Math.sin(t/8));
  const kx=FI.cx||cx+76;if(typeof H2_custodio==='function')try{H2_custodio(kx,GROUND,{pose:t<840?'arrodillado':'sentado',cara:-1});}catch(e){}
  if(t>=840&&typeof gato!=='undefined'&&gato&&typeof OLI_sentado==='function'){gato.oculto=true;
    const k=Math.min(1,(t-840)/40);try{OLI_sentado(kx+(1-k)*-30,GROUND-FI_CABEZA*k,{cara:-1});}catch(e){}}
  if(t>=180){const tx=FI_tasX(t); // EL TASADOR atado entra con los liberados
    for(const s of[-1,1]){const px=tx+s*22; // dos liberados, uno a cada lado, con la soga en la mano
      if(typeof drawRig==='function'&&typeof SPR!=='undefined')try{ctx.save();ctx.translate(px,0);if(s>0)ctx.scale(-1,1);drawRig(SPR.a,{leg:'idle',ux:0,uy:0},0,-5,GROUND-16);ctx.restore();}catch(e){ctx.restore();} // los dos miran a EL TASADOR
      ctx.fillStyle='#b08a4a';ctx.fillRect(Math.round(Math.min(px,tx)+(s<0?4:2)),GROUND-9,Math.abs(px-tx)-4,1);}
    if(typeof TAS_dibujar==='function')try{TAS_dibujar(tx,GROUND,{pose:'atado',cara:1,t});if(typeof LUZ_halo==='function')LUZ_halo(tx+1,GROUND-15,5,'#ffd060',0.25+0.2*Math.sin(t/9)); /* sin etiqueta: el diente dorado del cuello late chiquito (Guion) */}catch(e){}
  }
  if(typeof globo==='function')for(const g of FI.globos){const d=t-g.t0;if(d>=0&&d<g.dur)try{globo(g.s,typeof g.x==='function'?g.x():g.x,g.y,{t:d,dur:g.dur});}catch(e){}} // globos con el reloj del final
  if(t>=660&&t<840&&t%3===0)for(let i=0;i<3;i++)parts.push({k:'p',x:camX+Math.random()*VW,y:(typeof camY==='number'?camY:0)+Math.random()*20,vx:rand(-0.2,0.2),vy:rand(0.4,1.1),g:0.02,life:90,maxl:90,size:Math.random()<0.5?1:2,col:Math.random()<0.6?'#a8703a':'#7a5028'}); // cae el óxido
});
ON_HUD.push(()=>{
  if(!FI.on)return;const t=FI.t;
  if(FI.parte===1){
    if(t>=660){ctx.fillStyle=`rgba(255,208,96,${(0.12*Math.min(1,(t-660)/60)).toFixed(3)})`;ctx.fillRect(0,0,W,HC);}
    if(t>=300&&t<600&&typeof HI_dienteDibujar==='function'&&typeof HIS_GEAR!=='undefined'){ // el diente que va volando de la placa al engranaje
      const n=FI_cuantos(t),k0=n<9?(t-300)/240:1;if(n<9){const tt=(k0*9)%1,gx=HX(camX+VW*0.62),gy=HY(GROUND-74),x=HIS_GEAR.x+(gx-HIS_GEAR.x)*tt,y=HIS_GEAR.y+(gy-HIS_GEAR.y)*tt-Math.sin(Math.PI*tt)*20;try{HI_dienteDibujar(Math.round(x)-2,Math.round(y)-2);}catch(e){}}}
    if(typeof HI_engranajeDibujar==='function'&&typeof HIS_GEAR!=='undefined'&&t<600)try{HI_engranajeDibujar(HIS_GEAR.x,HIS_GEAR.y,Math.max(0,9-FI_cuantos(t)),-1);}catch(e){}
  }
  if(FI.parte===2)FI_creditos(t);
  if(FI.parte===3)FI_postA(t);
  if(FI.parte===4)FI_postB(t);
  if(t>40)pxTxt(onTouch()?'TOCÁ PARA SEGUIR':'CUALQUIER TECLA: SEGUIR',W-6,HC-9,'rgba(244,238,224,0.5)','right');
});

// ---------- 2 · EL MUNDO SIN ÓXIDO ----------
const FI_MIS=[['#7a8aa8','#d8b890','ZONA ÓXIDO'],['#5a7a9a','#a8c8d8','PUERTO CENIZA'],['#5a8a6a','#b8d8a0','PANTANO TÓXICO'],['#c8905a','#f0d8a0','ARENAS DEL REY'],
  ['#4a5a8a','#c8c8e8','CIUDAD SIN LUNA'],['#5a4a9a','#d8a8f0','CIUDAD DE DATOS'],['#3a4a6a','#a8b8d8','NAVE A LA DERIVA'],['#4a7a4a','#c8e0a0','VALLE DEL TRUENO'],
  ['#5a4a6a','#d0b8d8','CIUDAD EMBRUJADA'],['#7a6a3a','#f0d890','TEMPLO PERDIDO']];
const FI_CRED=[['IDEA, DISEÑO Y DIRECCIÓN','FACU'],['PROGRAMACIÓN','FACU, CON AYUDA DE CLAUDE'],['ARTE','PIXEL ART ORIGINAL, EN CÓDIGO'],['MÚSICA Y SONIDO','ORIGINALES, CON WEB AUDIO'],
  ['PERSONAJES','FACU, JOSE, LAUTI Y OLIVER'],['DATOS DEL CLIMA','OPEN-METEO.COM · CC BY 4.0'],['GRACIAS','POR JUGAR'],['',''],['',''],['ÓXIDO','© 2026 FACU']];
function FI_villano(i,x,y){try{switch(i){
  case 0:if(typeof HI_bulonChico==='function')HI_bulonChico(x,y,{pose:'sentado',cara:-1});break;
  case 1:if(typeof CAM_ceniza==='function')CAM_ceniza(x,y,{mascara:false,cara:-1});break;
  case 2:if(typeof HIS_maceta==='function')HIS_maceta(x-7,y);break;
  case 3:if(typeof CAM_sarcofago==='function')CAM_sarcofago(x,y,2);break;
  case 4:if(typeof CAM_niebla==='function')CAM_niebla(x,y-60);break;
  case 5:if(typeof H2_calculadora==='function')H2_calculadora(x,y,{modo:'piso',t:FI.t});break;
  case 6:if(typeof H2_marana==='function')H2_marana(x,y);break;
  case 7:if(typeof H2_pastadora==='function')H2_pastadora(x,y,{cuadro:(FI.t>>4)%3,pala:'baja',cara:-1});break;
  case 8:if(typeof H2_espejo==='function')H2_espejo(x,y,{cara:'dormida',t:FI.t});break;
  case 9:if(typeof H2_custodio==='function')H2_custodio(x,y,{pose:'sentado',cara:-1});break;}}catch(e){}}
const FI_FRIGO=['#5a7a8a','#d8eef8','EL FRIGORÍFICO'],FI_FOTOS={};
function FI_foto(th){if(!(th in FI_FOTOS))try{FI_FOTOS[th]=ESC_fotoLimpia(th)||null;}catch(e){FI_FOTOS[th]=null;}return FI_FOTOS[th];}
// EL FRIGORÍFICO en los créditos: DON ESCARCHA descongelado, sin motor, estornudando; los liberados saludan (Guion)
function FI_escarcha(x,y,tt){
  const est=tt>=50&&tt<96,c1=tt>=80; // toma aire ~30 cuadros y estornuda (Personajes: pose 'estornudo', cuadro 0 y 1)
  try{if(typeof FRI_escarcha==='function')FRI_escarcha(x,y,{fase:3,sinMotor:true,pose:est?'estornudo':'quieto',cuadro:est?(c1?1:0):(tt>>4)%2,cara:-1,t:tt});}catch(e){}
  if(est&&c1)pxTxt(((TX.historia.frigorifico||{}).pierde||'¡ACHÍS!').replace(/\n/g,' '),x,y-58,'#e8f4fa','center');
  for(const s of[-1,1])if(typeof drawRig==='function'&&typeof SPR!=='undefined')try{ctx.save();ctx.translate(x+s*44,0);if(s>0)ctx.scale(-1,1);drawRig(SPR.a,{leg:'idle',ux:0,uy:(tt>>3)%2},0,-5,y-16);ctx.restore();}catch(e){ctx.restore();}
}
function FI_creditos(t){
  // una vuelta por misión, en el orden del juego (con EL FRIGORÍFICO son 11); fondo: la foto limpia de Escenarios si está
  const n=LEVELS.length,F=typeof MIS!=='undefined'?MIS.frigo:-1,oy=Math.round((HC-H)/2),i=Math.min(n-1,Math.floor(t/180)),tt=t%180,piso=oy+150;
  const fr=i===F,k=F>=0&&i>F?i-1:i,M=fr?FI_FRIGO:FI_MIS[Math.min(9,k)],foto=typeof ESC_fotoLimpia==='function'&&LEVELS[i]?FI_foto(LEVELS[i].theme):null;
  ctx.fillStyle='#0b0a10';cubrir();
  if(foto)ctx.drawImage(foto,0,oy);
  else{const g=ctx.createLinearGradient(0,oy,0,piso);g.addColorStop(0,M[0]);g.addColorStop(1,M[1]);ctx.fillStyle=g;ctx.fillRect(0,oy,W,piso-oy); // cielo limpio de cada misión
    FI_R(0,piso,W,H-150,'#2a2a30');FI_R(0,piso,W,1,'#5a5a62');
    for(let q=0;q<5;q++)FI_R(((q*83-t*0.6)%400+400)%400-40,piso-20-(q%3)*12,30+(q%2)*20,20+(q%3)*12,'rgba(18,12,24,0.25)');} // siluetas que pasan
  pxTxt('MISIÓN '+(i+1)+' · '+M[2],W/2,oy+18,'#fff8e0','center');
  if(fr)FI_escarcha(250,piso,tt);else FI_villano(k,250,piso);
  const ci=typeof charIdx==='number'?charIdx%3:0,orden=[ci,(ci+1)%3,(ci+2)%3];
  if(typeof AP_pj==='function')orden.forEach((c,k)=>AP_pj(c,120-k*18,piso,1,true,t));
  if(typeof CAT_drawPose==='function'&&typeof CAT_pose==='function')try{CAT_drawPose(CAT_pose({st:'follow',vx:1,onGround:true,x:t,dist:t,t}),136,piso-8,1);}catch(e){}
  const c=i===n-1?FI_CRED[9]:i<9?FI_CRED[i]:null;if(c&&c[0]){const a=Math.min(1,tt/20,(180-tt)/20);ctx.globalAlpha=Math.max(0,a);pxTxt(c[0],W/2,oy+40,'#ffe08a','center');pxTxt(c[1],W/2,oy+50,'#ffffff','center');ctx.globalAlpha=1;}
  const f=Math.max(0,1-tt/14,(tt-166)/14);if(f>0){ctx.fillStyle=`rgba(11,10,16,${f.toFixed(2)})`;cubrir();} // fundido entre misiones
}
// ---------- 3 · VUELVO EN 5 MINUTOS ----------
function FI_postA(t){
  const oy=Math.round((HC-H)/2),piso=oy+150;ctx.fillStyle='#0b0a10';cubrir();
  for(let k=0;k<8;k++)FI_R(0,oy+k*19,W,19,k%2?'#1a1a28':'#16162a');FI_R(0,piso,W,H-150,'#26242c');
  const baja=Math.min(1,t/120)*0; // la cámara "baja": el engranaje se va arriba y quedan las sogas
  const gy=oy+60-Math.min(40,Math.max(0,(t-120)/3));
  try{if(typeof OLI_engranajeGira==='function')OLI_engranajeGira(W/2,gy,t,2);}catch(e){}
  if(t>=120&&typeof TAS_sogas==='function'){ctx.save();ctx.translate(Math.round(W/2),piso);ctx.scale(2,2);try{TAS_sogas(0,0,true);if(typeof TAS_vuelvoCv==='undefined'||!TAS_vuelvoCv)TAS_sogas(-9999,-9999);const c=TAS_vuelvoCv;if(c)ctx.drawImage(c,Math.round(-c.width/2),-6-c.height);}catch(e){}ctx.restore();} // el remate: sogas y cartel centrados, enteros y derechos, ×2
}
// ---------- 4 · LA PUERTITA ----------
function FI_postB(t){
  const oy=Math.round((HC-H)/2),piso=oy+150,n=FI_engr();ctx.fillStyle='#0b0a10';cubrir();
  for(let k=0;k<8;k++)FI_R(0,oy+k*19,W,19,k%2?'#2a2620':'#26221c');FI_R(0,piso,W,H-150,'#2e2a22');
  const pr=t<120?0:Math.min(n,10),ab=false,llena=n>=10&&t>=150; // sin la misión 11 todavía, la puertita no se abre
  if(typeof H2_puertita==='function')try{H2_puertita(W/2,oy+92,{estado:ab?'abierta':'cerrada',prendidos:pr,t});}catch(e){}
  if(llena){ctx.save();ctx.globalCompositeOperation='lighter';for(const[dx,dy,w,h]of[[-1,-26,2,52],[-26,-1,52,2]]){ctx.fillStyle=`rgba(255,208,96,${(0.25+0.1*Math.sin(t/7)).toFixed(2)})`;ctx.fillRect(W/2+dx,oy+92+dy,w,h);}ctx.restore(); // luz por las rendijas
    if(typeof AP_pj==='function'&&typeof TU_IDX==='number'&&TU_IDX>=0)try{AP_pj(TU_IDX,W/2-60,piso,1,false,t);}catch(e){}}
  if(t>=150&&n<10){const f=TX.historia&&TX.historia.final;pxTxt(tx((f&&f.faltanPinones)||'MISIÓN SECRETA 11 · TE FALTAN {n}',{n:10-n}),W/2,oy+130,'#c8bca8','center');}
  if(llena&&t>=200&&typeof globo==='function'){const d=typeof GL_diferir!=='undefined'&&GL_diferir;if(d)GL_diferir=false;try{pfFlota('¡BIP!',W/2-56,piso-26,'#9ad0ff',1);}catch(e){}if(d)GL_diferir=true;} // en el HUD los globos no esperan la cola
}
