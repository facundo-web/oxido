'use strict';
// Óxido · M1 al doble: el prisionero (SPR.a, aliados.js) y el dron de M1 (drawDrone, enemigos.js) · Ilustrador de personajes
// M1 v3 (ficha notas/arte/fichas/relacion-m1.md): rige cuando DBL_on() (doble.js: M1 en Mac, o ?doble=1). Va DESPUÉS de doble.js.
// Mismo tamaño en el mundo y misma caja: 1 unidad = 2×2 puntos, tinta de 2 por fuera, líneas de 1 por dentro, opaco.
(function(){
  if(typeof DOBLE==='undefined'||!DOBLE||typeof DOB_armar!=='function')return;
  const K=DOB_K,m=DOB_mix;

  // ---------- el prisionero: pelo revuelto, vincha verde atada atrás, barba de días, camisa con remiendo, soga de cinturón
  try{
    const base=DOB_derivar(PAL_A,'y');
    const pal={...base,'Ç':m(PAL_A.y,'#ffffff',0.22),'Ğ':m(PAL_A.g,'#ffffff',0.28),'ğ':m(PAL_A.g,K,0.32),'Ş':m(PAL_A.s,'#5a4a3a',0.4),
      'Ř':'#a88a52','ř':'#7a6238','Ŧ':m(PAL_A.V,K,0.22)};
    const det=g=>{const R=DOB_R(g);
      R(9,2,5,1,'Ç');R(14,3,2,1,'Ç');R(6,4,2,2,'<');R(8,5,2,1,'<');                            // pelo: luz arriba, sombra atrás
      R(6,6,14,1,'Ğ');R(6,7,14,1,'g');R(6,6,2,2,'ğ');                                            // vincha y nudo
      // las puntas de la vincha, sueltas atrás (afuera de la silueta de hoy, con su tinta de 2)
      // las puntas: solo atrás, cortas (3 puntos), en el verde oscuro y envueltas en tinta
      R(2,6,4,4,'k');g[6][2]='.';g[9][2]='.';R(3,7,2,1,'ğ');R(4,8,1,1,'ğ');
      R(9,8,5,1,'2');R(8,9,2,2,'S');R(18,8,2,2,'k');R(19,8,1,1,'^');                              // frente, oreja, ojo (la vincha hace de ceja)
      R(12,11,6,1,'Ş');R(12,12,8,1,'Ş');R(17,11,3,1,'S');                                         // barba de días y boca
      R(8,14,14,1,'~');                                                                           // cuello de la remera
      R(7,17,6,5,'!');R(8,18,4,3,'Ŧ');                                                            // parche con borde cosido
      R(16,17,4,1,'!');R(16,18,1,2,'!');R(22,16,2,2,'V');                                         // bolsillo y manga arremangada
      R(6,21,18,1,'!');R(6,22,18,1,'Ř');R(6,23,18,1,'ř');R(15,22,3,2,'Ř');R(14,22,1,2,'!');R(18,22,1,2,'!'); // dobladillo, soga en 2 tonos y nudo
      DOB_nariz(g,10);};
    const set=DOB_armar(pal,HEAD_A,TORSO,det,0);
    // el set al doble solo mientras rige el doble (M1 en Mac): las otras misiones siguen con el prisionero de hoy
    if(set&&typeof SPR!=='undefined'&&typeof drawPrisoner==='function'){const a2=DBL_marcar(set),pr0=drawPrisoner;
      drawPrisoner=function(){if(!DBL_on())return pr0.apply(this,arguments);const a0=SPR.a;SPR.a=a2;try{return pr0.apply(this,arguments);}finally{SPR.a=a0;}};}
  }catch(e){console.error('doble M1 · prisionero',e);}

  // ---------- el dron de M1: dos brazos con motor y hélice, cuerpo de chapa con paneles y remaches, ojo rojo con capucha
  // Lienzo de 40 × 28 puntos = 20 × 14 unidades, con el origen en (x − 2, y − 2) del dron de hoy (16 × 9).
  const CACHE=new Map();
  function dibujar(frame,cerca,flash){
    const c=document.createElement('canvas');c.width=40;c.height=28;const g=c.getContext('2d');
    const R=(x,y,w,h,col)=>{g.fillStyle=flash&&col!==K?'#ffffff':col;g.fillRect(x,y,w,h);};
    // hélices (opacas: dos largos según el cuadro) y motores
    const hw=frame?14:6;R(7-hw/2,1,hw,1,'#d8dce6');R(33-hw/2,1,hw,1,'#d8dce6');R(7-hw/2,2,hw,1,'#9aa0b0');R(33-hw/2,2,hw,1,'#9aa0b0');
    R(3,3,8,4,K);R(29,3,8,4,K);R(5,4,4,2,'#5c5f70');R(31,4,4,2,'#5c5f70');R(5,4,2,1,'#8a8ea0');R(31,4,2,1,'#8a8ea0');
    // brazos
    R(4,6,32,4,K);R(6,7,28,2,'#4a4c58');R(6,7,28,1,'#6a6e80');
    // cuerpo: tinta de 2 alrededor de las dos cajas de hoy
    R(6,8,28,13,K);R(10,6,20,19,K);
    R(8,10,24,9,'#3e4150');R(12,8,16,13,'#3e4150');
    R(12,8,16,2,'#6a6e80');R(13,8,3,1,'#8a8ea0');R(8,10,4,1,'#5c5f70');R(28,10,4,1,'#5c5f70');      // luz arriba
    R(8,12,4,7,'#2f303a');R(28,12,4,7,'#2f303a');R(12,10,1,9,'#26272f');R(27,10,1,9,'#26272f');      // paneles de los costados
    R(9,11,1,1,'#8a8ea0');R(30,11,1,1,'#8a8ea0');R(14,19,1,1,'#8a8ea0');R(25,19,1,1,'#8a8ea0');      // remaches
    R(12,19,16,2,'#2f303a');                                                                         // panza en sombra
    // ojo: capucha de tinta y lente roja (rojo puro = peligro), con brillo; cerca del jugador titila
    R(16,12,8,8,K);R(18,14,4,4,cerca?'#ffd0c0':'#ff3b30');R(18,17,4,1,cerca?'#ffb0a0':'#a8281c');R(18,14,1,1,'#ffd0c0');
    // patas
    R(13,22,4,5,K);R(23,22,4,5,K);R(14,23,2,2,'#4a4c58');R(24,23,2,2,'#4a4c58');
    c._x2=true;return c;
  }
  const dr0=drawDrone;
  drawDrone=function(e){
    if(!e||e.wreck||!DBL_on()||typeof levelIdx==='undefined'||levelIdx!==0||typeof e.x!=='number')return dr0.call(this,e);
    const X=Math.round(e.x),Y=Math.round(e.y);
    const cerca=!(typeof MOV_reducido==='function'&&MOV_reducido())&&typeof players!=='undefined'&&players.some(p=>Math.abs(p.x+4-(e.x+8))<20)&&(T>>2)%2===1;
    const fr=(T>>1)%2,fl=e.flash>0,luz=typeof LUZ!=='undefined'&&LUZ.on&&typeof LUZ_luz==='function'?LUZ_luz():null;
    const key=fr+'|'+(cerca?1:0)+'|'+(fl?1:0)+'|'+(luz?luz.calida+luz.lado+luz.fria:'');
    let spr=CACHE.get(key);
    if(!spr){const c=dibujar(fr,cerca,fl);spr=luz&&typeof LUZ_sprite==='function'?LUZ_sprite(c,luz,{fuera:true}):c;if(spr)spr._x2=true;CACHE.set(key,spr);}
    ctx.drawImage(spr,X-2,Y-2);
  };
  // ---------- la bomba que suelta el dron (eproj kind 'bomb', juego.js): mismo tamaño (4 × 6 de cuerpo), con tinta, aletas y luz roja
  // Lienzo de 12 × 18 puntos = 6 × 9 unidades, con el origen en (x − 3, y − 4). Se engancha con b.draw, como hace pieles.js.
  const BOMBA={};
  function bomba(on){
    const c=document.createElement('canvas');c.width=12;c.height=18;const g=c.getContext('2d');const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    R(1,0,10,4,K);R(3,1,6,2,'#4a4c58');R(3,1,6,1,'#6a6e80');                       // aletas
    R(2,2,8,12,K);R(4,4,4,8,'#3e4150');R(4,4,1,8,'#5c5f70');R(7,4,1,8,'#2a2b33');  // casco en 3 tonos
    R(4,12,4,1,'#2a2b33');g.clearRect(2,13,1,1);g.clearRect(9,13,1,1);           // punta redondeada
    R(4,7,4,2,on?'#ff3b30':'#a8281c');if(on)R(4,7,1,1,'#ffd0c0');                 // luz roja que titila (2 × 1 unidades, como hoy)
    c._x2=true;return c;}
  const quieto=()=>typeof MOV_reducido==='function'&&MOV_reducido(); // MOVIMIENTO REDUCIDO: avisos fijos, sin titilar
  const dibBomba=b=>{const on=quieto()||(T>>2)%2===0,spr=BOMBA[on]||(BOMBA[on]=bomba(on));ctx.drawImage(spr,q(b.x-3),q(b.y-4));};
  if(typeof ON_STEP!=='undefined')ON_STEP.push(()=>{if(!DBL_on()||typeof levelIdx==='undefined'||levelIdx!==0)return;
    for(const b of eproj)if(b.kind==='bomb'&&!b.draw)b.draw=dibBomba;});
})();
