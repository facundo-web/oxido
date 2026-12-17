'use strict';
// Óxido · Marca de arriba (Mecánicas, 15 dic; OK de Dirección de Arte)
// Cuando un héroe sale entero por arriba de la pantalla (salto alto, doble salto de JOSE), un chevrón de 8×5 en el borde
// de arriba, en su x, del color de su jugador (J1 #ffe08a, J2 #7ad8ff) con la tinta #16131e. Sin parpadeo ni latido.
// · Aparece cuando la caja del héroe (hurtbox) está entera arriba del borde; se va cuando vuelve a asomar 2 unidades.
// · Va encima del HUD (envuelve drawHUD). Si los dos están afuera y cerca, la del J2 se corre para que no se tapen.
// · Por ahora solo M1 con el doble y sin táctil; MA_rige() lo decide (la extensión la decide Coordinación).
// · Cuando ningún héroe está afuera no dibuja nada: la pantalla queda igual al píxel.
// Prefijo MA_.
const MA_TINTA='#16131e',MA_COL=['#ffe08a','#7ad8ff'],MA_ANCHO=8,MA_ALTO=5,MA_TINTA_G=1,MA_BRAZO=2,MA_MARGEN=2;
const MA_rige=()=>typeof DBL_on==='function'&&DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0
  &&!(typeof navigator!=='undefined'&&navigator.maxTouchPoints>0)&&(state==='play'||state==='pause');
// ¿afuera? con histéresis: entra cuando el pie de la caja pasa el borde, sale cuando vuelve a asomar MA_MARGEN
function MA_afuera(p){
  if(!p||p.dead){if(p)p.MA_fuera=false;return false;}
  const hb=hurtbox(p),pie=hb.y+hb.h,borde=typeof camY==='number'?camY:0;
  p.MA_fuera=p.MA_fuera?pie<borde+MA_MARGEN:pie<borde;
  return p.MA_fuera;
}
// el chevrón con la punta en (x, y): relleno del color y contorno de tinta (MA_TINTA_G de grueso, por fuera)
function MA_chevron(x,y,col){
  // brazo de MA_BRAZO de grueso (perpendicular): k es su corte vertical y m la pendiente; k=t·√(1+m²) con m=(h−k)/w
  const w=MA_ANCHO/2,h=MA_ALTO;let k=MA_BRAZO;for(let i=0;i<20;i++)k=MA_BRAZO*Math.hypot(1,(h-k)/w);
  const forma=()=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y+h-k);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+k);ctx.lineTo(x-w,y+h);ctx.lineTo(x-w,y+h-k);ctx.closePath();};
  ctx.lineJoin='miter';ctx.miterLimit=3;
  forma();ctx.strokeStyle=MA_TINTA;ctx.lineWidth=MA_TINTA_G*2;ctx.stroke();
  forma();ctx.fillStyle=col;ctx.fill();
}
function MA_dibujar(){
  if(!MA_rige()||typeof players==='undefined')return;
  const fuera=[];
  for(const p of players)if(MA_afuera(p)){const hb=hurtbox(p);fuera.push({x:HX(hb.x+hb.w/2),s:p.slot|0});}
  if(!fuera.length)return;
  const lim=MA_ANCHO/2+MA_TINTA_G+1,cl=x=>Math.max(lim,Math.min(W-lim,x));
  for(const f of fuera)f.x=cl(f.x);
  // los dos afuera y cerca: el J2 se corre al lado que tenga lugar
  const sep=MA_ANCHO+MA_TINTA_G*2+1;
  if(fuera.length===2&&Math.abs(fuera[0].x-fuera[1].x)<sep){
    const[a,b]=fuera[0].s===0?fuera:[fuera[1],fuera[0]],lado=b.x>=a.x?1:-1;
    b.x=a.x+lado*sep;if(b.x!==cl(b.x))b.x=a.x-lado*sep;
  }
  const y=(typeof camOY==='function'?camOY():0)+MA_TINTA_G*1.25+0.5; // la tinta en la punta (inglete) no se corta arriba
  ctx.save();ctx.setTransform(S,0,0,S,0,0);ctx.globalAlpha=1;
  for(const f of fuera)MA_chevron(f.x,y,MA_COL[f.s]||MA_COL[0]);
  ctx.restore();
}
{const MA_hud0=drawHUD;drawHUD=function(){MA_hud0.apply(this,arguments);try{MA_dibujar();}catch(e){}};}
