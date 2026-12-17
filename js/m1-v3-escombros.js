'use strict';
// M1 v3 · los 4 escombros que se apartan en el momento del robot (MO_drawM1, momentos.js), dibujados por Escenarios.
// Formas grandes, 3 valores por material, tinta de 2 puntos por fuera. Rige con el doble (DOBLE). Prefijo V3E_.
// V3E_escombro(i) → lienzo al doble de (w+2)×(h+2) unidades (1 de tinta alrededor), o null si no rige.
// v2 (14 dic, Dirección/Pruebas): un escalón más claros (todos los tonos ≥0,13 de luminancia) para que el chatarrero
// que pasa delante se recorte contra ellos (tinta 0,008 → ≥3:1).
// Orden y medidas = las de momentos.js: 0 tablón 9×4 · 1 chapa doblada 8×6 · 2 chapa oxidada 10×5 · 3 viga 8×3.
const V3E_cache=[];
function V3E_escombro(i){
  if(typeof DOBLE==='undefined'||!DOBLE)return null;
  if(V3E_cache[i])return V3E_cache[i];
  const M=[[9,4],[8,6],[10,5],[8,3]][i];if(!M)return null;
  const[w,h]=M,W=(w+2)*2,H=(h+2)*2,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const R=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b);},TI='#17141f',o=2,bw=w*2,bh=h*2;
  R(0,0,W,H,TI);
  if(i===0){const C={l:'#e8a874',m:'#c07a52',s:'#9a5c44'};                     // tablón: luz arriba, una veta, un clavo
    R(o,o,bw,bh,C.m);R(o,o,bw,2,C.l);R(o,o+bh-2,bw,2,C.s);R(o+4,o+4,7,1,C.s);R(o+bw-4,o+3,2,2,'#c9a43a');}
  else if(i===1){const C={l:'#bcbcd4',m:'#8a8aa4',s:'#6a6a84'};                // chapa doblada: 2 caras, el pliegue en luz
    R(o,o,bw,bh,C.m);R(o,o,bw,3,C.l);R(o+bw-6,o+3,6,bh-3,C.s);R(o+bw-7,o+3,1,bh-3,C.l);R(o+3,o+5,2,2,'#c9a43a');}
  else if(i===2){const C={l:'#d47e5c',m:'#ac6048',s:'#9a5444'};                // chapa oxidada: 2 nervios
    R(o,o,bw,bh,C.m);R(o,o,bw,2,C.l);for(const rx of[6,13])R(o+rx,o+2,2,bh-2,C.s);R(o+5,o+2,1,bh-2,C.l);R(o+bw-3,o+bh-3,2,2,'#c9a43a');}
  else{const C={l:'#c4ccd8',m:'#9aa4b4',s:'#727c8c'};                           // viga: alas en luz, alma en sombra
    R(o,o,bw,bh,C.m);R(o,o,bw,2,C.l);R(o,o+2,bw,bh-4,C.s);R(o,o+bh-2,bw,2,C.m);R(o+2,o+bh-2,2,1,'#c9a43a');}
  V3E_cache[i]=c;return c;
}

// ---------- el montón de restos cuando cae el robot (MO_drawRestos, momentos.js) ----------
// V3E_restos() → lienzo al doble de 28×12 unidades; se dibuja en (r.x+7−13, GROUND−12). El visor (que parpadea) va encima, aparte.
// 5 piezas grandes (las mismas de hoy: 2 tablones, la chapa del pecho, una viga y una chapa clara) y la manguera suelta.
let V3E_restosC=null;
function V3E_restos(){
  if(typeof DOBLE==='undefined'||!DOBLE)return null;if(V3E_restosC)return V3E_restosC;
  const c=document.createElement('canvas');c.width=56;c.height=24;const g=c.getContext('2d'),TI='#17141f';
  const R=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b);};
  const MAD={l:'#cc8a56',m:'#8c4e3a',s:'#4e2834'},MET={l:'#9a9ab4',m:'#5c5c74',s:'#2e2e42'},ACE={l:'#c8c0b0',m:'#8a8276',s:'#4e4840'};
  const ox=13,oy=12,U=(dx,dy,w,h)=>[(ox+dx)*2,(oy+dy)*2,w*2,h*2];
  // la manguera: un caño curvo en metal oscuro, con tinta
  const hose=[[1,22],[0,19],[0,16],[1,13],[3,11],[6,10]];
  for(const[w,col]of[[6,TI],[3,'#3a3e48']])for(let i=0;i<hose.length-1;i++){const[a,b]=hose[i],[c2,d]=hose[i+1];g.strokeStyle=col;g.lineWidth=w;g.lineCap='square';g.beginPath();g.moveTo(a+1,b);g.lineTo(c2+1,d);g.stroke();}
  R(2,13,1,2,'#6a6e78');
  const pz=[[-11,-4,9,4,'mad'],[-3,-6,10,6,'pecho'],[6,-3,8,3,'viga'],[-7,-9,7,3,'clara'],[2,-10,9,3,'mad']];
  for(const p of pz){const[x,y,w,h]=U(...p);R(x-2,y-2,w+4,h+4,TI);}             // tinta de 2 por fuera, toda la pila
  for(const p of pz){const[x,y,w,h]=U(...p),k=p[4];
    if(k==='mad'){R(x,y,w,h,MAD.m);R(x,y,w,2,MAD.l);R(x,y+h-2,w,2,MAD.s);R(x+4,y+3,6,1,MAD.s);}
    else if(k==='pecho'){R(x,y,w,h,MET.m);R(x,y,w,3,MET.l);R(x+w-5,y+3,5,h-3,MET.s);R(x+4,y+5,2,2,'#c9a43a');R(x+12,y+5,2,2,'#c9a43a');}
    else if(k==='viga'){R(x,y,w,h,MET.s);R(x,y,w,2,MET.l);R(x,y+h-2,w,2,MET.m);}
    else{R(x,y,w,h,ACE.m);R(x,y,w,2,ACE.l);R(x+w-3,y+2,3,h-2,ACE.s);}}
  return V3E_restosC=c;
}

