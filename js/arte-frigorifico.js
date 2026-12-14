'use strict';
// Óxido · EL FRIGORÍFICO DE EL TASADOR (nivel entre M9 y M10): personajes y efectos (ficha: notas/arte/fichas/frigorifico.md;
// guion: notas/guion/nivel-hielo.md). Estilo "Hondo": píxeles enteros, tinta completa, nada gira (cuadros dibujados).
// Sin dorado en todo el nivel (DON ESCARCHA no tiene diente). Prefijo FRI_. Solo dibujo: la mecánica es de Mecánicas/Código.
// 1. FRI_escarcha(x, yPiso, {fase:1|2|3, pose:'quieto'|'camina'|'zarpazo'|'rugido', cuadro, cara, t, flash}): DON ESCARCHA,
//    un oso grande y peludo (crema #e8e0d0 con sombra azul gris, nunca blanco puro: el fondo es claro) con un MOTOR DE
//    HELADERA en la espalda (caja de acero más alta que ancha, la parrilla de serpentina en barras de 1 px, el ventilador
//    redondo en 3 cuadros y el piloto ámbar) y 2 caños que pasan por los hombros hasta un BOZAL de acero en el hocico, que
//    larga vapor frío. Cara de capataz villano: casco de obra, ceño fruncido de 2 px, ojo chico y enojado, un colmillo. Fase 1: motor entero. Fase 2: abollado, con escarcha encima, el piloto parpadea y saca chispas.
//    Fase 3: la tapa abierta colgando, el ventilador quieto y humo oscuro en bocanadas. x = centro; mira a la derecha
//    (cara −1 espeja). 'camina' en 3 cuadros; 'zarpazo' con la pata de adelante arriba; 'rugido' con la cabeza alta y la
//    boca abierta, y el motor SOPLA: niebla en bocanadas por los caños y por la boca, que baja hacia el piso (nunca un
//    rayo recto); 'salta' en 3 cuadros (0 agachado tomando impulso, 1 subiendo con las patas recogidas, 2 cayendo);
//    'estornudo' en 2 cuadros (0 toma aire con la cabeza alta, los ojos apretados y el hocico arrugado; 1 ¡atchís!, la
//    cabeza baja y una nube de gotitas). sinMotor:true (caminata y créditos): sin motor, caños ni bozal; en el lomo, el
//    hueco apagado del soporte (bulones cortados y correas sueltas); descongelado, con gotas; la ceja relajada (ya no es malo). FRI_ESCARCHA = {w, h, motor:{x, y}}: caja de golpe y el centro del motor (relativo a la caja, mirando
//    a la derecha).
// 2. FRI_PIEL: la piel de hielo para soldado, granadero y escudo (formato de PIELES + PA_FORMAS: pal, head, torso, g, sh,
//    chapa): parka azul marino #2e3a5a, capucha con piel crema, antiparras ámbar. FRI_dron(e, x, y, w) (firma de PI_DRON):
//    el dron con escarcha arriba y carámbanos. FRI_cubito(x, y, t): el cubito de hielo que tira el granadero, dando vueltas
//    de a 90°. FRI_puertita(x, y, golpes): el escudo, una puerta de heladera chica (4 × 15).
const FRI_K='#17141f';
const FRI_red=()=>typeof MOV_reducido==='function'&&MOV_reducido();
// raster: ['r',c,x,y,w,h] ['e',c,cx,cy,rx,ry] ['l',c,x0,y0,x1,y1,gr] ['p',c,[[x,y]…]] ['d',c,[[x,y]…]]; tinta afuera
function FRI_ras(w,h,ops,blanco){
  const g=new Array(w*h).fill(null),set=(x,y,c)=>{x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<w&&y<h)g[y*w+x]=c;};
  for(const o of ops){const c=o[1];
    if(o[0]==='r'){for(let y=o[3];y<o[3]+o[5];y++)for(let x=o[2];x<o[2]+o[4];x++)set(x,y,c);}
    else if(o[0]==='e'){const[,,cx,cy,rx,ry]=o;for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x+0.5-cx)/rx)**2+((y+0.5-cy)/ry)**2<=1)set(x,y,c);}
    else if(o[0]==='l'){const[,,x0,y0,x1,y1]=o,gr=o[6]||1,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;
      for(let i=0;i<=n;i++){const X=Math.round(x0+(x1-x0)*i/n),Y=Math.round(y0+(y1-y0)*i/n);for(let a=0;a<gr;a++)for(let b=0;b<gr;b++)set(X+a,Y+b,c);}}
    else if(o[0]==='p'){const pts=o[2];let y0=1e9,y1=-1e9,x0=1e9,x1=-1e9;for(const[a,b]of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);}
      for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){const X=x+0.5,Y=y+0.5;let ins=false;
        for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[xi,yi]=pts[i],[xj,yj]=pts[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)ins=!ins;}if(ins)set(x,y,c);}}
    else if(o[0]==='d'){for(const[x,y]of o[2])set(x,y,c);}}
  const cv=document.createElement('canvas');cv.width=w+2;cv.height=h+2;const c=cv.getContext('2d'),at=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&g[y*w+x];
  for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){const v=at(x,y);if(v){c.fillStyle=blanco&&v!==FRI_K?'#ffffff':v;c.fillRect(x+1,y+1,1,1);}else if(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)){c.fillStyle=FRI_K;c.fillRect(x+1,y+1,1,1);}}
  return cv;
}
const FRI_CACHE=new Map();
const FRI_cv=(k,fn)=>{let c=FRI_CACHE.get(k);if(!c){c=fn();if(FRI_CACHE.size>200)FRI_CACHE.clear();FRI_CACHE.set(k,c);}return c;};
const FRI_reflejo=s=>{const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.translate(s.width,0);g.scale(-1,1);g.drawImage(s,0,0);return c;};
const FRI_h=n=>{n=Math.imul(n|0,2654435761)>>>0;return((n^(n>>>15))%1000)/1000;};
// ---------- 1 · DON ESCARCHA ----------
const FRI_PEL={c:'#e8e0d0',s:'#a8a8b8',S:'#7a7a90',n:'#8a8a98',u:'#5a5a6a',o:'#2a2a34',g:'#c8c8d0',
  m:'#6a707c',M:'#9aa0ac',D:'#3a3e48',r:'#22242c',a:'#ffb43a',A:'#6a4a1a',e:'#e8f0f8',E:'#b8c8d8',h:'#3a3638'};
