'use strict';
// Óxido · Dibujos de la historia de M6 a M10 y del final (Guion: notas/guion/codigo-m6.md … codigo-final.md, sección
// "Dibujos que faltan"). Estilo "Hondo": píxeles enteros, tinta completa en lo que está en el mundo, nada gira (solo
// cuadros dibujados o vueltas de 90°). Va después de arte-oliver.js. Prefijo H2_. Solo dibujo: los momentos los arma Código.
// ---------- M6 ----------
// 1. H2_lista(x, y, {cruces, tCruz}): la LISTA DE VENTAS para el rectángulo de la pantalla gigante (44 × 20; x, y = arriba a
//    la izquierda del vidrio): 10 caritas de 7 × 7 en 2 filas de 5 (BULÓN, CENIZA, YUYO, REY POLVO, NIEBLA · PLACA MADRE,
//    la nave, el gigante, la casa y la lupa de EL TASADOR) y un templo chico abajo. Sin texto. Colores de M6: lila y
//    violeta, con el magenta para lo que importa. cruces = cuántas llevan la cruz (0–10); tCruz = cuadros desde que se
//    estampó la última (los 4 primeros la cruz sale 1 px más grande: el sello que golpea).
// 2. H2_placaEnojada(x, y, t): la cara de PLACA MADRE enojada, chica, llenando el mismo rectángulo de 44 × 20 (cejas
//    bajas, ojos entrecerrados, boca de dientes apretados; tiembla 1 px cada tanto).
// 3. H2_calculadora(x, yPiso, {modo:'piso'|'mano', t}): PLACA MADRE hecha una calculadora de bolsillo. 'piso': acostada
//    en el piso (vuelta de 90°), x = centro. 'mano': parada, 6 × 9, para dibujar en la mano del personaje (x, yPiso = la
//    mano: queda apoyada encima). En la pantallita, un dientito dorado que titila.
const H2_K='#17141f';
const H2_red=()=>typeof MOV_reducido==='function'&&MOV_reducido();
function H2_lienzo(filas,pal,tinta){ // grilla de letras → lienzo; con tinta: contorno de 1 px alrededor
  const h=filas.length,w=Math.max(...filas.map(f=>f.length)),g=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=filas[y][x];g[y*w+x]=ch&&ch!=='.'&&pal[ch]?pal[ch]:null;}
  const m=tinta?1:0,cv=document.createElement('canvas');cv.width=w+2*m;cv.height=h+2*m;const c=cv.getContext('2d');
  const at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&g[y*w+x];
  for(let y=-m;y<h+m;y++)for(let x=-m;x<w+m;x++){const v=at(x,y);
    if(v){c.fillStyle=v;c.fillRect(x+m,y+m,1,1);}else if(tinta&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1))){c.fillStyle=H2_K;c.fillRect(x+m,y+m,1,1);}}
  return cv;
}
const H2_CACHE=new Map();
const H2_cv=(k,fn)=>{let c=H2_CACHE.get(k);if(!c){c=fn();H2_CACHE.set(k,c);}return c;};
const H2_reflejo=s=>{const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.translate(s.width,0);g.scale(-1,1);g.drawImage(s,0,0);return c;};
const H2_cuarto=s=>{const c=document.createElement('canvas');c.width=s.height;c.height=s.width;const g=c.getContext('2d');g.translate(s.height,0);g.rotate(Math.PI/2);g.drawImage(s,0,0);return c;}; // 90° exactos, una vez al armar
// ---------- 1 · la lista ----------
const H2_PAN={a:'#c8b8ff',b:'#7a5ac8',m:'#ff5ad0',o:'#ffd860'};
const H2_CARAS=[
  ['..aaa..','.aaaaa.','aabmbaa','aabmbaa','.aaaaa.','..bbb..','..bbb..'],   // BULÓN: la cabeza del bulón
  ['.bbbbb.','baaaaab','bmmmmmb','baaaaab','baaaaab','.baaab.','..bbb..'],   // CENIZA: la máscara de soldar
  ['a..a..a','.a.a.a.','..aaa..','.bmbmb.','.bbbbb.','...b...','..bbb..'],   // YUYO: la planta con ojos
  ['a.a.a.a','aaaaaaa','.bbbbb.','.bmbmb.','.bbbbb.','.babab.','.bbbbb.'],   // REY POLVO: corona y vendas
  ['.......','..aa...','.aaaaa.','aaaaaaa','amaaama','aaaaaaa','.a.a.a.'],   // NIEBLA: la nube con ojos
  ['bbbbbbb','baaaaab','bamaamb','baaaaab','bammmab','bbbbbbb','..b.b..'],   // PLACA MADRE: la pantalla con cara
  ['...a...','..aaa..','.abmba.','.aaaaa.','aaaaaaa','a.b.b.a','..m.m..'],   // la nave
  ['aaaaaab','a....bm','a....bb','a......','a......','bbb....','b.b....'],   // el gigante: la silueta de su cuello-grúa con la pala
  ['...a...','..aaa..','.aaaaa.','aaaaaaa','.bmbmb.','.bbbbb.','.bb.bb.'],   // la casa
  ['.aaa...','abbba..','abmba..','abbba..','.aaaa..','....bb.','.....bb']];  // la lupa de EL TASADOR
