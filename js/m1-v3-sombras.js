'use strict';
// Óxido · M1 v3 · sombra de contacto de la caja, el cofre y los premios (Escenarios, pedido de Dirección, 14 dic).
// Las piezas v3 de Personajes (m1-v3-figuras.js) se dibujan por fuera del gancho del escenario y perdieron la sombra
// de la versión Hondo. Esto suma SOLO la sombra, debajo de la pieza: chata, del ancho de la pieza, la misma de siempre
// (ESC_sombraContacto), 1 punto más ancha a cada lado y 1 más abajo para que asome bajo la pieza v3 (que llega justo al piso). Solo en M1 con el doble. Va después de m1-v3-figuras.js.
(function(){
if(typeof drawCrate!=='function'||typeof ESC_sombraContacto!=='function')return;
const enM1=()=>typeof DBL_on==='function'&&DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0&&typeof ESC_def==='function';
const sombra=(cx,w,y,al)=>{try{ESC_sombraContacto(ESC_def(),cx,w,y,al);}catch(e){}};
// caja 14×14 y cofre 16×16: apoyados en el piso (como en la versión Hondo); en una plataforma no llevan
const dc=drawCrate;drawCrate=function(c){
  if(enM1()&&!c.armored&&c.y+14>=GROUND-1)sombra(Math.round(c.x)+7,17,GROUND+1,0.6);
  return dc.apply(this,arguments);};
const dv=drawVault;drawVault=function(c){
  if(enM1()&&c.y+16>=GROUND-1)sombra(Math.round(c.x)+8,19,GROUND+1,0.6);
  return dv.apply(this,arguments);};
// premios (10×10): una sombra más chica y más tenue, solo quietos y apoyados (piso o el piso propio del premio);
// no sigue el vaivén de la plaquita, así se lee que flota apenas sobre el suelo
const piso=k=>k.vy!==0?null:(k.y+k.h>=GROUND-2?GROUND:(k.piso&&k.y+k.h>=k.piso-2?k.piso:null));
const dp=drawPickup;drawPickup=function(k){
  if(enM1()&&!(k.life<150&&(T>>2)%2)){const y=piso(k);if(y!==null)sombra(Math.round(k.x)+5,9,y+1,0.55);}
  return dp.apply(this,arguments);};
})();