const FRI_ESCARCHA={w:56,h:40,motor:{x:22,y:-4}};
// el dibujo: 66 × 60, piso en y 58, el cuerpo de x 4 a 62 (Y = 10 es la línea de referencia del lomo)
const FRI_EW=66,FRI_EH=60;
function FRI_escarchaGeo(pose,fr){ // dónde quedan la cabeza y el bozal (para el vapor) según la pose
  const salta=pose==='salta',Y=10+(salta&&fr===0?3:0),est=pose==='estornudo',ruge=pose==='rugido'||(est&&fr===0),zarpa=pose==='zarpazo'||(est&&fr===1);
  const hx=ruge?54:est?55:53,hy=(ruge?Y+14:Y+20)+(zarpa?3:0);return{Y,hx,hy,bx:hx+11,by:hy+1-(ruge?2:0)};
}
function FRI_escarchaOps(fase,pose,fr,sinMotor){
  const salta=pose==='salta',o=[],C=FRI_PEL,F=58,camina=pose==='camina',est=pose==='estornudo',zarpa=pose==='zarpazo',ruge=pose==='rugido'||(est&&fr===0),baja=est&&fr===1;
  const{Y,hx,hy}=FRI_escarchaGeo(pose,fr),inc=zarpa||baja?2:0,sy=ruge?-2:0; // en el zarpazo, el cuerpo se inclina hacia adelante
  // salto: 0 agachado (el cuerpo baja 3 px) · 1 subiendo (las patas recogidas) · 2 cayendo (las patas estiradas)
  const pa=camina?[[-2,0],[0,-1],[2,0]][fr%3]:salta?[[0,0],[3,-7],[3,0]][fr%3]:[0,0],pb=camina?[[2,0],[0,0],[-2,-1]][fr%3]:salta?[[0,0],[-3,-7],[-2,0]][fr%3]:[0,0];
  const pata=(x,y0,dx,alza,lejos)=>{const col=lejos?C.s:C.c,top=y0,bot=F-alza;
    o.push(['r',col,x+dx,top,8,bot-top-2],['r',col,x+dx-1,bot-3,10,3],['r',lejos?C.S:C.s,x+dx,bot-4,8,1]);
    if(!lejos)o.push(['r',C.o,x+dx+7,bot-1,2,1],['r',C.o,x+dx+4,bot-1,2,1]);};
  pata(12,Y+30,pb[0],-pb[1],true);pata(40,Y+30,pa[0],-pa[1],true);
  // el cuerpo: lomo alto, anca y pecho; panza en sombra. En el zarpazo, el pecho baja y el anca sube
  o.push(['e',C.c,30,Y+26,24,13],['e',C.c,38,Y+21+inc,13,12],['e',C.c,13,Y+25-inc,11,13]);
  o.push(['e',C.s,30,Y+34,20,5],['r',C.s,10,Y+35,40,3]);
  for(let x=8;x<34;x+=4){const yy=Y+Math.round(13-Math.sqrt(Math.max(0,1-((x-30)/24)**2))*13)+12;o.push(['p',C.c,[[x,yy+2],[x+2,yy-1],[x+4,yy+2]]]);} // mechones del anca
  pata(4,Y+30,pb[0],pb[1],false);if(!zarpa)pata(34,Y+30,pa[0],pa[1],false);
  // los 2 caños: salen del motor, pasan por el hombro, bajan por el cuello y entran al bozal por debajo de la quijada
  // (van antes que la cabeza: se ven el tramo del hombro y la llegada al bozal, nunca cruzando la cara)
  if(!sinMotor){const mx0=16,my0=Y-6,caño=(dy)=>{const P=[[mx0+13,my0+8+dy],[38,Y+12+dy+inc],[hx-6,hy+4+dy],[hx+2,hy+4+sy+Math.min(dy,1)]];
    for(let i=1;i<P.length;i++)o.push(['l',C.D,P[i-1][0],P[i-1][1],P[i][0],P[i][1],2]);for(let i=1;i<P.length-1;i++)o.push(['r',C.M,P[i][0],P[i][1],1,1]);};
   caño(0);caño(3);}
  // la cabeza: casco de obra, ceño fruncido de 2 px, ojo chico y enojado, hocico con el bozal de la heladera y un colmillo
  o.push(['e',C.c,hx,hy,9,8],['e',C.c,hx-6,hy-6,3,3]);
  o.push(['r',C.n,hx+4,hy-1+sy,7,5],['r',C.c,hx+4,hy-1+sy,7,1],['r',C.o,hx+10,hy-1+sy,2,2]);
  if(ruge&&!est)o.push(['r',C.u,hx+4,hy+4+sy,7,4],['r','#a85858',hx+5,hy+5+sy,5,2]);
  else if(est&&!baja)o.push(['r',C.u,hx+5,hy+4+sy,4,2]);                                             // toma aire: la boca a medio abrir
  else if(baja)o.push(['r',C.u,hx+4,hy+4,8,4],['r','#a85858',hx+5,hy+5,6,2]);                        // ¡atchís!: la boca bien abierta
  else o.push(['r',C.u,hx+4,hy+4,7,1]);
  o.push(['r',C.e,hx+9,hy+4+sy+(ruge?0:1),1,2]);                                                     // el colmillo
  if(sinMotor)o.push(['r',C.s,hx-1,hy-5,4,1]);                                                         // sin motor ya no es malo: la ceja relajada
  else o.push(['l',C.o,hx-2,hy-6,hx+3,hy-4,2]);                                                       // el ceño: 2 px, bajando hacia el hocico
  if(est)o.push(['l',C.o,hx,hy-2,hx+3,hy-1],['r',C.n,hx+6,hy-3+sy,3,1]);                              // estornudo: el ojo apretado y el hocico arrugado
  else{o.push(['r',C.o,hx+1,hy-2,2,1]);if(ruge)o.push(['d',C.a,[[hx+2,hy-2]]]);}                      // el ojo (ámbar cuando ruge)
  o.push(['e',C.s,hx,hy+5,7,2]);
  o.push(['r','#c86828',hx-7,hy-11,13,4],['r','#e8904a',hx-6,hy-11,11,1],['r','#a8501c',hx-9,hy-8,17,2],['r','#e8904a',hx-2,hy-13,3,2]); // el casco de obra
  // el bozal de la heladera sobre el hocico: una jaula de acero con 3 barras
  if(!sinMotor){o.push(['r',C.D,hx+3,hy-2+sy,9,6],['r',C.r,hx+4,hy-1+sy,7,4]);for(const b of[5,7,9])o.push(['r',C.M,hx+b,hy-1+sy,1,4]);}
  if(zarpa&&!est){ // el brazo en alto: hombro → codo → antebrazo hacia adelante, la almohadilla y 3 garras oscuras de 2 px
    o.push(['l',C.s,38,Y+26,45,Y+15,7],['l',C.c,39,Y+26,46,Y+16,5],['l',C.s,45,Y+15,54,Y+5,7],['l',C.c,46,Y+16,55,Y+6,5]);
    o.push(['e',C.s,57,Y+3,5,5],['e',C.c,57,Y+3,4,4],['e',C.u,58,Y+4,2,2]);
    for(let k=0;k<3;k++)o.push(['l',C.o,59+k,Y-2+k*2,62+k,Y-4+k*2,2]);}
  if(!sinMotor){
  // el MOTOR DE HELADERA: caja de acero más alta que ancha, la parrilla de serpentina, el ventilador redondo y el piloto
  const mx=16,my=Y-6,MW=14,MH=22;
  if(fase<3){o.push(['r',C.m,mx,my,MW,MH],['r',C.M,mx,my,MW,1],['r',C.M,mx,my,1,MH],['r',C.D,mx+MW-1,my,1,MH],['r',C.D,mx,my+MH-1,MW,1]);
    o.push(['r',C.r,mx+2,my+2,10,10]);for(let k=0;k<5;k++)o.push(['r','#b8bcc4',mx+2,my+3+k*2,10,1]);   // serpentina: barras de 1 px con hueco oscuro
    o.push(['r','#b8bcc4',mx+2,my+2,1,10],['r','#b8bcc4',mx+11,my+2,1,10]);
    const fx=mx+7,fy=my+16;o.push(['e',C.D,fx,fy,4,4],['e',C.r,fx,fy,3,3]);                        // el ventilador redondo
    const bl=[[[0,-2],[0,2]],[[-2,1],[2,-1]],[[-2,-1],[2,1]]][fase===2?0:fr%3];o.push(['l',C.M,fx+bl[0][0],fy+bl[0][1],fx+bl[1][0],fy+bl[1][1]]);
  }else{o.push(['r',C.D,mx,my,MW,MH],['r',C.r,mx+1,my+1,MW-2,MH-2],['r','#4a2a1a',mx+3,my+12,6,4],['r','#8a4a2a',mx+4,my+13,3,1]);
    o.push(['p',C.m,[[mx-1,my+MH],[mx-9,my+MH+6],[mx-7,my+MH+7],[mx+1,my+MH+1]]]);}               // abierto: la tapa colgando
  o.push(['r',C.r,mx+10,my-2,4,2],['r',fase===3?C.A:C.a,mx+11,my-2,2,1]);                          // el piloto
  if(fase===2){ // abollado, con escarcha encima
    o.push(['p',C.D,[[mx+4,my],[mx+8,my+3],[mx+12,my]]],['r',C.D,mx+2,my+13,1,4],['l',C.D,mx+9,my+12,mx+11,my+15]);
    for(const[a,b,w]of[[mx,my-1,6],[mx+7,my-1,4],[mx-1,my+6,2],[mx+MW,my+9,2],[mx+2,my+MH-2,5]])o.push(['r',C.e,a,b,w,1],['r',C.E,a,b+1,Math.max(1,w-2),1]);}
  }else{for(const[a,b]of[[14,Y+22],[22,Y+24],[30,Y+23],[40,Y+26]])o.push(['r','#8ab0c8',a,b,1,2]); // sin motor: descongelado, con gotas
    // el hueco apagado donde estaba el motor: la marca del soporte en el lomo, dos bulones cortados y las correas sueltas
    o.push(['r',C.s,17,Y+5,12,4],['r',C.S,17,Y+8,12,1],['r',C.D,18,Y+6,2,2],['r',C.D,26,Y+6,2,2],['l',C.D,16,Y+7,13,Y+12],['l',C.D,29,Y+7,32,Y+11]);}
  return o;
}
function FRI_escarcha(x,yPiso,op){
  op=op||{};const fase=Math.max(1,Math.min(3,op.fase|0||1)),pose=op.pose||'quieto',fr=((op.cuadro|0)%3+3)%3,t=op.t|0,cara=op.cara<0?-1:1,fl=!!op.flash;
  const resp=pose==='quieto'&&!FRI_red()?((t>>5)%2):0;
  const sm=!!op.sinMotor,k=[fase,pose,pose==='camina'||pose==='salta'||pose==='estornudo'?fr%(pose==='estornudo'?2:3):0,fl?1:0,sm?1:0].join('|');
  let c=FRI_cv('esc'+k,()=>FRI_ras(FRI_EW,FRI_EH,FRI_escarchaOps(fase,pose,pose==='estornudo'?fr%2:fr,sm),fl));
  if(cara<0)c=FRI_cv('escE'+k,()=>FRI_reflejo(c));
  const X=Math.round(x-FRI_EW/2),Y=Math.round(yPiso-FRI_EH+1)+resp,g=FRI_escarchaGeo(pose,fr);
  const cx=px=>cara>0?X+1+px:X+1+FRI_EW-px;
  ctx.drawImage(c,X,Y);
  if(fl)return;
  // el bozal larga vapor frío en bocanadas (en el rugido, el motor sopla: una nube que se abre y baja); fase 3: humo del motor
  const est1=pose==='estornudo'&&fr%2===1;
  if(est1&&!fl){ // ¡atchís!: una nube de gotitas y vapor que sale del hocico hacia adelante y abajo
    const nx=cx(g.hx+11),ny=Y+1+g.hy;for(let i=0;i<12;i++){const f=((t*1.6+i*7)%30)/30;if(f>0.9)continue;const ab=(FRI_h(i+40)-0.5)*(3+f*12);
      ctx.fillStyle=i%3?'#e8f0f8':'#8ab0c8';const s2=i%3?2:1;ctx.fillRect(Math.round(nx+cara*(1+f*18)),Math.round(ny+ab+f*6),s2,s2);}}
  if(sm)return;
  const sopla=pose==='rugido'&&fase<3,n=sopla?16:3;
  for(let i=0;i<n;i++){const f=((t*(sopla?1.2:0.8)+i*(sopla?7:15))%44)/44;if(f>0.85)continue;
    const ab=sopla?(FRI_h(i)-0.5)*(4+f*16):0,s=f<0.3?2:3,xx=Math.round(cx(g.bx)+cara*(1+f*(sopla?20:6)+Math.abs(ab)*0.5)+ab*0.4),yy=Math.round(Y+1+g.by+f*(sopla?22:-6)+ab*0.6);
    ctx.fillStyle=f<0.35?'#e8f0f8':f<0.7?'#c8d4e0':'#a8b8c8';ctx.fillRect(xx,yy,s,s);}
  if(fase===3)for(let i=0;i<3;i++){const f=((t*0.7+i*16)%48)/48;if(f>0.85)continue;ctx.fillStyle=f<0.4?'#4a4448':'#6a6468';ctx.fillRect(Math.round(cx(22)-cara*f*4),Math.round(Y+1+3-f*14),f<0.4?2:3,f<0.4?2:3);}
  // el piloto en la fase 2: parpadea y saca chispas
  if(fase===2&&!FRI_red()){const px=Math.round(cx(16+11+1)),py=Y+1+g.Y-8;if((t>>2)%3===0){ctx.fillStyle=FRI_PEL.A;ctx.fillRect(px-(cara>0?0:1),py,2,1);}
    if((t%30)<6){ctx.fillStyle=(t>>1)%2?'#fff0c0':'#ffb43a';ctx.fillRect(px+(t%6)-2,py-2-(t%4),1,1);ctx.fillRect(px-(t%5),py-1-(t%3),1,1);}}
}
// ---------- 2 · la piel de hielo ----------
const FRI_PIEL={nombre:'Frigorífico',sold:'Peón del frío',dron:'Dron escarchado',gran:'Tira cubitos',esc:'Puerta de heladera',
  pal:{k:FRI_K,h:'#2e3a5a',H:'#4a5a80',f:'#e8e0d0',F:'#a8a8b8',g:'#ffb43a',s:'#c8906a',S:'#9a6a4a',e:'#ffb43a',r:'#1e2840',v:'#2e3a5a',V:'#1e2840',z:'#e8e0d0',p:'#3a4048',P:'#2a2e36',b:'#1a1a20'},
  // la capucha es de la parka (azul marino); la piel crema solo como borde de la cara; el pecho, parka entera
  head:["....kkkkkk....","...khhhhhhk...","..khHhhhhhhk..","..khfggggfhk..","..khfsssfhk...","..khhffffhhk..","...khhhhhk...."],
  torso:["...khhhhhhhk..","..kvvvvVvvvvk.","..kvvvvVvvvvk.","..kvvvvVvvvvk.","..kVVVVVVVVVk."],
  g:{v:'#3a4a6a',V:'#2a3450'},sh:{v:'#2a3048',V:'#1a2034'},chapa:['#3a3e48','#5a6478','#6a7488']}; // el escudo: puerta frigorífica de acero, tono medio-oscuro (la crema se confundía con la pared)