const H2_TEMPLO=['....a....','..aaaaa..','.aaaaaaa.','aaaabaaaa'];
function H2_cruz(x,y,grande){const n=grande?9:7,o=grande?-1:0;ctx.fillStyle='#ff5ad0';
  for(let i=0;i<n;i++){const a=x+o+i,b=x+o+n-1-i,yy=y+o+i;ctx.fillRect(a,yy,1,1);ctx.fillRect(b,yy,1,1);if(i<n-1){ctx.fillRect(a+1,yy,1,1);ctx.fillRect(b-1,yy,1,1);}}}
function H2_lista(x,y,op){
  op=op||{};x=Math.round(x);y=Math.round(y);const n=Math.max(0,Math.min(10,op.cruces|0)),tc=op.tCruz==null?99:op.tCruz;
  ctx.fillStyle='#05031a';ctx.fillRect(x,y,44,20);
  ctx.fillStyle='#160c38';ctx.fillRect(x,y+8,44,1);                                        // una línea que separa las dos filas
  for(let k=0;k<10;k++){const cx=x+2+(k%5)*8,cy=y+(k<5?1:9);ctx.drawImage(H2_cv('cara'+k,()=>H2_lienzo(H2_CARAS[k],H2_PAN)),cx,cy);
    if(k<n)H2_cruz(cx,cy,k===n-1&&tc<4&&!H2_red());}
  ctx.drawImage(H2_cv('templo',()=>H2_lienzo(H2_TEMPLO,{a:'#7a5ac8',b:'#05031a'})),x+18,y+16);
}
// ---------- 2 · la cara de PLACA MADRE enojada ----------
const H2_ENOJO=[
  '..............................',
  '....mm..................mm....',
  '.....mmmm............mmmm.....',
  '........mmm........mmm........',
  '.....llllll........llllll.....',
  '....lmmmmmml......lmmmmmml....',
  '.....llllll........llllll.....',
  '..............................',
  '.......mmmmmmmmmmmmmmmm.......',
  '.......mlmlmlmlmlmlmlmm.......',
  '.......mmmmmmmmmmmmmmmm.......',
  '..............................'];
