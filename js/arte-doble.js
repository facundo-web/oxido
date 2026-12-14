'use strict';
// Óxido · Personajes al DOBLE de puntos (prueba A, ficha notas/arte/fichas/c-y-a-doble.md) · Ilustrador de personajes
// Va DESPUÉS de personajes.js y de arte-luz.js. Prefijo DOB_. No cambia nada si nadie lo llama (apagado por defecto).
//
// Regla de oro: el mismo tamaño en el mundo. 1 unidad = 2×2 puntos. La silueta es la de hoy duplicada punto por punto y
// refinada 1 punto (escalones en diagonal, nariz que sobresale); la caja de golpe es la misma. Adentro, más detalle:
// · tinta de 2 puntos por fuera (la de hoy duplicada); por dentro, líneas de 1 punto solo para detalle
// · 3–4 tonos por material, sin tramas ni ajedrez de 1 punto, opaco
// · lo nuevo, para leer mejor: ojo y ceja, antiparras con correa y vidrio, bufanda con nudo, bolsillos, cinturón con
//   hebilla, pantalón con volumen, botas con caña y suela, mano con dedos en bloque y armas de 2 tonos con mira
//
// API (para Código):
// · DOB_build(ci, colorK) → set con la misma forma que build() (sprites.js): up, lo[pierna], crouch, y cada pose
//   completa, todos [derecha, izquierda]. Lienzos al doble (28 de ancho; up 24, lo 12, crouch 30 de alto).
//   set.x2 = true; set.dy y set.loH van en unidades de MUNDO, como hoy. Se dibuja a la mitad:
//   drawImage(c, x, y, c.width/2, c.height/2).
// · DOB_arma(w, ready): el arma en las manos, con el MISMO transform que drawGunShape (armas.js); adentro escala a 0,5.
// · DOB_HEROES: los héroes con dibujo al doble: FACU (0), JOSE (1) y LAUTI (2). TUERCA (3) todavía no: devuelve null.
// · DOB_luz(g, w, h, luz, op): el borde de luz al doble, con la misma firma que LUZ_procesar (arte-luz.js); Código la
//   llama desde arte-luz.js cuando el set es x2 (los js existentes los edita Código).

const DOB_K='#17141f';
const DOB_hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
const DOB_mix=(a,b,t)=>{const A=DOB_hex(a),B=DOB_hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};