function FRI_dron(e,x,y,w){ // 16 × 9: caja de chapa azul con un ventilador chico, escarcha arriba y carámbanos
  const R=(a,b,c,d,col)=>{ctx.fillStyle=w?'#fff':col;ctx.fillRect(Math.round(x+a),Math.round(y+b),c,d);};
  R(1,1,14,8,FRI_K);R(2,2,12,6,'#3a4a6a');R(2,2,12,1,'#5a6a8a');R(5,4,6,3,'#22242c');R(7,4,2,3,(T>>1)%2?'#9aa0ac':'#6a707c');
  R(e&&e.face>0?12:2,4,2,2,'#ffb43a');                                                     // el ojo: ámbar
  R(1,0,14,2,FRI_K);R(2,0,12,1,'#e8f0f8');R(3,1,3,1,'#c8d4e0');R(9,1,4,1,'#c8d4e0');         // la escarcha de arriba
  for(const[a,l]of[[3,3],[7,2],[11,3]]){R(a-1,9,3,l+1,FRI_K);R(a,9,1,l,'#c8d4e0');}          // carámbanos
}
function FRI_cubito(x,y,t){ // 4 × 4 con bisel, de vuelta en vuelta de 90°
  const k=FRI_red()?0:((t|0)>>2)%4,X=Math.round(x)-2,Y=Math.round(y)-2;ctx.fillStyle=FRI_K;ctx.fillRect(X-1,Y-1,6,6);
  ctx.fillStyle='#c8e0ec';ctx.fillRect(X,Y,4,4);ctx.fillStyle='#ffffff';const[a,b]=[[0,0],[3,0],[3,3],[0,3]][k];ctx.fillRect(X+a,Y+b,1,1);
  ctx.fillStyle='#8ab0c8';const[c2,d]=[[3,3],[0,3],[0,0],[3,0]][k];ctx.fillRect(X+c2,Y+d,1,1);
}
function FRI_puertita(x,y,golpes,op){ // el escudo: puerta frigorífica chica de acero (tono medio-oscuro), con manija y abolladuras
  // Contorno de tinta COMPLETO de 1 unidad (regla de Hondo; el acero tocaba la pared directo y medía 1,89 contra el fondo) y luz de
  // borde de 1 unidad por dentro del lado de la luz, con el color de luz de la misión (op.luz = LUZ_luz()); del otro lado, sombra.
  op=op||{};const X=Math.round(x),Y=Math.round(y),fl=op.flash,luz=op.luz;
  ctx.fillStyle=FRI_K;ctx.fillRect(X-1,Y-1,6,17);ctx.fillStyle=fl?'#e8f6ff':'#5a6478';ctx.fillRect(X,Y,4,15);
  if(!fl){const izq=!luz||luz.lado==='izq',cl=luz?FRI_mezcla('#5a6478',luz.calida,0.55):'#6a7488';
    ctx.fillStyle=cl;ctx.fillRect(izq?X:X+3,Y,1,15);ctx.fillStyle='#3a3e48';ctx.fillRect(izq?X+3:X,Y,1,15);
    ctx.fillStyle='#22262e';ctx.fillRect(X,Y+14,4,1);ctx.fillStyle=luz?FRI_mezcla('#5a6478',luz.fria||luz.calida,0.35):'#6a7488';ctx.fillRect(X,Y,4,1);
    ctx.fillStyle='#9aa0ac';ctx.fillRect(izq?X+2:X+1,Y+5,1,5);                                                 // la manija
    if(golpes>0){ctx.fillStyle='#3a3e48';ctx.fillRect(X+1,Y+2,2,1);if(golpes>1)ctx.fillRect(X+2,Y+11,1,2);}}  // abolladuras
}
const FRI_mezcla=(a,b,t)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=h(a),B=h(b);
  return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
