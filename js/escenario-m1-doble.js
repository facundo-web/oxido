'use strict';
// M1 v3 «formas claras» · relación completa en M1 (ficha notas/arte/fichas/relacion-m1.md) · Escenarios. Aprobada por Facu el 14 dic.
// Rige en M1 en Mac por defecto (doble.js, DBL_M1) o con ?doble=1; en táctil, solo con ?doble=1. Lo de la banda de acción de M1 al doble de puntos (tinta de 2 por fuera, líneas de 1 por dentro, 3–4 tonos
// por material, sin tramas) y el decorado a escala real. Las colisiones no cambian: cada dibujo ocupa la misma caja de hoy.
// Capa media y chatarra al doble, apagadas (saturación −20 %, contraste interno a la mitad). La lejana queda a 1 punto.
(()=>{
if(!(typeof DOBLE!=='undefined'&&DOBLE))return;
const lv=LEVELS[0],d=ESC.defs.get(lv);if(!d)return;
const P=ESC_px,G=GROUND,TI='#17141f';
const hsh=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
// lienzo al doble: w×h en unidades de mundo, se dibuja en puntos (2 por unidad); drawImage(c,x,y) lo pone a la mitad
function S2(key,w,h,fn){let c=d.sprites.get('D2-'+key);if(c)return c;c=ESC_lienzo(w*2,h*2);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  try{fn(g,w*2,h*2);}catch(e){console.warn('m1-doble',key,e);}c._x2=true;d.sprites.set('D2-'+key,c);return c;}
const R=(g,x,y,w,h,col)=>P.R(g,x,y,w,h,col);
const put=(c,x,y)=>ctx.drawImage(c,x,y);
// decorado que no se pisa (auto, tambores, cartel, goma): "tinta de fondo" (Dirección de Arte, v2). El contorno va en el
// violeta oscuro de la hora en vez de la tinta negra, los rellenos suben a un rango medio (entre la bruma y la tinta del
// héroe) y la bruma al pie toca solo el 25 % de abajo. La tinta negra queda para lo de juego y los personajes.
const TF=[0x3a,0x34,0x48],BR=[0xa8,0xa4,0xd0],LIFT=0.35,PIE=0.25,PIEMAX=0.4;
function S2v(key,w,h,fn){return S2(key+'|tf',w,h,(g,W2,H2)=>{fn(g,W2,H2);
  const im=g.getImageData(0,0,W2,H2),p=im.data;
  for(let y=0;y<H2;y++){const u=(y-H2*(1-PIE))/(H2*PIE),pie=u>0?PIEMAX*u:0;
    for(let x=0;x<W2;x++){const i=(y*W2+x)*4;if(!p[i+3])continue;
      const tinta=p[i]===0x17&&p[i+1]===0x14&&p[i+2]===0x1f;
      for(let k=0;k<3;k++){let v=tinta?TF[k]:p[i+k]+(BR[k]-p[i+k])*LIFT;v+= (BR[k]-v)*pie;p[i+k]=Math.round(v);}}}
  g.putImageData(im,0,0);});}
// materiales: [base, luz, sombra, hondo] (+ brillo donde hace falta)
const MAD={b:'#7a443c',l:'#965640',hi:'#c07a50',s:'#603c4a',h:'#4a2e3c',veta:'#6a3a40'};
const MET={b:'#4a4a5c',l:'#5c5c70',hi:'#7a7a92',s:'#34344a',h:'#26263a'};
const OX={b:'#7a3a30',l:'#94503c',hi:'#b0604a',s:'#5c2c2e',h:'#44222a'};
const BOL={b:'#8a7a5a',l:'#a08c68',hi:'#b8a47e',s:'#6a5a44',h:'#54463a'};
const HOR={b:'#6a6680',l:'#7e7a96',hi:'#9a96b4',s:'#524e68',h:'#423e56'};
const GOM={b:'#3e3850',l:'#4f4862',hi:'#625a78',s:'#2e2a3e',h:'#24202f'};
const ACE={b:'#5a6278',hi:'#8a94a8',s:'#3e4458'};
// v3 (formas claras): 3 valores por material, separados al menos 2 pasos en gris: l = luz, m = medio, s = sombra en bloque
const MAD3={l:'#cc8a56',m:'#8c4e3a',s:'#4e2834'},MADZ={l:'#cc8a56',m:'#ac7452',s:'#986450'},BOL3={l:'#cdb88c',m:'#937c5a',s:'#57463a'},MET3={l:'#9a9ab4',m:'#5c5c74',s:'#2e2e42'},AUT3={l:'#b0aacc',m:'#847ea6',s:'#6a648c'}; // auto: escala un paso más clara (vuelta 4, 15 dic)


// ---------- CAJA de premio 14×14 (v3): marco + diagonal; una estampa y dos clavos; tablero liso de descanso ----------
function cajaD(g){ // 32×32 puntos; el cajón ocupa 2..30
  const C=MAD3;R(g,0,0,32,32,TI);
  R(g,2,2,28,28,C.m);                                   // tablero liso (zona de descanso)
  R(g,6,6,20,2,C.s);R(g,6,6,2,20,C.s);                  // sombra en bloque que el marco tira sobre el tablero
  // diagonal (forma mediana): 4 de ancho, luz, con su sombra en bloque debajo
  for(let i=0;i<20;i++){const x=6+i,y=25-i;R(g,x,y-3,1,4,C.l);if(y+1<26)R(g,x,y+1,1,2,C.s);}
  // marco (forma grande): 4 de ancho en luz; el canto de abajo en sombra en bloque
  R(g,2,2,28,4,C.l);R(g,2,2,4,28,C.l);R(g,26,2,4,28,C.l);R(g,2,26,28,4,C.l);R(g,2,28,28,2,C.s);R(g,28,6,2,22,C.s);
  // estampa (chica): flecha "este lado arriba" en el triángulo de arriba a la izquierda
  R(g,11,10,2,7,C.s);R(g,9,12,6,2,C.s);R(g,10,11,4,1,C.s);
  // dos clavos (chicos), en esquinas opuestas
  R(g,3,3,2,2,C.s);R(g,27,23,2,2,C.s);
}
d.caja=function(c,dd){
  if(c.armored)return ESC_H.caja(c,dd);
  const x=Math.round(c.x),y=Math.round(c.y);
  if(c.y+14>=G-1)ESC_sombraContacto(dd,x+7,14,G,0.6);
  if(c.flash>0){ctx.fillStyle=TI;ctx.fillRect(x-1,y-1,16,16);ctx.fillStyle='#fff';ctx.fillRect(x,y,14,14);return true;}
  put(S2('caja',16,16,cajaD),x-1,y-1);return true;};

// ---------- COBERTURAS ----------
// bolsas de arena (v3): la pila es UNA forma (tinta solo por fuera), luz arriba y sombra en bloque abajo;
// la costura solo en las bolsas de adelante (la fila de abajo)
function bolsas(g,W2,H2,w,h){const filas=Math.max(1,Math.round(h/5)),C=BOL3,bord=[2,1,0,0,0,0,0,0,1,2];
  const pos=[];for(let r=0;r<filas;r++){const y=2+(h-5-r*5)*2,n=Math.max(1,Math.floor((w-r*3)/7)),ox=2+Math.floor((w-n*7)/2)*2+(r%2?3:0);for(let i=0;i<n;i++)pos.push([ox+i*14,y,r,i,n]);}
  const forma=(x,y,col,ex)=>{for(let yy=-ex;yy<10+ex;yy++){const e=yy<0||yy>9?3:bord[yy];R(g,x+e-ex,y+yy,14-2*e+2*ex,1,col);}};
  for(const[x,y]of pos)forma(x,y,TI,1);                                  // contorno de toda la pila
  for(const[x,y,r,i,n]of pos){if(i<n-1)R(g,x+10,y+2,8,6,C.s);if(r>0)R(g,x+2,y+8,10,4,C.s);} // juntas de la pila en sombra, no en tinta
  for(const[x,y,r]of pos){forma(x,y,C.m,0);
    if(r===filas-1)for(let yy=0;yy<3;yy++){const e=bord[yy];R(g,x+e,y+yy,14-2*e,1,C.l);}   // luz arriba de la pila
    R(g,x+2,y+8,10,2,C.s);}                                               // sombra en bloque bajo cada bolsa
  for(const[x,y,r,i]of pos)if(r===0)R(g,x+(i%2?11:2),y+2,1,6,C.s);}      // costura de las de adelante
// hormigón tipo New Jersey (v3b): forma de barrera en 3 valores, una sola fisura y un hierro
function hormigon(g,W2,H2,w,h){const bw=w*2,bh=h*2,o=2,C={l:'#bebad6',m:'#8e8aa6',s:'#6e6a88'}; // vuelta 4 (15 dic): escala más clara, FACU agachado en x 2300 daba 2,70 contra la sombra
  const ins=y=>y<bh-8?Math.max(0,6-Math.floor((y+1)*6/Math.max(1,bh-8))):0;
  for(let y=-2;y<bh;y++){const i=y<bh-8?Math.max(0,6-Math.floor((y+2)*6/Math.max(1,bh-8))):0;R(g,o+i-2,o+y,bw-2*i+4,1,TI);}
  for(let y=0;y<bh;y++){const i=ins(y);R(g,o+i,o+y,bw-2*i,1,y<3?C.l:y>=bh-4?C.s:C.m);R(g,o+bw-i-4,o+y,4,1,C.s);}
  R(g,o,o+bh-8,bw,2,C.l);                                               // el escalón del pie, en luz
  let fx=o+Math.floor(bw*0.62);for(let k=3;k<bh-6;k++){R(g,fx,o+k,1,1,C.s);if(k%5===2)fx+=k%10<5?1:-1;} // una fisura
  R(g,o+bw-12,o-3,2,4,OX.hi);R(g,o+bw-11,o-3,1,4,OX.s);}             // un hierro
// gomas apiladas (v3b): lisas con luz arriba; el dibujo en V solo en la de arriba
function gomas(g,W2,H2,w,h){const n=Math.max(1,Math.round(h/5)),C={l:'#6a6284',m:'#423c56',s:'#221e30'};
  for(let r=0;r<n;r++){const y=2+(h-5*(r+1))*2,ox=2+(r%2)*2,ww=w*2-4;
    R(g,ox-2,y,ww+4,10,TI);R(g,ox-1,y-1,ww+2,1,TI);
    R(g,ox,y+1,ww,8,C.m);R(g,ox,y+1,ww,2,C.l);R(g,ox,y+6,ww,3,C.s);
    if(r===n-1)for(let i=ox+3;i<ox+ww-3;i+=5){R(g,i,y+3,2,1,C.s);R(g,i+1,y+4,2,1,C.s);}}}
// batea de escombros (v3b): forma de batea con 2 nervios, el escombro en 2–3 masas y un hierro asomando
function batea(g,W2,H2,w,h){const bw=w*2,bh=h*2,o=2,lab=10,C={l:'#b0644a',m:'#7a3a30',s:'#44222a'},E={l:'#a8a4bc',m:'#6e6a86',s:'#3e3a54'};
  // escombro: 3 masas (dentro de la caja)
  for(const[x,y,ww,hh,m]of[[4,3,18,9,E],[22,1,16,11,{l:'#b07060',m:'#844a40',s:'#4e2a30'}],[40,4,18,8,E]]){if(x+ww>bw-2)continue;
    R(g,o+x-2,o+y-2,ww+4,hh+2,TI);R(g,o+x,o+y,ww,hh,m.m);R(g,o+x,o+y,ww,3,m.l);R(g,o+x+ww-4,o+y+3,4,hh-3,m.s);}
  R(g,o+33,o-4,2,8,OX.hi);R(g,o+35,o-3,1,7,OX.s);                       // un hierro
  for(let y=lab-2;y<bh;y++){const ins=Math.round((y-lab)*3/(bh-lab));R(g,o+ins-2,o+y,bw-2*ins+4,1,TI);}
  for(let y=lab;y<bh;y++){const ins=Math.round((y-lab)*3/(bh-lab));R(g,o+ins,o+y,bw-2*ins,1,C.m);R(g,o+bw-ins-5,o+y,5,1,C.s);}
  R(g,o,o+lab,bw,3,C.l);R(g,o+2,o+bh-4,bw-4,4,C.s);                      // labio en luz, panza en sombra en bloque
  for(const x of[Math.round(bw/3),Math.round(bw*2/3)]){R(g,o+x,o+lab+3,2,bh-lab-7,C.l);R(g,o+x+2,o+lab+3,2,bh-lab-7,C.s);} // 2 nervios
  for(const lx of[-2,bw-2]){R(g,o+lx-1,o+lab+4,4,5,TI);R(g,o+lx,o+lab+5,2,3,MET3.m);}}
const COBS={sandbags:bolsas,concrete:hormigon,tires:gomas,container:batea};
const cob0=d.cobertura;
d.cobertura=function(c,dd){
  if(!COBS[c.k])return cob0(c,dd);
  if(c.vida<=0){const x=Math.round(c.x),w=Math.round(c.w);ESC_sombraContacto(dd,x+w/2,w,G,0.5);put(S2('escombro'+c.k+w,w+6,8,(g)=>escombroD(g,c.k,w)),x-3,G-8);return true;}
  const x=Math.round(c.x),w=Math.round(c.w),h=Math.round(c.h),top=G-h;
  ESC_sombraContacto(dd,x+w/2,w,G,0.6);
  put(S2('cob'+c.k+w+'x'+h,w+2,h+1,(g,W2,H2)=>COBS[c.k](g,W2,H2,w,h)),x-1,top-1);
  if(c.vida<c.max*0.5){ctx.fillStyle=TI;const rx=x+Math.round(w*0.25);ctx.fillRect(rx,top+1,0.5,Math.round(h*0.5));ctx.fillRect(rx,top+Math.round(h*0.5),2.5,0.5);ctx.fillRect(rx+2,top+Math.round(h*0.5),0.5,2);}
  return true;};

// cierra la tinta de un sprite: todo punto opaco que no es tinta y toca un punto transparente (arriba, abajo o a los costados)
// pasa a tinta. No cambia la silueta, solo asegura que el borde sea tinta (los escalones de las cruces dejaban madera contra el cielo).
function V3_tintaCierra(g,ti){const W=g.canvas.width,H=g.canvas.height,im=g.getImageData(0,0,W,H),d=im.data,n=parseInt(ti.slice(1),16),tr=n>>16&255,tg=n>>8&255,tb=n&255,cam=[];
  const op=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d[(y*W+x)*4+3]>127;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<=127||d[i]===tr&&d[i+1]===tg&&d[i+2]===tb)continue;
    if(!op(x-1,y)||!op(x+1,y)||!op(x,y-1)||!op(x,y+1))cam.push(i);}
  for(const i of cam){d[i]=tr;d[i+1]=tg;d[i+2]=tb;d[i+3]=255;}g.putImageData(im,0,0);}
