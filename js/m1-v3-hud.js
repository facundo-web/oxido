'use strict';
// Óxido · M1 v3: el HUD no tapa al héroe (regla de Coordinación, Dirección 15 dic). Solo con doble en M1 (Mac).
// Cuando un héroe pasa por debajo de una caja del HUD (el panel de la izquierda con su fila de bajas, el avance del
// centro, el puntaje con el avión de la derecha), esa caja baja a 35 % en ~150 ms. No se mueve de lugar.
// Margen: entra al tocar la caja y sale recién cuando el héroe se aleja MARGEN unidades, así no titila en el borde.
// Con movimiento reducido el cambio es directo. Con todo al 100 % se llama a drawHUD tal cual: nada cambia al píxel.
// Va justo después de hud.js: los halos de luz (arte-luz.js, arte-jefe.js) envuelven drawHUD después y quedan afuera.
(function(){
  if(typeof drawHUD!=='function')return;
  const BAJO=0.35,MS=150,MARGEN=6;
  const caja={izq:{a:1,on:false},centro:{a:1,on:false},der:{a:1,on:false}};
  let heroes=[],ult=0,enganche=false,off=null;
  const rige=()=>typeof DBL_on==='function'&&DBL_on()&&typeof levelIdx!=='undefined'&&levelIdx===0;
  // dónde quedó cada héroe en la pantalla (px del lienzo), tomado al dibujarlo
  const engancharJugador=()=>{if(enganche||typeof drawPlayer!=='function')return;enganche=true;
    const dp0=drawPlayer;drawPlayer=function(pp){
      try{if(rige()&&pp&&!pp.dead){const m=ctx.getTransform(),G=typeof GN!=='undefined'&&GN.paso&&GN.mat?GN.mat:null;
        const sx=x=>G?G.a*(m.a*x+m.e)+G.e:m.a*x+m.e,sy=y=>G?G.d*(m.d*y+m.f)+G.f:m.d*y+m.f;
        heroes.push([sx(pp.x-12),sy(pp.y-4),sx(pp.x+pp.w+12),sy(pp.y+pp.h)]);}}catch(e){}
      return dp0.apply(this,arguments);};};
  const toca=(h,r,m)=>h[0]<r[2]+m&&h[2]>r[0]-m&&h[1]<r[3]+m&&h[3]>r[1]-m;
  const dh0=drawHUD;
  drawHUD=function(){
    engancharJugador();
    const hs=heroes;heroes=[];
    const ahora=performance.now(),dt=Math.min(50,ult?ahora-ult:16);ult=ahora;
    if(!rige()||typeof HUD_centro==='undefined'||!HUD_centro||!(HUD_centro.yb>0)){for(const k in caja){caja[k].a=1;caja[k].on=false;}return dh0.apply(this,arguments);}
    // las cajas, en las unidades de ctx al entrar a drawHUD (HUD_centro ya viene ×HS desde el cuadro anterior)
    const HS=typeof HUD_escala==='function'?HUD_escala():1,c=HUD_centro;
    // la izquierda es el panel y, debajo, la fila de insignia, bajas y reloj (reloj.js: el reloj pasa el borde del panel)
    const hr=typeof HUD_reloj!=='undefined'&&HUD_reloj?HUD_reloj:null,rf=hr?Math.max(c.x0-3,hr.x+56*(hr.k||1)):c.x0-3;
    const R={izq:[[0,0,c.x0-3,c.yb],[0,hr?hr.y-3*(hr.k||1):c.yb,rf,c.yb]],centro:[[c.x0,0,c.x1,21*HS]],der:[[c.x1+3,0,W,28*HS]]};
    const m0=ctx.getTransform(),u=h=>[(h[0]-m0.e)/m0.a,(h[1]-m0.f)/m0.d,(h[2]-m0.e)/m0.a,(h[3]-m0.f)/m0.d];
    const hu=hs.map(u),red=typeof MOV_reducido==='function'&&MOV_reducido();
    let todo=true;
    for(const k in caja){const z=caja[k],r=R[k];
      z.on=hu.some(h=>r.some(q1=>toca(h,q1,z.on?MARGEN:0)));
      const meta=z.on?BAJO:1;
      z.a=red?meta:z.a<meta?Math.min(meta,z.a+(1-BAJO)*dt/MS):Math.max(meta,z.a-(1-BAJO)*dt/MS);
      if(z.a<1)todo=false;}
    if(todo)return dh0.apply(this,arguments);
    // el HUD se dibuja aparte y se copia: cada caja con su opacidad, el resto entero
    const cw=ctx.canvas.width,ch=ctx.canvas.height;
    if(!off||off.width!==cw||off.height!==ch){off=document.createElement('canvas');off.width=cw;off.height=ch;}
    const og=off.getContext('2d'),c0=ctx;
    og.setTransform(1,0,0,1,0,0);og.clearRect(0,0,cw,ch);og.setTransform(m0);og.imageSmoothingEnabled=c0.imageSmoothingEnabled;
    let r;ctx=og;try{r=dh0.apply(this,arguments);}finally{ctx=c0;}
    og.setTransform(1,0,0,1,0,0);
    c0.save();c0.setTransform(1,0,0,1,0,0);c0.imageSmoothingEnabled=false;
    for(const k in caja){const z=caja[k];if(z.a>=1)continue;for(const q0 of R[k]){
      const x=Math.max(0,Math.floor(q0[0]*m0.a+m0.e)),y=Math.max(0,Math.floor(q0[1]*m0.d+m0.f)),
        x2=Math.min(cw,Math.ceil(q0[2]*m0.a+m0.e)),y2=Math.min(ch,Math.ceil(q0[3]*m0.d+m0.f));
      if(x2<=x||y2<=y)continue;
      c0.globalAlpha=z.a;c0.drawImage(off,x,y,x2-x,y2-y,x,y,x2-x,y2-y);og.clearRect(x,y,x2-x,y2-y);}}
    c0.globalAlpha=1;c0.drawImage(off,0,0);c0.restore();
    return r;};
  window.M1HUD_estado=()=>({izq:+caja.izq.a.toFixed(2),centro:+caja.centro.a.toFixed(2),der:+caja.der.a.toFixed(2)});
})();