// el escudo del soldado del frigorífico: se dibuja encima de la chapa de pieles.js (mismo lugar, 4 × 15 con su tinta).
// Se envuelve drawSoldier una sola vez, al primer nivel (ya cargado todo); fuera del frigorífico no hace nada.
let FRI_escudoHecho=false;
function FRI_escudoEnganchar(){
  // si pieles.js ya dibuja todos los escudos con tinta (PI_escudo, propuesta a Código del 13 dic), esto no hace falta
  if(FRI_escudoHecho||typeof drawSoldier!=='function'||typeof PI_escudo==='function')return;FRI_escudoHecho=true;
  const ds0=drawSoldier;drawSoldier=function(e){const r=ds0.apply(this,arguments);
    try{if(e&&e.type==='shield'&&e.shp>0&&!e.flash&&typeof L!=='undefined'&&L&&L.theme==='frigorifico'){
      const pose=rigPose(e,e.ph),y=e.y+pose.uy,sx=(e.face>0?e.x+7:e.x-2.5)+pose.ux;
      FRI_puertita(sx,y+4,e.shp<=2?2:e.shp<=4?1:0,{flash:e.sflash,luz:typeof LUZ_luz==='function'&&LUZ.on?LUZ_luz():null});}}catch(err){}
    return r;};
}
// ---------- el registro por tema ----------
// Escenarios se registra por theme:'frigorifico'; la piel también: al empezar un nivel con ese tema (antes que pieles.js y
// pieles-arte.js arman los sprites), FRI_PIEL se copia en PIELES y en PA_FORMAS del índice que tenga el nivel, y el dron
// en PI_DRON. Así no hace falta saber el índice de antemano.
function FRI_registrar(i){
  try{if(typeof PIELES!=='undefined'){const P0=FRI_PIEL;PIELES[i]={...(PIELES[i]||{}),nombre:P0.nombre,sold:P0.sold,dron:P0.dron,gran:P0.gran,esc:P0.esc,pal:P0.pal,g:P0.g,sh:P0.sh,chapa:P0.chapa};}
    if(typeof PA_FORMAS!=='undefined')PA_FORMAS[i]={head:FRI_PIEL.head,torso:FRI_PIEL.torso};
    if(typeof PI_DRON!=='undefined')PI_DRON[i]=FRI_dron;}catch(e){}
}
if(typeof ON_START!=='undefined')ON_START.unshift(()=>{try{FRI_escudoEnganchar();if(typeof L!=='undefined'&&L&&L.theme==='frigorifico')FRI_registrar(levelIdx);}catch(e){}});
// ---------- 3 · LA CÁMARA ----------
// camina inclinada hacia adelante: cuadros corridos (arriba 2 px, al medio 1 px), nunca rotate
function FRI_inclinada(src){const c=document.createElement('canvas');c.width=src.width+2;c.height=src.height;const g=c.getContext('2d');
  g.drawImage(src,0,0,src.width,14,2,0,src.width,14);g.drawImage(src,0,14,src.width,12,1,14,src.width,12);g.drawImage(src,0,26,src.width,src.height-26,0,26,src.width,src.height-26);return c;}