// zonas de la franja del salto con madera clara y tinta cerrada (Dirección, 14 dic)
const V3_zonasMadera=[[1100,1300],[2900,3030]];
// ---------- PLATAFORMAS de madera: tablón doble con veta y clavos, postes con veta, cruces con bulón ----------
const plat0=d.plat;
d.plat=function(pl,dd){
  if(pl.ar||pl.salaAr)return plat0(pl,dd);
  const x=Math.round(pl.x),y=Math.round(pl.y),w=Math.round(pl.w),hh=G-y;
  if(pl.roof){if(pl.roof.k!=='overpass')return plat0(pl,dd);const iy=y+9,ih=G-iy;
    put(S2('autoFondo'+w,w,ih+8,(g)=>autoFondoD(g,w,ih)),x,y-8);for(const px of[x+7,x+Math.round(w/2)+1,x+w-7])ESC_sombraContacto(dd,px,10,G,0.6);
    put(S2('losa'+w,w+8,12,(g)=>losaD(g,w)),x-1,y-1);return true;}
  if(pl.pyr){const h=pl.pyr.dy,m=pl.mat;put(S2('pyr'+m+w+'x'+h,w+2,h+1,(g)=>escalonD(g,w,h,m)),x-1,y-1);return true;}
  if(pl.hi==='sign'){for(const lx of[x+9,x+w-10])ESC_sombraContacto(dd,lx,4,G,0.6);put(S2('cartelAlto'+w+'x'+hh,w+8,hh+2,(g)=>cartelAltoD(g,w,hh)),x-4,y-1);return true;}
  for(const lx of[x+5,x+w-5])ESC_sombraContacto(dd,lx,3,G,0.6);
  // franja del salto en x 1100–1300 (Dirección, 14 dic): ahí la madera va un paso más clara, para que la tinta de las figuras dé 3:1
  const zv=V3_zonasMadera.some(([a,b])=>x+w>a&&x<b),MZ=zv?MADZ:MAD3;
  put(S2((zv?'platz':'plat')+w+'x'+hh,w+2,hh+2,(g)=>{const o=2,bw=w*2,bh=hh*2,C=MZ; // v3: tablón (con la veta), postes y cruz lisos
    if(hh>6){if(hh>14){const a=[o+12,o+14],b=[o+bw-12,o+bh-4],c2=[o+bw-12,o+14],e=[o+12,o+bh-4];
        for(const[p0,p1]of[[a,b],[c2,e]]){P.line(g,p0[0],p0[1],p1[0],p1[1],TI,4);P.line(g,p0[0],p0[1],p1[0],p1[1],C.s,2);}}
      for(const px of[8,bw-12]){R(g,o+px-2,o+6,8,bh-6,TI);R(g,o+px,o+6,4,bh-6,C.m);R(g,o+px,o+6,1,bh-6,C.l);R(g,o+px+2,o+6,2,bh-6,C.s);R(g,o+px,o+10,4,3,C.s);}}
    R(g,0,0,bw+4,14,TI);
    R(g,o,2,bw,10,C.m);R(g,o,2,bw,3,C.l);R(g,o,9,bw,3,C.s);               // tablón: luz arriba, sombra en bloque abajo
    for(let i=6;i<bw-10;i+=22){const vx=i+Math.floor(hsh(i)*8);R(g,o+vx,6,8+Math.floor(hsh(i*3)*6),1,C.s);} // la veta, solo en el tablón
    if(zv)V3_tintaCierra(g,TI); // con la madera clara, ningún punto de madera toca el fondo: el borde es siempre tinta (Dirección, 14 dic)
  },-1,-1),x-1,y-1);
  return true;};

