'use strict';
// Óxido · Jefes de EL FRIGORÍFICO (de Mecánicas). Va después de js/mision-frigorifico.js. Prefijo FRJ_.
// El dibujo lindo es de Personajes (js/arte-frigorifico.js): FRI_escarcha(x,yPiso,op) y, cuando esté, FRI_camara(x,yPiso,op).
// Hasta que lleguen, cada uno tiene un dibujo provisorio.
//
// JEFE CHICO · LA CÁMARA: una puerta de cámara frigorífica que camina (sobre cemento). Cerrada, las balas rebotan.
//   SOPLA: avisa (la manija tiembla y se escapa escarcha por la goma) y se abre: larga niebla helada que empuja y deja el
//   piso resbaloso un rato. Abierta, adentro brilla la luz: ahí se le pega.
//   MUERDE: se echa para atrás y se tira adelante abriendo y cerrando la puerta (muerde con la goma, sin dientes:
//   Dirección de Arte, 11 dic). Después queda abierta, cansada: se le pega. Con la mitad de vida: más rápida y sopla dos veces.
// VILLANO · DON ESCARCHA: un oso blanco con un motor de heladera viejo atado con correas, sobre bloques de hielo en el
//   agua. Camina en su bloque y SALTA de bloque en bloque. RUGIDO: el motor sopla niebla baja que rueda por el piso
//   (saltala). Después del rugido el motor queda recalentado un rato: los tiros cuentan doble. ZARPAZO si estás cerca.
//   Cada vez que pierde un tercio, el motor FALLA y se derrite un bloque de la punta (con los mismos avisos del piso):
//   queda menos piso, nunca un hueco imposible. Al perder estornuda (¡ACHÍS!) y se descongela todo.

const FRJ_nom=(k,d)=>typeof TX!=='undefined'&&TX.jefes&&TX.jefes[k]&&TX.jefes[k].nombre||d;
const FRJ_txt=(k,c,d)=>typeof TX!=='undefined'&&TX.jefes&&TX.jefes[k]&&TX.jefes[k][c]||d;
const FRJ_pc=()=>{const o=P.ride||P;return{x:o.x+(o.w||8)/2,y:o.y+(o.h||18)/2};};
function FRJ_pegaRect(r,n){eachPlayer(p=>{if(!p.dead&&overlap(hurtbox(),r))hurtPlayer(n||1);});}
function FRJ_escarcha(x,y,n){for(let i=0;i<n;i++)parts.push({k:'smoke',col:'220,236,246',x:x+rand(-2,2),y:y+rand(-2,2),vx:rand(-0.3,0.3),vy:rand(-0.2,0.1),life:rand(18,30),maxl:30,size:rand(1.2,2.2)});}

// cerrado = blindado; los tiros al motor recalentado cuentan doble
{const d0=dmg;dmg=function(e,n){
  if(e&&e.friBlind&&e.friBlind()&&hittable(e)){if(T-(e._friPing||-9)>=4){e._friPing=T;SFX.ping();spark(e.x+e.w/2,e.y+e.h/2,'#9aa0a8',e.face||-1);}return;}
  if(e&&e.friMul)n*=e.friMul();return d0(e,n);};}

// ---------- la niebla que deja el piso resbaloso un rato (zona de terreno.js) ----------
function FRJ_zonaEscarcha(x0,x1,vida){
  if(typeof TR==='undefined')return;
  TR.zonas.push({tipo:'escarcha',x0,x1,y:GROUND,agarre:0.18,vida,upd(z){if(--z.vida<=0)z.off=true;},
    dibujar(z){if(z.off)return;const a=Math.min(1,z.vida/40)*0.55;ctx.fillStyle='rgba(236,246,252,'+a.toFixed(2)+')';ctx.fillRect(z.x0,GROUND-1,z.x1-z.x0,2);
      ctx.fillStyle='rgba(255,255,255,'+(a*0.8).toFixed(2)+')';for(let x=z.x0+3;x<z.x1;x+=9)ctx.fillRect(x,GROUND-2,3,1);}});
}