// ---------- duplicar la silueta de hoy ----------
// filas de 14 → grilla de 28 × (2 × filas), cada punto 2×2
function DOB_dup(rows){
  const g=[];for(const r of rows){const a=[];for(let i=0;i<14;i++){const c=r[i]||'.';a.push(c,c);}g.push(a,a.slice());}
  return g;
}
const DOB_color=c=>c!=='.'&&c!=='k';
// Claves de color propias del doble: signos y números, para no pisar las letras de ninguna paleta (JOSE usa Y, LAUTI u y R)
//  1 sombra de gorra · 2 luz de piel · 3 ceja · 4 correa · 5 vidrio · 6 brillo del vidrio · 7 luz de barba · 8 luz de bufanda
//  9 sombra de bufanda · ! línea de detalle · @ hebilla · # sombra de hebilla · $ cinturón · % sombra de la pierna de adelante
//  & suela · * brillo de la bota · + pierna de atrás · = bota de atrás · ^ brillo del ojo · ~ luz del cuello · ? sombra del
//  cuello · < sombra del pelo · > sombra de la raya blanca · : luz de la visera
function DOB_derivar(pal,gorra){
  if(pal.k==='#ffffff'){const o={...pal};for(const c of '123456789!@#$%&*+=^~?<>:,')o[c]='#ffffff';return o;} // el destello del golpe: todo blanco
  const K=DOB_K,m=DOB_mix,lum=h=>{const[r,g,b]=DOB_hex(h);return 0.3*r+0.59*g+0.11*b;};
  return{...pal,k:K,'1':m(pal[gorra]||'#555555',K,0.35),'2':m(pal.s,'#ffffff',0.25),'3':'#2a1c14','4':'#4a4038','5':'#6f9fae','6':'#d8eef2',
    '7':m(pal.m||pal.s,'#ffffff',0.2),'8':'#f0644a','9':'#a8281c','!':m(pal.V,K,0.4),'@':'#a8a8b0','#':'#7a7a84','$':'#3a2e22',
    '%':m(pal.P,K,0.22),'&':lum(pal.b)>140?m(pal.b,K,0.45):'#6a5e52','*':m(pal.b,'#ffffff',0.2),'+':m(pal.P,K,0.4),'=':m(pal.b,K,0.3),
    '^':'#f4ecdc','~':m(pal.r,'#ffffff',0.3),'?':m(pal.r,K,0.3),'<':m(pal.y||pal.h,K,0.3),'>':m(pal.w||'#ffffff',K,0.18),':':m(pal.u||pal.h,'#ffffff',0.18),',':m(pal.n||pal.v,K,0.3)};
}
// piernas con la de atrás marcada (Dirección: la de atrás 1 tono más oscura separa mejor que una línea). Es mkLegs de
// sprites.js con otra letra para la de atrás: '+' el pantalón y '=' la bota.
function DOB_mkLegs(back,front){
  const g=Array.from({length:5},()=>Array(14).fill('.'));
  const put=(rows,isBack)=>{const own=new Set();
    rows.forEach((r,j)=>{if(!r)return;const mm=/^(\d+)-(\d+)(b?)$/.exec(r);
      for(let i=+mm[1];i<=+mm[2];i++){g[j][i]=mm[3]?(isBack?'=':'b'):isBack?'+':j>=2?'P':'p';own.add(j*14+i);}});
    for(const c of own){const j=Math.floor(c/14),i=c%14;
      for(const[dj,di]of[[0,-1],[0,1],[1,0],[-1,0]]){const y=j+dj,x=i+di;if(y>=0&&y<5&&x>=0&&x<14&&!own.has(y*14+x))g[y][x]='k';}}};
  put(back,true);put(front,false);return g.map(r=>r.join(''));
}
const DOB_LEGS={};
try{RUN_LEGS.forEach(([b,f],i)=>{DOB_LEGS['r'+i]=DOB_mkLegs(b,f);});}catch(e){}
DOB_LEGS.rise=DOB_mkLegs(['4-6','4-6','4-6','4-7b'],['6-8','7-10','7-9b','']);   // las mismas medidas que sprites.js
DOB_LEGS.fall=DOB_mkLegs(['4-6','3-5','3-5','2-5b'],['6-8','7-9','8-10','8-11b']);
DOB_LEGS.land=DOB_mkLegs(['4-6','3-5','3-5','2-5b'],['7-9','8-10','8-10','8-11b']);
DOB_LEGS.run1=DOB_LEGS.r0;DOB_LEGS.run2=DOB_LEGS.r2;
// líneas internas de tinta de 2 → 1 punto (entre las piernas, rodillas, el borde de la bota): la mitad de abajo o de
// la derecha toma el color del vecino. La tinta que toca el fondo no se toca: el contorno sigue de 2.
function DOB_finos(g,y0,y1){
  const r=g.map(f=>f.slice()),H=g.length,W=28,at=(x,y)=>y<0||y>=H||x<0||x>=W?'.':r[y][x];
  for(let y=y0;y<y1;y++)for(let x=0;x<W-1;x++)
    if(at(x,y)==='k'&&at(x+1,y)==='k'&&DOB_color(at(x-1,y))&&DOB_color(at(x+2,y)))g[y][x+1]=at(x+2,y);
  const r2=g.map(f=>f.slice()),at2=(x,y)=>y<0||y>=H||x<0||x>=W?'.':r2[y][x];
  for(let y=Math.max(y0,0);y<Math.min(y1,H-1);y++)for(let x=0;x<W;x++)
    if(at2(x,y)==='k'&&at2(x,y+1)==='k'&&DOB_color(at2(x,y-1))&&DOB_color(at2(x,y+2)))g[y+1][x]=at2(x,y+2);
}
// piernas: volumen del pantalón (el lado de adelante, un tono más oscuro), caña de la bota y suela
function DOB_piernas(g,y0,y1){
  const r=g.map(f=>f.slice()),H=g.length,at=(x,y)=>y<0||y>=H||x<0||x>=28?'.':r[y][x];
  const runFin=(x,y,c)=>{let n=0,i=x;while(at(i,y)===c){n++;i--;}return at(x+1,y)!==c&&n>=4;}; // último de una tira de ≥4
  for(let y=y0;y<y1;y++)for(let x=0;x<28;x++){const c=at(x,y);
    if(c==='b'||c==='='){const atras=c==='=';
      if(at(x,y+1)!==c)g[y][x]='&';                                                       // suela: la fila de abajo
      else{g[y][x]=!atras&&at(x+1,y)===c&&at(x+2,y)!==c?'*':c;                             // capellada, brillo en la punta
        const up=at(x,y-1);if(up==='P'||up==='p'||up==='+')g[y-1][x]=c;}                   // caña: la fila de pantalón de arriba
    }else if(c==='p'&&runFin(x,y,'p'))g[y][x]='P';
    else if(c==='P'&&runFin(x,y,'P'))g[y][x]='%';
  }
}
// cadera (primera fila de lo): sombra del cinturón
function DOB_cadera(g,oy){for(let x=0;x<28;x++){const c=g[oy][x];if(c==='p')g[oy][x]='P';}}
// silueta refinada (Dirección: duplicar deja la escalera de hoy). En cada escalón de la tinta de afuera se saca el punto
// de la esquina que sobresale y se llena el rincón de adentro: los escalones de 2 pasan a diagonales. La tinta sigue de
// 2 y la caja de golpe no cambia (es del juego, no del dibujo).
function DOB_redondear(g){
  const H=g.length,W=28,r=g.map(f=>f.slice()),at=(x,y)=>y<0||y>=H||x<0||x>=W?'.':r[y][x],v=(x,y)=>at(x,y)==='.';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    for(const[dx,dy]of[[1,1],[-1,1],[1,-1],[-1,-1]]){
      // esquina que sobresale: vacío en 2 lados, tinta en los otros 2 y en la diagonal de adentro
      if(at(x,y)==='k'&&v(x-dx,y)&&v(x,y-dy)&&at(x+dx,y)==='k'&&at(x,y+dy)==='k'&&at(x+dx,y+dy)==='k'&&at(x+2*dx,y)!=='.'&&at(x,y+2*dy)!=='.'){g[y][x]='.';break;}
      // rincón: vacío con tinta en 2 lados y en la diagonal, y afuera de verdad (vacío a 2 puntos en los otros 2 lados)
      if(v(x,y)&&at(x+dx,y)==='k'&&at(x,y+dy)==='k'&&at(x+dx,y+dy)==='k'&&v(x-dx,y)&&v(x,y-dy)&&v(x-2*dx,y)&&v(x,y-2*dy)&&v(x-dx,y-dy)){g[y][x]='k';break;}
    }}
}
// la nariz sobresale 1 punto del perfil: en la fila y, el contorno de la derecha corre 1 punto afuera
function DOB_nariz(g,y){const f=g[y];let x=27;while(x>0&&f[x]!=='k')x--;if(x<2||x>=27||f[x-1]!=='k')return;f[x-1]='s';f[x+1]='k';}

