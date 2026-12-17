'use strict';
// Óxido · ?doble=1: personajes al doble de puntos, de prueba (ficha notas/arte/fichas/c-y-a-doble.md). Prefijo DBL_.
// Sin ?doble=1 este archivo no cambia nada.
// · La grilla nítida (juego.js, GN_mundo) dibuja el lienzo chico a 2 puntos por unidad de mundo y lo agranda con N par.
// · Los sets al doble (arte-doble.js, DOB_build: lienzos de 28 de ancho, set.x2) se marcan con _x2 en cada lienzo:
//   drawImage(img, x, y) con un lienzo _x2 lo dibuja a la mitad, así que mide lo mismo en el mundo en TODOS los que
//   dibujan sets (drawRig, agachado, espera, entradas, aliados, M6…) sin tocar cada uno. Cajas y colisiones no cambian.
// · Ojo: copiar un lienzo _x2 a otro lienzo pide drawImage(img,0,0,w,h); con (img,x,y) sale a la mitad.
// · El borde de luz de un lienzo _x2 se hace con DOB_luz (tinta de 2 y luz de 2 por dentro) en vez de LUZ_procesar.
// · El arma del jugador con set al doble sale con DOB_arma (que para lo que no conoce, como el arpón, llama a la de hoy).
// M1 v3 (Facu, 14 dic: "Sí, programala"): en Mac (sin pantalla táctil) M1 va al doble por defecto, sin ?doble=1.
// Las otras misiones quedan como hoy. DOBLE dice si se instala lo del doble; DBL_on() si rige en este momento.
// ?doble=0 lo apaga también en M1 (para comparar).
const DBL_URL=/[?&]doble=1\b/.test(location.search),DBL_M1=!(navigator.maxTouchPoints>0)&&!/[?&]doble=0\b/.test(location.search);
const DOBLE=DBL_URL||DBL_M1;let DBL_m1=false;
const DBL_JUEGO=new Set(['play','pause','win','over','trans','split','fin']); // pantallas donde se ve el mundo de la misión
function DBL_enM1(){return typeof levelIdx!=='undefined'&&levelIdx===0&&typeof state!=='undefined'&&DBL_JUEGO.has(state);}
function DBL_on(){return DBL_URL||(DBL_M1&&DBL_enM1());}
function DBL_marcar(set){
  if(!set)return set;const m=v=>{if(Array.isArray(v))v.forEach(c=>{if(c&&c.getContext)c._x2=true;});};
  for(const k in set){const v=set[k];if(k==='lo'&&v&&typeof v==='object')for(const q in v)m(v[q]);else m(v);}
  return set;
}
if(DOBLE){
  // drawImage(img,x,y) con un lienzo al doble: a la mitad (las otras formas ya dicen el tamaño)
  {const P2=CanvasRenderingContext2D.prototype,di0=P2.drawImage;
    P2.drawImage=function(img,a,b,c,d,e,f,g,h){if(img&&img._x2){if(arguments.length===3)return di0.call(this,img,a,b,img.width/2,img.height/2);
      if(arguments.length===9)return di0.call(this,img,a*2,b*2,c*2,d*2,e,f,g,h);} /* recortes (retrato del HUD: 0,0,14,8) en unidades de hoy */
    return di0.apply(this,arguments);};}
  // héroes: charSet devuelve el set al doble si Personajes ya lo dibujó (por ahora FACU); si no, el de hoy
  try{const cs0=charSet,cache={};charSet=function(ci,k){if(!DBL_on())return cs0.apply(this,arguments);const key=ci+'|'+(k|0);
      if(!(key in cache)){let d=null;try{d=typeof DOB_build==='function'?DOB_build(ci,k|0):null;}catch(e){d=null;}cache[key]=d?DBL_marcar(d):null;}
      const d=cache[key];if(!d)return cs0.apply(this,arguments);return typeof LUZ_setCon==='function'?LUZ_setCon(d):d;};}catch(e){}
  // enemigos de M1: los chatarreros que arma PA_armar(0) (pieles-arte.js) en PI_CACHE[0] y PA_W[0] (el destello blanco),
  // rehechos al doble con las mismas paletas; DOB_build reconoce la cabeza de PA_FORMAS[0] y les pone el detalle
  try{const pa0=PA_armar;PA_armar=function(i){pa0.apply(this,arguments);
      if(i!==0||DBL_m1||typeof DOB_build!=='function')return;DBL_m1=true;
      try{const f=PA_FORMAS[0],p=PIELES[0];if(!f||!p)return;
        const e={...PAL_E,...(p.pal||{}),...(f.pal||{})};
        const g=p.g?{...e,...p.g}:{...e,h:PAL_G.h,H:PAL_G.H,v:PAL_G.v,V:PAL_G.V,...(f.pal||{})};
        const sh=p.sh?{...e,...p.sh}:{...e,h:PAL_SH.h,H:PAL_SH.H,v:PAL_SH.v,V:PAL_SH.V,p:PAL_SH.p,P:PAL_SH.P,...(f.pal||{})};
        const de=DOB_build(e,f.head,f.torso),dg=DOB_build(g,f.head,PA_morral(f.torso)),ds=DOB_build(sh,f.head,f.torso),dw=DOB_build(PA_blanca(f),f.head,f.torso);
        if(de&&dg&&ds)PI_CACHE[0]={e:DBL_marcar(de),g:DBL_marcar(dg),sh:DBL_marcar(ds)};if(dw)PA_W[0]=DBL_marcar(dw);
      }catch(err){console.error('doble M1',err);}};}catch(e){}
  // borde de luz: los lienzos al doble con DOB_luz (misma firma que LUZ_procesar) y el resultado sigue marcado
  try{const ls0=LUZ_sprite,cache=new WeakMap();
    LUZ_sprite=function(src,luz,op){
      if(!src||!src._x2||!luz||typeof DOB_luz!=='function')return ls0.apply(this,arguments);op=op||{};
      let m=cache.get(src);if(!m){m=new Map();cache.set(src,m);}
      const k=luz.calida+luz.lado+luz.fria+(luz.friaDe||'')+(luz.kc||'')+(luz.kf||'')+(op.fuera?'F':'')+(op.abiertoAbajo?'b':'')+(op.abiertoArriba?'a':'');
      let c=m.get(k);if(c)return c;
      const w=src.width,h=src.height;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,w,h); /* con tamaño: la forma de 3 argumentos lo achicaría */
      if(DOB_luz(g,w,h,luz,op)===false)return src;c._x2=true;m.set(k,c);return c;};}catch(e){}
  // el vaivén compuesto de los soldados arma un lienzo a 1 punto: con sets al doble, drawRig de siempre
  try{const rc0=LUZ_rigCompuesto;LUZ_rigCompuesto=function(set,pose,f){try{const u=set&&set.up&&set.up[f];if(u&&u._x2)return false;}catch(e){}return rc0.apply(this,arguments);};}catch(e){}
  // el arma: con el set al doble, DOB_arma (que llama a la de hoy para lo que no tiene dibujo); sin set al doble, la de hoy
  try{const dg0=drawGunShape;let dentro=false;
    drawGunShape=function(w,ready){
      let x2=false;try{const s=P&&typeof playerSet==='function'?playerSet(P):null,u=s&&s.up&&s.up[0];x2=!!(u&&u._x2);}catch(e){}
      if(!x2||dentro||typeof DOB_arma!=='function')return dg0(w,ready);
      dentro=true;try{DOB_arma(w,ready);}finally{dentro=false;}};}catch(e){}
}