// =====================================================================
// JEFE CHICO · LA CÁMARA
// =====================================================================
function FRJ_mkCamara(A){return{type:'friCamara',isBoss:true,A,x:A+W+20,y:GROUND-44,w:30,h:44,hp:0,max:100,state:'enter',t:0,mt:0,face:-1,flash:0,score:3500,
  mode:'camina',cd:50,seq:0,vx:0,abre:0,tiembla:0,soplos:0,anim:0,noPush:false,touch:1,
  friBlind(){return this.abre<0.5;},upd:FRJ_updCamara,draw:FRJ_drawCamara};}
function FRJ_updCamara(b){
  b.t++;b.mt++;b.anim++;if(b.flash>0)b.flash--;
  const A=b.A,ph2=b.hp<b.max*0.5,pc=FRJ_pc(),cx=b.x+b.w/2,lo=A+6,hi=A+W-b.w-6;
  if(b.state==='enter'){b.x-=1;b.face=-1;if(b.t%14===0){dust(b.x+4,GROUND,2);noise(0.06,0.08,300);}
    if(b.x<=A+220){b.x=A+220;b.state='intro';b.t=0;b.hp=0;}return;}
  if(b.state==='intro'){bossIntro(b,50);b.abre=b.t<25?0:Math.min(0.3,(b.t-25)/40);return;}
  if(b.state==='dying'){b.abre=Math.min(1,b.abre+0.03);b.vx=0;if(b.t%6===0)FRJ_escarcha(b.x+b.w/2,b.y+b.h/2,3);
    if(b.t%12===0)explodeFx(b.x+rand(2,b.w-2),b.y+rand(4,b.h-6),rand(6,9));
    if(b.t>=120)bossDone(b);return;}
  const abrir=v=>{b.abre+=(v-b.abre)*0.25;};
  switch(b.mode){
  case 'camina':{b.face=pc.x<cx?-1:1;abrir(0);b.tiembla=0;
    const sp=ph2?0.75:0.5,tx=clamp(pc.x<cx?pc.x+60:pc.x-60-b.w,lo,hi);b.vx+=(clamp(tx-b.x,-sp,sp)-b.vx)*0.15;b.x+=b.vx;
    if(b.anim%20===0)noise(0.05,0.06,260);
    if(--b.cd<=0){const s=['sopla','muerde','sopla','muerde','muerde'];const a=s[b.seq++%s.length];b.mt=0;b.vx=0;
      if(a==='sopla'){b.mode='soplaT';b.soplos=ph2?2:1;}else b.mode='muerdeT';}
    break;}
  case 'soplaT':{const tel=ph2?24:36;b.face=pc.x<cx?-1:1;b.tiembla=1;
    if(b.mt%5===0)FRJ_escarcha(b.face>0?b.x+b.w:b.x,b.y+rand(6,b.h-4),1); // se escapa por la goma
    if(b.mt%8===0)tone('square',90,80,0.04,0.02);
    if(b.mt>=tel){b.mode='sopla';b.mt=0;noise(0.5,0.1,900);
      const x0=b.face>0?b.x+b.w:b.x-130,x1=x0+130;FRJ_zonaEscarcha(clamp(x0,A,A+W),clamp(x1,A,A+W),300);}
    break;}
  case 'sopla':{abrir(1);b.tiembla=0;
    // niebla baja que empuja (no es un rayo: rueda por el piso)
    if(b.mt%2===0&&typeof FRI_rafaga!=='function')for(let i=0;i<2;i++)parts.push({k:'smoke',col:'226,240,248',x:b.face>0?b.x+b.w:b.x,y:GROUND-rand(2,12),vx:b.face*rand(1.2,2.4),vy:rand(-0.1,0.1),life:rand(30,44),maxl:44,size:rand(2,3.2)});
    for(const p of players){if(p.dead)continue;const o=p.ride||p,ox=o.x+(o.w||8)/2,d=(ox-cx)*b.face;
      if(d>0&&d<150&&o.y+(o.h||18)>GROUND-30)o.x=clamp(o.x+b.face*(p.ride?0.5:0.8),camX+2,camX+VW-(o.w||8)-2);}
    if(b.mt>=70){if(--b.soplos>0){b.mode='soplaT';b.mt=14;}else{b.mode='camina';b.cd=ph2?40:60;}}
    break;}
  case 'muerdeT':{const tel=ph2?20:28;b.face=pc.x<cx?-1:1;b.x-=b.face*0.3;b.tiembla=0.5;if(b.mt>=tel){b.mode='muerde';b.mt=0;b.vx=b.face*(ph2?3.4:2.8);}break;}
  case 'muerde':{b.x+=b.vx;b.abre=0.5+0.5*Math.abs(Math.sin(b.mt*0.45));b.touch=2;if(b.mt%5===0){tone('square',160,90,0.05,0.03);dust(b.x+b.w/2,GROUND,2);}
    if(b.x<=lo||b.x>=hi||b.mt>=30){b.x=clamp(b.x,lo,hi);b.vx=0;b.mode='cansada';b.mt=0;b.touch=1;shake=Math.max(shake,3);}
    break;}
  case 'cansada':{abrir(0.9);if(b.mt%10===0)FRJ_escarcha(b.x+b.w/2,b.y+10,1);if(b.mt>=(ph2?40:56)){b.mode='camina';b.cd=ph2?35:55;}break;}
  }
  b.x=clamp(b.x,A+2,A+W-b.w-2);
  bossContact(b);
}
function FRJ_drawCamara(b){
  const fl=b.flash>0||(b.state==='dying'&&(T>>2)%2);
  if(typeof FRI_camara==='function'){ // dibujo de Personajes: puerta 0 cerrada · 1 entreabierta · 2 abierta (brilla el compresor)
    const pu=b.abre<0.25?0:b.abre<0.75?1:2,at=b.mode==='muerde'||b.mode==='muerdeT'||b.mode==='soplaT';
    FRI_camara(b.x+b.w/2+(b.tiembla?Math.round(Math.sin(T*1.7)*b.tiembla):0),b.y+b.h,{puerta:pu,cuadro:Math.abs(b.vx)>0.15?(b.anim>>3)%3:0,cara:b.face,t:b.t,flash:fl,ataca:at,muerde:b.mode==='muerde'});
    if(b.mode==='sopla'&&typeof FRI_rafaga==='function')FRI_rafaga(b.face>0?b.x+b.w:b.x,GROUND-10,b.face,b.mt);
    return;}
  const x=q(b.x+(b.tiembla?Math.sin(T*1.7)*b.tiembla:0)),y=q(b.y),w=b.w,h=b.h,C=c=>fl?'#fff':c;
  // el marco y adentro (la luz que brilla cuando está abierta: el punto débil)
  ctx.fillStyle=C('#17141f');ctx.fillRect(x-1,y-1,w+2,h+1);ctx.fillStyle=C('#3a4a5e');ctx.fillRect(x,y,w,h);
  if(b.abre>0.05){ctx.fillStyle=C('#fff6c8');ctx.fillRect(x+4,y+6,w-8,h-14);ctx.fillStyle=C('#ffd25a');ctx.fillRect(x+w/2-3,y+h/2-6,6,8);}
  // la hoja: se abre hacia el lado donde mira
  const hw=Math.max(3,Math.round(w*(1-b.abre))),hx=b.face>0?x+w-hw:x;
  ctx.fillStyle=C('#d8dce4');ctx.fillRect(hx,y+1,hw,h-2);ctx.fillStyle=C('#f0f2f6');ctx.fillRect(hx+1,y+2,Math.max(1,hw-3),2);
  ctx.fillStyle=C('#2a2a34');ctx.fillRect(b.face>0?hx:hx+hw-2,y+2,2,h-4); // la goma
  if(hw>8){ctx.fillStyle=C('#8a929c');ctx.fillRect(b.face>0?hx+3:hx+hw-7,y+h/2-4,4,8);ctx.fillStyle=C('#5a6270');ctx.fillRect(b.face>0?hx+3:hx+hw-7,y+h/2-1,4,2);} // la manija
  ctx.fillStyle=C('#17141f');ctx.fillRect(x+3,y+h-2,6,3);ctx.fillRect(x+w-9,y+h-2,6,3); // patas cortas
}