// ---------- los dibujos de cada uno (coordenadas al doble, mirando a la derecha) ----------
const DOB_R=g=>(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(g[y+j]&&x+i>=0&&x+i<28)g[y+j][x+i]=c;}};
// ojo de 2×2 de tinta con 1 punto claro arriba adelante, y ceja de 1 punto encima (Dirección: la cara primero)
const DOB_ojo=(R,x,y)=>{R(x-1,y-1,4,1,'3');R(x,y,2,2,'k');R(x+1,y,1,1,'^');};
// FACU: gorra plana, antiparras, cara con barba, bufanda roja y campera
function DOB_facu(g){const R=DOB_R(g);
  R(12,2,8,2,'h');R(8,2,4,2,'H');R(6,4,16,1,'h');R(8,4,3,1,'H');R(6,5,16,1,'1');                         // gorra
  R(4,6,22,1,'k');R(6,7,10,1,'4');R(15,6,1,2,'k');R(16,6,6,2,'5');R(17,6,1,1,'6');R(22,6,1,2,'k');R(23,7,3,1,'k'); // antiparras (vidrio 1 tono abajo)
  R(8,8,14,4,'s');R(8,8,2,4,'z');R(10,9,2,2,'S');R(12,8,4,1,'2');DOB_ojo(R,18,9);R(21,11,1,1,'S');         // cara
  R(16,11,6,1,'m');R(8,12,14,2,'m');R(10,12,4,1,'7');                                                     // bigote y barba
  R(8,14,14,1,'8');R(8,15,14,1,'r');R(8,15,3,1,'9');R(18,14,4,2,'r');R(18,14,3,1,'8');R(19,16,3,3,'r');R(21,16,1,3,'9');R(19,19,3,1,'9'); // bufanda
  R(14,16,1,6,'!');R(15,16,1,6,'v');R(22,16,2,6,'V');R(15,17,3,1,'!');R(16,18,1,1,'@');R(7,19,5,1,'!');R(9,20,1,1,'@'); // campera
  R(6,22,18,2,'$');R(14,22,3,2,'@');R(14,23,3,1,'#');                                                    // cinturón
  DOB_nariz(g,10);}