function H2_placaEnojada(x,y,t){
  x=Math.round(x);y=Math.round(y);const tb=!H2_red()&&((t|0)%24)<4?((t>>1)%2?1:-1):0;
  ctx.fillStyle='#1a0626';ctx.fillRect(x,y,44,20);
  ctx.fillStyle='#2a0a3a';for(let yy=1;yy<20;yy+=3)ctx.fillRect(x,y+yy,44,1);                 // líneas de la pantalla, de a 3
  ctx.drawImage(H2_cv('enojo',()=>H2_lienzo(H2_ENOJO,{m:'#ff5ad0',l:'#ffb0ec'})),x+7+tb,y+4);
}
// ---------- 3 · la calculadora de bolsillo ----------
const H2_CALC=['gggggg','gpppPg','gpopPg','gppppg','gggggg','gkgkgg','gggggg','gkgkgg','gggggg'];
function H2_calcLienzo(on){return H2_cv('calc'+on,()=>H2_lienzo(H2_CALC,{g:'#4a4a58',k:'#22222a',p:'#2a1a3a',P:'#3a2a4a',o:on?'#ffd860':'#8a6a28'},true));}
function H2_calculadora(x,yPiso,op){
  op=op||{};const on=H2_red()||((op.t|0)>>4)%3!==0;let c=H2_calcLienzo(on);
  if(op.modo!=='mano'){c=H2_cv('calcP'+on,()=>H2_cuarto(H2_calcLienzo(on)));ctx.drawImage(c,Math.round(x-c.width/2),Math.round(yPiso-c.height+1));return;}
  ctx.drawImage(c,Math.round(x-c.width/2),Math.round(yPiso-c.height));
}
// ---------- M7 ----------
// 4. H2_cajon(x, y, {tam:1|2|3, oro}): un cajón con correas y su etiqueta $, chico para verse cayendo por la ventana
//    (tam 3 = 7 × 6, 2 = 5 × 4, 1 = 3 × 2: se achica al alejarse). Con oro:true la luz dorada se escapa por las rendijas.
//    H2_persiana(x, y, w, h, cuadro): la persiana de chapa de la ventana (x, y, w, h = el vidrio): cuadro 0 enrollada
//    arriba, 1 y 2 bajando, 3 baja del todo. Chapa acanalada en franjas de 3 px (2 de luz y 1 de sombra), el rollo arriba.
// 5. H2_marana(x, yPiso): LA MARAÑA vencida: un montón de cables caídos, quietos y sin luz (x = centro).
// 6. H2_oliverCable(x, yPiso, {cuadro:0|1, cara}): OLIVER jugando con un cable suelto como si fuera un ovillo: 2 cuadros
//    (agazapado con el cable entre las patas · la pata arriba, el cable saltando). Con el collar que tenga puesto.
function H2_cajon(x,y,op){
  op=op||{};x=Math.round(x);y=Math.round(y);const t=Math.max(1,Math.min(3,op.tam|0||3)),oro=!!op.oro;
  const F={3:['cccccccc'.slice(0,7),'cdcEdcc','cccEccc','cdccdcc','cccEccc','ddddddd'],2:['ccEcc','cdEdc','ccEcc','ddddd'],1:['cEc','ddd']}[t];
  const pal={c:oro?'#a88438':'#8a5a34',d:oro?'#7a5a24':'#5a3a22',E:'#3a2a1a'};
  ctx.drawImage(H2_cv('cajon'+t+oro,()=>H2_lienzo(F,pal,true)),x-1,y-1);
  if(t===3){ctx.fillStyle='#e8d8b0';ctx.fillRect(x+5,y+1,2,2);ctx.fillStyle='#3a2a1a';ctx.fillRect(x+6,y+1,1,1);} // la etiqueta $
  if(oro){ctx.fillStyle='#ffe08a';ctx.fillRect(x+1,y+2,t>1?2:1,1);if(t===3)ctx.fillRect(x+2,y+4,3,1);}
}
function H2_persiana(x,y,w,h,cuadro){
  x=Math.round(x);y=Math.round(y);const c=Math.max(0,Math.min(3,cuadro|0)),baja=Math.round(h*c/3);
  if(baja>0){for(let yy=0;yy<baja;yy++){const k=yy%3;ctx.fillStyle=k===2?'#4a4e5a':k===0?'#9aa0ac':'#7a808c';ctx.fillRect(x,y+yy,w,1);}
    ctx.fillStyle=H2_K;ctx.fillRect(x,y+baja-1,w,1);ctx.fillStyle='#5a5e6a';ctx.fillRect(x+Math.round(w/2)-3,y+baja-3,6,2);} // el borde de abajo y la manija
  ctx.fillStyle=H2_K;ctx.fillRect(x-2,y-5,w+4,6);ctx.fillStyle='#6a707c';ctx.fillRect(x-1,y-4,w+2,4);ctx.fillStyle='#9aa0ac';ctx.fillRect(x-1,y-4,w+2,1); // el rollo
  ctx.fillStyle=H2_K;ctx.fillRect(x-2,y,2,h);ctx.fillRect(x+w,y,2,h);                                          // las guías
}
function H2_marana(x,yPiso){
  const c=H2_cv('marana',()=>{const W2=46,Hh=16,g=new Array(W2*Hh).fill(null),set=(a,b,col)=>{a=Math.round(a);b=Math.round(b);if(a>=0&&b>=0&&a<W2&&b<Hh)g[b*W2+a]=col;};
    const cols=['#2a2a34','#3a3a48','#4a4a5a','#33303c'];
    // cables que se cruzan en lomos y vueltas: cada uno de 2 px
    for(let k=0;k<9;k++){const amp=3+(k%4)*2,f=0.12+(k%3)*0.07,fase=k*1.7,y0=Hh-3-(k%3),col=cols[k%4];
      for(let xx=2+(k%2)*3;xx<W2-2-((k*5)%7);xx++){const yy=y0-Math.abs(Math.sin(xx*f+fase))*amp*(1-Math.abs(xx-W2/2)/(W2/1.6));set(xx,yy,col);set(xx,yy+1,col);}}
    // el aro del núcleo, apagado, medio enterrado (sin diente: el hueco queda oscuro)
    for(let a=0;a<64;a++){const ang=a/64*Math.PI*2,xx=23+Math.cos(ang)*5,yy=9+Math.sin(ang)*4;if(yy<Hh-2){set(xx,yy,'#3e3a48');set(xx+1,yy,'#3e3a48');}}
    set(23,8,'#1a1620');set(24,8,'#1a1620');set(23,9,'#1a1620');set(24,9,'#1a1620');
    // puntas de cobre sueltas
    for(const[a,b]of[[3,12],[41,11],[15,5],[33,4]]){set(a,b,'#8a5a30');set(a+1,b,'#b07840');}
    const cv=document.createElement('canvas');cv.width=W2+2;cv.height=Hh+2;const cx=cv.getContext('2d');const at=(a,b)=>a>=0&&b>=0&&a<W2&&b<Hh&&g[b*W2+a];
    for(let b=-1;b<=Hh;b++)for(let a=-1;a<=W2;a++){const v=at(a,b);if(v){cx.fillStyle=v;cx.fillRect(a+1,b+1,1,1);}else if(at(a-1,b)||at(a+1,b)||at(a,b-1)||at(a,b+1)){cx.fillStyle=H2_K;cx.fillRect(a+1,b+1,1,1);}}
    return cv;});
  ctx.drawImage(c,Math.round(x-c.width/2),Math.round(yPiso-c.height+1));
}
function H2_oliverCable(x,yPiso,op){
  op=op||{};x=Math.round(x);yPiso=Math.round(yPiso);const k=op.cuadro?1:0,f=op.cara<0?-1:1;
  // el cable: sale de atrás, hace una vuelta en el piso y la punta de cobre queda entre las patas (o saltando)
  const P=(k?[[-6,0],[-2,0],[2,0],[6,0],[10,0],[13,-1],[15,-3],[16,-6],[15,-8],[13,-8]]:[[-6,0],[-2,0],[2,0],[6,0],[10,0],[13,0],[15,-1],[17,-2],[18,-4],[17,-5]]).reduce((o,q,i,A)=>{if(!i)return[q];const[pa,pb]=A[i-1],n=Math.max(Math.abs(q[0]-pa),Math.abs(q[1]-pb));for(let j=1;j<=n;j++)o.push([Math.round(pa+(q[0]-pa)*j/n),Math.round(pb+(q[1]-pb)*j/n)]);return o;},[]); /* continuo, de 1 px en 1 px */ // la punta, delante de la cara: al piso o saltando con la pata
  ctx.fillStyle=H2_K;for(const[a,b]of P)ctx.fillRect(x+f*a-1,yPiso-1+b-1,4,4);
  for(const[a,b]of P){ctx.fillStyle='#3a3a48';ctx.fillRect(x+f*a,yPiso-1+b,2,2);}
  const[ta,tb]=P[P.length-1];ctx.fillStyle='#b07840';ctx.fillRect(x+f*ta+(f>0?2:-1),yPiso-1+tb,1,2);
  // OLIVER, agazapado (pounce) o con la pata arriba (scratch)
  if(typeof CAT_drawPose==='function'&&typeof CAT_pose==='function')
    try{CAT_drawPose(CAT_pose(k?{st:'scratch',t:4,onGround:true,vx:0,x:0,dist:0}:{st:'pounce',t:0,onGround:true,vx:0,x:0,dist:0}),x+f*2-(f>0?0:12),yPiso-8,f);}catch(e){}
}
// ---------- M8 ----------
// 7. H2_pastadora(x, yPiso, {cuadro:0–2, pala:'alta'|'baja', cara, susto}): PISATRUENO sin su diente, vuelto una máquina de
//    pastar con cuello de grúa (la de las del fondo, M8_cuello), en píxeles y a escala del juego. Se lee MÁQUINA: chasis de
//    chapa con óxido, remaches y escape; patas de puntales de acero con bulones en las articulaciones y patín; brazo de
//    grúa reticulado en dos tramos, con bulones y el pistón a la vista; la cabeza es una pala de excavadora con dientes. pala:'baja' = pastando (la pala al piso). Con
//    susto:true el foquito se prende ámbar. x = centro del chasis.
// raster simple: ['r',c,x,y,w,h] · ['l',c,x0,y0,x1,y1,grosor] · ['p',c,[[x,y]…]] · ['d',c,[[x,y]…]], con tinta afuera
function H2_ras(w,h,ops){
  const g=new Array(w*h).fill(null),set=(x,y,c)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)g[y*w+x]=c;};
  for(const o of ops){const c=o[1];
    if(o[0]==='r'){for(let y=o[3];y<o[3]+o[5];y++)for(let x=o[2];x<o[2]+o[4];x++)set(x,y,c);}
    else if(o[0]==='l'){const[,,x0,y0,x1,y1]=o,gr=o[6]||1,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;
      for(let i=0;i<=n;i++){const X=Math.round(x0+(x1-x0)*i/n),Y=Math.round(y0+(y1-y0)*i/n);for(let a=0;a<gr;a++)for(let b=0;b<gr;b++)set(X+a,Y+b,c);}}
    else if(o[0]==='p'){const pts=o[2];let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(const[a,b]of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);}
      for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){const X=x+0.5,Y=y+0.5;let ins=false;
        for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)ins=!ins;}if(ins)set(x,y,c);}}
    else if(o[0]==='d'){for(const[x,y]of o[2])set(x,y,c);}}
  const cv=document.createElement('canvas');cv.width=w+2;cv.height=h+2;const c=cv.getContext('2d'),at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&g[y*w+x];
  for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){const v=at(x,y);if(v){c.fillStyle=v;c.fillRect(x+1,y+1,1,1);}else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)){c.fillStyle=H2_K;c.fillRect(x+1,y+1,1,1);}}
  return cv;
}
const H2_PAS={c:'#8a4a2a',l:'#b06a3a',d:'#5a2e18',s:'#5a5e6a',S:'#8a8e9a',p:'#2a2a30',v:'#c8ccd4',f:'#8a8478',a:'#ffc070'};
function H2_pastadora(x,yPiso,op){
  op=op||{};const fr=((op.cuadro|0)%3+3)%3,baja=op.pala==='baja',susto=!!op.susto,C=H2_PAS;
  let c=H2_cv('pas2'+fr+baja+susto,()=>{const o=[],F=39,bulon=(bx,by)=>o.push(['r',C.S,bx-1,by-1,3,3],['d',C.p,[[bx,by]]]);
    // patas de máquina: dos puntales rectos de acero con bulones en las articulaciones y un patín plano; caminan en 3 cuadros
    [[8,0],[23,1],[13,1],[28,0]].forEach(([lx,par],i)=>{const ph=(fr+par)%3,dx=[-2,0,2][ph],alza=ph===1?1:0,col=i<2?C.p:C.s;
      const kx=lx+Math.round(dx/2),ky=29-alza;o.push(['l',col,lx,21,kx,ky,2],['l',col,kx,ky,lx+dx,F-2-alza,2],['r',C.p,lx+dx-2,F-1-alza,5,1]);
      if(i>=2){bulon(lx+1,21);bulon(kx+1,ky);}});
    // chasis de chapa con óxido: caja con techo inclinado, remaches, una chapa de otro color y el escape
    o.push(['p',C.c,[[3,22],[3,14],[10,10],[31,10],[33,22]]],['r',C.l,10,10,21,1],['l',C.l,4,14,10,10],['r',C.d,4,20,29,2]);
    o.push(['r',C.s,16,13,8,5],['r',C.S,16,13,8,1]);for(let i=0;i<5;i++)o.push(['d',C.p,[[6+i*6,18]]]);
    o.push(['r',C.p,6,7,2,4],['r',C.s,5,6,4,2]);
    // el brazo de grúa: dos tramos RETICULADOS (dos largueros y diagonales), bisagras con bulón y el pistón a la vista
    const nx=30,ny=13,[jx,jy,hx,hy]=baja?[38,6,44,30]:[36,0,46,2];
    const reticulado=(ax,ay,bx,by)=>{const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,px=-uy*1.5,py=ux*1.5;
      o.push(['l',C.c,ax+px,ay+py,bx+px,by+py],['l',C.c,ax-px,ay-py,bx-px,by-py]);
      for(let t=0,k=0;t<L-1;t+=3,k++){const s1=k%2?1:-1,x1=ax+ux*t+px*s1,y1=ay+uy*t+py*s1,x2=ax+ux*(t+3)-px*s1,y2=ay+uy*(t+3)-py*s1;o.push(['l',C.l,x1,y1,x2,y2]);}};
    reticulado(nx,ny,jx,jy);reticulado(jx,jy,hx-2,hy+1);
    o.push(['l',C.s,22,13,nx+Math.round((jx-nx)*0.5),ny+Math.round((jy-ny)*0.5),2],['l',C.v,25,13,nx+Math.round((jx-nx)*0.5),ny+Math.round((jy-ny)*0.5)]); // el pistón: cilindro y vástago
    bulon(nx,ny);bulon(jx,jy);
    // la cabeza: una pala de excavadora (cuchara de chapa con dientes) y el foquito arriba
    o.push(['p',C.s,[[hx-3,hy-2],[hx+5,hy-1],[hx+6,hy+5],[hx-2,hy+6]]],['r',C.S,hx-2,hy-1,7,1],['r',C.p,hx-1,hy+1,5,3]);
    for(let i=0;i<3;i++)o.push(['r',C.S,hx-1+i*3,hy+6,2,2]);
    o.push(['r',susto?C.a:C.f,hx+1,hy-4,2,2],['r',C.p,hx+1,hy-2,2,1]);
    return H2_ras(52,40,o);});
  if(op.cara<0)c=H2_cv('pas2E'+fr+baja+susto,()=>H2_reflejo(c));
  ctx.drawImage(c,Math.round(x-(op.cara<0?c.width-19:19)),Math.round(yPiso-c.height+2));
}
// ---------- M9 ----------
// 8. H2_silla(x, yPiso, {cuadro:0–2, cara}) y H2_lampara(x, yPiso, {cuadro:0–2, cara}): una silla de madera y una lámpara de
//    pie que caminan solas (3 cuadros: las patas se adelantan de a dos y el cuerpo sube 1 px). Con cuadro:-1, quietas.
// 9. H2_espejo(x, yPiso, {cara:'bostezo'|'dormida', t}): el espejo de EL CASERO, de pie, con marco de bronce apagado y la
//    cara en el vidrio: bostezando (ojos cerrados, boca abierta) o dormida (ojos en arco y una "z" de píxel que sube).
// 10. H2_living(x, yPiso): el living quieto a escala del juego (x = izquierda): ropero, mesa con la vajilla apilada encima
//     y una silla. Las piezas sueltas: H2_mueble('ropero'|'mesa'|'vajilla'|'silla', x, yPiso) con x = centro.
const H2_MAD={c:'#6a4a3a',l:'#8a6a4a',d:'#4a3028',p:'#e8e0d0',q:'#b8b0c8',b:'#8a6a3a',B:'#5a4426',v:'#c8c0e0',V:'#a898c8',w:'#7a6a98',a:'#ffc070'};
function H2_pon(c,x,yPiso,cara,clave){if(cara<0)c=H2_cv(clave+'E',()=>H2_reflejo(c));ctx.drawImage(c,Math.round(x-c.width/2),Math.round(yPiso-c.height+2));}
function H2_silla(x,yPiso,op){
  op=op||{};const fr=op.cuadro==null||op.cuadro<0?-1:(op.cuadro|0)%3,C=H2_MAD,k='silla'+fr;
  H2_pon(H2_cv(k,()=>{const o=[],b=fr===1?1:0,F=15;
    const pa=fr<0?[0,0]:[[-1,1],[0,0],[1,-1]][fr]; // cuánto se adelanta cada par de patas
    o.push(['r',C.d,1+pa[0],9-b,2,F-9+b-(fr===0?1:0)],['r',C.c,8+pa[1],9-b,2,F-9+b-(fr===2?1:0)]); // patas: atrás y adelante
    o.push(['r',C.c,1,0-b,2,10],['r',C.l,1,0-b,1,10],['r',C.c,1,1-b,1,1],['r',C.d,3,2-b,1,5]);       // respaldo con un travesaño
    o.push(['r',C.c,1,8-b,10,2],['r',C.l,1,8-b,10,1]);                                               // asiento
    return H2_ras(12,F,o);}),x,yPiso,op.cara,k);
}
function H2_lampara(x,yPiso,op){
  op=op||{};const fr=op.cuadro==null||op.cuadro<0?-1:(op.cuadro|0)%3,C=H2_MAD,k='lamp'+fr;
  H2_pon(H2_cv(k,()=>{const o=[],b=fr===1?1:0,F=26;
    o.push(['p',C.q,[[2,0-b+1],[9,0-b+1],[11,6-b],[0,6-b]]],['r',C.p,3,1-b,6,1],['r',C.V,0,5-b,12,1]); // pantalla
    o.push(['r',C.a,5,6-b,2,1]);                                                                        // la lamparita, que asoma
    o.push(['r',C.B,5,7-b,2,13+b],['r',C.b,5,7-b,1,13+b]);                                               // el pie
    const P=fr<0?[[1,0],[6,0],[10,0]]:[[[0,-1],[6,0],[11,0]],[[1,0],[6,-1],[10,0]],[[2,0],[6,0],[9,-1]]][fr]; // 3 patitas
    for(const[px,al]of P)o.push(['l',C.B,6,20,px,F-2+al,1],['r',C.B,px-1,F-1+al,2,1]);
    return H2_ras(12,F,o);}),x,yPiso,op.cara,k);
}
function H2_espejo(x,yPiso,op){
  op=op||{};const dorm=op.cara==='dormida',C=H2_MAD,k='esp'+dorm;
  H2_pon(H2_cv(k,()=>{const o=[],W2=20,Hh=30;
    for(let y=0;y<24;y++)for(let xx=0;xx<W2;xx++){const dx=(xx+0.5-10)/10,dy=(y+0.5-12)/12,d=dx*dx+dy*dy;if(d<=1)o.push(['d',d>0.7?(dy<0?C.b:C.B):(dy<-0.3&&dx<-0.2?C.v:C.V),[[xx,y]]]);}
    o.push(['r',C.B,9,23,2,4],['r',C.B,4,27,12,2],['r',C.b,4,27,12,1]);                                   // el pie
    // la cara, en el vidrio (lila oscuro): ojos cerrados y la boca
    o.push(['r',C.w,6,10,3,1],['r',C.w,11,10,3,1]);
    if(dorm){o.push(['d',C.w,[[6,9],[8,9],[11,9],[13,9]]],['r',C.w,8,15,4,1]);}
    else{o.push(['r',C.w,8,13,4,5],['r','#3a3050',9,14,2,3]);}                                            // bostezo: la boca abierta
    return H2_ras(W2,Hh,o);}),x,yPiso,1,k);
  if(dorm){const t=op.t|0,f=H2_red()?0:(t%60)/60;ctx.fillStyle=H2_K;const zx=Math.round(x+8+f*4),zy=Math.round(yPiso-30-f*10);
    ctx.fillRect(zx-1,zy-1,5,5);ctx.fillStyle='#e0d8f0';ctx.fillRect(zx,zy,3,1);ctx.fillRect(zx+1,zy+1,1,1);ctx.fillRect(zx,zy+2,3,1);} // la "z"
}
function H2_mueble(tipo,x,yPiso){
  const C=H2_MAD;
  if(tipo==='silla')return H2_silla(x,yPiso,{cuadro:-1});
  if(tipo==='ropero')return H2_pon(H2_cv('ropero',()=>H2_ras(18,30,[['r',C.c,0,2,18,28],['r',C.l,0,2,18,1],['r',C.d,1,0,16,2],['r',C.d,8,4,2,22],['r',C.l,1,4,1,22],
    ['r',C.d,2,26,14,1],['r',C.b,6,14,1,2],['r',C.b,11,14,1,2],['r',C.d,1,28,2,2],['r',C.d,15,28,2,2]])),x,yPiso,1,'ropero');
  if(tipo==='mesa')return H2_pon(H2_cv('mesa',()=>H2_ras(24,12,[['r',C.c,0,0,24,3],['r',C.l,0,0,24,1],['r',C.d,1,3,22,1],['r',C.c,2,4,2,8],['r',C.c,20,4,2,8],['r',C.d,4,4,1,6],['r',C.d,19,4,1,6]])),x,yPiso,1,'mesa');
  if(tipo==='vajilla')return H2_pon(H2_cv('vaj',()=>H2_ras(12,11,[['r',C.p,1,8,10,1],['r',C.q,1,9,10,1],['r',C.p,2,6,8,1],['r',C.q,2,7,8,1],['r',C.p,1,4,10,1],['r',C.q,1,5,10,1],
    ['r',C.p,3,1,4,3],['r',C.q,3,3,4,1],['r',C.p,7,2,2,1],['r',C.p,8,0,3,1],['r',C.q,8,1,3,1]])),x,yPiso,1,'vaj'); // platos apilados con una taza y su platito arriba
}
function H2_living(x,yPiso){H2_mueble('ropero',x+10,yPiso);H2_mueble('mesa',x+40,yPiso);H2_mueble('vajilla',x+38,yPiso-12);H2_mueble('silla',x+60,yPiso);}
// ---------- FINAL ----------
// 11. H2_custodio(x, yPiso, {pose:'arrodillado'|'sentado', cara}): EL CUSTODIO sin su diente, de piedra gris (los mismos
//     bloques que jefes10.js, con luz arriba y sombra a la derecha y abajo), quieto, la cabeza gacha y los ojos apagados;
//     en el pecho, el hueco vacío de la gema. 'sentado' es piedra del todo: con manchas de musgo. x = centro.
// 12. H2_puertita(cx, cy, {estado:'cerrada'|'abierta', prendidos:0–10, t}): la puertita redonda de piedra con 10 huecos
//     con forma de piñón alrededor. Cerrada: los huecos oscuros; los primeros `prendidos` brillan ámbar desde adentro.
//     Abierta: la hoja girada de canto (90°) a un costado y adentro la luz dorada.
// 13. H2_engranajePared(cx, cy, n, esc): el engranaje de la placa (HI_engranajeLienzo de arte-historia.js, n dientes)
//     ampliado entero a ×esc, metido en un nicho con marco de bloques de piedra, para la arena de EL CUSTODIO.
const H2_PIE={b:'#7a7262',l:'#9a927e',d:'#4e4a3c',k:'#2e2a22',m:'#5a7a3a',M:'#7a9a4a'};
function H2_bloque(o,x,y,w,h){const C=H2_PIE;o.push(['r',C.b,x,y,w,h],['r',C.l,x,y,w,1],['r',C.d,x+w-1,y,1,h],['r',C.d,x,y+h-1,w,1]);}
function H2_custodio(x,yPiso,op){
  op=op||{};const sent=op.pose==='sentado',C=H2_PIE,k='cust'+sent;
  let c=H2_cv(k,()=>{const o=[];
    if(!sent){ // de rodillas: la rodilla de atrás en el piso, el pie de adelante plantado, una mano sobre la rodilla
      H2_bloque(o,2,56,22,8);H2_bloque(o,18,40,10,18);                    // pierna de atrás: canilla en el piso y muslo
      H2_bloque(o,40,44,10,20);H2_bloque(o,24,36,24,10);                  // pierna de adelante: canilla y muslo
      H2_bloque(o,16,30,28,9);H2_bloque(o,14,8,32,24);                    // cadera y torso
      H2_bloque(o,6,8,11,10);H2_bloque(o,44,8,11,10);                     // hombros
      H2_bloque(o,8,18,8,16);H2_bloque(o,46,18,8,18);                     // brazos: uno colgando, el otro sobre la rodilla
      H2_bloque(o,32,0,18,14);                                            // la cabeza, gacha y adelante
      o.push(['r',C.k,40,8,3,1],['r',C.k,46,8,3,1]);                      // los ojos, apagados
      o.push(['r',C.k,28,16,5,5],['r',C.d,29,17,3,3]);                    // el hueco de la gema
    }else{ // sentado, piedra del todo: las piernas estiradas adelante, las manos en las rodillas
      H2_bloque(o,18,48,32,8);H2_bloque(o,22,54,34,10);                   // piernas (la de atrás arriba)
      H2_bloque(o,8,44,24,12);H2_bloque(o,6,20,30,26);                    // cadera y torso
      H2_bloque(o,0,18,11,10);H2_bloque(o,32,18,11,10);                   // hombros
      H2_bloque(o,2,28,8,18);H2_bloque(o,34,28,8,22);                     // brazos, caídos sobre las piernas
      H2_bloque(o,18,4,18,16);                                            // la cabeza, gacha
      o.push(['r',C.k,24,12,3,1],['r',C.k,30,12,3,1]);
      o.push(['r',C.k,18,28,5,5],['r',C.d,19,29,3,3]);
      for(const[a,b,w]of[[6,20,6],[18,4,5],[22,54,7],[40,54,5],[0,18,4],[34,40,4]]){o.push(['r',C.m,a,b,w,2],['r',C.M,a+1,b,Math.max(1,w-3),1]);} // musgo
    }
    return H2_ras(58,64,o);});
  if(op.cara<0)c=H2_cv(k+'E',()=>H2_reflejo(c));
  ctx.drawImage(c,Math.round(x-c.width/2),Math.round(yPiso-c.height+2));
}
const H2_PINON=['.#.#.','#####','##.##','#####','.#.#.'];
function H2_puertita(cx,cy,op){
  op=op||{};cx=Math.round(cx);cy=Math.round(cy);const ab=op.estado==='abierta',n=Math.max(0,Math.min(10,op.prendidos|0)),t=op.t|0,C=H2_PIE;
  // el marco de piedra (aro) y el hueco
  const R=17,disco=(r,col)=>{ctx.fillStyle=col;for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy+r*0.5));ctx.fillRect(cx-w,cy+dy,2*w+1,1);}};
  disco(R+1,H2_K);disco(R,C.d);disco(R-1,C.b);
  ctx.fillStyle=C.l;for(let dx=-8;dx<=8;dx++)ctx.fillRect(cx+dx,cy-R+1+Math.round(Math.abs(dx)*Math.abs(dx)/40),1,1);
  if(ab){disco(12,H2_K);disco(11,'#2a1a08');
    ctx.save();ctx.globalCompositeOperation='lighter';for(const[r,a]of[[10,0.18],[7,0.2],[4,0.25]]){ctx.globalAlpha=1;ctx.fillStyle=`rgba(255,208,96,${a})`;for(let dy=-r;dy<=r;dy++){const w=Math.floor(Math.sqrt(r*r-dy*dy));ctx.fillRect(cx-w,cy+dy,2*w+1,1);}}ctx.restore();
    ctx.fillStyle=H2_K;ctx.fillRect(cx+R+1,cy-13,6,27);ctx.fillStyle=C.b;ctx.fillRect(cx+R+2,cy-12,4,25);ctx.fillStyle=C.l;ctx.fillRect(cx+R+2,cy-12,1,25); // la hoja, de canto
  }else{disco(12,H2_K);disco(11,C.b);disco(10,C.d);ctx.fillStyle=C.l;ctx.fillRect(cx-6,cy-10,12,1);ctx.fillStyle=C.k;ctx.fillRect(cx-1,cy-1,3,3);} // la hoja cerrada
  // los 10 huecos con forma de piñón, sobre el aro
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,hx=Math.round(cx+Math.cos(a)*14.5)-2,hy=Math.round(cy+Math.sin(a)*14.5)-2,on=i<n;
    const lat=on&&!H2_red()?((t+i*7)>>4)%2:0;
    H2_PINON.forEach((r,j)=>{for(let k=0;k<5;k++){if(r[k]!=='#')continue;ctx.fillStyle=on?(j+k<=2?'#fff0b0':lat?'#ffb43a':'#e89a30'):'#1e1a14';ctx.fillRect(hx+k,hy+j,1,1);}});}
}
function H2_engranajePared(cx,cy,n,esc){
  const e=Math.max(1,esc|0),lado=27*e+8,x0=Math.round(cx-lado/2),y0=Math.round(cy-lado/2),C=H2_PIE;
  // el marco: bloques de piedra de 8 × 6 alrededor del nicho, trabados
  for(let y=y0-8;y<y0+lado+8;y+=6)for(let x=x0-8-((y-y0)/6%2?4:0);x<x0+lado+8;x+=8){
    const den=x+8>x0&&x<x0+lado&&y+6>y0&&y<y0+lado;if(den)continue;
    ctx.fillStyle=H2_K;ctx.fillRect(x,y,8,6);ctx.fillStyle=C.b;ctx.fillRect(x+1,y+1,6,4);ctx.fillStyle=C.l;ctx.fillRect(x+1,y+1,6,1);ctx.fillStyle=C.d;ctx.fillRect(x+6,y+1,1,4);}
  ctx.fillStyle=H2_K;ctx.fillRect(x0,y0,lado,lado);ctx.fillStyle='#2a2418';ctx.fillRect(x0+1,y0+1,lado-2,lado-2);              // el nicho
  if(typeof HI_engranajeLienzo==='function'){const c=HI_engranajeLienzo(n),s=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;
    ctx.drawImage(c,Math.round(cx-c.width*e/2),Math.round(cy-c.height*e/2),c.width*e,c.height*e);ctx.imageSmoothingEnabled=s;}
}
