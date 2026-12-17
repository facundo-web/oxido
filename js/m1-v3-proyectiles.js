'use strict';
// Óxido · M1 v3: la tuerca del granadero (eproj 'egren', pieles.js PI_GRAN[0]) y el obús de Don Bulón (eproj 'shell', juego.js)
// Ilustrador de personajes, entrega 56 (15 dic). Va DESPUÉS de pieles.js (su ON_STEP engancha la tuerca de hoy y este la reemplaza), doble.js y arte-doble-m1.js; rige solo con DBL_on() y en M1.
// Mismo tamaño de dibujo que hoy (la tuerca 4 × 4 unidades, el obús un disco de radio 3) y la misma caja: la zona que pega
// (b.r) no se toca. 1 unidad = 2 × 2 puntos, tinta #17141f de 2 puntos por fuera, opaco y en píxel entero (sin suavizado).
// Sin rojo nuevo y sin parpadeo nuevo. La marca de caída del obús queda como en juego.js; la chispa va entintada (entrega 60).
(function(){
  if(typeof DOBLE==='undefined'||!DOBLE||typeof DBL_on!=='function'||typeof ON_STEP==='undefined')return;
  const K='#17141f';
  const lienzo=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
    fn((x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh);},g);c._x2=true;return c;};
  const disco=(R,cx,cy,r,col)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const dx=x+0.5-cx,dy=y+0.5-cy;if(dx*dx+dy*dy<=r*r)R(x,y,1,1,col);}};

  // ---------- la tuerca: 12 × 12 puntos = 6 × 6 unidades, origen en (x − 3, y − 3). Cuerpo de 8 × 8 (los 4 × 4 de hoy) con
  // las puntas cortadas (se lee hexagonal), cara de arriba con luz, abajo en sombra y el agujero al medio.
  const TUERCA=lienzo(12,12,R=>{
    R(2,0,8,12,K);R(0,2,12,8,K);R(1,1,10,10,K);                 // tinta de 2 por fuera
    R(3,2,6,8,'#7d8794');R(2,3,8,6,'#7d8794');                  // el gris de hoy
    R(3,2,6,1,'#b4bcc8');R(2,3,1,3,'#b4bcc8');                  // luz: arriba y a la izquierda
    R(3,9,6,1,'#4e5562');R(9,6,1,3,'#4e5562');                  // sombra: abajo y a la derecha
    R(4,4,4,4,'#5c6370');R(5,5,2,2,K);                          // asiento y agujero (el centro oscuro de hoy)
  });
  const dibTuerca=b=>ctx.drawImage(TUERCA,q(b.x-3),q(b.y-3));

  // ---------- el obús: 16 × 16 puntos = 8 × 8 unidades, origen en (x − 4, y − 4). Disco de radio 6 puntos (el radio 3 de hoy)
  // con tinta hasta 8, fierro oscuro con brillo arriba a la izquierda, sombra abajo y un zuncho que lo hace obús.
  const OBUS=lienzo(16,16,R=>{
    disco(R,8,8,8,K);                                           // tinta de 2 por fuera
    disco(R,8,8,6,'#3a3c48');                                   // fierro
    disco(R,9.2,9.2,4.6,'#2a2a30');                             // sombra (el oscuro de hoy)
    disco(R,7,7,4.2,'#3a3c48');
    disco(R,6.2,6.2,2.2,'#6a6e80');R(5,5,1,1,'#a8adbc');        // brillo
    R(3,9,10,1,'#55586a');R(4,10,8,1,K);                        // zuncho
  });
  // ---------- la chispa de la mecha (entrega 60, Personajes): 10 × 10 puntos = 5 × 5 unidades, centro en (x − vx, y − vy),
  // donde estaba el círculo naranja suavizado de hoy (radio 1,5). Ahora en píxel entero y con tinta de 2 puntos (1 unidad)
  // por fuera, como el resto de la figura. Tres valores: borde quemado, naranja de hoy y núcleo claro. Sin rojo, sin parpadeo.
  // Se dibuja ANTES del obús: en vuelo queda detrás y el cuerpo la tapa donde se cruzan.
  const CHISPA=lienzo(10,10,R=>{
    disco(R,5,5,5,K);                                           // tinta de 2 por fuera
    disco(R,5,5,3.9,'#c4471b');                                 // borde quemado
    disco(R,5,5,3,'#ff7a30');                                   // el naranja de hoy
    disco(R,4.6,4.6,1.6,'#fff0c8');                             // núcleo claro (crema; #ffe08a es de J1)
  });
  const dibObus=b=>{
    if((T>>2)%2){ctx.fillStyle='rgba(255,59,48,0.8)';const lx=shellLanding(b);ctx.fillRect(lx-4,GROUND-1,8,1.5);} // aviso de caída, igual que hoy
    // chispa detrás (antes: circle naranja suavizado de radio 1,5), en la dirección (−vx, −vy); a no más de 4,5 unidades del
    // centro para que quede pegada al cuerpo en los tiros rápidos (v3: con vx y vy ≥ 3,55 quedaba un punto de fondo encerrado)
    const dv=Math.hypot(b.vx,b.vy),kc=dv>4.5?4.5/dv:1;
    ctx.drawImage(CHISPA,q(b.x-b.vx*kc-2.5),q(b.y-b.vy*kc-2.5));
    ctx.drawImage(OBUS,q(b.x-4),q(b.y-4));
  };

  ON_STEP.push(()=>{if(!DBL_on()||typeof levelIdx==='undefined'||levelIdx!==0)return;
    const g0=typeof PI_GRAN!=='undefined'?PI_GRAN[0]:null; // pieles.js engancha antes la tuerca de hoy: esa se reemplaza
    for(const b of eproj){if(b.kind==='egren'&&(!b.draw||b.draw===g0))b.draw=dibTuerca;else if(b.kind==='shell'&&!b.draw)b.draw=dibObus;}});
})();