// JOSE: gorra con visera, cola de caballo cobriza, pestaña y labios, cuello amarillo y campera gris azulada
function DOB_jose(g){const R=DOB_R(g);
  R(8,4,3,1,'C');R(6,5,16,1,'1');                                                                         // gorra
  R(4,6,4,1,'Y');R(5,8,1,3,'<');R(2,10,2,2,'<');R(4,13,4,1,'<');                                           // pelo: luz arriba, mecha y sombra
  R(9,6,6,1,'2');DOB_ojo(R,18,8);R(20,7,1,1,'k');R(20,8,1,1,'k');R(7,10,1,2,'S');                                          // frente, ojo con pestaña, oreja
  R(16,12,2,2,'S');R(10,12,6,1,'s');                                                                      // el punto rosado pasa a piel en sombra (regla de las mejillas, Dirección 13 dic)
  R(8,14,14,1,'~');R(8,15,3,1,'?');                                                                        // cuello
  R(14,16,1,6,'!');R(15,16,1,6,'v');R(22,16,2,4,'V');R(16,18,4,1,'!');R(8,22,14,2,'$');R(14,22,3,2,'@');R(14,23,3,1,'#'); // campera
  DOB_nariz(g,10);}
// LAUTI: gorra roja con visera, mechón, cara redonda (sin cachetes rosados: la ficha los prohíbe), camiseta a rayas
function DOB_lauti(g){const R=DOB_R(g);
  R(8,4,3,1,'H');R(6,7,14,1,'1');R(20,6,5,1,':');                                                          // gorra y visera
  R(10,8,6,1,'2');R(8,9,2,2,'S');DOB_ojo(R,18,9);R(18,11,2,1,'s');R(20,8,2,4,'s');                        // frente, oreja, ojo (los cachetes, piel)
  R(18,12,2,1,'S');                                                                                       // boca
  for(let y=16;y<22;y++)for(let x=20;x<24;x++){const c=g[y][x];if(c==='w')g[y][x]='>';else if(c==='r')g[y][x]='R';} // rayas: el lado de adelante en sombra
  DOB_nariz(g,11);}
// soldado de la banda (M1: SPR.e, SPR.g, SPR.sh; cambia solo la paleta): casco, visor, cara gris con el ojo rojo
function DOB_soldado(g){const R=DOB_R(g);
  R(8,4,3,1,'H');R(6,5,16,1,'1');R(6,7,18,1,'4');                                                          // casco y correa del visor
  R(8,8,4,1,'2');R(17,7,4,1,'k');R(18,8,2,2,'e');R(19,8,1,1,'^');R(16,11,4,1,'S');                          // ojo rojo con brillo, boca
  R(8,14,14,1,'~');R(14,16,1,6,'!');R(15,16,1,6,'v');R(22,16,2,6,'V');R(7,18,5,1,'!');R(16,18,5,1,'!');     // cuello y chaleco con bolsillos
  R(6,22,18,2,'$');R(14,22,3,2,'#');                                                                       // cinturón
  DOB_nariz(g,10);}