// ---------- DECORADO a escala real ----------
// tambor de 200 l: 7×9 (aros, tapa, óxido); el tacho es el mismo tambor abierto con agujeros que brillan
function tambor(g,abierto){const o=2,bw=14,bh=18,C=MET3; // v3b: cilindro (tapa en elipse chata, luz corrida a la izquierda, borde de sombra a la derecha, aros curvos)
  const fila=(y,col,ins)=>R(g,o+ins,o+y,bw-2*ins,1,col);
  // contorno: costados rectos y extremos redondeados (1 punto adentro en las esquinas)
  R(g,o-2,o+1,bw+4,bh-1,TI);R(g,o-1,o-1,bw+2,2,TI);R(g,o-1,o+bh,bw+2,1,TI);
  for(let y=0;y<bh;y++){const ins=y===0||y===bh-1?1:0;fila(y,C.m,ins);
    R(g,o+2+ins,o+y,4-ins,1,C.l);R(g,o+ins,o+y,1,1,C.m);      // banda de luz corrida hacia la luz (no centrada)
    R(g,o+bw-4,o+y,3-ins,1,C.s);R(g,o+bw-1-ins,o+y,1,1,TI);}   // borde de sombra del otro lado
  // aros: canto claro y sombra en bloque, que bajan 1 punto en los extremos (curvos)
  for(const ay of[6,13]){for(let x=0;x<bw;x++){const dy=x<2||x>=bw-2?-1:0;R(g,o+x,o+ay+dy,1,1,x<bw-4?C.l:C.m);R(g,o+x,o+ay+1+dy,1,2,C.s);}}
  // tapa: elipse chata, un punto más clara que el cuerpo; el tacho abierto la tiene oscura por dentro con borde claro
  if(abierto){R(g,o+1,o,bw-2,3,'#1a1420');R(g,o+1,o+2,bw-2,1,C.l);R(g,o,o+1,1,1,C.l);R(g,o+bw-1,o+1,1,1,C.m);}
  else{R(g,o+1,o,bw-2,3,C.l);R(g,o+2,o-1+1,bw-4,1,'#b4b4cc');R(g,o+1,o+3,bw-2,1,C.s);R(g,o+bw-4,o,3,2,C.m);}}
function llama(g,f){ // 18×22 puntos: 3 lenguas que se mueven por cuadro; punta roja, borde naranja, centro amarillo y blanco abajo
  const L=[[[4,9,0],[9,2,1],[13,7,2]],[[5,7,1],[8,0,0],[13,9,1]],[[3,10,2],[10,3,-1],[14,8,0]]][f];
  const col=['#e0402a','#ff7a2a','#ffbe3a','#fff0a0'];
  // cada lengua: de la base (y 21) a la punta (x, top), ancha abajo y torcida según 'tw'
  for(let capa=0;capa<4;capa++)for(const[cx,top,tw]of L){const t0=top+capa*4;
    for(let y=t0;y<22;y++){const k=(y-t0)/(22-t0),half=Math.max(0,Math.round((1.2+k*4.2)-capa*1.1)),xc=Math.round(cx+tw*(1-k)*2+(9-cx)*k*0.6);
      if(half<=0&&capa>0)continue;R(g,xc-half,y,half*2+1,1,col[capa]);}}
  R(g,3,20,12,2,'#ffbe3a');R(g,6,20,6,2,'#fff0a0');}
// auto (v3): la caja y el techo, el vidrio roto como único detalle fuerte y el óxido en una sola zona
function auto(g){const o=2,C=AUT3;
  const span=y=>{const r=[];if(y>=2&&y<14){const t=(y-2)/12;r.push([Math.round(24-8*t),Math.round(50+10*t)]);}
    if(y===12)r.push([6,80]);if(y===13)r.push([2,84]);if(y>=14&&y<=24)r.push([y<16?1:y>22?2:0,y>22?82:84]);return r;};
  const cuerpo=(col,dx,dy)=>{for(let y=0;y<26;y++)for(const[a,b]of span(y))R(g,o+a+dx,o+y+dy,b-a,1,col);};
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)if(Math.abs(dx)+Math.abs(dy)<=3)cuerpo(TI,dx,dy);
  cuerpo(C.m,0,0);
  for(let y=2;y<5;y++){const[a,b]=span(y)[0];R(g,o+a,o+y,b-a,1,C.l);}     // techo en luz
  R(g,o+2,o+13,82,3,C.l);                                                  // línea de cintura en luz (forma mediana)
  R(g,o+0,o+20,84,5,C.s);                                                  // zócalo en sombra en bloque
  for(const wx of[16,68])for(let y=16;y<=24;y++){const hw=Math.round(Math.sqrt(Math.max(0,100-(26-y)*(26-y))));R(g,o+wx-hw,o+y,hw*2+1,1,TI);} // pasos de rueda
  for(const[wx,plana]of[[16,false],[68,true]]){const cy=plana?27:26,ry=plana?5:6;
    P.oval(g,o+wx,o+cy,8,ry+2,TI);P.oval(g,o+wx,o+cy,6,ry,GOM.s);P.disc(g,o+wx,o+cy-(plana?0:1),3,C.m);R(g,o+wx-2,o+cy-(plana?1:3),3,1,C.l);}
  // vidrios lisos, oscuros, con el parante
  const vid=(x0,x1,y0,y1,ia,ib,col)=>{for(let y=y0;y<y1;y++){const t=(y-y0)/(y1-y0);R(g,o+Math.round(x0-ia*t),o+y,Math.round(x1-x0+ia*t+ib*t),1,col);}};
  vid(27,36,5,12,4,0,'#262a40');vid(40,48,5,12,0,6,'#262a40');R(g,o+37,o+5,3,8,C.m);
  // el vidrio roto: estrella de quebradura en luz, con el agujero
  const vx=o+46,vy=o+8;R(g,vx-1,vy-1,3,3,'#0e0c16');for(const[dx,dy]of[[-5,-3],[4,-3],[6,2],[-4,3],[0,4]])P.line(g,vx,vy,vx+dx,vy+dy,'#c8d4ec');
  // óxido en una sola zona: el guardabarros de atrás
  for(let dy=0;dy<4;dy++)R(g,o+4+dy,o+16+dy,8-dy,1,OX.b);R(g,o+4,o+16,7,1,OX.l);}