// =====================================================================
// VILLANO · DON ESCARCHA
// =====================================================================
const FRJ_W=()=>typeof FRI_ESCARCHA!=='undefined'&&FRI_ESCARCHA?FRI_ESCARCHA:{w:56,h:40,motor:{x:22,y:-4}};
const FRJ_bloques=()=>FRI.hielo?FRI.hielo.tramos.filter(t=>t.arena&&!t.agua&&t.est!=='cae'):[];
const FRJ_bloqueEn=x=>FRJ_bloques().find(t=>x>=t.x0-2&&x<=t.x1+2)||null;
const FRJ_piso=()=>GROUND;
function FRJ_mkEscarcha(A){const g=FRJ_W();return{type:'friEscarcha',isBoss:true,A,x:A+W-g.w-14,y:-60,w:g.w,h:g.h,hp:0,max:320,state:'enter',t:0,mt:0,face:-1,flash:0,score:8000,
  mode:'camina',cd:60,seq:0,vx:0,vy:0,fase:1,pose:'quieto',cuadro:0,motorT:0,salto:null,noPush:true,touch:1,
  friMul(){return this.motorT>0?2:1;},upd:FRJ_updEscarcha,draw:FRJ_drawEscarcha};}
function FRJ_fallaMotor(b){
  // se derrite el bloque de la punta más lejos de él (con los avisos de siempre); siempre quedan 3
  const bs=FRJ_bloques().filter(t=>t.est==='firme');if(bs.length<=3)return;
  const cx=b.x+b.w/2,izq=bs[0],der=bs[bs.length-1],t=Math.abs(izq.x0-cx)>Math.abs(der.x1-cx)?izq:der;
  t.est='grieta';t.k=0;setBanner(FRJ_txt('escarcha','motor','¡EL MOTOR FALLA!'),70);noise(0.4,0.12,500);shake=Math.max(shake,4);
}
function FRJ_updEscarcha(b){
  b.t++;b.mt++;if(b.flash>0)b.flash--;if(b.motorT>0)b.motorT--;
  const A=b.A,pc=FRJ_pc(),cx=b.x+b.w/2,piso=FRJ_piso();
  if(b.state==='enter'){b.pose='salta';b.cuadro=2;b.vy=Math.min(b.vy+0.3,7);b.y+=b.vy;
    if(b.y>=piso-b.h){b.y=piso-b.h;b.state='intro';b.t=0;b.hp=0;shake=Math.max(shake,6);noise(0.4,0.2,300);dust(cx,piso,8);}return;}
  if(b.state==='intro'){bossIntro(b,60);b.pose=b.t<40?'rugido':'quieto';b.cuadro=b.t>>3;if(b.t%4===0)FRJ_escarcha(cx+b.face*-14,b.y+8,1);return;}
  if(b.state==='dying'){b.pose='quieto';b.vx=0;
    if(b.t===60){setBanner(typeof TX!=='undefined'&&TX.historia&&TX.historia.frigorifico&&TX.historia.frigorifico.pierde||'¡ACHÍS!',60);noise(0.3,0.2,1200);shake=Math.max(shake,5);if(typeof ESC_frigoDeshielo==='function')ESC_frigoDeshielo(true);}
    if(b.t===110)setBanner(FRJ_txt('escarcha','descongela','¡SE DESCONGELA TODO!'),80);
    if(b.t<60&&b.t%10===0)explodeFx(b.x+rand(4,b.w-4),b.y+rand(2,b.h-6),rand(6,10));
    if(b.t%7===0)FRJ_escarcha(b.x+rand(4,b.w-4),b.y+rand(0,b.h),2);
    if(b.t>=150)bossDone(b);return;}
  // fases: cada tercio que pierde, el motor falla
  const fase=b.hp>b.max*2/3?1:b.hp>b.max/3?2:3;if(fase>b.fase){b.fase=fase;FRJ_fallaMotor(b);}
  const mio=FRJ_bloqueEn(cx),deP=FRJ_bloqueEn(pc.x),rapido=b.fase>=2;
  // si su bloque se está derritiendo, salta a otro
  if(b.mode==='camina'&&mio&&mio.est!=='firme')b.cd=Math.min(b.cd,1);
  switch(b.mode){
  case 'camina':{b.face=pc.x<cx?-1:1;b.pose='camina';b.cuadro=(b.t>>3)%4;
    if(mio){const lo=mio.x0+2,hi=mio.x1-b.w-2,tx=clamp(pc.x-b.w/2,lo,Math.max(lo,hi)),sp=rapido?0.8:0.6;b.vx+=(clamp(tx-b.x,-sp,sp)-b.vx)*0.15;b.x+=b.vx;}
    if(Math.abs(pc.x-cx)<b.w/2+20&&Math.abs(pc.y-(b.y+b.h/2))<30&&b.cd>10){b.mode='zarpaT';b.mt=0;break;}
    if(--b.cd<=0){b.mt=0;b.vx=0;
      const otro=deP&&deP!==mio?deP:null,mal=mio&&mio.est!=='firme';
      if(otro||mal){let dst=otro;if(mal||!dst||dst.est!=='firme'){const bs=FRJ_bloques().filter(t=>t.est==='firme'&&t!==mio);dst=bs.sort((a,c)=>Math.abs((a.x0+a.x1)/2-pc.x)-Math.abs((c.x0+c.x1)/2-pc.x))[0];}
        if(dst){b.mode='saltaT';b.salto={x0:b.x,x1:clamp((dst.x0+dst.x1)/2-b.w/2,A+2,A+W-b.w-2),y0:b.y};break;}}
      b.mode='rugidoT';}
    break;}
  case 'saltaT':{b.pose='salta';b.cuadro=0;if(b.mt>=(rapido?12:18)){b.mode='salta';b.mt=0;noise(0.15,0.1,600);}break;}
  case 'salta':{const s=b.salto,D=40,k=Math.min(1,b.mt/D);b.pose='salta';b.cuadro=k<0.5?1:2;
    b.x=s.x0+(s.x1-s.x0)*k;b.y=s.y0-Math.sin(k*Math.PI)*48;b.face=s.x1>s.x0?1:-1;
    if(k>=1){b.y=piso-b.h;b.mode='camina';b.cd=rapido?40:60;b.salto=null;shake=Math.max(shake,5);noise(0.3,0.2,300);dust(b.x+b.w/2,piso,8);
      FRJ_pegaRect({x:b.x-6,y:piso-10,w:b.w+12,h:10},1);}
    break;}
  case 'rugidoT':{b.pose='rugido';b.cuadro=0;b.face=pc.x<cx?-1:1;if(b.mt%6===0)FRJ_escarcha(cx-b.face*16,b.y+6,1);if(b.mt%10===0)tone('sawtooth',90,70,0.08,0.03);
    if(b.mt>=(rapido?24:34)){b.mode='rugido';b.mt=0;noise(0.6,0.12,700);
      FRJ_niebla(b.face>0?b.x+b.w:b.x,b.face,A,rapido?1.5:1.2);if(b.fase>=3)FRJ_niebla(b.face>0?b.x:b.x+b.w,-b.face,A,1.2);}
    break;}
  case 'rugido':{b.pose='rugido';b.cuadro=1+((b.mt>>3)%2);if(b.mt%3===0)FRJ_escarcha(cx-b.face*14,b.y+4,1);
    if(b.mt>=50){b.mode='camina';b.cd=rapido?45:70;b.motorT=110;}
    break;}
  case 'zarpaT':{b.pose='zarpazo';b.cuadro=0;b.face=pc.x<cx?-1:1;if(b.mt>=(rapido?27:30)){b.mode='zarpa';b.mt=0;tone('square',300,120,0.08,0.04);}break;}
  case 'zarpa':{b.pose='zarpazo';b.cuadro=1;if(b.mt===2)FRJ_pegaRect({x:b.face>0?b.x+b.w-6:b.x-22,y:b.y+4,w:28,h:b.h-4},1);
    if(b.mt>=16){b.mode='camina';b.cd=rapido?30:45;}break;}
  }
  if(b.mode!=='salta'){b.y=piso-b.h;}
  b.x=clamp(b.x,A+2,A+W-b.w-2);
  // el motor recalentado echa humo
  if(b.motorT>0&&b.t%5===0){const g=FRJ_W(),mx=b.face>0?b.x+g.motor.x:b.x+b.w-g.motor.x;parts.push({k:'smoke',col:'90,90,100',x:mx,y:b.y+Math.max(0,g.motor.y+6),vx:rand(-0.2,0.2),vy:-0.5,life:24,maxl:24,size:1.6});}
  bossContact(b);
}
// la niebla baja del rugido: rueda por el piso (y sobre el agua), se salta
function FRJ_niebla(x,dir,A,sp){eproj.push({kind:'friNiebla',x,y:GROUND-6,dir,sp,A,t:0,r:6,upd:FRJ_nieblaUpd,draw:FRJ_nieblaDraw});}
function FRJ_nieblaUpd(o,hb){
  o.t++;o.x+=o.dir*o.sp;if(o.t%2===0)parts.push({k:'smoke',col:'226,240,248',x:o.x+rand(-6,6),y:GROUND-rand(2,10),vx:o.dir*0.3,vy:-0.1,life:22,maxl:22,size:rand(2,3)});
  if(hb&&hb.y+hb.h>GROUND-14&&o.x>hb.x-8&&o.x<hb.x+hb.w+8){hurtPlayer(1);o.gone=true;return;}
  if(o.x<o.A-4||o.x>o.A+W+4)o.gone=true;
}
function FRJ_nieblaDraw(o){const x=q(o.x);ctx.fillStyle='rgba(226,240,248,0.55)';ctx.fillRect(x-10,GROUND-12,20,10);ctx.fillStyle='rgba(255,255,255,0.6)';ctx.fillRect(x-7,GROUND-9,14,4);}
// aviso de la zarpa: ~0,45–0,5 s con un '!' grande que late junto a la pata, arriba de globos y humo (capa del HUD) (Coordinación, 13 dic)
function FRJ_avisoZarpa(b){}
ON_HUD.push(()=>{if(state!=='play')return;for(const b of enemies){if(b.gone||b.type!=='friEscarcha'||b.mode!=='zarpaT')continue;
  const on=(b.mt>>2)%2===0,x=HX(b.face>0?b.x+b.w+7:b.x-7),y=HY(b.y+b.h-14);
  pxTxt('!',x,y-(on?1:0),on?'#ffffff':'#ffe08a','center',2);}});