// M1 · chatarrero (pieles-arte.js, PA_FORMAS[0]): casco de olla con el mango para atrás, antiparras en la frente
// (vidrio 1 tono abajo, como las de FACU), chaleco con remiendo y la chapa de metal. El granadero lleva además el morral.
function DOB_chatarrero(g){const R=DOB_R(g);
  R(8,2,4,2,'H');R(12,2,3,2,'h');R(15,2,1,2,'k');R(16,2,4,2,'5');R(17,2,1,1,'6');                          // olla y antiparras
  R(6,4,16,1,'h');R(8,4,3,1,'H');R(6,5,16,1,'1');R(12,4,1,1,'@');R(2,5,4,1,'1');                            // borde, remache, mango
  R(6,7,18,1,'4');R(8,8,4,1,'2');R(18,8,2,2,'e');R(19,8,1,1,'^');R(16,11,4,1,'S');                          // correa, cara, ojo rojo, boca
  R(8,14,14,1,'~');R(14,16,1,6,'!');R(15,16,1,6,'v');R(22,16,2,6,'V');R(10,19,4,1,',');R(16,18,4,1,'!');    // cuello, chaleco, remiendo
  R(20,20,2,2,'z');R(20,20,1,1,'@');R(6,22,18,2,'$');R(14,22,3,2,'#');                                       // chapa y cinturón
  if(g[20][18]==='b'){R(18,20,4,1,'*');R(18,21,4,1,'b');}                                                    // morral del granadero
  DOB_nariz(g,10);}
const DOB_HEROES={0:{det:DOB_facu,gorra:'h'},1:{det:DOB_jose,gorra:'c'},2:{det:DOB_lauti,gorra:'h'}};

function DOB_lienzo(g,pal){
  const w=28,h=g.length,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ch=g[j][i];if(ch!=='.'&&pal[ch]){x.fillStyle=pal[ch];x.fillRect(i,j,1,1);}}
  return c;
}
const DOB_ambos=(g,pal)=>{const r=DOB_lienzo(g,pal);return[r,flip(r)];};
const DOB_CACHE={};
// Dos formas, como pidió Código:
// · DOB_build(ci, colorK): un héroe con su dibujo al doble (DOB_HEROES), con el color elegido
// · DOB_build(pal, head, torso, corte): como build() de sprites.js. Con la cabeza y el torso del soldado (HEAD, TORSO)
//   sale el soldado de la banda al doble (SPR.e, SPR.g, SPR.sh); con otra cabeza, la silueta duplicada sin detalle.
const DOB_CACHE_PAL=new WeakMap();
function DOB_build(ci,k,torsoArg,corte){
  if(ci&&typeof ci==='object')return DOB_buildPal(ci,k||HEAD,torsoArg||TORSO,corte|0);
  ci=ci|0;k=k|0;const key=ci+'|'+k;if(DOB_CACHE[key])return DOB_CACHE[key];
  const H=DOB_HEROES[ci],c=CHARS[ci];if(!H||!c)return null;
  const pal=DOB_derivar({...c.pal,...(k&&COLORES[ci]&&COLORES[ci][k]||{})},H.gorra);
  return DOB_CACHE[key]=DOB_armar(pal,c.head,c.torso,H.det,LEG_CORTE);
}
function DOB_buildPal(pal0,head,torso,corte){
  let m=DOB_CACHE_PAL.get(pal0);if(!m){m=new Map();DOB_CACHE_PAL.set(pal0,m);}
  const key=(head===HEAD?'H':head.join('|'))+'#'+(torso===TORSO?'T':torso.join('|'))+'#'+corte;if(m.has(key))return m.get(key);
  const pal=DOB_derivar(pal0,'h');
  const J=a=>a.join('|'),F=typeof PA_FORMAS!=='undefined'&&PA_FORMAS[0];
  const det=head===HEAD&&torso===TORSO?DOB_soldado:F&&J(head)===J(F.head)?DOB_chatarrero:()=>{};
  const o=DOB_armar(pal,head,torso,det,corte);m.set(key,o);return o;
}
// el armado común (la misma forma que build(): up, lo[pierna], cada pose completa y crouch, cada uno [der, izq])
function DOB_armar(pal,head,torso,det,corte){
  corte=corte|0;const HIPc=corte>=1?[]:HIP,legsC=r=>corte>=2?r.filter((_,j)=>j!==1):r;
  const hu=head.length+torso.length,y0=hu*2; // filas de mundo de cabeza+torso (12) → 24 puntos
  const full=L=>{const g=DOB_dup([...head,...torso,...HIPc,...legsC(DOB_LEGS[L]||LEGS[L])]);det(g);
    if(HIPc.length)DOB_cadera(g,y0);DOB_finos(g,y0,g.length);DOB_piernas(g,y0,g.length);DOB_redondear(g);return g;};
  const o={lo:{},x2:true};
  for(const L in LEGS){const g=full(L);o[L]=DOB_ambos(g,pal);o.lo[L]=DOB_ambos(g.slice(y0),pal);if(L==='idle')o.up=DOB_ambos(g.slice(0,y0),pal);}
  o.loH=HIPc.length+legsC(LEGS.idle).length;o.dy=18-(hu+o.loH);
  const gc=DOB_dup([...head,...torso,...CROUCH]);det(gc);DOB_finos(gc,y0,gc.length);DOB_piernas(gc,y0,gc.length);DOB_redondear(gc);
  o.crouch=DOB_ambos(gc,pal);
  return o;
}