// FRI_camara(x, yPiso, {puerta:0|1|2, cuadro, cara, t, flash, ataca, muerde}): una puerta de cámara frigorífica que camina
// sobre patas cortas de acero, inclinada hacia adelante. Tiene cara sin dejar de ser puerta: dos pilotos ámbar como ojos (con
// ataca:true se achican), la manija como ceja fruncida y el burlete como boca: la goma negra sola, sin dientes. Con
// muerde:true (cierra de golpe): 2 bocanadas de vapor salen por la goma y tiembla 1 px (quieta con MOVIMIENTO REDUCIDO). Esmalte gris claro con burlete negro, bisagras, la manija grande y escarcha arriba. puerta 0: cerrada;
// 1: entreabierta (la hoja de costado y se ve el adentro); 2: abierta del todo: adentro, el COMPRESOR brilla ámbar (el
// punto débil). cuadro = paso de las patas (3 cuadros). FRI_CAMARA = {w, h, compresor:{x, y}} (relativo a la caja,
// mirando a la derecha). FRI_rafaga(x, y, dir, t): la ráfaga de frío que sale de la puerta: bocanadas de píxel que avanzan
// en abanico y se apagan (nunca un rayo recto).
const FRI_CAMARA={w:30,h:42,compresor:{x:15,y:28}};
const FRI_CAM={e:'#d8dce0',E:'#f0f2f4',d:'#a8acb4',g:'#3a3e48',s:'#6a707c',S:'#9aa0ac',m:'#22262e',i:'#1a2028',I:'#2a3442',f:'#e8f0f8',F:'#c8d4e0',a:'#ffb43a',A:'#ffe0a0'};
function FRI_camaraOps(puerta,fr,ataca){
  const o=[],C=FRI_CAM,F=43,top=2,W2=30;
  // patas: dos puntales cortos de acero con pie, que dan el paso
  const pa=[[-2,0],[0,-1],[2,0]][fr%3];
  for(const[lx,s]of[[6,1],[21,-1]]){const dx=pa[0]*s,al=s>0?-pa[1]:0;o.push(['r',C.s,lx+dx,36,3,F-36-1-al],['r',C.S,lx+dx,36,1,F-37-al],['r',C.g,lx+dx-1,F-1-al,5,1]);}
  // el marco (adentro de la cámara, se ve cuando abre): oscuro, estantes con escarcha y el compresor
  o.push(['r',C.g,0,top,W2,35],['r',C.i,2,top+2,W2-4,31]);
  if(puerta>0){o.push(['r',C.I,3,top+8,W2-6,1],['r',C.I,3,top+15,W2-6,1],['r',C.F,3,top+8,W2-6,1]);
    o.push(['r',C.m,9,top+20,12,10],['r',C.s,9,top+20,12,1]);for(let k=0;k<3;k++)o.push(['r',C.a,10,top+22+k*3,10,1]);o.push(['r',C.A,11,top+22,3,1]);}
  // la hoja: cerrada de frente; entreabierta, de costado a la derecha; abierta, solo el canto
  const hw=[W2-2,16,5][puerta],hx=puerta===0?1:W2-1-hw;
  o.push(['r',C.g,hx,top,hw,35],['r',C.e,hx+1,top+1,hw-2,33],['r',C.E,hx+1,top+1,hw-2,1],['r',C.E,hx+1,top+1,1,33],['r',C.d,hx+hw-2,top+1,1,33]);
  // LA CARA (sin dejar de ser puerta): dos pilotos ámbar arriba como ojos (se achican cuando va a atacar), la manija
  // como ceja fruncida y el burlete como boca: la goma negra sola, SIN dientes (muerde cerrando la puerta de golpe)
  const ojos=(ox,ancho)=>{for(const ex of[ox,ox+ancho]){o.push(['r',C.g,ex-1,top+5,5,ataca?3:4]);o.push(['r',C.a,ex,top+6+(ataca?0:0),3,ataca?1:2]);if(!ataca)o.push(['r',C.A,ex,top+6,1,1]);}};
  if(puerta===0){o.push(['r',C.d,hx+3,top+30,hw-7,1]);
    ojos(hx+7,10);
    o.push(['l',C.s,hx+5,top+3,hx+12,top+5,2],['l',C.s,hx+22,top+3,hx+15,top+5,2],['r',C.S,hx+11,top+4,6,1]);   // la manija, ceja fruncida
    o.push(['r',C.g,hx+3,top+17,hw-6,3],['r',C.m,hx+4,top+18,hw-8,1]);                                       // la boca: el burlete
    o.push(['r',C.s,hx-1,top+5,2,4],['r',C.s,hx-1,top+26,2,4]);}                                            // bisagras
  else if(puerta===1){ojos(hx+3,7);o.push(['l',C.s,hx+2,top+3,hx+6,top+5,2],['l',C.s,hx+13,top+3,hx+9,top+5,2]);
    o.push(['r',C.g,hx+2,top+16,hw-4,6],['r','#2a1a20',hx+3,top+17,hw-6,4]);                                  // la boca bien abierta
    }
  // escarcha arriba y unos carámbanos
  o.push(['r',C.f,0,top-1,W2,2],['r',C.F,2,top+1,8,1],['r',C.F,18,top+1,6,1]);
  for(const[a,l]of[[5,3],[12,2],[24,3]])o.push(['r',C.F,a,top+1,1,l]);
  return o;
}
function FRI_camara(x,yPiso,op){
  op=op||{};const pu=Math.max(0,Math.min(2,op.puerta|0)),fr=((op.cuadro|0)%3+3)%3,t=op.t|0,fl=!!op.flash,cara=op.cara<0?-1:1;
  const at=!!op.ataca,k='cam'+pu+fr+(fl?1:0)+(at?1:0);let c=FRI_cv(k,()=>FRI_inclinada(FRI_ras(30,44,FRI_camaraOps(pu,fr,at),fl)));
  if(cara<0)c=FRI_cv(k+'E',()=>FRI_reflejo(c));
  const mu=!!op.muerde&&!fl,tb=mu&&!FRI_red()?((t>>1)%2?1:-1):0,X=Math.round(x-16)+tb,Y=Math.round(yPiso-44);ctx.drawImage(c,X,Y);
  if(mu){const by=Y+1+2+(pu===1?17:18),cx0=cara>0?X+1+15:X+1+30-15; // al morder: 2 bocanadas de vapor que salen por la goma
    for(let i=0;i<2;i++){const f=((t*1.5+i*12)%24)/24,s=f<0.4?2:3;ctx.fillStyle=f<0.4?'#f0f6fa':'#c8d4e0';ctx.fillRect(Math.round(cx0+(i?1:-1)*(4+f*8)),Math.round(by-f*6),s,s);}}
  if(pu===2&&!fl){const cx=cara>0?X+1+15:X+1+30-15,cy=Y+1+2+25,lat=FRI_red()?0.42:0.34+0.12*Math.sin(t/6); // el compresor brilla
    if(typeof LUZ_halo==='function')LUZ_halo(cx,cy,12,'#ffb43a',lat);}
}
function FRI_rafaga(x,y,dir,t){ // bocanadas que salen en abanico, avanzan y se apagan en 3 tonos
  const d=dir<0?-1:1,red=FRI_red();
  for(let i=0;i<14;i++){const f=((t*1.6+i*9)%40)/40;if(f>0.9)continue;const ab=(FRI_h(i*3)-0.5)*(3+f*18),s=f<0.3?2:3;
    const xx=Math.round(x+d*(2+f*46)),yy=Math.round(y+ab+(red?0:Math.sin((t+i*10)/6)));ctx.fillStyle=f<0.35?'#f0f6fa':f<0.7?'#c8d4e0':'#a8b8c8';ctx.fillRect(xx,yy,s,s);if(f>0.4&&!red)ctx.fillRect(xx-d*2,yy,1,1);}
}
// ---------- 4 · prisioneros en bloques de hielo ----------
// FRI_bloque(x, yPiso, {rotura:0|1|2, t}): bloque de hielo opaco en capas (#c8e0ec con bisel blanco arriba y a la izquierda),
// 20 × 26, con el prisionero adentro (el de siempre, en colores apagados por el hielo pero reconocible). rotura 1: grietas;
// 2: muchas grietas y le falta una esquina. FRI_trozos(x, yPiso, t): el bloque estalla en trozos de 2–3 px (t de 0 a 36).
function FRI_bloque(x,yPiso,op){
  op=op||{};const r=Math.max(0,Math.min(2,op.rotura|0)),X=Math.round(x)-10,Y=Math.round(yPiso)-26;
  ctx.fillStyle=FRI_K;ctx.fillRect(X-1,Y-1,22,28);
  ctx.fillStyle='#c8e0ec';ctx.fillRect(X,Y,20,26);
  // el prisionero adentro (sprite del juego) y el hielo encima, apagándolo
  try{if(typeof drawRig==='function'&&typeof build==='function'&&typeof PAL_A!=='undefined'){if(!FRI_bloque.set)FRI_bloque.set=build(PAL_A);
    drawRig(FRI_bloque.set,{leg:'idle',ux:0,uy:0},1,X+3,Y+5);}}catch(e){}
  ctx.fillStyle='rgba(200,224,236,0.62)';ctx.fillRect(X,Y,20,26);
  // capas del hielo, bisel blanco arriba y a la izquierda, sombra abajo y a la derecha
  ctx.fillStyle='#9ec0d4';for(const yy of[7,15,21])ctx.fillRect(X+1,Y+yy,18,1);
  ctx.fillStyle='#f4f8fc';ctx.fillRect(X,Y,20,1);ctx.fillRect(X,Y,1,26);ctx.fillRect(X+2,Y+2,4,1);
  ctx.fillStyle='#8ab0c8';ctx.fillRect(X+19,Y+1,1,25);ctx.fillRect(X+1,Y+25,19,1);
  // las grietas: blancas con tinta al costado
  const G1=[[3,4],[4,5],[5,7],[5,8],[6,10]],G2=[[14,3],[13,5],[13,6],[12,8],[14,9],[15,11],[15,12],[8,17],[7,19],[9,20],[10,22]];
  const grieta=pts=>{for(const[a,b]of pts){ctx.fillStyle=FRI_K;ctx.fillRect(X+a+1,Y+b,1,1);ctx.fillStyle='#ffffff';ctx.fillRect(X+a,Y+b,1,1);}};
  if(r>=1)grieta(G1);
  if(r>=2){grieta(G2);ctx.fillStyle=FRI_K;ctx.fillRect(X+15,Y-1,6,6);ctx.fillRect(X+14,Y,1,4);                       // la esquina que falta
    ctx.fillStyle='#c8e0ec';ctx.fillRect(X+15,Y+5,5,1);ctx.fillStyle='#f4f8fc';ctx.fillRect(X+14,Y+4,1,1);}
}
function FRI_trozos(x,yPiso,t){
  if(t>36)return;const X=Math.round(x),Y0=Math.round(yPiso)-13,red=FRI_red();
  for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2+FRI_h(i)*0.5,v=1.2+FRI_h(i+7)*1.6,s=i%3?2:3,u=red?Math.min(t,8):t;
    const xx=Math.round(X+Math.cos(a)*v*u),yy=Math.round(Y0+Math.sin(a)*v*u*0.8+0.06*u*u);
    if(yy>yPiso-1)continue;ctx.fillStyle=FRI_K;ctx.fillRect(xx-1,yy-1,s+2,s+2);ctx.fillStyle=i%2?'#c8e0ec':'#f4f8fc';ctx.fillRect(xx,yy,s,s);}
}
// ---------- 5 · efectos ----------
// FRI_vaporAgua(x0, x1, y, t): vapor que sube del frente de agua: bocanadas de 2–3 px que suben y se apagan en 3 tonos.
// FRI_salpicadura(x, y, t): salpicadura de agua helada (t de 0 a 20): gotas de 1–2 px en arco y un anillo en el agua.
// FRI_aliento(x, y, t, cara): el aliento del jugador: una bocanada de 2 px cada tanto (quieta con MOVIMIENTO REDUCIDO).
// FRI_escarchaCae(x0, x1, y0, y1, t): escarcha que cae: motas de 1–2 px que bajan meciéndose.
function FRI_vaporAgua(x0,x1,y,t){const w=x1-x0,n=Math.max(2,Math.floor(w/14)),red=FRI_red();
  for(let i=0;i<n;i++){const f=((t*(red?0.3:0.6)+i*29)%70)/70;if(f>0.85)continue;const xx=Math.round(x0+((i*37)%Math.max(1,w))+Math.sin((t+i*13)/18)*2),yy=Math.round(y-1-f*18),s=f<0.3?2:3;
    ctx.fillStyle=f<0.3?'#f0f6fa':f<0.6?'#d8e4ee':'#b8c8d8';ctx.fillRect(xx,yy,s,s);}}