// v3 (Pruebas, 14 dic): el tacho de x 432 queda detrás del primer tirador; se corre 22 a la derecha (sin colisión)
const ext0=d.extras;if(ext0)d.extras=function(){const out=ext0.apply(this,arguments)||[];for(const e of out)if(e.k==='tacho'&&e.x===432)e.x=454;return out;};
d.extrasNivel=null;

// =================== v3 · resto de M1 al doble con la regla de formas claras (Escenarios, 14 dic) ===================
const HOR3={l:'#a6a2c0',m:'#6e6a86',s:'#3e3a54'},ACE3={l:'#9aa4b4',m:'#5a6270',s:'#30343e'},POS3={l:'#8a6474',m:'#5c4452',s:'#3a2a36'};
// ---------- cofre blindado 16×16: caja de acero, banda y candado; 2 remaches; abolladuras según el daño ----------
function cofreD(g){const C=ACE3,o=2;R(g,0,0,36,36,TI);R(g,o,o,32,32,C.m);R(g,o,o,32,4,C.l);R(g,o+28,o+4,4,28,C.s);R(g,o,o+28,32,4,C.s);
  R(g,o,o+14,28,4,C.s);R(g,o,o+13,28,1,C.l);                                          // la banda del medio
  R(g,o+3,o+7,2,2,C.l);R(g,o+25,o+21,2,2,C.l);                                        // 2 remaches
  R(g,o+9,o+8,14,16,TI);R(g,o+11,o+10,10,12,'#d9a43a');R(g,o+11,o+10,10,3,'#f0cc72');R(g,o+18,o+13,3,9,'#a87a2a'); // candado
  R(g,o+14,o+15,4,4,TI);R(g,o+15,o+18,2,3,TI);R(g,o+11,o+3,10,2,TI);R(g,o+11,o+5,2,4,TI);R(g,o+19,o+5,2,4,TI);}
const caja1=d.caja;
d.caja=function(c,dd){
  if(!c.armored)return caja1(c,dd);
  const x=Math.round(c.x),y=Math.round(c.y);
  if(c.y+16>=G-1)ESC_sombraContacto(dd,x+8,16,G,0.6);
  if(c.flash>0){ctx.fillStyle=TI;ctx.fillRect(x-1,y-1,18,18);ctx.fillStyle='#fff';ctx.fillRect(x,y,16,16);return true;}
  put(S2('cofre',18,18,cofreD),x-1,y-1);
  const dmg=1-c.hp/c.max;ctx.fillStyle=TI;                                             // abolladuras: rajas de tinta de 1 punto
  if(dmg>0.3){ctx.fillRect(x+3,y+3,0.5,3);ctx.fillRect(x+3.5,y+5.5,1.5,0.5);}
  if(dmg>0.55){ctx.fillRect(x+11,y+10,3,0.5);ctx.fillRect(x+12,y+9,0.5,1.5);}
  if(dmg>0.8){ctx.fillRect(x+4,y+11,0.5,3);ctx.fillRect(x+10,y+2,0.5,2);}
  if(typeof nearAny==='function'&&nearAny(x+8,120)&&c.hp===c.max&&(T>>4)%3&&typeof txt==='function')txt('¡DISPARALE!',x+8,y-8,4,'#ffe08a','center');
  return true;};

// ---------- escombro de una cobertura destruida: 3 masas del material, luz arriba ----------
const COLCOB={sandbags:BOL3,concrete:HOR3,tires:{l:'#6a6284',m:'#423c56',s:'#221e30'},container:{l:'#b0644a',m:'#7a3a30',s:'#44222a'}};
function escombroD(g,k,w){const C=COLCOB[k]||HOR3,ww=w+6;
  const masas=[[1,0.0,0.34,5],[0,0.3,0.42,7],[2,0.66,0.32,4]];
  for(const[i,a,b,hh]of masas){const x0=Math.round(ww*2*a)+1,bw=Math.round(ww*2*b),y0=16-hh*2;
    R(g,x0-1,y0-1,bw+2,hh*2+1,TI);R(g,x0+1,y0+1,bw-2,hh*2-1,C.m);R(g,x0+1,y0+1,bw-2,2,C.l);R(g,x0+bw-4,y0+3,3,hh*2-3,C.s);}}

// ---------- escalones de la pirámide de chatarra: tablones, chapa o tambores ----------
// la pila de escalones (x 2716–2866): cada escalón queda detrás del héroe parado en el de abajo; un paso más claro (Dirección,
// 15 dic, barrido de plataformas): chapa y tambores en METZ, madera en MADZ, el hueco entre tambores y la sombra del costado más suaves (barrido 4519950: hueco #787294, sombra 0,07, nervio #76768f)
const METZ={l:'#b0b0c8',m:'#7c7c96',s:'#76768f'};
function escalonD(g,w,h,m){const o=2,bw=w*2,bh=h*2;R(g,0,0,bw+4,bh+2,TI);
  if(m==='sheet'){const C=METZ;R(g,o,o,bw,bh,C.m);R(g,o,o,bw,3,C.l);
    for(let i=1;i<=3;i++){const rx=o+Math.round(bw*i/4);R(g,rx,o+3,3,bh-3,C.s);R(g,rx-1,o+3,1,bh-3,C.l);} // 3 nervios
    const zx=o+Math.round(bw*0.18);for(let dy=0;dy<10;dy++)R(g,zx+dy%3,o+6+dy,10-dy,1,OX.b);R(g,zx,o+6,9,1,OX.l);} // óxido en una zona
  else if(m==='drum'){const C=METZ,n=Math.max(1,Math.floor((bw-2)/18));R(g,o,o,bw,bh,'#787294');
    for(let i=0;i<n;i++){const x0=o+1+i*18;R(g,x0,o,16,bh,TI);R(g,x0+2,o+2,12,bh-2,C.m);R(g,x0+2,o+2,4,bh-2,C.l);R(g,x0+10,o+2,4,bh-2,C.s);
      for(const ay of[Math.round(bh*0.3),Math.round(bh*0.7)]){R(g,x0+2,o+ay,12,1,C.l);R(g,x0+2,o+ay+1,12,2,C.s);}}
    // el poste del medio (x ~2788, detrás del héroe que baja por la pirámide): violeta del hueco en lugar de la tinta del tambor de la izquierda,
    // así el caño y la mano no se pegan a una tinta casi negra (Arte, 15 dic: LAUTI en x2778, 153 puntos de tinta contra tinta)
    {const xm=o+1+(Math.floor(n/2)-1)*18;R(g,xm+14,o,2,bh,'#787294');}}
  else{const C=MADZ;R(g,o,o,bw,bh,C.m);R(g,o,o,bw,3,C.l);
    for(let r=1;r<3;r++){const ry=o+Math.round(bh*r/3);R(g,o,ry,bw,2,C.s);R(g,o,ry+2,bw,1,C.l);}            // 2 juntas de tablón
    R(g,o+Math.round(bw*0.22),o+6,8,1,C.s);R(g,o+Math.round(bw*0.6),o+Math.round(bh*0.5)+4,10,1,C.s);      // la veta, en 2 lugares
    R(g,o+4,o+5,2,2,C.s);R(g,o+bw-8,o+5,2,2,C.s);}                                                          // 2 clavos
  R(g,o+bw-6,o,6,bh,'rgba(10,6,20,0.07)');}                                                                     // la sombra del costado