// ---------- el arma en las manos, al doble ----------
// Mismo origen y orientación que drawGunShape: se dibuja hacia +x. Adentro, coordenadas al doble (escala 0,5).
const DOB_ARMAS=new Set(['pistol','heavy','shotgun','flame','rocket']);
function DOB_arma(w,ready){
  if(!DOB_ARMAS.has(w)){drawGunShape(w,ready);return;} // las que no tienen dibujo al doble (arpón), como hoy
  ctx.save();ctx.scale(0.5,0.5);
  // dos pasadas: primero la tinta (cada pieza agrandada 2 puntos para cada lado = 1 unidad, como hoy), después el color
  const piezas=[],R=(x,y,ww,hh,c)=>piezas.push([x,y,ww,hh,c]);
  switch(w){
  case 'pistol':R(0,-2,16,4,'#2b2b33');R(0,-2,16,1,'#4a4a56');R(13,-3,2,1,'#2b2b33');R(4,1,12,1,'#1e1e24');break;
  case 'heavy':R(0,-3,22,6,'#3b3f2a');R(0,-3,22,1,'#565c3e');R(0,2,22,1,'#2a2e1e');R(16,-3,4,2,'#e07a2c');R(16,-3,4,1,'#f09a50');
    R(6,-4,5,1,'#2a2e1e');R(20,-1,2,2,'#2a2e1e');break;
  case 'shotgun':R(-6,-2,8,5,'#6b4423');R(-6,-2,8,1,'#8a5a30');R(-6,2,8,1,'#4e3018');
    R(0,-2,24,3,'#2b2b33');R(0,-2,24,1,'#4a4a56');R(21,-3,2,1,'#2b2b33');R(10,1,6,3,'#8a5a30');R(10,1,6,1,'#a8703c');break;
  case 'flame':R(-6,-5,8,10,'#b8401e');R(-6,-5,2,10,'#d86a3a');R(0,-5,2,10,'#8a2e14');R(-5,-6,6,1,'#4a4a52');
    R(0,-2,20,4,'#4a4a52');R(0,-2,20,1,'#6a6a74');R(0,1,20,1,'#34343a');
    if((T>>1)%2)R(20,-1,2,2,'#7ab8ff');else R(20,-1,3,2,'#ff9a3c');break;
  case 'rocket':R(-8,-4,28,8,'#55603a');R(-8,-4,28,1,'#6e7a4c');R(-8,3,28,1,'#3e4628');R(16,-4,4,8,'#2a2a30');R(-8,-4,2,8,'#2a2a30');
    R(4,-6,5,2,'#2a2a30');R(5,-6,3,1,'#4a4a56');if(ready){R(20,-3,4,6,'#d93a2b');R(20,-3,4,1,'#f0644a');}break;
  }
  // la mano: dedos en bloque (2 bloques), nudillos con luz y sombra abajo
  R(2,-1,4,4,'#efb88d');R(2,-1,4,1,'#f8d0aa');/* la mano */R(2,2,4,1,'#bd825a');R(4,0,1,2,'#bd825a');
  ctx.fillStyle=DOB_K;for(const[x,y,ww,hh,c]of piezas)if(c!==DOB_K)ctx.fillRect(x-2,y-2,ww+4,hh+4);
  for(const[x,y,ww,hh,c]of piezas){ctx.fillStyle=c;ctx.fillRect(x,y,ww,hh);}
  ctx.restore();
}