function FRI_salpicadura(x,y,t){if(t>20)return;const X=Math.round(x),Y=Math.round(y);
  for(let i=0;i<8;i++){const d=i<4?-1:1,v=0.8+(i%4)*0.5,xx=Math.round(X+d*v*t*0.9),yy=Math.round(Y-(2.4+(i%3)*0.6)*t+0.16*t*t);
    if(yy>Y)continue;ctx.fillStyle=i%2?'#f0f6fa':'#8ab0c8';ctx.fillRect(xx,yy,i%3?1:2,i%3?1:2);}
  if(t<12){const r=2+t;ctx.fillStyle='#c8e0ec';ctx.fillRect(X-r,Y,2,1);ctx.fillRect(X+r-1,Y,2,1);}}
function FRI_aliento(x,y,t,cara){const c=(t|0)%110;if(c>34)return;const red=FRI_red(),f=red?0.2:c/34,d=cara<0?-1:1;
  const xx=Math.round(x+d*(1+f*6)),yy=Math.round(y-f*3);ctx.fillStyle=f<0.5?'#f0f6fa':'#c8d4e0';ctx.fillRect(xx,yy,2,2);if(f>0.4)ctx.fillRect(xx+d*2,yy-1,1,1);}
function FRI_escarchaCae(x0,x1,y0,y1,t){const w=x1-x0,h=y1-y0,red=FRI_red(),n=Math.max(4,Math.floor(w*h/1200));
  for(let i=0;i<n;i++){const f=((t*(red?0.2:0.4)+i*53)%h)/h,xx=Math.round(x0+((i*71)%Math.max(1,w))+(red?0:Math.sin((t+i*17)/20)*3)),yy=Math.round(y0+f*h);
    ctx.fillStyle=i%3?'#e8f0f8':'#ffffff';ctx.fillRect(xx,yy,i%4?1:2,i%4?1:2);}}