// ---------- la cara del ENDO grande en el montón (visor nuevo de Personajes, entrega 48) ----------
// Bloque de cabeza de chapa oxidada con la ceja encima y la ranura angosta de 2 puntos con ceño.
// V3E_visor(x, g, t): x = centro del montón (r.x+7), g = GROUND, t = cuadros desde que cayó.
// Se va apagando: cada vez más lento y más oscuro; a los 120 cuadros (~2 s) queda apagada.
// Con movimiento reducido no parpadea: apagada y fija desde que cae.
function V3E_visor(x,g,t){
  if(typeof DOBLE==='undefined'||!DOBLE)return false;
  const R=(a,b,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(a,b,w,h);},TI='#17141f';
  const red=typeof ESC_reducido==='function'?ESC_reducido():false;
  // cabeza: bloque de chapa oxidada (forma grande), ceja de chapa más clara arriba
  R(x-6.5,g-11.5,12,6,TI);R(x-6,g-11,11,5,'#a65a32');R(x-6,g-11,11,1,'#d08a50');R(x+3.5,g-10,1.5,4,'#6e3a26');
  R(x-6,g-10,11,1,'#7a4028');                                                    // sombra bajo la ceja
  // ranura de 2 puntos con ceño: la mitad de adentro 1/2 unidad más abajo
  let b=0;
  if(!red&&t<120){const p=6+t*0.22,on=(t%p)<p*0.55;b=on?1-t/120:0;}
  const col=b>0?`rgb(${Math.round(74+(255-74)*b)},${Math.round(48+(160-48)*b)},${Math.round(40+(32-40)*b)})`:'#3e2a24';
  R(x-5,g-9,4.5,2,TI);R(x-0.5,g-8.5,4.5,2,TI);                                   // tinta de la ranura
  R(x-4.5,g-8.5,4,1,col);R(x-0.5,g-8,4,1,col);
  if(b>0.5){R(x-4,g-8.5,1.5,0.5,'#ffe0a0');}                                       // brillo de 1 punto solo cuando está fuerte
  if(b>0){ctx.save();ctx.globalAlpha=0.25*b;R(x-6,g-10,12,5,'#ffb040');ctx.restore();}
  return true;
}

// ---------- la chapa que pisa el robot (arte-fx.js, MO_drawM1) ----------
// Entera: trapecio de 16×4 que se achica hacia arriba (las mismas filas que hoy). Rota: plancha chata de 16×2.
// Clara (≥0,13) para que quien se pare encima se recorte; sin tinta arriba, donde se para; tinta de 2 a los costados y abajo.
// V3E_chapa(rota) → lienzo al doble de 18 × (rota?3:5) unidades; se dibuja en (c.x−1, GROUND−(rota?2:4)−1... ver arte-fx).
const V3E_chapaC={};
function V3E_chapa(rota){
  if(typeof DOBLE==='undefined'||!DOBLE)return null;const k=rota?'r':'e';if(V3E_chapaC[k])return V3E_chapaC[k];
  const H=rota?2:4,c=document.createElement('canvas');c.width=36;c.height=(H+1)*2;const g=c.getContext('2d');
  const R=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b);},TI='#17141f',L='#d6dbe6',M='#a8b0be',Sm='#848c9a';
  if(rota){R(0,0,36,6,TI);R(2,0,32,4,M);R(2,0,32,1,L);R(2,3,32,1,Sm);R(10,1,6,1,L);}
  else{for(let r=0;r<4;r++){const a=Math.round(r*0.75)*2,y=(3-r)*2;R(a,y,36-2*a,2+(r===0?2:0),TI);}            // tinta: costados en escalera y abajo
    for(let r=0;r<4;r++){const a=Math.round(r*0.75)*2+2,y=(3-r)*2;R(a,y,36-2*a,2,r===3?L:r===0?Sm:M);}          // cara: arriba clara, abajo sombra
    R(10,0,16,1,'#eef0f6');R(Math.round(36*0.7),2,2,2,'#c9a43a');}                                              // filo de luz y un remache
  return V3E_chapaC[k]=c;
}
