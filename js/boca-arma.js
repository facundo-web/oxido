'use strict';
// Óxido · De dónde sale la bala: la boca del arma, del mismo dibujo que la sostiene · Mecánicas
// Va DESPUÉS de sprites.js, armas.js y jugador.js (usa rigPose y playerSet). Prefijo BOCA_. No dibuja nada.
//
// Para qué: el rediseño de los héroes de M1 lleva el arma a la altura del pecho, con las dos manos y con brazos por
// dirección (Dirección de Arte, 14 dic). La bala tiene que nacer en la punta del caño que se ve, en cada dirección y
// en cada cuadro, sin tocar la caja de golpe del héroe ni el ritmo de tiro.
//
// Una sola cuenta para el dibujo y para el disparo:
//   mano  = dónde se agarra el arma (el eje sobre el que gira), marcado por Personajes en el set del héroe
//   boca  = mano + dirección × largo del caño de esa arma
// drawPlayer (jugador.js) pone el arma en BOCA_pivote; fire (armas.js) larga la bala, el fogonazo y la estela desde
// BOCA_salida. Si el set no trae marcas, todo da EXACTAMENTE lo de hoy (mano a 2 px adelante del centro y 9,5 abajo).
//
// Lo que marca Personajes en el set (build / DOB_build), en unidades de MUNDO, mirando a la derecha:
//   set.mano = { f:{x,y}, up:{x,y}, down:{x,y}, crouch:{x,y} }
//     x: cuánto adelante del centro del cuerpo (p.x+4) está la mano; y: cuánto abajo de p.y (sin set.dy: se suma solo).
//     Cada valor puede ser una función (pose) → {x,y} si en algún cuadro de las piernas la mano se corre distinto
//     que el torso (pose = la de rigPose: leg, ux, uy, hop).
//   set.boca = { pistol:7.5, heavy:12, … } (opcional): el largo desde la mano hasta el ÚLTIMO punto dibujado, tinta incluida.
//     También puede ir por dirección: set.boca.up = { pistol:6, … }.
//   set.alto = { pistol:-1, … } (opcional): cuánto queda el CENTRO del caño por encima (−) del agarre, en el dibujo del arma
//     mirando a la derecha. Gira con el arma. También por dirección: set.alto.up = { … }.
// La caja de golpe (hurtbox), la velocidad, el daño, el retroceso y la cadencia no cambian.

// largo del caño desde la mano, hoy (drawGunShape y DOB_arma miden igual: la tinta suma 1 más)
const BOCA_LARGO={pistol:8,heavy:11,shotgun:12,flame:11.5,rocket:10}; // lanzallamas: hasta la llamita piloto
const BOCA_MANO={f:{x:2,y:9.5},up:{x:2,y:9.5},down:{x:2,y:9.5},crouch:{x:2,y:12.5}}; // lo de hoy (jugador.js drawPlayer)
// por ahora rige solo en M1 con los héroes al doble (Dirección, 14 dic): las otras misiones se sienten como hoy
const BOCA_rige=()=>typeof DBL_on==='function'&&DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;

const BOCA_clave=p=>p.crouch?'crouch':(p.aim==='up'||p.aim==='down'?p.aim:'f');
const BOCA_dir=p=>p.aim==='up'?{dx:0,dy:-1}:p.aim==='down'?{dx:0,dy:1}:{dx:p.face,dy:0};

// la pose del torso, como la arma drawPlayer: gx, gy = cuánto se corre el arma con el cuerpo y el retroceso
function BOCA_pose(p){
  if(p.crouch)return{gx:-p.face*(p.rec||0)*0.35,gy:0,pose:null};
  const pose=rigPose(p);
  if(p.aim==='up'){pose.ux=p.lean;pose.uy+=Math.min(1,Math.round((p.rec||0)*0.4));}
  return{gx:pose.ux,gy:pose.uy,pose};
}
function BOCA_mano(p,set,pose){
  const k=BOCA_clave(p);let m=set&&set.mano&&set.mano[k];
  if(typeof m==='function'){try{m=m(pose||{leg:'idle',ux:0,uy:0,hop:0});}catch(e){m=null;}}
  return m&&isFinite(m.x)&&isFinite(m.y)?m:BOCA_MANO[k];
}
// el eje del arma en el mundo; gx, gy: los que ya calculó drawPlayer (si no vienen, se calculan igual que allá)
function BOCA_pivote(p,gx,gy,pose){
  const set=playerSet(p);
  if(gx===undefined){const o=BOCA_pose(p);gx=o.gx;gy=o.gy;pose=o.pose;}
  const m=BOCA_mano(p,set,pose); // (agachado: la marca ya trae los 3 px que baja el cuerpo)
  return{x:p.x+4+p.face*m.x+gx,y:p.y+m.y+gy+(p.crouch?0:set.dy||0)};
}
function BOCA_largo(set,w,k){
  const b=set&&set.boca;
  const v=b&&((b[k]&&b[k][w])||b[w]);
  return isFinite(v)?v:(BOCA_LARGO[w]||8)+1; // los largos de hoy llegan al color: +1 de tinta. Los del set ya la traen.
}
function BOCA_alto(set,w,k){
  const b=set&&set.alto;
  const v=b&&((b[k]&&b[k][w])??b[w]);
  return isFinite(v)?v:0;
}
// la punta del caño: de acá salen la bala, el fogonazo y la estela, en el borde de afuera del último punto dibujado.
function BOCA_salida(p,w){
  w=w||p.weapon;const set=playerSet(p),{gx,gy,pose}=BOCA_pose(p),k=BOCA_clave(p),d=BOCA_dir(p);
  const m=BOCA_mano(p,set,pose);
  const px=p.x+4+p.face*m.x+gx,py=p.y+m.y+gy+(p.crouch?0:set.dy||0);
  const L=BOCA_largo(set,w,k)-(p.rec||0); // el arma se corre hacia atrás con el retroceso: la boca también
  // alto: el caño por encima (−) o por debajo (+) del agarre, en el dibujo del arma mirando a la derecha. Gira con el
  // arma igual que en drawPlayer (espejo y después giro): al frente baja/sube; arriba y abajo se corre al costado.
  const a=BOCA_alto(set,w,k),th=p.aim==='up'?-Math.PI/2:p.aim==='down'?Math.PI/2:0,c=Math.round(Math.cos(th)),s=Math.round(Math.sin(th));
  return{x:px+p.face*(c*L-s*a),y:py+s*L+c*a,dx:d.dx,dy:d.dy,px,py};
}