// ---------- cartel alto (plataforma): tablero liso con un sol pintado, postes, cruz y la pasarela con 2 focos ----------
// vuelta 4 (Arte, 15 dic): el tablero sube la escala entera (sombra ≥0,13): el dron de x 2940 y la granada a 80 de x 1620 pasan delante
function cartelAltoD(g,w,hh){const o=8,P2=(a,b,c,e,col)=>R(g,o+a*2,2+b*2,c*2,e*2,col),C=MAD3;
  if(hh>26)for(const lx of[7,w-12]){P2(lx,24,5,hh-24,TI);P2(lx+1,24,3,hh-24,POS3.m);P2(lx+1,24,1,hh-24,POS3.l);P2(lx+3,24,1,hh-24,POS3.s);}
  if(hh>64){P.line(g,o+20,2+80,o+w*2-20,2+124,TI,4);P.line(g,o+w*2-20,2+80,o+20,2+124,TI,4);P.line(g,o+20,2+80,o+w*2-20,2+124,POS3.s,2);P.line(g,o+w*2-20,2+80,o+20,2+124,POS3.s,2);}
  // tablero: forma grande lisa, luz arriba y sombra en bloque abajo
  P2(-1,3,w+2,23,TI);P2(0,4,w,21,'#967282');P2(0,4,w,2,'#b6929f');P2(0,21,w,4,'#7c6070');
  // el sol de un aviso viejo (forma mediana) y una esquina arrancada (detalle chico)
  const sx=Math.round(w*0.3);P.disc(g,o+sx*2,2+28,10,'#d8946c');P.disc(g,o+sx*2-2,2+26,6,'#eeb486');R(g,o+sx*2-14,2+32,28,2,'#967282');R(g,o+sx*2-14,2+36,28,2,'#967282');
  R(g,o+w*2-22,10,20,12,'#7c6070');P.line(g,o+w*2-22,10,o+w*2-2,22,TI,2);
  // pasarela: tablón con luz arriba y sombra abajo, y los 2 focos
  P2(-3,-1,w+6,5,TI);P2(-2,0,w+4,3,C.m);P2(-2,0,w+4,1,C.l);P2(-2,2,w+4,1,C.s);
  for(const fx of[4,w-6]){P2(fx,3,2,1,'#ffd58a');R(g,o+fx*2,2+6,4,1,'#fff0c0');}}

// ---------- autopista caída: fondo (muro, 3 pilares y la baranda) y la losa del frente ----------
function autoFondoD(g,w,ih){const P2=(a,b,c,e,col)=>R(g,a*2,(b+8)*2,c*2,e*2,col),C=HOR3;
  P2(3,0,w-6,ih,'#716d96');P2(3,0,w-6,5,'#625e88');                                                         // muro de atrás: liso, un paso más claro (Dirección, 14 dic: queda detrás de las figuras)
  for(const px of[2,Math.round(w/2)-4,w-12]){P2(px-1,0,12,ih,TI);P2(px,0,10,ih,C.m);P2(px,0,3,ih,C.l);P2(px+7,0,3,ih,C.s);P2(px-1,0,12,2,C.s);}
  for(let px=3;px<w-10;px+=24)R(g,px*2,4,2,12,TI);R(g,0,2,(w-12)*2,4,C.l);R(g,0,6,(w-12)*2,2,TI);}           // baranda: parantes cada 24
function losaD(g,w){const P2=(a,b,c,e,col)=>R(g,2+a*2,2+b*2,c*2,e*2,col),C=HOR3;
  P2(-1,-1,w+2,11,TI);P2(0,0,w,9,C.m);P2(0,0,w,2,C.l);P2(0,6,w,3,C.s);
  for(let i=10;i<w-14;i+=24)P2(i,3.5,8,1,'#c8a85a');                                                        // la línea de carril
  P.line(g,2+60,2+2,2+66,2+12,C.s,1);                                                                         // una fisura
  g.clearRect(2+(w-3)*2,0,10,10);P2(w-3,4,3,1,TI);P2(w,5,2,1,TI);P2(w+1,6,1,3,TI);P2(w-1,9,1,2,TI);}         // la punta rota

// ---------- torre de alta tensión (detrás de la banda): 2 patas, 4 tramos en X, 2 brazos ----------
// Regla de Dirección (14 dic): la torre queda en el paso; su reticulado y la pata de la derecha van un escalón más claros
// (#6e6e8a, luminancia 0,155 → 3,6:1 contra la tinta de las figuras), en vez de tinta.
function torreD(g){const C=MET3,W2=60,H2=200,cx=30,TD='#6e6e8a';
  const ancho=y=>4+Math.round(22*(y/H2));                                                                    // media apertura
  for(const lado of[-1,1]){for(let y=16;y<H2;y++){const a=ancho(y);R(g,cx+lado*a-2,y,4,1,TI);R(g,cx+lado*a-1,y,2,1,lado<0?C.l:TD);}}
  const tr=[16,58,100,145,H2-2];for(let i=0;i<tr.length-1;i++){const y0=tr[i],y1=tr[i+1];
    P.line(g,cx-ancho(y0),y0,cx+ancho(y1),y1,TD,2);P.line(g,cx+ancho(y0),y0,cx-ancho(y1),y1,TD,2);R(g,cx-ancho(y1)-1,y1-1,ancho(y1)*2+2,2,TD);}
  for(const[ay,aw]of[[18,26],[34,20]]){R(g,cx-aw,ay,aw*2,4,TI);R(g,cx-aw+1,ay+1,aw*2-2,1,C.l);}            // los 2 brazos
  for(const[ix,iy]of[[-24,22],[22,22],[-18,38],[18,38]])R(g,cx+ix,iy,2,5,'#9aa4c4');                         // aisladores
  R(g,cx-3,4,6,12,TI);R(g,cx-1,6,2,10,C.m);}

// ---------- portón del DESARMADERO: 2 postes, cartel con su texto, hoja abierta con 4 barrotes, etiqueta VENDIDO ----------
function portonD(g){const P2=(a,b,c,e,col)=>R(g,a*2,b*2,c*2,e*2,col),ink=TI,C=POS3;
  for(const px of[4,74]){P2(px,6,8,56,ink);P2(px+1,9,6,53,C.m);P2(px+1,9,2,53,C.l);P2(px+5,9,2,53,C.s);P2(px,6,8,3,ink);}
  P2(12,24,20,38,ink);P2(13,25,18,36,'rgba(0,0,0,0)');g.clearRect(26,50,36,72);                              // hoja abierta: marco
  P2(13,25,18,2,'#6a5872');P2(13,59,18,2,'#6a5872');P2(13,25,2,36,'#6a5872');P2(29,25,2,36,'#3e3448');
  for(const bx of[17,21,25])P2(bx,27,2,32,'#55455c');P2(13,41,18,2,'#55455c');
  P2(0,10,88,15,ink);P2(1,11,86,13,'#8a4a34');P2(1,11,86,2,'#c87a4a');P2(1,21,86,3,'#5e2c24');                 // cartel: luz arriba, sombra abajo
  const t=typeof pfLienzo==='function'?pfLienzo('DESARMADERO','#e8d8b0'):null;if(t)g.drawImage(t,Math.round((88-t.width)/2)*2,14*2,t.width*2,t.height*2);
  R(g,6,24,2,2,'#5e2c24');                                                                                     // un clavo
  const v=typeof pfLienzo==='function'?pfLienzo('VENDIDO','#5e462f'):null,tw=v?v.width:28,bw=tw+6,bx=84-bw,by=4;
  P2(bx,by,bw,10,ink);P2(bx+1,by+1,bw-2,8,'#e8d8b0');P2(bx+1,by+7,bw-2,2,'#c8b890');if(v)g.drawImage(v,(bx+3)*2,(by+2)*2,v.width*2,v.height*2);
  P.line(g,bx*2+2,by*2,bx*2-8,by*2-8,'#d8c8a0',2);R(g,bx*2-12,by*2-10,4,2,ink);}

// ---------- chapa COMPRO ORO: chapa en 3 valores, 3 nervios, el texto y la etiqueta $; óxido en una zona ----------
// vuelta 4 (Arte, 15 dic, medición a 1440): la escala entera dos pasos más clara (sombra ≥0,15) y el filo de arriba sin tinta,
// en luz: ahí se apoyan granadas y obuses y pasan las figuras (la tinta daba 1,3–1,7 contra #3e3038)
function chapaD(g,w){if(typeof ESC!=='undefined'&&ESC.limpio)return;const P2=(a,b,c,e,col)=>R(g,a*2,b*2,c*2,e*2,col);
  P2(0,2,w,18,TI);P2(1,2,w-2,1,'#d2c0c6');P2(1,3,w-2,16,'#9c8a92');P2(1,3,w-2,2,'#bcaab0');P2(1,15,w-2,4,'#847480');
  for(const f of[0.25,0.5,0.75]){const rx=Math.round((w-10)*f);P2(rx,5,1,10,'#887880');R(g,rx*2+2,10,1,20,'#b4a2a8');}
  for(let dy=0;dy<8;dy++)R(g,12+dy%3,30+dy,8-dy,1,'#9a5a48');                                                    // óxido en una zona
  const t=typeof pfLienzo==='function'?pfLienzo('COMPRO ORO','#b5523b'):null;if(t)g.drawImage(t,8,12,t.width*2,t.height*2); // letras en óxido medio (≥0,15): sobre el tablero claro las crema desaparecían (Arte, 15 dic)
  const ex=(w-9)*2;R(g,ex,0,18,30,TI);R(g,ex+2,2,14,26,'#e8d8a8');R(g,ex+2,22,14,6,'#c8b080');                  // etiqueta $
  R(g,ex+6,6,6,2,'#3a2a1a');R(g,ex+6,8,2,5,'#3a2a1a');R(g,ex+6,13,6,2,'#3a2a1a');R(g,ex+10,15,2,5,'#3a2a1a');R(g,ex+6,20,6,2,'#3a2a1a');R(g,ex+8,4,2,20,'#3a2a1a');}

