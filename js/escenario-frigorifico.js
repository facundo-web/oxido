'use strict';
// Óxido · Escenario de EL FRIGORÍFICO DE EL TASADOR (nivel nuevo entre M9 y M10, estilo "Hondo"). Del Ilustrador de escenarios.
// Va DESPUÉS de js/escenario-base.js y del archivo de la misión (se registra por theme:'frigorifico'; si el nivel todavía no
// existe, no hace nada). Ficha: notas/arte/fichas/frigorifico.md · Guion: notas/guion/nivel-hielo.md · Diseño: notas/mecanicas/hielo.md.
// Depósito industrial congelado, azul grisáceo, lleno de lo robado. UNA luz cálida entra por la puerta rota (izquierda): el calor
// es el peligro. Interior: igual a toda hora y no llueve adentro.
// El piso lo maneja Mecánicas (terreno) y lo dibuja este archivo, a partir de:
//   L.hielo.tramos = [{x0,x1,est:'firme'|'grieta'|'goteo'|'cae',k:0..1}]  ·  L.hielo.firmes = [{x0,x1}]  ·  L.hielo.frente = x  ·  L.hielo.puerta = x
// Con MOVIMIENTO REDUCIDO el color y las grietas cambian igual; solo se quietan las gotas, el temblor y el vapor.
function ESC_frigorifico(LV){
if(!LV||typeof ESC_registrar!=='function')return null;
const P=ESC_px,G=GROUND;
const C={
  tinta:'#17141f',
  pared:'#4a5c72',paredHi:'#5a6e84',paredDk:'#3a4a5e',junta:'#2a3646',escarcha:'#c8dce8',escarchaHi:'#f0f6fa',
  estante:'#566a80',estanteHi:'#7a8ea4',estanteDk:'#44566a',robado:'#4e6078',robadoHi:'#6a7e96',
  tubo:'#d8e8f0',vapor:'#b8c8d8',calida:'#ffb46a',calidaC:'#ffd8a8',
  hielo:'#c8e0ec',hieloDk:'#9ec0d4',hieloHi:'#f4f8fc',goteo:'#6a90b0',goteoHi:'#8aaec8',agua:'#2a4a66',aguaHi:'#4a6e8e',
  cemento:'#6a6460',cementoHi:'#8a847e',cementoDk:'#56504c',ambar:'#e8a030',negro:'#17141f',
  mad:'#7a6a5a',madHi:'#a8967e',madDk:'#5a4c40',frente:'#0e1420',
};
const hsh=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const H_=()=>LV.hielo||{tramos:[],firmes:[],frente:-1e9,puerta:40};
const red=()=>ESC_reducido();
const EST={deshielo:false}; // al final (DON ESCARCHA estornuda): charcos y escarcha que cae; lo prende ESC_frigoDeshielo(true)

// ---------- piezas de la pared y los estantes ----------
function paneles(g,w,h){ // paneles de cámara frigorífica: tiras verticales, juntas, escarcha arriba y en las juntas
  P.escalones(g,w,h,[[0,C.paredDk],[60,C.pared],[130,C.paredHi],[h,C.paredHi]],4);
  for(let x=0;x<w;x+=24){P.R(g,x,0,1,h,C.junta);P.R(g,x+1,0,1,h,'#6e8298');}
  for(let y=34;y<h;y+=44)P.R(g,0,y,w,1,C.junta);
  for(let x=0;x<w;x+=3){const l=2+Math.floor(hsh(x*0.7)*6);P.R(g,x,0,3,l,C.escarcha);if(hsh(x)<0.3)P.R(g,x,l,1,2,C.escarchaHi);} // escarcha que cuelga del techo
  for(const y of[34,78,122])escarchaBorde(g,0,w,y+1,y*3.1);
  for(let i=0;i<14;i++){const x=Math.floor(hsh(i*9.7)*w),y=40+Math.floor(hsh(i*4.3)*(h-60)),ww=1+Math.floor(hsh(i*2.1)*5),hh=1+Math.floor(hsh(i*6.9)*2);P.R(g,x,y,ww,hh,hsh(i)<0.3?C.escarchaHi:C.escarcha);} // manchas sueltas de distinto tamaño
}
// escarcha que cuelga de un borde en tiras irregulares (no puntos)
function escarchaBorde(g,x0,x1,y,sem){let x=x0;while(x<x1){const r=hsh(sem+x*0.37),paso=2+Math.floor(r*9);if(r<0.55){const ww=1+Math.floor(hsh(sem*3+x)*6),l=Math.floor(hsh(sem*2+x*0.91)*hsh(x*1.3+sem)*7);P.R(g,x,y,ww,1,C.escarcha);if(l>0)P.R(g,x+Math.floor(hsh(x+sem*5)*ww),y+1,1,l,l>4?C.escarchaHi:C.escarcha);}x+=paso;}}
function rueda(g,cx,cy,col){P.disc(g,cx,cy,5,col);g.save();g.globalCompositeOperation='destination-out';P.disc(g,cx,cy,3,'#000');g.restore();P.R(g,cx,cy,1,1,col);}
function bici(g,x,b,col,hi){rueda(g,x+5,b-5,col);rueda(g,x+21,b-5,col);
  P.line(g,x+5,b-5,x+12,b-12,col);P.line(g,x+12,b-12,x+21,b-5,col);P.line(g,x+12,b-12,x+18,b-12,col);P.R(g,x+10,b-14,5,1,hi);P.R(g,x+19,b-15,1,4,col);}
function reloj(g,x,b,col,hi){P.disc(g,x+6,b-7,6,col);P.disc(g,x+6,b-7,4,hi);P.R(g,x+6,b-10,1,4,col);P.R(g,x+6,b-7,3,1,col);}
function tele(g,x,b,col,hi){P.R(g,x,b-14,20,13,col);P.R(g,x+2,b-12,13,9,hi);P.R(g,x+16,b-11,2,2,hi);P.R(g,x+3,b-1,2,1,col);P.R(g,x+15,b-1,2,1,col);P.line(g,x+8,b-14,x+4,b-19,col);P.line(g,x+12,b-14,x+16,b-19,col);}
function lampara(g,x,b,col,hi){P.R(g,x+5,b-18,2,18,col);P.R(g,x+2,b-1,8,1,col);for(let i=0;i<6;i++)P.R(g,x+3-i,b-24+i,6+i*2,1,i?col:hi);}
function silla(g,x,b,col){P.R(g,x,b-10,12,2,col);P.R(g,x,b-20,2,20,col);P.R(g,x+10,b-10,2,10,col);P.R(g,x,b-20,8,2,col);}
const COSAS=[bici,reloj,tele,lampara,silla];
function estanteria(g,w,h){ // estanterías altas de acero con lo robado a los vecinos (en silueta, con escarcha arriba)
  for(const x of[10,190]){const ww=150;
    for(const px of[x,x+ww-4]){P.R(g,px,30,4,h-30,C.estanteDk);P.R(g,px,30,1,h-30,C.estanteHi);}
    for(let i=0,y=56;y<h-4;y+=36,i++){P.R(g,x,y,ww,3,C.estanteDk);P.R(g,x,y,ww,1,C.estanteHi);P.R(g,x,y-1,ww,1,C.escarcha);escarchaBorde(g,x,x+ww,y+3,x+y);
      if(!ESC.limpio)for(let k=0;k<4;k++){const f=COSAS[Math.floor(hsh(x+i*7+k*13)*COSAS.length)];f(g,x+8+k*34+Math.floor(hsh(k+i)*6),y-2,C.robado,C.robadoHi);}}}
}

function pasillo(g,w,h){ // hueco en la pared: un pasillo largo con estanterías que se achican hacia el fondo
  const cx=260,vy=96,x0=150,x1=370,top=40;
  P.R(g,x0-3,top-3,x1-x0+6,h-top+3,C.junta);
  for(let y=top;y<h;y++){const t=(y-top)/(h-top);g.fillStyle=t<0.55?'#8ea2b6':'#7a8ea4';g.fillRect(x0,y,x1-x0,1);}
  P.R(g,cx-14,vy-18,28,30,'#b8c8d8');                                                   // el fondo del pasillo, perdido en el vapor
  for(let i=0;i<6;i++){const t=i/6,xl=Math.round(x0+(cx-16-x0)*t),xr=Math.round(x1-(x1-cx-16)*t),yt=Math.round(top+(vy-18-top)*t),yb=Math.round(h-(h-vy-12)*t),col=i<2?'#5e7288':i<4?'#72869c':'#8ea2b6';
    P.R(g,xl,yt,Math.max(2,6-i),yb-yt,col);P.R(g,xr-Math.max(2,6-i),yt,Math.max(2,6-i),yb-yt,col);
    for(let y=yt+8;y<yb;y+=Math.max(5,14-i*2)){P.R(g,xl,y,Math.round((cx-xl)*0.45),1,col);P.R(g,xr-Math.round((xr-cx)*0.45),y,Math.round((xr-cx)*0.45),1,col);}}
  for(let i=0;i<5;i++){const t=i/5;P.line(g,Math.round(x0+(cx-x0)*0.1),h-1,cx-6+i*3,vy+12,'#6a7e94');} // líneas del piso que se alejan
  escarchaBorde(g,x0-3,x1+3,top-3,77);
}
function estantesLejos(g,w,h){ // fila lejana: más chica y más clara, cosas en bloques simples
  for(const x of[20,170]){const ww=110,y0=70;
    for(const px of[x,x+ww-3]){P.R(g,px,y0,3,h-y0,'#7a8ea4');}
    for(let i=0,y=y0+18;y<h-4;y+=24,i++){P.R(g,x,y,ww,2,'#7a8ea4');P.R(g,x,y-1,ww,1,C.escarcha);
      if(!ESC.limpio)for(let k=0;k<5;k++){const bw=6+Math.floor(hsh(x+i*5+k)*10),bh=5+Math.floor(hsh(x*3+i+k*7)*8);P.R(g,x+5+k*21,y-1-bh,bw,bh,'#8ea2b6');}}}
}
function riel(g,w,h){ // riel con ganchos: bolsas, una bici y una lámpara colgando (capa media)
  P.R(g,0,4,w,3,C.estanteDk);P.R(g,0,4,w,1,C.estanteHi);escarchaBorde(g,0,w,7,31);
  if(!ESC.limpio)for(const[x,k]of[[24,0],[86,1],[150,0],[206,2]]){P.R(g,x,7,1,10,C.estanteDk);P.R(g,x-2,16,4,2,C.estanteDk);
    if(k===0){P.R(g,x-6,18,12,16,C.robado);P.R(g,x-5,18,10,1,C.robadoHi);P.R(g,x-2,17,4,2,C.robado);}       // bolsa
    else if(k===1)bici(g,x-13,40,C.robado,C.robadoHi);                                                         // bici colgada
    else lampara(g,x-6,42,C.robado,C.robadoHi);}
}
// ---------- el piso de hielo por tramos ----------
function grietas(c2,x0,x1,k,sem){grietasEn(c2,x0,x1,k,sem,G);}
function tramo(c2,t,bot,i){
  const x0=Math.round(t.x0),x1=Math.round(t.x1),w=x1-x0,k=Math.max(0,Math.min(1,t.k||0)),est=t.est||'firme';
  if(est==='cae'&&k>=1)return agua(c2,x0,x1,bot,i);
  if(t.flota)return bloque(c2,t,x0,x1,bot,i,est,k);
  let hundir=0,cuerpo=C.hieloDk,tapa=C.hielo,brillo=C.hieloHi;
  if(est==='goteo'){cuerpo=C.goteo;tapa='#7a9ec0';brillo='#a8c4dc';}
  if(est==='cae'){cuerpo=C.goteo;tapa='#7a9ec0';brillo='#a8c4dc';hundir=Math.round(k*10);agua(c2,x0,x1,bot,i);}
  const y=G+hundir;
  c2.fillStyle=C.tinta;c2.fillRect(x0,y,1,bot-y);                                   // junta irregular entre tramos (tinta)
  c2.fillStyle=cuerpo;c2.fillRect(x0+1,y,w-1,bot-y);
  c2.fillStyle=tapa;c2.fillRect(x0+1,y,w-1,3);c2.fillStyle=brillo;c2.fillRect(x0+1,y,w-1,1);
  for(let s=x0+3;s<x1-2;s+=7)if(hsh(s*0.9+i)<0.5){c2.fillStyle=tapa;c2.fillRect(s,y+6+Math.floor(hsh(s)*10),3,1);} // vetas del hielo
  if(est==='grieta')grietas(c2,x0,x1,k,i*17+3);
  if(est==='goteo'||est==='cae'){grietas(c2,x0,x1,1,i*17+3);
    // gotas: con movimiento caen; con MOVIMIENTO REDUCIDO quedan quietas debajo del borde (el aviso es el color)
    for(let d=0;d<4;d++){const dx=x0+3+Math.floor(hsh(i*5+d)*(w-6)),ph=red()?2+d*2:((T+d*17+i*7)%20);c2.fillStyle=C.tinta;c2.fillRect(dx,y+3,1,1);c2.fillStyle='#e0eef8';c2.fillRect(dx,y+4+ph,1,2);}}
}
// bloque de hielo que flota en el agua (arena de DON ESCARCHA): agua abajo y el bloque a su altura (t.y), con los mismos estados
function bloque(c2,t,x0,x1,bot,i,est,k){
  agua(c2,x0-1,x1+1,bot,i);if(est==='cae'&&k>=1)return;
  const top=Math.round(t.y??G-4)+(est==='cae'?Math.round(k*10):0),w=x1-x0,col=est==='goteo'||est==='cae'?C.goteo:C.hieloDk,tapa=est==='goteo'||est==='cae'?C.goteoHi:C.hielo;
  c2.fillStyle=C.tinta;c2.fillRect(x0-1,top-1,w+2,G+8-top);c2.fillStyle=col;c2.fillRect(x0,top,w,G+7-top);
  c2.fillStyle=tapa;c2.fillRect(x0,top,w,3);c2.fillStyle=C.hieloHi;c2.fillRect(x0,top,w,1);
  if(est!=='firme'){const g0=G;grietasEn(c2,x0,x1,est==='grieta'?k:1,i*17+3,top);}
}
// la grieta sale de un punto (2×2) y se abre en ramas en zigzag de 1 px, cada vez más largas (crece con k, sin movimiento)
function grietasEn(c2,x0,x1,k,sem,y0){
  const w=x1-x0,ox=x0+Math.round(w*(0.3+0.4*hsh(sem))),oy=y0+2;c2.fillStyle=C.hieloHi;c2.fillRect(ox,oy-1,2,2);
  const ramas=2+(k>0.45?1:0)+(k>0.8?1:0),largo=3+Math.round(k*w*0.42);
  for(let r=0;r<ramas;r++){const dir=r%2?1:-1;let x=ox+(dir>0?1:0),y=oy,arriba=hsh(sem+r)<0.5;
    const L=Math.round(largo*(r<2?1:0.6));
    for(let s=0;s<L;s++){x+=dir;if(s%2===1){y+=arriba?-1:1;arriba=!arriba;}if(r>=2&&s%3===0)y++;
      if(x<=x0+1||x>=x1-1||y<y0+1||y>y0+11)break;c2.fillRect(x,y,1,1);
      if(k>0.6&&s===Math.floor(L/2)){let bx=x,by=y;for(let t=0;t<Math.round(k*5);t++){by++;if(t%2)bx+=dir;if(by>y0+11)break;c2.fillRect(bx,by,1,1);}}}}
}
function agua(c2,x0,x1,bot,i){ // agua helada donde cayó el hielo, con vapor en el borde
  const w=x1-x0;c2.fillStyle=C.agua;c2.fillRect(x0,G+3,w,bot-G-3);c2.fillStyle=C.aguaHi;c2.fillRect(x0,G+3,w,1);
  for(let s=x0+2;s<x1-3;s+=9){const o=red()?0:Math.round(Math.sin(T/30+s)*1);c2.fillRect(s+o,G+6,4,1);}
  c2.globalAlpha=0.35;c2.fillStyle=C.vapor;for(let s=x0;s<x1;s+=6){const hh=2+Math.floor(hsh(s+i)*3)+(red()?0:Math.round(Math.sin(T/40+s*0.3)));c2.fillRect(s,G+3-hh,4,hh);}c2.globalAlpha=1;
}
function firme(c2,f,bot){ // lugar firme: cemento con franja negra y ámbar (acá estás a salvo)
  const x0=Math.round(f.x0),x1=Math.round(f.x1),w=x1-x0;
  c2.fillStyle=C.tinta;c2.fillRect(x0-1,G,w+2,bot-G);c2.fillStyle=C.cemento;c2.fillRect(x0,G,w,bot-G);
  c2.fillStyle=C.cementoHi;c2.fillRect(x0,G,w,1);c2.fillStyle=C.cementoDk;for(let s=x0+6;s<x1;s+=14)c2.fillRect(s,G+8,1,bot-G-8);
  for(let s=x0;s<x1;s+=6){c2.fillStyle=((s-x0)/6)%2?C.negro:C.ambar;c2.fillRect(s,G+2,Math.min(6,x1-s),3);} // franja de seguridad
}

// ---------- definición ----------
const def={
  apagado:0.15, // C6: capas medias un 15 % menos saturadas (estantes lejos 20 %), para que la figura se lea más clara
  pix:1,nat:'dia',semilla:1212,paso:'pixel',
  atm:{col:C.vapor,fuerza:0.04,pie:0},
  luzPersonajes:{calida:'#ffb46a',lado:-1,fria:'#d8e8f0'},
  sombra:'#1a2230',
  oscPersonajes:0,
  // interior: igual a toda hora (cada hora con su entrada vacía, así no entra el tinte por defecto)
  ambientes:{base:{oscuridad:0},amanecer:{},dia:{},tarde:{},noche:{},
    deshielo:{reemplazar:true,tintes:[['screen','#8aa8c0',0.12]],oscuridad:0},          // al final: se descongela todo
    limpio:{reemplazar:true,tintes:[['screen','#a8c8e0',0.16]],oscuridad:0,luces:0.5}},
  capas:[
    // 1 · paredes de paneles con escarcha (es interior: no hay cielo)
    {id:'paredes',par:0.12,ancho:288,y:-40,alto:G+40,pie:'auto',dibujar(g,w,h){paneles(g,w,h);}},
    // 1b · un pasillo que se pierde hacia el fondo (estanterías que se achican hacia el punto de fuga, en el vapor)
    {id:'pasillo',par:0.08,ancho:520,y:0,alto:G,dibujar(g,w,h){pasillo(g,w,h);}},
    // 2 · vapor frío en franjas entre capas
    {id:'vapor lejos',par:0.2,ancho:W,y:40,alto:G-40,niebla:0,dibujar(g,w,h){for(const[y0,a]of[[40,0.18],[86,0.22]])for(let y=0;y<14;y++){g.globalAlpha=a*Math.sin(Math.PI*y/14);P.R(g,0,y0+y,w,1,C.vapor);}g.globalAlpha=1;}},
    // 2b · segunda fila de estanterías, más lejos, más chica y más clara en el vapor
    {id:'estantes lejos',apagado:0.2,par:0.24,ancho:300,y:0,alto:G,pie:'auto',niebla:0.25,dibujar(g,w,h){estantesLejos(g,w,h);}},
    {id:'vapor medio',par:0.3,ancho:W,y:60,alto:G-60,niebla:0,dibujar(g,w,h){for(const[y0,a]of[[18,0.2],[60,0.16]])for(let y=0;y<12;y++){g.globalAlpha=a*Math.sin(Math.PI*y/12);P.R(g,0,y0+y,w,1,C.vapor);}g.globalAlpha=1;}},
    // 3 · estanterías altas con lo robado (bicis, relojes, televisores, lámparas, sillas)
    {id:'estantes',par:0.4,ancho:360,y:0,alto:G,pie:'auto',niebla:0.06,dibujar(g,w,h){estanteria(g,w,h);}},
    // 3b · riel del techo con ganchos y lo robado colgando (bolsas, una bici, una lámpara)
    {id:'riel',par:0.55,ancho:260,y:30,alto:80,niebla:0,dibujar(g,w,h){riel(g,w,h);}},
    // 4 · tubos de luz fría en el techo (en vivo: titila uno de vez en cuando, quieto con MOVIMIENTO REDUCIDO)
    {id:'tubos',par:0.4,ancho:180,y:30,alto:20,dibujar(g,w,h){for(const x of[30,120]){P.R(g,x-1,2,34,5,C.tinta);P.R(g,x,3,32,3,C.tubo);P.R(g,x,3,32,1,'#ffffff');P.R(g,x+4,0,1,2,C.tinta);P.R(g,x+27,0,1,2,C.tinta);}},
      vivo(c2,ox,oy,c){if(EST.deshielo){c2.fillStyle=C.escarchaHi;for(let i=0;i<40;i++){const x=Math.floor(hsh(i*3.1)*VW+(red()?0:Math.sin(T/50+i)*3)),y=Math.floor((hsh(i*7.7)*G+(red()?0:T*0.3*(0.6+hsh(i)))))%Math.round(G-camY)+Math.round(camY);c2.fillRect(x,y,2,2);}}
        ESC_cada(c,ox,46,40,x=>{c2.save();c2.globalCompositeOperation='lighter';c2.imageSmoothingEnabled=true;c2.globalAlpha=0.16;c2.drawImage(ESC_glow(C.tubo),Math.round(x)-36,Math.round(oy)-20,72,52);c2.restore();});}},
    // 5 · bruma fría al pie (meseta, guía §9): misión clara, el fondo queda más claro que la capa de juego
    {id:'bruma',par:0.7,parY:1,ancho:W,y:96,alto:G-96+2,pie:'auto',niebla:0,nieblaPie:0,dibujar(g,w,h){for(let y=0;y<h;y++){const u=Math.min(1,y/22),sm=u*u*(3-2*u);g.globalAlpha=0.34*sm;g.fillStyle=C.vapor;g.fillRect(0,y,w,1);}g.globalAlpha=1;}},
  ],
  // primer plano: carámbanos en las esquinas de arriba; cajones y ganchos con bolsas en los costados (centro ≤ 4 px)
  frente:{par:1.4,parY:1.15,alfa:1,ancho:960,bordesAbajo:true,piezas:[
    {x:20,y:0,w:40,h:12,abajo:true,dibujar(g,w,h){P.R(g,0,2,22,h-2,C.frente);P.R(g,24,5,16,h-5,C.frente);P.R(g,1,1,20,1,C.frente);}},
    {x:560,y:0,w:22,h:30,arriba:true,dibujar(g,w,h){P.R(g,10,0,2,10,C.frente);P.R(g,6,10,10,2,C.frente);P.R(g,4,12,14,h-12,C.frente);}},          // gancho con bolsa
    {x:300,y:0,w:60,h:22,arriba:true,dibujar(g,w,h){P.R(g,0,0,w,3,C.frente);for(let i=2;i<w;i+=5){const l=4+Math.floor(hsh(i*1.7)*16);for(let y=3;y<3+l;y++)P.R(g,i+Math.floor((y-3)/Math.max(1,l)*1.5),y,Math.max(1,3-Math.floor((y-3)*3/l)),1,C.frente);}}}, // carámbanos
  ],
    vivo(c2,d,par,ac){const dx=camX*(1-par),bot=Math.floor(camY+VH),x0=camX-dx-20,x1=camX+VW-dx+20;c2.globalAlpha=ac;c2.fillStyle=C.frente;
      for(let k=Math.floor(x0/30);k<=x1/30;k++){if(hsh(k*2.3)<0.5)continue;const X=Math.round(k*30+dx),borde=Math.min(X-camX,camX+VW-X),h=borde>VW*0.15?2:4;c2.fillRect(X,bot-h,10,h);}
      c2.globalAlpha=1;}},
  // el piso: tramos de hielo con sus 4 estados, lugares firmes, la puerta rota con la luz cálida y la niebla del frente
  piso(c2,x0,x1){
    const bot=Math.max(H,Math.ceil(camY+VH)+2),h=H_();
    c2.fillStyle=C.hieloDk;c2.fillRect(x0,G,x1-x0,bot-G);                                  // base (debajo de todo)
    (h.tramos||[]).forEach((t,i)=>{if(t.x1<x0||t.x0>x1)return;tramo(c2,t,bot,i);});
    for(const f of h.firmes||[])if(f.x1>=x0&&f.x0<=x1)firme(c2,f,bot);
    puerta(c2,h.puerta??40,x0,x1);
    if(EST.deshielo){for(let x=Math.floor(x0/17)*17;x<x1;x+=17)if(hsh(x*0.41)<0.7){const ww=8+Math.floor(hsh(x)*14);c2.fillStyle=C.agua;c2.fillRect(x,G,ww,3);c2.fillStyle=C.aguaHi;c2.fillRect(x,G,ww,1);c2.fillStyle='#e0eef8';c2.fillRect(x+2,G,3,1);}}
    // niebla baja en el frente del deshielo (el borde del agua): se ve siempre, no es una pared
    if(h.frente>x0-40&&h.frente<x1+40){const fx=Math.round(h.frente);for(let y=0;y<18;y++){c2.globalAlpha=0.32*(1-y/18);c2.fillStyle=C.vapor;c2.fillRect(fx-40,G-y,52,1);}c2.globalAlpha=1;}
  },
  luces(lv){const p=(lv.hielo&&lv.hielo.puerta)??40;return[{x:p+14,y:G-50,r:90,col:C.calida,fuerza:0.7,tipo:'fuego'}];},
  caja(c,d){return ESC_H.caja(c,d);},
};
// la puerta rota: marco arrancado en la pared y la luz cálida que entra en diagonal en escalones y pinta el piso cercano
function puerta(c2,px,x0,x1){
  if(px+160<x0||px-40>x1)return;const top=G-74,w=36;
  c2.fillStyle=C.tinta;c2.fillRect(px-7,top-7,w+14,G-top+7);
  // afuera: cielo de tarde cálido y un pedazo de calle con casas bajas (el brillo fuerte solo en el hueco)
  const cielo=['#f0a868','#f4b878','#f8c890','#fcd8a8','#ffe4bc'];for(let i=0;i<5;i++){c2.fillStyle=cielo[i];c2.fillRect(px,top+i*8,w,8);}
  c2.fillStyle='#fff0d0';c2.fillRect(px+22,top+30,6,4);
  c2.fillStyle='#c88a60';c2.fillRect(px,top+40,14,G-top-52);c2.fillRect(px+18,top+34,18,G-top-46);   // casas de enfrente
  c2.fillStyle='#e8b070';c2.fillRect(px+3,top+46,3,3);c2.fillRect(px+24,top+40,3,3);c2.fillRect(px+30,top+48,3,3);
  c2.fillStyle='#a87a58';c2.fillRect(px,G-12,w,12);c2.fillStyle='#d8a070';c2.fillRect(px,G-12,w,1);  // la vereda
  // marco arrancado: hoja que falta arriba a la derecha, bordes rotos con tinta
  c2.fillStyle=C.estanteDk;c2.fillRect(px-6,top-6,6,G-top+6);c2.fillRect(px+w,top+12,6,G-top-12);c2.fillRect(px-6,top-6,24,6);
  c2.fillStyle=C.estanteHi;c2.fillRect(px-6,top-6,24,1);c2.fillRect(px-6,top-6,1,G-top+6);
  c2.fillStyle=C.tinta;for(let i=0;i<5;i++)c2.fillRect(px+18+i*3,top-6+i,3,1);for(let i=0;i<4;i++)c2.fillRect(px+w+1,top+8+i*1,5-i,1);
  c2.fillStyle=C.estanteDk;c2.fillRect(px+w+6,G-6,14,6);c2.fillStyle=C.tinta;c2.fillRect(px+w+6,G-7,14,1);   // un pedazo de la hoja, en el piso
  // el haz cálido entra en diagonal y se apaga en 3 escalones
  c2.save();c2.globalCompositeOperation='lighter';c2.fillStyle=C.calida;
  for(const[a,dx,ww,yy,hh]of[[0.2,0,w+18,top+18,G-top-18],[0.12,w+18,30,top+40,G-top-40],[0.06,w+48,34,top+58,G-top-58]]){c2.globalAlpha=a;c2.fillRect(px+dx,yy,ww,hh);}
  c2.globalAlpha=0.16;c2.fillRect(px+w,G,82,4);c2.restore();c2.globalAlpha=1;
}
// el final: "se descongela todo" (ambiente deshielo + charcos + escarcha cayendo). ESC_frigoDeshielo(false) vuelve al normal.
window.ESC_frigoDeshielo=on=>{EST.deshielo=!!on;if(typeof ESC_ambiente==='function')ESC_ambiente(on?def.ambientes.deshielo:null);};
return ESC_registrar(LV,def);
}
// se registra solo si el nivel ya existe (lo arma Mecánicas / Código con theme:'frigorifico')
if(typeof LEVELS!=='undefined'){const lv=LEVELS.find(l=>l&&l.theme==='frigorifico');if(lv)ESC_frigorifico(lv);}