function FRJ_drawEscarcha(b){
  const fl=b.flash>0||(b.state==='dying'&&(T>>2)%2);
  if(typeof FRI_escarcha==='function'){FRI_escarcha(b.x+b.w/2,b.y+b.h,{fase:b.fase,pose:b.pose,cuadro:b.cuadro,cara:b.face,t:b.t,flash:fl});FRJ_avisoZarpa(b);}
  else{FRJ_avisoZarpa(b);const x=q(b.x),y=q(b.y),C=c=>fl?'#fff':c;
    ctx.fillStyle=C('#17141f');ctx.fillRect(x-1,y+7,b.w+2,b.h-6);ctx.fillStyle=C('#e8e0d0');ctx.fillRect(x,y+8,b.w,b.h-9);
    const hx=b.face>0?x+b.w-16:x;ctx.fillStyle=C('#e8e0d0');ctx.fillRect(hx,y+2,16,14);ctx.fillStyle=C('#2a2a34');ctx.fillRect(b.face>0?hx+12:hx+1,y+8,3,2);
    const mx=b.face>0?x+4:x+b.w-24;ctx.fillStyle=C('#c8c8d0');ctx.fillRect(mx,y,20,18);ctx.fillStyle=C('#17141f');for(let i=0;i<4;i++)ctx.fillRect(mx+2,y+3+i*4,16,1);
    ctx.fillStyle=C('#7a5a3a');ctx.fillRect(x+8,y+12,b.w-16,2);}
  // el motor recalentado: se marca rojo (ahí los tiros cuentan doble)
  if(b.motorT>0&&b.state==='fight'&&(b.motorT>30||(T>>2)%2)){const g=FRJ_W(),mx=b.face>0?b.x+g.motor.x:b.x+b.w-g.motor.x;ctx.fillStyle='rgba(255,90,60,0.55)';ctx.fillRect(q(mx-7),q(b.y+Math.max(0,g.motor.y+4)),14,10);}
}

BOSSES[FRI_IDX]={mini:{name:FRJ_nom('camara','LA CÁMARA'),make:FRJ_mkCamara},villain:{name:FRJ_nom('escarcha','DON ESCARCHA'),make:FRJ_mkEscarcha,g:'*',col:'#bfe0f0'}};