const tun0=d.tunelFrente;
// Dirección (14 dic): la losa y la penumbra ya no se dibujan encima del héroe (lo tapaban: 1,0). La losa queda la de plat (detrás).
d.tunelFrente=function(t,dd){if(t.k!=='overpass')return tun0?tun0(t,dd):false;return true;};
// ---------- piso: el de hoy sin los puntitos sueltos (se tapan con el color de cada fila) ----------
const piso0=d.piso;let PISO_FILAS=null;
if(piso0)d.piso=function(c2,x0,x1,dd){piso0.apply(this,arguments);
  if(!PISO_FILAS){const cv=document.createElement('canvas');cv.width=64;cv.height=H+40;const g2=cv.getContext('2d');const cx0=camX;
    try{piso0(g2,0,64,dd);}catch(e){}const im=g2.getImageData(0,0,64,cv.height).data;PISO_FILAS=[];
    for(let y=G+5;y<G+26;y++){const cnt=new Map();for(let x=0;x<64;x++){const i=(y*64+x)*4,k=im[i]+','+im[i+1]+','+im[i+2];cnt.set(k,(cnt.get(k)||0)+1);}
      let best=null,n=0;for(const[k,v]of cnt)if(v>n){n=v;best=k;}PISO_FILAS.push([y,'rgb('+best+')',n]);}}
  for(const[y,col,n]of PISO_FILAS){if(n<40)continue;c2.fillStyle=col;c2.fillRect(x0,y,x1-x0,1);}
  // las líneas que tapó el relleno: durmientes y las 2 de la cara
  const lin=PISO_FILAS.find(f=>f[0]===G+9);if(lin){c2.fillStyle=lin[1];}
  const cx=Math.round(camX+VW/2);c2.save();c2.beginPath();c2.rect(x0,G+5,x1-x0,21);c2.clip();
  for(let x=Math.floor(x0/14)*14-28;x<x1+28;x+=14){const xb=cx+(x-cx)*1.86;P.line(c2,x,G+4,xb,H,lin?lin[1]:'#2a2232');}c2.restore();};