// ---------- 6 · el camión de la banda (intro del nivel) ----------
// FRI_camionArte(x, t): el camión de la banda que se va a toda velocidad hacia la IZQUIERDA con la puerta del frigorífico
// puesta como portón de la caja (la robaron). x = borde izquierdo, piso en GROUND, 58 × 26. Cabina adelante (izquierda)
// en el ciruela de la banda, caja de chapa con la etiqueta $ de EL TASADOR, ruedas que giran (3 cuadros), rebote de 1 px,
// polvo y nieve que levanta atrás y humo del escape en bocanadas. t = cuadros desde que arrancó (frena el polvo al inicio).
const FRI_CAMI={c:'#3e3654',l:'#57507a',d:'#2a2440',v:'#9ab0c8',V:'#c8dce8',k:'#8a7a6a',K:'#6a5a48',e:'#d8dce0',E:'#f0f2f4',g:'#3a3e48',s:'#6a707c',
  t:'#24242a',r:'#8a8e9a',p:'#e8d8b0',P:'#5e462f',a:'#ffb43a'};
function FRI_camionOps(fr){
  const o=[],C=FRI_CAMI;
  // la caja (atrás, a la derecha) con chapa acanalada y el portón: la puerta del frigorífico
  o.push(['r',C.k,20,2,30,18],['r','#a8967e',20,2,30,1]);for(let x=24;x<50;x+=5)o.push(['r',C.K,x,3,1,16]);
  o.push(['r',C.g,49,1,9,20],['r',C.e,50,2,7,18],['r',C.E,50,2,7,1],['r',C.s,55,7,1,6],['r',C.d,49,1,1,20]);       // la puerta robada, con manija y burlete
  // la etiqueta de EL TASADOR, colgada de su hilo, con el mismo $ de 3 × 5 de escenarios (la barra sale arriba y abajo)
  o.push(['r',C.g,29,5,11,12],['r',C.p,30,6,9,10],['d',C.p,[[31,4],[30,3]]]);
  const D=['.#.','###','#..','###','..#','###','.#.'];D.forEach((f,j)=>{for(let i=0;i<3;i++)if(f[i]==='#')o.push(['d',C.P,[[33+i,7+j]]]);});
  // la cabina (adelante, a la izquierda): ciruela, parabrisas, faro ámbar y paragolpes
  o.push(['p',C.c,[[3,8],[8,2],[20,2],[20,20],[1,20],[1,10]]],['l',C.l,4,8,8,3],['r',C.l,8,2,12,1]);
  o.push(['p',C.v,[[5,9],[9,4],[15,4],[15,9]]],['r',C.V,9,4,3,1]);
  o.push(['r',C.d,1,16,19,1],['r',C.a,0,12,2,2],['r',C.s,-1,17,4,3],['r',C.d,16,9,2,1]);
  // el chasis y las ruedas (3 cuadros de rayos)
  o.push(['r',C.d,2,19,56,2]);
  for(const wx of[9,44]){o.push(['e',C.t,wx,21,4.5,4.5],['e',C.r,wx,21,2.2,2.2]);const a=fr*Math.PI/3;
    o.push(['l',C.t,wx+Math.round(Math.cos(a)*2),21+Math.round(Math.sin(a)*2),wx-Math.round(Math.cos(a)*2),21-Math.round(Math.sin(a)*2)]);}
  o.push(['r',C.s,56,15,3,2]);                                                                                    // el escape, atrás
  return o;
}
function FRI_camionArte(x,t){
  t=t|0;const red=FRI_red(),fr=red?0:(t>>1)%3,bob=!red&&t>20&&(t>>2)%2?1:0,X=Math.round(x),Y=GROUND-26+bob;
  const c=FRI_cv('cami'+fr,()=>FRI_ras(60,27,FRI_camionOps(fr)));
  // atrás: la nieve y el polvo que levanta (a la derecha), humo del escape y líneas de velocidad
  for(const wx of[9,44]){for(let i=0;i<5;i++){const f=((t*1.5+i*9+wx)%24)/24;if(f>0.85)continue;const s=f<0.4?2:3;
    ctx.fillStyle=f<0.4?'#e8f0f8':'#b8c8d8';ctx.fillRect(Math.round(X+wx+6+f*16),Math.round(GROUND-2-f*7*FRI_h(i+wx)),s,s);}}
  for(let i=0;i<3;i++){const f=((t+i*14)%42)/42;if(f>0.85)continue;ctx.fillStyle=f<0.4?'#6a6470':'#8e8896';ctx.fillRect(Math.round(X+60+f*10),Math.round(Y+15-f*8),f<0.4?2:3,f<0.4?2:3);}
  if(t>20&&!red)for(const[yy,l]of[[Y+6,10],[Y+12,14],[Y+18,8]]){ctx.fillStyle='rgba(232,240,248,0.7)';ctx.fillRect(X+62+((t*3+yy)%6),yy,l,1);}
  ctx.drawImage(c,X-1,Y-1);
}