// ---------- borde de luz al doble ----------
// DOB_luz(g, w, h, luz, op): misma firma que LUZ_procesar (arte-luz.js); Código la llama en su lugar cuando el set es
// x2. Igual que LUZ_procesar, pero la tinta es de 2 puntos y la luz va 2 puntos POR DENTRO de ella (la tinta misma y
// las líneas internas de 1 punto no se aclaran). op.fuera (lo que vuela): la luz va 2 puntos por fuera.
function DOB_luz(g,w,h,luz,op){
  op=op||{};
  try{
    const img=g.getImageData(0,0,w,h),d=img.data;
    const al=new Uint8ClampedArray(w*h);for(let i=0;i<al.length;i++)al[i]=d[i*4+3];
    const A=(x,y)=>{if(x<0||x>=w)return 0;if(y<0)return op.abiertoArriba?255:0;if(y>=h)return op.abiertoAbajo?255:0;return al[y*w+x];};
    const yaTinta=i=>(Math.abs(d[i]-23)+Math.abs(d[i+1]-20)+Math.abs(d[i+2]-31)<14)||(Math.abs(d[i]-18)+Math.abs(d[i+1]-12)+Math.abs(d[i+2]-24)<14);
    // 1) contorno completo de 2 puntos donde un color toca el fondo sin tinta (no debería pasar en los dibujos al doble)
    const K=[23,20,31],tinta=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(al[y*w+x]>=40)continue;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=w||Y>=h||al[Y*w+X]<200)continue;
        if(!yaTinta((Y*w+X)*4)){tinta.push(y*w+x);break;}}}
    for(const q of tinta){const i=q*4;d[i]=K[0];d[i+1]=K[1];d[i+2]=K[2];d[i+3]=255;al[q]=255;}
    const src2=new Uint8ClampedArray(d);
    const hx=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
    const dxC=luz.lado==='izq'?-1:1,cal=hx(luz.calida),fri=hx(luz.fria),kc=luz.kc||0.93,kf=luz.kf||0.8,kt=luz.kf?Math.min(0.85,luz.kf+0.05):0.85;
    const fd=luz.friaDe==='abajo'?[0,1]:luz.friaDe==='arriba'?[0,-1]:[-dxC,0];
    const luces=[{dx:dxC,dy:0,c:cal,k:kc},{dx:fd[0],dy:fd[1],c:fri,k:kf}];if(!luz.friaDe)luces.push({dx:0,dy:-1,c:fri,k:kt});
    const JUG=[[0xff,0xe0,0x8a],[0x7a,0xd8,0xff]];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=y*w+x,i=q*4;if(al[q]<200)continue;
      const borde=A(x+1,y)<40||A(x-1,y)<40||A(x,y+1)<40||A(x,y-1)<40;
      for(const Lz of luces){const a=n=>A(x+n*Lz.dx,y+n*Lz.dy);
        const hit=op.fuera?(a(1)<40||a(2)<40):(!borde&&!yaTinta(i)&&a(1)>=200&&a(2)>=200&&(a(3)<40||(a(3)>=200&&a(4)<40)));
        if(!hit)continue;let kk=Lz.k;
        for(const j of JUG)if(Math.abs(src2[i]-j[0])+Math.abs(src2[i+1]-j[1])+Math.abs(src2[i+2]-j[2])<40){kk=Math.min(kk,0.4);break;}
        d[i]=src2[i]*(1-kk)+Lz.c[0]*kk;d[i+1]=src2[i+1]*(1-kk)+Lz.c[1]*kk;d[i+2]=src2[i+2]*(1-kk)+Lz.c[2]*kk;break;}}
    g.putImageData(img,0,0);
  }catch(e){return false;}
  return true;
}
// DOB_conLuz(lienzo, op): el lienzo con el borde al doble (para pruebas y láminas; en el juego lo cachea arte-luz.js)
function DOB_conLuz(src,op){const luz=typeof LUZ_luz==='function'&&LUZ_luz();if(!luz||!src)return src;
  const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d',{willReadFrequently:true});
  g.drawImage(src,0,0);DOB_luz(g,c.width,c.height,luz,op);return c;}
