'use strict';
// M1 v3 · humo y fuego al doble de puntos (Dirección de Arte, 14 dic): con el mundo al doble, el humo a 1 punto se veía en
// bloques grandes y semitransparentes al lado de las figuras. En M1, mientras rige el doble (DBL_on, doble.js):
// · humo: las bocanadas que se tocan forman una nube opaca, con tinta de fondo de 1 punto solo por fuera y 3 valores por
//   lóbulo (luz arriba, sombra abajo); una grande cada 4, a 2 puntos por unidad; se apaga achicándose, no
//   volviéndose transparente (nada de manchas que dejan ver a medias);
// · fuego de las explosiones: los mismos cuadraditos de 4 tonos, a 2 puntos por unidad.
// Mismo tamaño en el mundo, mismo movimiento. Va después de arte-fx.js. Prefijo FXD_.
(function(){
if(typeof DOBLE==='undefined'||!DOBLE||typeof FX_dibujarParte!=='function')return;
const enM1=()=>DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
const TINTA='#3a3448',HUMO0=['#5c5878','#7c789c','#4a4664']; // tinta de fondo (Escenarios) y humo en 3 valores del medio de M1: no compite con las figuras
const disco=(cx,cy,r,col)=>{ctx.fillStyle=col;if(r<=1){ctx.fillRect(cx-r,cy-r,2*r+1,2*r+1);return;}
  for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy+r*0.6));ctx.fillRect(cx-w,cy+dy,2*w+1,1);}};
// tamaño de cada bocanada: una grande cada 4 y el resto chicas (fijo por bocanada, sin tocar Math.random)
let FXD_n=0,FXD_g=0;const escala=p=>p._k||(p._k=(FXD_g++%4===0)?1.3:0.72);
const radio=p=>Math.max(1,Math.round(p.size*2*escala(p)*(0.35+(p.life/p.maxl)*0.85)));
const propio=p=>p.cols&&p.cols!==FX_HUMO_M1; // el vapor blanco y los humos con color propio: como hoy
const nuestro=p=>p.k==='axhumo'&&!propio(p);
// el vapor (humo claro: el del momento del robot, momentos.js/arte-fx.js; Dirección, 14 dic): su propia nube v3, más
// chica que la del humo, opaca, en gris azulado frío con la misma tinta. Con MOVIMIENTO REDUCIDO queda quieto donde nació.
const VAPOR=['#8e9ab2','#aab4ca','#76819c'];
const vapor=p=>{if(p.k!=='axhumo'||!p.col)return false;if(p._vap===undefined){const v=String(p.col).split(',').map(Number);p._vap=v.length>=3&&Math.min(v[0],v[1],v[2])>=215;}return p._vap;};
// el humo de M1 en dos pasadas: (1) los rellenos de todas las bocanadas en un lienzo aparte (las vecinas que se tocan
// se unen con un puente del mismo humo; cada lóbulo con luz arriba y sombra abajo, sin contorno, y un lóbulo chico
// arriba para que el borde se lea blando); (2) UN contorno de la unión: la tinta va solo donde un punto de humo toca
// aire. Todo en la grilla de puntos (media unidad).
const disc=(g,cx,cy,r,col)=>{g.fillStyle=col;for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy+r*0.6));g.fillRect(cx-w,cy+dy,2*w+1,1);}};
const banda=(g,cx,cy,r,d0,d1,col)=>{g.fillStyle=col;for(let dy=d0;dy<=d1;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy+r*0.6))-1;if(w>0)g.fillRect(cx-w,cy+dy,2*w+1,1);}};
let FXD_c=null,FXD_m=null;
const lienzo=(w,h)=>{if(!FXD_c){FXD_c=document.createElement('canvas');FXD_m=document.createElement('canvas');}
  for(const c of[FXD_c,FXD_m]){if(c.width<w)c.width=w;if(c.height<h)c.height=h;}
  const g=FXD_c.getContext('2d'),m=FXD_m.getContext('2d');g.clearRect(0,0,FXD_c.width,FXD_c.height);m.clearRect(0,0,FXD_m.width,FXD_m.height);return[g,m];};