// ---------- primer plano (frente) v3: ya no es un recorte negro #07060e a 1 punto (al doble se leía como un agujero en el piso).
// Masas del mismo violeta oscuro del piso, con luz de 1 punto arriba y 2–3 formas grandes; el pasto, de hojas de 1 punto. ----------
// barrido de M1 (Dirección, 14 dic): la luz de 1 punto de las masas del primer plano va en tinta (si pasa delante de un héroe,
// el borde que se ve es tinta contra el fondo, no violeta medio)
const FR={c:'#251c30',s:'#1a1424',l:TI,hi:TI};
if(d.frente){const f=d.frente;
  // loma de escombro: forma grande = una losa caída e inclinada; medianas = una goma apoyada y el hierro que sale de la losa
  const lomaD=(g,w,h)=>{const W2=w*2,H2=h*2;
    for(let x=0;x<W2;x++){const t=Math.round(H2-8-Math.sin(x/W2*Math.PI)*6);R(g,x,t,1,H2-t,FR.s);}                          // base de cascote, baja
    for(let x=4;x<62;x++){const t=Math.round(22-x*0.22);R(g,x,t,1,14,FR.c);R(g,x,t,1,1,FR.hi);R(g,x,t+1,1,1,FR.l);R(g,x,t+12,1,2,FR.s);} // losa: cara de arriba con luz
    R(g,4,10,2,26,FR.s);R(g,61,8,2,16,'#120e1a');                                                                         // cantos de la losa
    for(let k=0;k<3;k++)R(g,14+k*16,Math.round(22-(14+k*16)*0.22)+6,6,1,FR.s);                                                 // 3 juntas, nada más
    P.line(g,40,12,58,0,FR.c,2);P.line(g,44,12,62,1,FR.c,2);R(g,57,0,2,2,FR.hi);R(g,61,1,2,2,FR.hi);                        // 2 hierros
    P.oval(g,70,H2-10,11,8,FR.c);P.oval(g,70,H2-11,10,6,FR.l);P.oval(g,70,H2-10,5,3,FR.s);};                              // la goma apoyada
  const gomaD=(g,w,h)=>{P.oval(g,26,h*2-8,24,8,FR.c);P.oval(g,26,h*2-10,23,6,FR.l);P.oval(g,26,h*2-9,14,3,FR.s);P.oval(g,18,h*2-16,16,6,FR.c);P.oval(g,18,h*2-18,15,4,FR.l);P.oval(g,18,h*2-17,9,2,FR.s);};
  const posteD=(g,w,h)=>{const H2=h*2;for(let t=0;t<6;t++)P.line(g,t*2,H2-68,60+t*2,H2,t===0?FR.l:FR.c);R(g,0,H2-60,24,60,FR.c);R(g,0,H2-60,24,2,FR.hi);R(g,20,H2-58,4,58,FR.s);
    P.line(g,12,H2-60,36,H2-76,FR.c,4);P.line(g,12,H2-62,36,H2-78,FR.l,1);};
  const dibs={20:posteD,520:gomaD,700:lomaD};
  const dib0=f.piezasDef;f.piezasDef=(Array.isArray(dib0)?dib0:[]).map(p=>dibs[p.x]?Object.assign({},p,{v3:dibs[p.x]}):p);f.piezas=null;
  // la base de cada pieza se hornea al doble acá (ESC_hornearPieza solo la arma si no existe)
  const prep=ESC_piezas;ESC_piezas=function(dd){const nuevo=dd===d&&!d.frente.piezas;prep(dd);
    if(nuevo)for(const p of d.frente.piezas){const df=d.frente.piezasDef[p.i];if(!df||!df.v3)continue;const c=ESC_lienzo(p.w*2,p.h*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;
      try{df.v3(g,p.w,p.h);}catch(e){console.warn('m1-doble frente',e);}p.base=c;p.sucio=true;}};
  // pasto: hojas de 1 punto (no 1 unidad), en el violeta del frente con la punta clara
  if(f.vivo){f.vivo=function(c2,dd,par,ac){
    const dx=camX*(1-par),bot=Math.floor(camY+VH),x0=camX-dx-12,x1=camX+VW-dx+12;c2.globalAlpha=ac;
    for(let k=Math.floor(x0/12);k<=x1/12;k++){if(hsh(k*3.3)<0.35)continue;
      const lx=k*12+Math.floor(hsh(k*5.1)*4),ancho=5+Math.floor(hsh(k*7.7)*6),X=Math.round(lx+dx),borde=Math.min(X-camX,camX+VW-X),e=1+1.6*Math.max(0,1-borde/(VW*0.15));
      for(let b=0;b<ancho*2;b++){let h=Math.round((2+hsh(k*13+b)*4)*e*(1-Math.abs(b/2-ancho/2)/ancho*0.8));if(borde>VW*0.15)h=Math.min(h,4);
        const lean=hsh(k+b)<0.5?-0.5:0.5,m=h/2,zt=true; // lo que sube sobre el piso va en tinta, en todo M1 (Dirección, 14 dic)
        const hoja=(hx,hy,hh)=>{if(zt&&hy<G){const a2=Math.min(hh,G-hy);c2.fillStyle=TI;c2.fillRect(hx,hy,0.5,a2);if(hh>a2){c2.fillStyle=FR.c;c2.fillRect(hx,hy+a2,0.5,hh-a2);}}else{c2.fillStyle=FR.c;c2.fillRect(hx,hy,0.5,hh);}};
        hoja(X+b/2,bot-m,m);hoja(X+b/2+(h>3?lean:0),bot-h,h-m);
        if(h>3&&!(zt&&bot-h<G)){c2.fillStyle=FR.l;c2.fillRect(X+b/2+lean,bot-h,0.5,0.5);}}
      c2.fillStyle=FR.c;c2.fillRect(X-1,bot-1,ancho+2,1);}};}
}

const dec0=d.decor;
d.decor=function(o,dd){const x=Math.round(o.x);
  switch(o.k){
  case 'tacho':case 'barrel':{
    ESC_sombraContacto(dd,x+4,8,G,0.6);put(S2v('tambor'+o.k,9,10,(g)=>tambor(g,o.k==='tacho')),x,G-10);
    if(o.k==='tacho'){const f=ESC_reducido()?0:((T>>3)+Math.floor(o.x/7))%3;put(S2('llama'+f,9,11,(g)=>llama(g,f)),x,G-20);}
    return true;}
  case 'car':{ // auto abandonado, 42×15: silueta de sedán, vidrios (uno roto), puertas, óxido con chorreado, rueda pinchada
    ESC_sombraContacto(dd,x+21,40,G,0.6);
    put(S2v('auto',44,17,(g)=>auto(g)),x-1,G-16);return true;}
  case 'sign':{ // poste de cartel de 34: chapa de flecha despintada, bulones
    ESC_sombraContacto(dd,x+6,4,G,0.5);
    put(S2v('cartel',16,36,(g)=>{const o=2,C=MAD3; // v3b: tabla y flecha, un solo remache
      R(g,o+12,o+18,6,52,TI);R(g,o+14,o+18,2,52,C.m);R(g,o+14,o+18,1,52,C.l);
      R(g,0,0,32,22,TI);R(g,o,o,28,18,C.m);R(g,o,o,28,3,C.l);R(g,o,o+14,28,4,C.s);
      R(g,o+5,o+7,14,3,'#e8dcb4');for(let k=0;k<4;k++)R(g,o+19+k,o+4+k,1,9-2*k,'#e8dcb4');  // la flecha
      R(g,o+3,o+3,2,2,C.s);}),x-1,G-35);return true;}
  case 'porton':ESC_sombraContacto(dd,x+8,6,G,0.6);ESC_sombraContacto(dd,x+78,6,G,0.6);put(S2('porton',88,62,portonD),x-4,G-62);return true;
  case 'tire':{ESC_sombraContacto(dd,x+4,8,G,0.6);
    put(S2v('goma',9,8,(g)=>{P.oval(g,9,8,8,7,TI);P.oval(g,9,8,6,5,GOM.b);P.oval(g,9,8,6,5,GOM.b);R(g,5,3,7,1,GOM.hi);P.oval(g,9,8,2,2,'#1a1424');for(let a=0;a<6;a++){R(g,3+a*2,12,1,1,GOM.h);}}),x,G-8);return true;}
  case 'chapa':{const w=o.w||58;
    // v3 (Pruebas, 14 dic): de noche y al amanecer el cartel tiene luz propia (2 focos que lo bañan) y un halo cálido
    // suave en el cielo justo encima, ~26 de alto, para que la cabeza de quien se pare arriba se recorte. Sin titilar.
    const hr=typeof CLI!=='undefined'?CLI.hora:'';
    if(hr==='noche'||hr==='amanecer'||hr==='tarde'){const top=G-46,cx=x+w/2,rx=w/2+3,ry=26,k=hr==='noche'?1:hr==='amanecer'?0.6:0.5;
      // Dirección (14 dic): resplandor bajo y ancho pegado arriba del cartel, media elipse chata del ancho del cartel y
      // ~26 de alto, con degradé hacia arriba (fuerte abajo, nada arriba): no un disco que se lea como luna o sol
      // sin borde: se apaga del todo antes del contorno de la elipse, más fuerte pegado a la chapa
      // v3e (Pruebas/Escenarios, 14 dic): banda chata, no cúpula. Degradé vertical del ancho del cartel con los costados suaves:
      // se lee como la luz de los 2 focos en la bruma, no como un sol; y detrás de la cabeza de quien se pare arriba queda ≥0,13.
      ctx.drawImage(S2('resplandor'+w+'|'+k,w+12,38,(g,W2,H2)=>{const vg=g.createLinearGradient(0,H2,0,0);
        vg.addColorStop(0,'rgba(255,190,120,'+0.75*k+')');vg.addColorStop(0.45,'rgba(255,175,105,'+0.55*k+')');vg.addColorStop(0.7,'rgba(255,160,90,'+0.3*k+')');vg.addColorStop(0.85,'rgba(255,155,85,'+(0.3*0.35)*k+')');vg.addColorStop(1,'rgba(255,150,80,0)');
        g.fillStyle=vg;g.fillRect(0,0,W2,H2);g.globalCompositeOperation='destination-in';const hg=g.createLinearGradient(0,0,W2,0);
        hg.addColorStop(0,'rgba(0,0,0,0)');hg.addColorStop(0.2,'rgba(0,0,0,1)');hg.addColorStop(1-0.2,'rgba(0,0,0,1)');hg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=hg;g.fillRect(0,0,W2,H2);}),x-6,top-38);o._luz=k;o._luz=k;}else o._luz=0;
for(const px of[x+5,x+w-7])ESC_sombraContacto(dd,px+1,3,G,0.55);
    put(S2('postesV3'+w,w,26,(g)=>{for(const px of[8,w*2-16]){R(g,px,0,8,52,TI);R(g,px+2,0,4,52,POS3.m);R(g,px+2,0,1,52,POS3.l);R(g,px+4,0,2,52,POS3.s);}}),x,G-26);
    if(!(typeof ESC!=='undefined'&&ESC.limpio))put(S2('chapaV3'+w,w,22,(g)=>chapaD(g,w)),x,G-46);
    if(o._luz){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,196,120,'+0.05*o._luz+')';ctx.fillRect(x+1,G-45,w-2,12); /* con el tablero claro, la luz de los focos más baja: que no parezca un cartel encendido (Arte, 15 dic) */ctx.restore();
      for(const fx of[x+6,x+w-10]){ctx.fillStyle=TI;ctx.fillRect(fx,G-49,5,3);ctx.fillRect(fx+2,G-47,1,2);ctx.fillStyle='#fff0b0';ctx.fillRect(fx+0.5,G-47.5,4,1);}}
    return true;}
  }
  return dec0(o,dd);};

// ---------- CAPA MEDIA al doble: la ciudad desarmada (apagada: −20 % saturación, contraste interno a la mitad) ----------
const M={b:'#5a5c8c',l:'#64669a',s:'#4e5082',h:'#46487a',vc:'#e09a6a',vo:'#3e4070',ca:'#4a4c7c',ni:'#9a96c8'};
function edificio(g,x,base,bw,h,R0){const top=base-h;
  R(g,x,top,bw,h+40,M.b);R(g,x,top,bw,2,M.l);R(g,x+bw-3,top,3,h+40,M.s);
  const roto=R0()<0.55;if(roto){const rx=x+Math.floor(bw*(0.3+R0()*0.4));for(let k=0;k<6;k++){g.clearRect(rx+k*2-6,top,2+k%3,4+((k*5)%7));}
    for(let k=0;k<4;k++)R(g,rx-4+k*3,top-3-(k%2)*2,1,4+(k%2)*2,M.h);} // losa rota con hierros
  for(let fy=top+6;fy<base-6;fy+=10){R(g,x+1,fy+8,bw-4,1,M.s); // losas de cada piso
    for(let wx=x+4;wx<x+bw-6;wx+=8){const k=R0();if(k<0.12){R(g,wx,fy,4,6,M.vc);R(g,wx,fy,4,1,M.l);}else if(k<0.2){g.clearRect(wx,fy,4,6);R(g,wx,fy+5,4,1,M.h);}
      else{R(g,wx,fy,4,6,M.vo);R(g,wx,fy,4,1,M.s);}}}}