function nube(es=nuestro,HUMO=HUMO0,k=1){const L=[];
  for(const p of parts)if(es(p)){const r=Math.max(1,Math.round((radio(p)+1)*k)),s=p._s||(p._s=1+(FXD_n++*7)%5); // s: de qué lado va el lóbulo chico
    L.push([Math.round(p.x*2),Math.round(p.y*2),r,s]);}
  if(!L.length)return;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y,r]of L){x0=Math.min(x0,x-r-3);y0=Math.min(y0,y-r-3);x1=Math.max(x1,x+r+3);y1=Math.max(y1,y+r+3);}
  const W=x1-x0+1,H=y1-y0+1;if(W>2000||H>2000)return;
  const[g,m]=lienzo(W,H);L.sort((A,B)=>B[1]-A[1]); // de abajo hacia arriba: el lóbulo de más arriba queda adelante
  // puentes entre vecinas que se tocan (o casi): la base del humo, para que no quede aire de 1 punto entre ellas
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const[ax,ay,ar]=L[i],[bx,by,br]=L[j],d=Math.hypot(bx-ax,by-ay);
    if(d<ar+br+3&&d>0){const n=Math.ceil(d),rr=Math.max(1,Math.round(Math.min(ar,br)*0.6));for(let k=0;k<=n;k++)disc(g,Math.round(ax+(bx-ax)*k/n)-x0,Math.round(ay+(by-ay)*k/n)-y0,rr,HUMO[0]);}}
  for(const[x,y,r,s]of L){const cx=x-x0,cy=y-y0;disc(g,cx,cy,r,HUMO[0]);
    if(r>2)banda(g,cx,cy,r,Math.round(r/2),r-1,HUMO[2]);
    banda(g,cx,cy,r,-r,-r+Math.max(1,Math.round(r/3)),HUMO[1]);
    if(r>=4){const lr=Math.max(2,Math.round(r*0.42)),lx=cx+Math.round(r*0.55*(s%2?1:-1)),ly=cy-Math.round(r*0.62); // lóbulo chico arriba, a un costado
      disc(g,lx,ly,lr,HUMO[0]);banda(g,lx,ly,lr,-lr,-lr+1,HUMO[1]);}}
  // la silueta en tinta, corrida 1 punto a cada lado, y encima los rellenos: la tinta queda solo donde el humo toca aire
  m.globalCompositeOperation='source-over';m.drawImage(FXD_c,0,0);m.globalCompositeOperation='source-in';m.fillStyle=TINTA;m.fillRect(0,0,W,H);m.globalCompositeOperation='source-over';
  ctx.save();ctx.scale(0.5,0.5);
  try{for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])ctx.drawImage(FXD_m,0,0,W,H,x0+dx,y0+dy,W,H);ctx.drawImage(FXD_c,0,0,W,H,x0,y0,W,H);}
  finally{ctx.restore();}}
const fd0=FX_dibujarParte;
// con MOVIMIENTO REDUCIDO, el fogonazo chico de los impactos (axdestello) a lo sumo 3 por segundo (Pruebas midió hasta 8
// con tiro sostenido contra un bloque): uno cada 20 cuadros, y solo su primer cuadro
let FXD_fog=-99;
FX_dibujarParte=function(p){
  if(enM1()&&p.k==='axdestello'&&p.size<5&&typeof MOV_reducido==='function'&&MOV_reducido()){
    if(p.FXD_ok===undefined){p.FXD_ok=T-FXD_fog>=20;if(p.FXD_ok)FXD_fog=T;}
    if(!p.FXD_ok||p.life<p.maxl-1)return;return fd0.apply(this,arguments);}
  if(!enM1()||(p.k!=='axhumo'&&p.k!=='axfuego'))return fd0.apply(this,arguments);
  if(nuestro(p)||vapor(p))return; // ya va en la nube
  const a=p.life/p.maxl;ctx.save();ctx.scale(0.5,0.5); // de acá en adelante, 1 = 1 punto (media unidad)
  try{const x=Math.round(p.x*2),y=Math.round(p.y*2);
    if(p.k==='axhumo'){const r=Math.max(1,Math.round(p.size*2*(0.35+a*0.85)));disco(x,y,r+1,TINTA);disco(x,y,r,p.cols[0]);}
    else{const s=Math.max(2,Math.round(p.size*2*(0.5+a*0.6))),c=a>0.75?FX_FUEGO[0]:a>0.5?FX_FUEGO[1]:a>0.3?FX_FUEGO[2]:FX_FUEGO[3];
      ctx.fillStyle=c;ctx.fillRect(x-(s>>1),y-(s>>1),s,s);}
  }finally{ctx.restore();}};
// · fuego del piso (el momento del robot, FX_llamas de arte-fx.js; Dirección, 14 dic): al doble, como el fuego de las
//   explosiones: lenguas irregulares y opacas en los 4 tonos de FX_FUEGO (borde rojo oscuro, naranja, amarillo, centro
//   claro abajo), con el borde que ondula fila por fila y la punta que se corre; la base son brasas de alto desparejo,
//   sin bandas rectas. Cambia de forma cada 8 cuadros; con MOVIMIENTO REDUCIDO queda quieto. Va en ON_DRAW, después de
//   los enemigos: queda delante de las piernas del robot.
if(typeof FX_llamas==='function'){const fl0=FX_llamas;FX_llamas=function(x0,y,w,k,sem){
  if(!enM1()||!(k>0))return fl0.apply(this,arguments);
  const red=typeof MOV_reducido==='function'&&MOV_reducido(),f=red?0:(T>>3),X0=Math.round(x0*2),Y=Math.round(y*2),W=Math.max(8,Math.round(w*2));sem=sem|0;
  const h=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  const n=Math.max(1,Math.floor(W/7));
  ctx.save();ctx.scale(0.5,0.5);
  try{
    for(let i=0;i<n;i++){
      const H=Math.max(4,Math.round((12+h(i*13+sem+f*7)*14+(i%2?0:5))*Math.min(1,k))),cx=X0+4+i*7+Math.round(h(i*5+sem)*3)-1,
        lado=h(i*3+f*11)<0.5?-1:1;
      for(let r=0;r<H;r++){const t=r/H,on=Math.round(Math.sin(r*0.9+i*2+f*1.7)*(t>0.25?1:0)),
          hw=Math.max(1,Math.round(5.2*Math.pow(1-t,0.75)))+(h(i*31+r+f)<0.3?1:0),dx=Math.round(lado*t*t*3)+on,xa=cx-hw+dx,yy=Y-1-r;
        ctx.fillStyle=FX_FUEGO[3];ctx.fillRect(xa,yy,hw*2,1);
        if(hw>1&&t<0.85){ctx.fillStyle=FX_FUEGO[2];ctx.fillRect(xa+1,yy,hw*2-2,1);}
        if(hw>2&&t<0.6){ctx.fillStyle=FX_FUEGO[1];ctx.fillRect(xa+2,yy,hw*2-4,1);}
        if(hw>3&&t<0.3){ctx.fillStyle=FX_FUEGO[0];ctx.fillRect(xa+3,yy,hw*2-6,1);}}}
    // brasas de la base: alto desparejo por columna de 2 puntos (nada de franja recta)
    for(let x=0;x<W;x+=2){const hb=2+Math.round(h(x*7+sem+(red?0:(T>>4)))*3);ctx.fillStyle=FX_FUEGO[3];ctx.fillRect(X0+x,Y-hb,2,hb);
      if(hb>2){ctx.fillStyle=FX_FUEGO[1];ctx.fillRect(X0+x,Y-hb+1,2,1);}}
  }finally{ctx.restore();}
  if(typeof LUZ_halo==='function')LUZ_halo(x0+w/2,y-5,Math.max(18,w*0.9),'#ffc07a',0.3*Math.min(1,k));};}
const fdt0=FX_dibujarTodo;
FX_dibujarTodo=function(){if(enM1()&&typeof parts!=='undefined'){FX_convertir();nube();
    const red=typeof MOV_reducido==='function'&&MOV_reducido();
    if(red)for(const p of parts)if(vapor(p)){if(p._x0===undefined){p._x0=p.x;p._y0=p.y;}p.x=p._x0;p.y=p._y0;}
    nube(vapor,VAPOR,0.7);}
  return fdt0.apply(this,arguments);};
})();