function medioD(g,w,h,R0,c){g.save();g.scale(0.5,0.5);const W2=w*2,H2=h*2;
  // lo que asoma arriba de los techos (grúas, carteles, tanques) va en acero claro, un paso más oscuro que el cielo: con la cámara
  // real el héroe salta delante (x 702, 962, 1442, 2502) y con los tonos hondos de la capa su tinta daba 1,3–2,3 (Dirección de Arte, 15 dic)
  const GR='#9498c8',GRl='#a8acd6';
  P.banda(g,W2,112,178,M.ni,0,0.1);
  let x=0;const luces=[];
  while(x<W2){const bw=28+Math.floor(R0()*36),hh=28+Math.floor(R0()*60);edificio(g,x,180,bw,hh,R0);
    if(R0()<0.25){R(g,x+bw/2-1,180-hh-14,2,14,GR);R(g,x+bw/2-10,180-hh-22,22,10,GR);R(g,x+bw/2-9,180-hh-21,20,8,GRl);for(let i=0;i<3;i++)R(g,x+bw/2-7+i*6,180-hh-19,4,1,GR);} // cartel viejo en la azotea
    if(R0()<0.2){R(g,x+6,180-hh-8,8,8,GR);R(g,x+7,180-hh-7,6,1,GRl);R(g,x+8,180-hh-1,1,1,GR);R(g,x+12,180-hh-1,1,1,GR);} // tanque de agua
    if(x>40&&R0()<0.6)luces.push([(x+6)/2,(180-hh+8)/2]);
    x+=bw+Math.floor(R0()*8);}
  // la oficina de EL TASADOR, lejos: galpón con su etiqueta $ grande en el techo
  {const ox=1260,oy=180;R(g,ox,oy-44,70,60,M.s);R(g,ox,oy-44,70,2,M.l);for(let i=ox+6;i<ox+64;i+=10)R(g,i,oy-34,6,8,M.vo);R(g,ox+30,oy-20,10,20,M.h);
    R(g,ox+26,oy-74,1,30,M.h);R(g,ox+20,oy-70,14,22,M.h);R(g,ox+22,oy-68,10,18,M.l);R(g,ox+26,oy-64,2,10,M.s);R(g,ox+25,oy-62,4,1,M.s);R(g,ox+25,oy-57,4,1,M.s);}
  // grúas con roldanas y gancho, en acero claro (GR). La segunda, más baja: su pluma pasaba justo por la altura del salto en x 1442
  for(const[gx,gh]of[[192,150],[1220,100]]){const top=180-gh;
    for(let y=180;y>top;y-=12){R(g,gx,y-12,1,12,GR);R(g,gx+8,y-12,1,12,GR);P.line(g,gx,y,gx+8,y-12,GR);R(g,gx,y-12,9,1,GR);}
    R(g,gx-70,top,110,3,GR);for(let i=gx-66;i<gx;i+=10)P.line(g,i,top+3,i+5,top,GR);R(g,gx+24,top+3,14,9,GR);
    P.line(g,gx+4,top-16,gx-62,top,GR);P.line(g,gx+4,top-16,gx+36,top,GR);R(g,gx+2,top-18,5,18,GR);
    P.disc(g,gx-46,top+5,3,GR);P.disc(g,gx-46,top+5,1,GRl);R(g,gx-46,top+8,1,36,GR);P.disc(g,gx-46,top+46,2,GR);R(g,gx-48,top+47,2,4,GR);} // roldana, cable y gancho
  // cables entre edificios
  for(let k=0;k<6;k++){const x0=100+k*300,x1=x0+140,y0=110+((k*13)%20);for(let xx=x0;xx<x1;xx+=2){const t=(xx-x0)/(x1-x0);R(g,xx,Math.round(y0+18*4*t*(1-t)),2,1,GR);}} // en acero claro como las grúas: cruzan la altura del salto (x 1442)
  // los pisos altos, en la altura del salto, se pierden un poco en la niebla (x 702 de día: las piernas daban 2,57 contra la fachada)
  g.globalCompositeOperation='source-atop';P.banda(g,W2,92,140,M.ni,0.3,0.12);g.globalCompositeOperation='source-over'; // solo sobre lo dibujado: el cielo no cambia
  P.banda(g,W2,136,188,M.ni,0,0.12);
  // chatarra juntada al pie de la capa: montones con formas (autos, heladeras, chapas)
  let px=10;while(px<W2){const mw=60+Math.floor(R0()*80),mh=10+Math.floor(R0()*14);
    for(let i=0;i<mw;i+=2){const t=1-Math.abs(i-mw/2)/(mw/2),hh=Math.round(mh*Math.sqrt(Math.max(0,t)));R(g,px+i,188-hh,2,hh+20,M.s);}
    R(g,px+mw/2-10,188-mh-2,18,6,M.h);R(g,px+mw/2-8,188-mh-1,6,3,M.ca);R(g,px+mw/2+4,188-mh-6,6,10,M.l);
    px+=mw+20+Math.floor(R0()*60);}
  g.restore();
  let ult=-99;c.luces=[];for(const[lx,ly]of luces.sort((a,b)=>a[0]-b[0]))if(lx-ult>80){c.luces.push({x:lx,y:ly,r:4,col:'#ffb070',fuerza:0.3,tipo:'ventana'});ult=lx;}}
// chatarra cercana al doble: carrocerías, gomas, heladeras y chapas, en tonos juntos
const K={b:'#4a4878',l:'#56548a',s:'#3e3c6a',hi:'#625f94',v:'#3a4064'};
function chatarraD(g,w,h,R0,c){g.save();g.scale(0.5,0.5);const W2=w*2,b=h*2;let cx=60;const cimas=[];
  while(cx<W2+80){const mw=100+R0()*120,mh=24+R0()*32;
    for(let x=Math.round(cx-mw/2);x<cx+mw/2;x+=2){const t=1-Math.abs(x-cx)/(mw/2),hh=Math.round(mh*Math.sqrt(t)+hsh(x*2.1)*5),X=((x%W2)+W2)%W2;R(g,X,b-hh,2,hh,K.b);if(hsh(x*4.4)<0.08)R(g,X,b-hh,2,1,K.hi);}
    for(let k=0;k<3;k++){const x=Math.round(cx-mw/3+R0()*mw*0.5),y=b-Math.round(mh*0.45+R0()*mh*0.35),X=((x%W2)+W2)%W2,tipo=R0();
      if(tipo<0.45){R(g,X,y,22,8,K.l);R(g,X+5,y-5,12,5,K.l);R(g,X+6,y-4,4,3,K.v);R(g,X+11,y-4,4,3,K.v);R(g,X,y,22,1,K.hi);R(g,X,y+7,22,1,K.s);R(g,X+3,y+6,4,3,K.s);R(g,X+15,y+6,4,3,K.s);} // carrocería
      else if(tipo<0.7){R(g,X,y-10,10,16,K.l);R(g,X,y-10,10,1,K.hi);R(g,X+1,y-4,8,1,K.s);R(g,X+7,y-8,1,3,K.hi);} // heladera
      else{P.line(g,X,y,X+20,y-6,K.l,2);P.line(g,X,y+2,X+20,y-4,K.s,1);}} // chapa torcida
    if(R0()<0.6){const x=Math.round(cx+mw*0.32)%W2;P.disc(g,x,b-8,8,K.s);P.disc(g,x,b-8,5,K.b);P.disc(g,x,b-8,2,K.s);R(g,x-5,b-15,6,1,K.hi);} // goma parada
    if(mh>=28)cimas.push([(((Math.round(cx)%W2)+W2)%W2)/2,Math.round((b-mh)/2)]);
    cx+=mw*0.8+60+R0()*140;}
  g.restore();
  // tachos con fuego arriba de las montañas (regla de Dirección, 14 dic; los dibuja el vivo de escenario-m1.js con ESC_M1tacho)
  if(c){if(typeof ESC_M1!=='undefined')ESC_M1.capaTachos=c;c.tachos=[];for(const q of cimas.sort((a,b)=>a[0]-b[0]))if(q[0]>6&&q[0]<w-14&&!c.tachos.some(t=>Math.abs(t[0]-q[0])<130))c.tachos.push(q);
    c.luces=c.tachos.map(([x,y])=>({x:x+4,y:y-14,r:30,col:'#ff8240',fuerza:0.5,tipo:'fuego'}));}}
for(const c of d.capas){
  if(c.id==='medio'){c.pix=2;c.dibujar=medioD;c.apagado=0.2;c.contraste=0.67; /* la capa media NO se oscurece (Dirección, 14 dic) */c.base=null;c.fin=null;c.sucio=true;}
  if(c.id==='chatarra'){c.pix=2;c.dibujar=chatarraD;c.apagado=0.2;c.contraste=0.67;c.valor=1.25;c.base=null;c.fin=null;c.sucio=true;}
}
})();
