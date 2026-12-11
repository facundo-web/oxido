'use strict';
// Óxido · historia (Guion, notas/guion/codigo-m1.md B): los globos de los personajes en cada misión. Prefijo HIS_.
// HIS_globo(clave, op): busca TX.historia.misiones[levelIdx][clave] (textos.js) y muestra la frase del que juega arriba de
// su cabeza 2,5 s, con globo() de globos.js (hasta 2 renglones). La frase puede ser una sola o una por personaje
// ({facu, jose, lauti, tuerca}).
//   · De a dos: primero el jugador 1; 0,8 s después, el jugador 2 con SU versión.
//   · Cada clave sale una sola vez por misión. En la VUELTA 2 en adelante, solo g1 y g3.
//   · Nunca encima de un aviso de ataque (prioCartel ≥ 4) y nunca con el villano peleando: espera. op.pelea=true lo deja
//     salir igual con el villano (g3: justo después de su entrada, antes del primer ataque).
// HIS_dice(s, x, y): un globo suelto de 2 s en (x, y) del mundo (DON BULÓN al perder, CHATARRA).
const HIS={dichos:new Set(),fila:[],activos:[],sueltos:[]},HIS_DUR=150,HIS_DE_A_DOS=48,HIS_VENCE=240; // un globo que espera más de 4 s se descarta
ON_START.push(()=>{HIS.dichos.clear();HIS.fila.length=0;HIS.activos.length=0;HIS.sueltos.length=0;});
// "JOSE" → "jose"
const HIS_nombre=p=>String((CHARS[p.ci]&&CHARS[p.ci].name)||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function HIS_mision(){try{return TX.historia.misiones[levelIdx]||null;}catch(e){return null;}}
function HIS_frase(m,clave,p){const v=m&&m[clave];if(!v)return null;if(typeof v==='string')return v;return v[HIS_nombre(p)]||v.facu||null;}
function HIS_globo(clave,op){
  op=op||{};if(HIS.dichos.has(clave))return false;
  if(typeof vuelta==='number'&&vuelta>1&&clave!=='g1'&&clave!=='g3')return false;
  const m=HIS_mision();if(!m||!m[clave])return false;
  HIS.dichos.add(clave);
  const ps=players.filter(p=>!p.dead);if(op.primero)ps.sort((a,b)=>(HIS_nombre(b)===op.primero)-(HIS_nombre(a)===op.primero)); // op.primero: ese personaje habla primero (M9: LAUTI)
  ps.forEach((p,i)=>{const s=HIS_frase(m,clave,p);if(s)HIS.fila.push({p,s,t:T+i*HIS_DE_A_DOS,t0:T+i*HIS_DE_A_DOS,pelea:!!op.pelea});});
  return true;
}
function HIS_dice(s,x,y,dur,grito){if(s)HIS.sueltos.push({s,x,y,t0:T,dur:dur||120,grito:!!grito});}
const HIS_espera=f=>(banner&&banner.t>0&&banner.prio>=4)||(!f.pelea&&bossRef&&!bossRef.gone&&bossRef.isVillain&&bossRef.state==='fight');
ON_STEP.push(()=>{
  if(state!=='play')return;
  for(let i=HIS.fila.length-1;i>=0;i--){const f=HIS.fila[i];if(T<f.t)continue;
    if(T-f.t0>HIS_VENCE){HIS.fila.splice(i,1);continue;} // esperó demasiado (la pelea del villano, por ejemplo): ya no viene al caso
    if(HIS_espera(f)){f.t=T+10;continue;}HIS.fila.splice(i,1);HIS.activos.push({p:f.p,s:f.s,t0:T});}
  for(let i=HIS.activos.length-1;i>=0;i--)if(T-HIS.activos[i].t0>HIS_DUR||HIS.activos[i].p.dead)HIS.activos.splice(i,1);
  for(let i=HIS.sueltos.length-1;i>=0;i--)if(T-HIS.sueltos[i].t0>HIS.sueltos[i].dur)HIS.sueltos.splice(i,1);
});
ON_DRAW.push(()=>{
  for(const a of HIS.activos){const o=a.p.ride||a.p;globo(a.s,o.x+(o.w||8)/2,o.y-2,{t:T-a.t0,dur:HIS_DUR});}
  for(const g of HIS.sueltos)globo(g.s,g.x,g.y,{t:T-g.t0,dur:g.dur,grito:g.grito});
});

// ---------- frase del primer prisionero de cada misión (codigo-m1.md G) ----------
// aliados.js la pide al liberar: la primera vez en la misión devuelve TX.historia.misiones[i].prisionero; después, la de siempre
function HIS_prisionero(siempre){if(HIS.dichos.has('prisionero'))return siempre;const m=HIS_mision();if(!m||!m.prisionero)return siempre;HIS.dichos.add('prisionero');return m.prisionero;}

// ---------- villano: frase al perder y dónde cayó (para el diente de la placa) · codigo-m1.md H e I ----------
let HIS_villano=null,HIS_vivo=null; // HIS_vivo: el villano que ya mostró vida (entra con hp 0 mientras se llena la barra)
ON_START.push(()=>{HIS_villano=null;HIS_vivo=null;});
ON_STEP.push(()=>{
  if(state!=='play'||HIS_villano||!bossRef||!bossRef.isVillain)return;
  if(bossRef.hp>0){HIS_vivo=bossRef;return;}
  if(HIS_vivo!==bossRef)return; // todavía entrando: no cayó
  const b=bossRef,x=b.x+(b.w||20)/2;HIS_villano={x,y:b.y,t:T,sx:b.sx};
  HIS.activos.length=0;HIS.fila.length=0; // cae el villano: los globos del jugador (g3 y lo que esperaba) se van; habla él
  const m=HIS_mision(),f=m&&m.pierde;if(f)HIS_dice(f,x,b.y-4,120);
});

// ---------- M1: el camión de la banda ("¡ESO ES NUESTRO!") · codigo-m1.md D ----------
// Arranca cuando termina la gracia de entrada (T 90), nunca durante la intro. El camión (ESC_M1.camion, en la capa de
// chatarra: x en pantalla = x - camX·0,7) entra por la izquierda y sale por la derecha en ~8 s; si el jugador sigue de largo,
// va 3 veces más rápido. No frena nada.
const HIS_M1={on:false,hecho:false,t:0,x0:0,etq:false};
ON_START.push(()=>{HIS_M1.on=false;HIS_M1.hecho=false;HIS_M1.t=0;HIS_M1.etq=false;
  if(levelIdx===0&&typeof ESC_M1!=='undefined')ESC_M1.camion=null;}); // hasta que arranca el momento, no se ve
function HIS_bocina(){try{tone('square',330,330,0.11,0.035);later(150,()=>tone('square',262,262,0.16,0.035));}catch(e){}}
ON_STEP.push(()=>{
  if(levelIdx!==0||state!=='play'||typeof ESC_M1==='undefined')return;
  if(typeof IN_activa==='function'&&IN_activa())return;
  const M=HIS_M1,par=0.7;
  // arranca ya a la derecha del portón (Guion: a los 2–3 s, brillo y globo con el camión a la vista, no detrás del cartel)
  if(!M.on&&!M.hecho&&T>=90){M.on=true;M.t=0;M.x0=P?P.x:0;ESC_M1.camion={x:camX*par+130,brillo:0,tasador:true};HIS_bocina();}
  if(!M.on)return;
  const k=ESC_M1.camion;if(!k){M.on=false;M.hecho=true;return;}
  M.t++;const apura=P&&P.x-M.x0>VW/2?3:1;
  k.x+=(VW+40-130)/440*apura+(camX-(M.cx??camX))*par;M.cx=camX; // avanza en pantalla aunque la cámara se mueva (sale a los ~8 s)
  if(M.t>=120)k.brillo=0.75+0.25*Math.sin(M.t/8);
  if(M.t===180||(apura>1&&M.t>60&&!HIS.dichos.has('g1')))HIS_globo('g1');
  // la etiqueta se le cae a la banda: sale a la altura del camión, del lado del jugador, y cae cerca de él
  if(!M.etq&&M.t>=300&&typeof TAS_soltarEtiqueta==='function'&&P){M.etq=true;const cx=camX+(k.x-camX*par)+18;TAS_soltarEtiqueta(clamp(cx,P.x-30,P.x+50),GROUND-44);}
  if(k.x-camX*par>VW+40){ESC_M1.camion=null;M.on=false;M.hecho=true;}
});

// el brillo dorado bajo la lona, fuerte y que late, para que se note desde lejos (Guion): halo sumando luz (arte-luz.js)
ON_DRAW.push(()=>{
  if(levelIdx!==0||typeof ESC_M1==='undefined'||!ESC_M1.camion||typeof LUZ_halo!=='function')return;const k=ESC_M1.camion;if(!(k.brillo>0.02))return;
  const x=camX+(k.x-camX*0.7)+18;LUZ_halo(x,GROUND-30,28,'#f0a830',Math.min(1,0.85*k.brillo));LUZ_halo(x,GROUND-29,10,'#ffc860',0.5*k.brillo); // dorado, no blanco (que no parezca un faro: Guion)
});
// ---------- M1: g2 al subirse a CHATARRA (no si lo rompen) · codigo-m1.md E ----------
ON_STEP.push(()=>{
  if(levelIdx!==0||state!=='play')return;
  for(const m of mechs)if(m.HI_suelto&&!m.HIS_visto){m.HIS_visto=true;if(m.ride&&!(m.dying>0)&&m.armor>0)HIS_globo('g2');}
});

// ---------- M1: g3 al terminar la entrada de DON BULÓN · codigo-m1.md F ----------
ON_STEP.push(()=>{
  if(state!=='play'||!bossRef||!bossRef.isVillain||HIS.dichos.has('g3')||HIS_villano)return; // ya cayó: g3 no viene al caso
  const e=typeof JE!=='undefined'&&JE.e;
  if(e&&e.b===bossRef&&e.t===1&&levelIdx===0&&mechs.some(m=>m.ride)){try{tone('square',140,110,0.3,0.04);}catch(er){}} // pitido grave de CHATARRA
  if(e&&e.b===bossRef&&e.t>=(typeof JE_DUR==='number'?JE_DUR:120))HIS_globo('g3',{pelea:true});
});

// ---------- M1: DON BULÓN chico y sentado, a la derecha de donde cayó (se achica, no se arrastra) · H e I ----------
const HIS_BULON={choque:0,hecho:false};
ON_START.push(()=>{HIS_BULON.choque=0;HIS_BULON.hecho=false;});
ON_DRAW.push(()=>{
  if(levelIdx!==0||!HIS_villano||T-HIS_villano.t<50||typeof HI_bulonChico!=='function')return;
  const x=HIS_villano.x+24;
  // CHATARRA entero: al pasar al lado de su papá, chocan las cabezas (dos pitidos y un ♥)
  if(!HIS_BULON.hecho&&mechs.some(m=>!(m.dying>0)&&m.armor>0&&Math.abs(m.x+(m.w||22)/2-x)<26)){HIS_BULON.hecho=true;HIS_BULON.choque=60;
    HIS_dice('♥',x,GROUND-30,70);try{tone('square',520,520,0.06,0.03);later(120,()=>tone('square',620,620,0.06,0.03));}catch(e){}}
  if(HIS_BULON.choque>0)HIS_BULON.choque--;
  HI_bulonChico(x,GROUND,{pose:HIS_BULON.choque>0?'choque':'sentado',cara:-1});
});

// ---------- placa de misión cumplida: el diente vuela al engranaje · codigo-m1.md I ----------
// El engranaje (HI_engranajeDibujar, arte-historia.js) va a la derecha del título con n = misión dientes; el último llega
// volando desde donde cayó el villano y hace ¡CLIC!.
const HIS_GEAR={x:262,y:44},HIS_VUELO=36,HIS_SALE=24;
// EL FRIGORÍFICO (nivel-hielo.md): sin diente; el hueco que sigue vacío titila suave y a OLIVER (ya sentado al lado
// del engranaje) a los ~1,5 s le sale un '?' chiquito.
function HIS_placaHueco(t){
  const g=HIS_GEAR,n=MIS_num(levelIdx-1);
  if(typeof HI_dientePos==='function'&&n<10){const[tx,ty]=HI_dientePos(n),X=Math.round(g.x)-12+tx,Y=Math.round(g.y)-12+ty;
    if(((t>>4)&1)&&!(typeof HI_red==='function'&&HI_red())){ctx.fillStyle='rgba(255,240,176,0.55)';ctx.fillRect(X-1,Y-1,3,1);ctx.fillRect(X-1,Y+1,3,1);ctx.fillRect(X-1,Y,1,1);ctx.fillRect(X+1,Y,1,1);}}
  if(t>=90)pxTxt('?',g.x+22,g.y-6+((t>>5)&1),'#fff8e0','center'); // sobre OLIVER, que en esta placa se sienta a la derecha (oliver.js)
}
ON_HUD.push(()=>{
  if(state!=='play'||typeof MC==='undefined'||!MC||!MC.ganada||typeof HI_engranajeDibujar!=='function')return;
  const n=typeof MIS_num==='function'?MIS_num(levelIdx):levelIdx+1,t=MC.t,llega=HIS_SALE+HIS_VUELO;
  if(!n){HI_engranajeDibujar(HIS_GEAR.x,HIS_GEAR.y,MIS_num(levelIdx-1),-1);HIS_placaHueco(t);return;} // EL FRIGORÍFICO no da diente: la placa queda como estaba
  HI_engranajeDibujar(HIS_GEAR.x,HIS_GEAR.y,t>=llega?n:n-1,t>=llega?t-llega:-1);
  if(t===llega){try{tone('square',1800,1300,0.03,0.04);}catch(e){}}
  if(t>=HIS_SALE&&t<llega&&typeof HI_dienteDibujar==='function'){
    const k=(t-HIS_SALE)/HIS_VUELO,e=k*k*(3-2*k),v=HIS_villano;
    const x0=v?HX(v.x):W/2,y0=v?HY(v.y):HC/2;
    HI_dienteDibujar(Math.round(x0+(HIS_GEAR.x-x0)*e)-2,Math.round(y0+(HIS_GEAR.y-y0)*e-Math.sin(Math.PI*k)*30)-2);}
});

// ================== reglas de M2 en adelante (codigo-m2.md) ==================
// g2: la primera vez que alguien sube al vehículo de la misión (en M1 era al soltar a CHATARRA). g3, el primer prisionero,
// la frase al perder y el diente de la placa ya valen para todas (arriba).
ON_STEP.push(()=>{
  if(levelIdx<1||state!=='play'||HIS.dichos.has('g2'))return;
  if(players.some(p=>!p.dead&&p.ride&&!(p.ride.dying>0)))HIS_globo('g2');
});
// caminata: el villano chico se dibuja a la derecha de donde cayó (cada misión pone el suyo en HIS_CAMINATA[i])
const HIS_CAMINATA={};
// EL FRIGORÍFICO: DON ESCARCHA descongelado y sin motor, goteando, estornuda cada tanto (Guion; arte de Personajes).
// Su índice recién se sabe después de orden-misiones.js: se engancha al arrancar.
function HIS_caminataFrigo(x,t){if(typeof FRI_escarcha!=='function')return;const c=t%150,est=c>=90&&c<136;
  FRI_escarcha(x,GROUND,{fase:3,sinMotor:true,pose:est?'estornudo':'quieto',cuadro:est?(c>=120?1:0):(t>>4)%2,cara:-1,t});}
ON_START.push(()=>{if(typeof MIS!=='undefined'&&MIS.frigo>=0)HIS_CAMINATA[MIS.frigo]=HIS_caminataFrigo;});
ON_DRAW.push(()=>{const f=HIS_CAMINATA[levelIdx];if(f&&HIS_villano&&T-HIS_villano.t>=50)try{f(HIS_villano.x+24,T-HIS_villano.t-50);}catch(e){}});

// ================== M2: LA BARCAZA (codigo-m2.md D) ==================
// La barcaza (ESC_M2.barcaza, capa del agua, x en pantalla = x - camX·0,6): sube el cajón, lo baja a la cubierta, globo g1,
// una sola nota larga de bocina con humo, y se va al horizonte (se corre y se aclara en la bruma, sin escalar). Al doble si
// seguís de largo.
const HIS_M2={on:false,hecho:false,t:0,x0:0,b0:0};
ON_START.push(()=>{HIS_M2.on=false;HIS_M2.hecho=false;HIS_M2.t=0;
  if(levelIdx===1&&typeof ESC_M2!=='undefined')ESC_M2.barcaza={x:150,cajonY:-1,humo:0,se_va:0};});
if(typeof barcaza==='function'){const HIS_barcaza0=barcaza;barcaza=function(c2,x,y,b){ // se aclara al irse
  if(!b||!(b.se_va>0))return HIS_barcaza0.apply(this,arguments);
  const a=c2.globalAlpha;c2.globalAlpha=a*Math.max(0,1-b.se_va*0.9);try{return HIS_barcaza0.apply(this,arguments);}finally{c2.globalAlpha=a;}};}
ON_STEP.push(()=>{
  if(levelIdx!==1||state!=='play'||typeof ESC_M2==='undefined')return;
  const M=HIS_M2,b=ESC_M2.barcaza;
  if(!M.on&&!M.hecho&&T>=90&&b){M.on=true;M.t=0;M.x0=P?P.x:0;M.b0=b.x;b.cajonY=14;}
  if(!M.on)return;if(!b){M.on=false;M.hecho=true;return;}
  M.t+=P&&P.x-M.x0>VW/2?2:1;const t=M.t;
  if(t<120)b.cajonY=Math.max(0,Math.round(14-14*t/110));          // 0–2 s: la grúa sube el cajón (colgando)
  else b.cajonY=-1;                                               // 2 s: a la cubierta
  if(t>=180&&!HIS.dichos.has('g1'))HIS_globo('g1');               // 3 s
  if(t>=240&&!M.bocina){M.bocina=true;try{tone('sawtooth',98,92,1.1,0.035);}catch(e){}} // 4 s: UNA nota larga y grave
  if(t>=240)b.humo=Math.min(1,(t-240)/30);
  if(t>=240){b.se_va=Math.min(1,(t-240)/240);b.x=M.b0+b.se_va*70;} // 4–8 s: se va
  if(b.se_va>=1){ESC_M2.barcaza=null;M.on=false;M.hecho=true;M.bocina=false;}
});

// la luz dorada del cajón (mismo halo que el camión de M1, más chico): x en pantalla = x - camX·0,6 (capa del agua)
ON_DRAW.push(()=>{
  if(levelIdx!==1||typeof ESC_M2==='undefined'||!ESC_M2.barcaza||typeof LUZ_halo!=='function')return;const b=ESC_M2.barcaza;
  const sx=b.x-camX*0.6,x=camX+sx+(b.cajonY>=0?29:25),y=b.cajonY>=0?GROUND-26+b.cajonY+4:GROUND-17,a=Math.max(0,1-(b.se_va||0))*(0.55+0.15*Math.sin(T/9));
  LUZ_halo(x,y,14,'#f0a830',a);
});
// ================== M2: caminata (codigo-m2.md I) ==================
// SARGENTO CENIZA sentado en una bita, tosiendo anillos de humo; una gaviota mecánica cruza bajito y se lleva la máscara.
HIS_CAMINATA[1]=(x,t)=>{
  if(typeof CAM_ceniza!=='function')return;
  const gx=x-60+t*1.2,lleva=gx>=x-2; // la gaviota (dibujo de reserva) cruza de izquierda a derecha
  CAM_ceniza(x,GROUND,{mascara:!lleva,cara:-1});
  if(t%70===20&&typeof CAM_toser==='function')CAM_toser(x-2,GROUND-22,2+((t/70|0)%2));
  if(gx<x+VW){const gy=Math.round(GROUND-30-(lleva?Math.min(30,(gx-x)*0.4):0));
    if(typeof CAM_gaviota==='function')CAM_gaviota(gx+4,gy+1,{mascara:lleva,cara:1});} // la gaviota mecánica de M2 (Personajes)
};

// ================== M3: ALGO CRECE (codigo-m3.md D) ==================
// Al llegar a la barcaza hundida (x ≈ 900): burbujas en el barro, una dorada con ¡PLOP!, g1, la punta de la enredadera crece
// por el piso ~120 px hacia la derecha y se recoge con un "ñam" lejano. Si llega la arena del jefe chico, se recoge al toque.
const HIS_M3={on:false,hecho:false,t:0,punta:0,x:1030,vx:1032}; // x: burbujas (x−50); vx: donde arranca la enredadera, pasando el cajón (1010–1026) y el barro
ON_START.push(()=>{HIS_M3.on=false;HIS_M3.hecho=false;HIS_M3.t=0;HIS_M3.punta=0;});
ON_STEP.push(()=>{
  if(levelIdx!==2||state!=='play')return;const M=HIS_M3;
  if(!M.on&&!M.hecho&&P&&P.x>=900&&!lock){M.on=true;M.t=0;}
  if(!M.on)return;
  if(lock||(bossRef&&!bossRef.gone)){M.punta=0;M.on=false;M.hecho=true;return;} // nunca con un jefe en pantalla
  M.t++;const t=M.t;
  if(t===60)try{tone('sine',520,160,0.12,0.05);}catch(e){}                 // ¡PLOP!
  if(t===120)HIS_globo('g1');
  if(t>=180&&t<300)M.punta=Math.round(120*(t-180)/120);                  // 3–5 s: crece
  if(t===360)try{tone('sawtooth',70,55,0.35,0.04);}catch(e){}              // 6 s: "ñam" lejano
  if(t>=360)M.punta=Math.max(0,M.punta-6);
  if(t>=420){M.on=false;M.hecho=true;M.punta=0;}
});
ON_DRAW.push(()=>{
  if(levelIdx!==2||!HIS_M3.on)return;const M=HIS_M3,t=M.t,bx=M.x-50,g=GROUND;
  // burbujas en el barro (0–2 s) y la dorada (1 s)
  if(t<150)for(let i=0;i<4;i++){const a=((t+i*17)%50)/50,x=bx+i*9,y=Math.round(g-1-a*10);if(a<0.9){ctx.fillStyle='#17141f';ctx.fillRect(x-1,y-1,3,3);ctx.fillStyle='#8aa070';ctx.fillRect(x,y,1,1);}}
  if(t>=40&&t<70){const a=(t-40)/30,y=Math.round(g-2-a*14);ctx.fillStyle='#17141f';ctx.fillRect(bx+14,y-1,5,5);ctx.fillStyle='#ffd070';ctx.fillRect(bx+15,y,3,3);}
  if(t>=70&&t<78){ctx.fillStyle='#fff0b0';for(const[dx,dy]of[[-3,0],[3,0],[0,-3],[0,3]])ctx.fillRect(bx+16+dx,g-18+dy,1,1);}
  // la punta de la enredadera, con hojitas cada 9 px y una chispita dorada en la punta
  // (Guion: 2 px de alto, verde de hoja y no de borde de piso; arranca a la derecha del cajón y del barro, no detrás;
  // la punta con un brillo dorado chico que late, como si siguiera la luz)
  const largo=Math.min(M.punta,Math.floor(camX+VW-12-M.vx)); // la punta nunca se va de la pantalla: crece a medida que avanzás
  if(largo>0){const x0=M.vx;
    for(let i=0;i<largo;i++){const x=x0+i,y=g-2+Math.round(Math.sin(x/11)*0.6);ctx.fillStyle='#17141f';ctx.fillRect(x,y-1,1,4);
      ctx.fillStyle='#4e8a3a';ctx.fillRect(x,y,1,2);if(i%9===4){ctx.fillStyle='#8ac060';ctx.fillRect(x,y-1,1,1);ctx.fillRect(x+1,y-2,1,1);ctx.fillRect(x+2,y-3,1,1);}}
    const px=x0+largo,py=g-2+Math.round(Math.sin(px/11)*0.6),k=0.5+0.5*Math.sin(t/6);
    if(typeof LUZ_halo==='function')LUZ_halo(px+1,py+1,6,'#ffd070',0.35+0.3*k);
    ctx.fillStyle='#17141f';ctx.fillRect(px-1,py-1,4,4);ctx.fillStyle=k>0.5?'#fff0b0':'#ffd070';ctx.fillRect(px,py,2,2);}
});

// ================== M3: caminata (codigo-m3.md I) ==================
// MADRE YUYO queda como la maceta de medio bidón donde cayó; si está el gato, la huele y la planta suelta una hoja (estornudo).
// La etiqueta de 3 dibujitos se ve 1 s, grande, en un recuadro con borde de luz arriba a la derecha (nada de cómic).
function HIS_maceta(x,g){const R=(a,b,c,d,col)=>{ctx.fillStyle=col;ctx.fillRect(x+a,g-18+b,c,d);};
  R(1,9,12,9,'#17141f');R(2,10,10,7,'#4a5a3a');R(2,10,10,1,'#6a7a4a');R(2,13,10,1,'#405033');
  R(6,2,1,8,'#3e6a3e');R(3,4,3,2,'#6a9a4a');R(7,1,4,2,'#6a9a4a');R(4,6,3,1,'#3e6a3e');R(10,4,1,1,'#ffd070');}
let HIS_M3gato=false;ON_START.push(()=>{HIS_M3gato=false;});
HIS_CAMINATA[2]=(x,t)=>{
  const mx=Math.round(x-30);HIS_maceta(mx,GROUND);
  if(!HIS_M3gato&&typeof gato!=='undefined'&&gato&&Math.abs((gato.x||0)-mx)<24){HIS_M3gato=true;
    parts.push({k:'p',x:mx+8,y:GROUND-16,vx:0.3,vy:-0.4,g:0.04,life:80,maxl:80,size:2,col:'#6a9a4a'});try{tone('square',900,500,0.06,0.025);}catch(e){}}
};
function HIS_etiqueta3(x,y,k){const R=(a,b,c,d,col)=>{ctx.fillStyle=col;ctx.fillRect(x+a*k,y+b*k,c*k,d*k);};
  R(0,0,15,8,'#17141f');R(1,1,13,6,'#e8d8b0');R(2,4,1,1,'#17141f');R(3,3,1,2,'#17141f');R(4,4,1,1,'#17141f'); // pirámide
  R(6,2,2,3,'#17141f');R(5,5,4,1,'#a03a2a');                                                            // luna tachada
  R(10,2,3,3,'#17141f');R(11,3,1,1,'#7ad0ff');}                                                         // pantalla
ON_HUD.push(()=>{
  if(levelIdx!==2||state!=='play'||typeof MC==='undefined'||!MC||!MC.ganada)return;const t=MC.t;if(t<100||t>160)return;
  const k=3,w=15*k+6,h=8*k+6,x=W-w-8,y=58;ctx.globalAlpha=Math.min(1,(t-100)/6,(160-t)/6);
  ctx.fillStyle='rgba(12,9,18,0.82)';ctx.fillRect(x,y,w,h);ctx.fillStyle='#ffd58a';ctx.fillRect(x,y,w,1);ctx.fillRect(x,y,1,h);ctx.fillRect(x+w-1,y,1,h);ctx.fillRect(x,y+h-1,w,1);
  HIS_etiqueta3(x+3,y+3,k);ctx.globalAlpha=1;
});

// ================== M4: ALGO LOS ASUSTÓ (codigo-m4.md D) ==================
// Cerca de la tumba (x ≈ 1400, sin jefe en pantalla; si hay enemigos espera hasta 3 s): tres de la banda salen corriendo
// hacia la izquierda (decorado: no son enemigos), arena dorada que sube SIN forma, g1, el grito "¡MÍO!" desde adentro y la
// arena tapa la entrada (solo dibujo). Si el jugador entra a la tumba, termina en ese cuadro.
const HIS_M4={on:false,hecho:false,t:0,esp:0,x:1480,tapada:false};
ON_START.push(()=>{Object.assign(HIS_M4,{on:false,hecho:false,t:0,esp:0,tapada:false,solto:false});});
ON_STEP.push(()=>{
  if(levelIdx!==3||state!=='play')return;const M=HIS_M4;
  if(!M.on&&!M.hecho&&P&&P.x>=1400&&!lock&&!(bossRef&&!bossRef.gone)&&!(banner&&banner.t>0)){ // espera a que se vaya el aviso de arriba (Guion)
    const hay=enemies.some(e=>!e.gone&&!e.dying&&e.x+e.w>camX&&e.x<camX+VW);if(hay&&M.esp++<180)return;M.on=true;M.t=0;}
  if(!M.on)return;
  if(P&&P.x>=M.x+8){M.on=false;M.hecho=true;return;} // entró a la tumba: termina acá
  M.t++;const t=M.t;
  if(t===180)HIS_globo('g1');
  if(t===240){const m=HIS_mision();HIS_dice(m&&m.grito||'¡MÍO!',M.x+12,GROUND-22,90,true);try{tone('sawtooth',160,120,0.25,0.04);}catch(e){}}
  if(t>=360){M.on=false;M.hecho=true;M.tapada=true;}
});
function HIS_corredor(x,y,f){ // uno de la banda, vestido de nómada, corriendo a la izquierda (dibujo simple de reserva)
  x=Math.round(x);y=Math.round(y);const R=(a,b,c,d,col)=>{ctx.fillStyle=col;ctx.fillRect(x+a,y+b,c,d);};
  R(1,-1,8,19,'#17141f');R(2,0,6,6,'#d8c090');R(3,2,2,1,'#17141f');R(2,6,6,6,'#a88a5a');R(2,12,2,5,'#6a5a3a');R(6,12,2,5,'#6a5a3a');
  if(f)R(0,13,2,2,'#6a5a3a');else R(8,13,2,2,'#6a5a3a');}
ON_DRAW.push(()=>{
  if(levelIdx!==3)return;const M=HIS_M4,g=GROUND;
  if(M.on){const t=M.t;
    // huyen en desorden, no desfilan (Guion): salen de a uno cada 0,4–0,6 s, a velocidades distintas, y el del medio tropieza
    for(const[i,sale,vel]of[[0,0,2.4],[1,26,2.1],[2,62,1.6]]){const tt=t-sale;if(tt<0)continue;
      const trop=i===1&&tt>=20&&tt<32,x=M.x+6-Math.max(0,tt*vel-(i===1&&tt>=20?Math.min(12,tt-20)*vel:0)),y=g-(i===2?Math.round(Math.max(0,Math.sin(Math.min(Math.PI,tt/14))*6)):0)+(trop?1:0);
      if(x>camX-20){if(typeof CAM_corredor==='function')CAM_corredor(x+4,y,{t:trop?0:tt,i,cara:-1});else HIS_corredor(x,y-18,((T>>2)+i)%2);}} // el nómada de M4 (Personajes); el 3.º salta al salir
    if(t===10&&!M.solto){M.solto=true;if(typeof CAM_soltarPala==='function')CAM_soltarPala(M.x+4,GROUND-14,-1.1);if(typeof TAS_soltarEtiqueta==='function')TAS_soltarEtiqueta(M.x+8,GROUND-16);} // la pala y la etiqueta que sueltan
    if(t>=120&&t<330){for(let i=0;i<3;i++)parts.push({k:'p',x:M.x+3+Math.random()*20,y:g-2,vx:(Math.random()-0.5)*0.4,vy:-1-Math.random()*1.4,g:0.004,life:64,maxl:64,size:Math.random()<0.5?2:1,col:Math.random()<0.6?'#fff4c0':'#ffd060'});
      // contra el desierto naranja las partículas solas no se leían (Guion): un brillo dorado que late en la entrada, sumando luz
      if(typeof LUZ_halo==='function'){const k=Math.min(1,(t-120)/30,(330-t)/30);LUZ_halo(M.x+13,g-10,26,'#ffd060',k*(0.7+0.2*Math.sin(t/7)));}}} // se lee: algo dorado sale de la tumba (sin formar nada)
  if(M.tapada||(M.on&&M.t>=300)){const a=M.tapada?0.4:0.4*(M.t-300)/60;ctx.fillStyle=`rgba(40,26,12,${a.toFixed(2)})`;ctx.fillRect(M.x,g-26,26,26);}
});

// ================== M4: caminata (codigo-m4.md I) ==================
// REY POLVO vuelve a dormir: flota despacio hasta su sarcófago y la tapa se cierra sola, con un golpe suave.
HIS_CAMINATA[3]=(x,t)=>{
  if(typeof CAM_rey!=='function'||typeof CAM_sarcofago!=='function'||!HIS_villano)return;
  const sx=HIS_villano.sx??(x+20),dx=sx+13,dy=GROUND-30,x0=x-24,y0=HIS_villano.y+10,k=Math.min(1,t/120),e=k*k*(3-2*k);
  const cuadro=t<120?0:t<128?1:2;if(t===128)try{tone('sine',90,60,0.2,0.05);}catch(er){}
  CAM_sarcofago(sx,GROUND,cuadro);
  if(t<124)CAM_rey(x0+(dx-x0)*e,y0+(dy-y0)*e+Math.sin(t/10)*1.5,{cara:dx>x0?1:-1});
};

// ================== M5: LA CIUDAD SE PRENDE (codigo-m5.md D) ==================
// En la calle (x 1400–1900, sin arena), las ventanas se prenden con una vela SOLO DETRÁS del jugador, una cada 0,6 s
// (ESC_M5.prenderPantalla con una franja chica que va quedando atrás). g1 a los 3 s; a los 7 s, si está el gato, maúlla otro
// gato a lo lejos. Si seguís de largo, a los 3 s se prenden todas las de atrás y termina. El reflector no se toca.
const HIS_M5={on:false,hecho:false,t:0,x0:0};
ON_START.push(()=>{HIS_M5.on=false;HIS_M5.hecho=false;HIS_M5.t=0;HIS_M5.todas=false;});
ON_STEP.push(()=>{
  if(levelIdx!==4||state!=='play'||typeof ESC_M5==='undefined'||typeof ESC_M5.prenderPantalla!=='function')return;const M=HIS_M5;
  if(!M.on&&!M.hecho&&P&&P.x>=1400&&P.x<=1900&&!lock&&!(bossRef&&!bossRef.gone)&&!(banner&&banner.t>0)){M.on=true;M.t=0;M.x0=P.x;}
  if(!M.on)return;M.t++;const t=M.t,ps=P.x-camX; // dónde está el jugador en la pantalla
  if(t%36===1&&t<=360&&ps>30)ESC_M5.prenderPantalla(Math.max(0,ps-60),ps-20);
  if(t===180){HIS_globo('g1');if(P.x-M.x0>VW/2){ESC_M5.prenderPantalla(0,Math.max(0,ps-20));M.on=false;M.hecho=true;}}
  if(t===420&&typeof gato!=='undefined'&&gato)try{tone('triangle',1300,900,0.18,0.02);}catch(e){}
  if(t>=480){M.on=false;M.hecho=true;}
});

// ================== M6: LA LISTA (codigo-m6.md D) ==================
// Al acercarse a la pantalla gigante (x ≈ 1750, sin arena ni jefe, esperando los avisos de arriba): la pantalla muestra la
// LISTA DE VENTAS (10 dientes con la carita de su comprador; H2_lista de arte-historia2.js), a los 5 primeros se les
// estampa una cruz con un clic, g1 a los 3 s, a los 5 s una falla y la cara de PLACA MADRE enojada 1 s, y a los 7 s se apaga.
// Si seguís de largo (la pantalla sale de cuadro), se apaga con la falla en ese momento; el globo sale igual, una vez.
const HIS_M6={on:false,hecho:false,t:0,x:1830,y:69};
ON_START.push(()=>{HIS_M6.on=false;HIS_M6.hecho=false;HIS_M6.t=0;});
ON_STEP.push(()=>{
  if(levelIdx!==5||state!=='play')return;const M=HIS_M6;
  if(!M.on&&!M.hecho&&P&&P.x>=1750&&P.x<2160&&!lock&&!(bossRef&&!bossRef.gone)&&!(banner&&banner.t>0)){M.on=true;M.t=0;}
  if(!M.on)return;M.t++;const t=M.t;
  if(t>=60&&t<=150&&(t-60)%18===0)try{tone('square',1500,1100,0.03,0.035);}catch(e){} // clic de cada cruz
  if(t===180)HIS_globo('g1');
  if(t===300||t===420)try{noise(0.12,0.05,2400);}catch(e){}
  const afuera=M.x+44<camX-10||M.x>camX+VW+10;
  if(afuera&&t<420){M.t=Math.max(t,420);if(t<180)HIS_globo('g1');}
  if(M.t>=440){M.on=false;M.hecho=true;}
});
if(typeof M6_pantalla==='function'){const p0=M6_pantalla;M6_pantalla=function(pl){p0.apply(this,arguments);
  const M=HIS_M6;if(!M.on||levelIdx!==5)return;const t=M.t,x=M.x,y=M.y;
  const cruces=t<60?0:Math.min(5,1+Math.floor((t-60)/18)),tCruz=t<60?99:(t-60)%18;
  const falla=(t>=300&&t<316)||(t>=420);
  try{if(t>=316&&t<380&&typeof H2_placaEnojada==='function')H2_placaEnojada(x,y,t);
    else if(typeof H2_lista==='function')H2_lista(x,y,{cruces,tCruz});
    else{ctx.fillStyle='#05031a';ctx.fillRect(x,y,44,20);ctx.fillStyle='#ff5ad0';for(let i=0;i<cruces;i++)ctx.fillRect(x+3+i*8,y+5,5,5);}}catch(e){}
  if(falla){ctx.fillStyle='rgba(255,90,208,0.5)';for(let i=0;i<4;i++){const yy=y+((T*7+i*5)%20);ctx.fillRect(x+Math.round(rand(-3,3)),yy,44,1);}
    if(t>=430){ctx.fillStyle=`rgba(5,3,26,${Math.min(1,(t-420)/20).toFixed(2)})`;ctx.fillRect(x,y,44,20);}}
};}

// ================== M6: caminata (codigo-m6.md I) ==================
// PLACA MADRE queda hecha una calculadora de bolsillo donde cayó; el que juega pasa, se agacha y se la guarda; mientras
// está en la mano, se ve chica en su mano un rato.
const HIS_CALC={x:0,levantada:-1,quien:null};
ON_START.push(()=>{HIS_CALC.levantada=-1;HIS_CALC.quien=null;});
HIS_CAMINATA[5]=(x,t)=>{
  const C=HIS_CALC;if(t===0){C.x=Math.round(x-10);C.levantada=-1;C.quien=null;}
  if(C.levantada<0){
    const p=players.find(q=>!q.dead&&!q.ride&&Math.abs(q.x+4-C.x)<10);
    if(p&&t>20){C.levantada=t;C.quien=p;try{tone('square',990,1320,0.08,0.03);}catch(e){}}
    else{if(typeof H2_calculadora==='function')H2_calculadora(C.x,GROUND,{modo:'piso',t});else{ctx.fillStyle='#17141f';ctx.fillRect(C.x-4,GROUND-3,9,4);ctx.fillStyle='#4a4a58';ctx.fillRect(C.x-3,GROUND-2,7,2);}
      if(typeof gato!=='undefined'&&gato&&Math.abs(gato.x-C.x)<14&&!C.olio){C.olio=1;try{tone('triangle',700,900,0.06,0.02);}catch(e){}}} // OLIVER la huele
    return;}
  const d=t-C.levantada,p=C.quien;if(!p||d>150)return;
  if(d<30)p.crouch=true; // el gesto de agacharse (0,5 s)
  else if(typeof H2_calculadora==='function')H2_calculadora(p.x+(p.face>0?9:-1),p.y+12,{modo:'mano',t});
};

// ================== M7: SE ABRE LA BODEGA (codigo-m7.md D) ==================
// Pasado el jefe chico, con una ventana del pasillo a la vista (x 1400–1900): alarma ámbar que late (nunca roja) y un temblor
// chico; por la ventana más cercana se ven cajones que caen hacia el valle, cada vez más chicos (uno brilla dorado), g1 a
// los 3 s y a los 7 s baja la persiana de chapa, que queda baja. Si seguís de largo, la persiana baja en ese momento.
// La ventana está en la capa de la pared (escenario-m7.js: paralaje 0,5, tramo de 256, ventanas en x 22 y 150, y 40–86).
const HIS_M7={on:false,hecho:false,t:0,k:0,wx:0,baja:0};
ON_START.push(()=>{Object.assign(HIS_M7,{on:false,hecho:false,t:0,baja:0});});
const HIS_M7x=()=>HIS_M7.k*256+HIS_M7.wx-camX*0.5+camX; // x del mundo de la ventana elegida (sigue a la pared)
ON_STEP.push(()=>{
  if(levelIdx!==6||state!=='play')return;const M=HIS_M7,red=typeof MOV_reducido==='function'&&MOV_reducido();
  if(!M.on&&!M.hecho&&P&&P.x>=1400&&P.x<=1900&&!lock&&!(bossRef&&!bossRef.gone)&&!(banner&&banner.t>0)){
    // la ventana más cercana al medio de la pantalla
    let mejor=1e9;for(let k=Math.floor(camX*0.5/256)-1;k<=Math.floor(camX*0.5/256)+3;k++)for(const wx of[22,150]){const sx=k*256+wx-camX*0.5,d=Math.abs(sx+41-VW*0.55);if(sx>10&&sx<VW-92&&d<mejor){mejor=d;M.k=k;M.wx=wx;}}
    if(mejor<1e9){M.on=true;M.t=0;M.baja=0;}}
  if(!M.on)return;M.t++;const t=M.t;
  if(t<120&&!red&&t%20<2)shake=Math.max(shake,1);
  if(t%40===1&&t<420)try{tone('triangle',520,440,0.2,0.02);}catch(e){}
  if(t===180)HIS_globo('g1');
  const sx=HIS_M7x()-camX;if(t<420&&(sx<-90||sx>VW+8)){M.t=420;if(t<180)HIS_globo('g1');}
  if(M.t>=420){M.baja=Math.min(3,Math.floor((M.t-420)/6));if(M.t===420)try{noise(0.3,0.05,600);}catch(e){}}
  if(M.t>=460){M.on=false;M.hecho=true;M.baja=3;}
});
ON_DRAW.push(()=>{
  if(levelIdx!==6)return;const M=HIS_M7;if(!M.on&&!(M.hecho&&M.baja>=3))return;
  const x=Math.round(HIS_M7x()),y=40,w=82,h=46;if(x+w<camX||x>camX+VW)return;
  if(M.on&&M.t>=120&&M.t<420){ // cajones que caen por el vidrio, cada vez más chicos; uno con oro
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for(let i=0;i<5;i++){const tt=M.t-120-i*28;if(tt<0)continue;const k=Math.min(1,tt/90),cx=x+14+i*14+Math.sin(tt/20+i)*2,cy=y+6+k*k*(h-8);
      const tam=k<0.35?3:k<0.7?2:1;if(typeof H2_cajon==='function')H2_cajon(cx,cy,{tam,oro:i===2&&M.t>=240});else{ctx.fillStyle='#6a4a2a';ctx.fillRect(cx,cy,tam*2,tam*2);}
      if(i===2&&M.t>=240&&typeof LUZ_halo==='function')LUZ_halo(cx+2,cy+2,4,'#f0a830',0.45);}
    ctx.restore();}
  const c=M.on?M.baja:3;if(c>0){if(typeof H2_persiana==='function')H2_persiana(x,y,w,h,c);else{ctx.fillStyle='#4a4c58';ctx.fillRect(x,y,w,Math.round(h*c/3));}}
});
ON_HUD.push(()=>{const M=HIS_M7;if(levelIdx!==6||!M.on||M.t>=420||state!=='play')return; // alarma ámbar que late
  const red=typeof MOV_reducido==='function'&&MOV_reducido(),k=red?0.5:0.5+0.5*Math.sin(M.t/8);ctx.fillStyle=`rgba(255,160,64,${(0.07*k).toFixed(3)})`;ctx.fillRect(0,0,W,HC);});

// ================== M7: caminata (codigo-m7.md I) ==================
// LA MARAÑA queda como un montón de cables quietos donde cayó; OLIVER juega con un cable suelto 1,5 s y alcanza a la familia.
HIS_CAMINATA[6]=(x,t)=>{
  if(typeof H2_marana==='function')H2_marana(x,GROUND);
  const g=typeof gato!=='undefined'?gato:null;
  if(g&&t<90&&typeof H2_oliverCable==='function'){g.oculto=true;H2_oliverCable(x+18,GROUND,{cuadro:(t>>3)%2,cara:-1});}
  else if(g&&g.oculto&&!OL.gesto){g.oculto=false;g.x=x+12;}
};

// ================== M8: LA CAJA VACÍA (codigo-m8.md D) ==================
// Al arrancar, frente al cráter: el cajón roto humea más fuerte, g1 a los 2 s, las máquinas de pastar del fondo levantan el
// cuello y miran a la derecha (3 s) y lo bajan despacio (5 s). Sin temblores, charcos ni pájaros: eso es el aviso del gigante.
const HIS_M8={on:false,hecho:false,t:0,up:0,cx:0};
ON_START.push(()=>{Object.assign(HIS_M8,{on:false,hecho:false,t:0,up:0});});
ON_STEP.push(()=>{
  if(levelIdx!==7||state!=='play'||(typeof IN!=='undefined'&&IN.activa))return;const M=HIS_M8;
  if(!M.on&&!M.hecho&&T>=90&&!(banner&&banner.t>0)){M.on=true;M.t=0;
    let cr=null;try{const d=ESC_def();cr=d&&typeof ESC_extras==='function'?ESC_extras(d).find(o=>o.k==='crater'):(d&&d.extrasNivel||[]).find(o=>o.k==='crater');}catch(e){}
    M.cx=cr?cr.x+15:P.x+50;}
  if(!M.on)return;M.t++;const t=M.t;
  if(t<120&&t%14===0)parts.push({k:'smoke',col:'150,150,160',x:M.cx+rand(-4,4),y:GROUND-14,vx:rand(-0.2,0.2),vy:rand(-0.9,-0.5),life:50,maxl:50,size:rand(2,3.5)});
  if(t===120)HIS_globo('g1');
  M.up=t<180?0:t<210?(t-180)/30:t<300?1:t<360?1-(t-300)/60:0; // levantan el cuello a los 3 s y lo bajan despacio
  if(P.x>M.cx+VW*0.6&&t<300)M.up=0; // seguiste de largo: ya bajaron
  if(t>=360){M.on=false;M.hecho=true;M.up=0;}
});
if(typeof M8_cuello==='function'){const c0=M8_cuello;M8_cuello=function(){ // los cuellos miran: suma el susto del momento al de siempre
  if(!(levelIdx===7&&HIS_M8.up>0)||typeof M8==='undefined')return c0.apply(this,arguments);
  const a0=M8.alert;M8.alert=Math.max(a0,HIS_M8.up);try{return c0.apply(this,arguments);}finally{M8.alert=a0;}};}

// ================== M8: caminata (codigo-m8.md I) ==================
// PISATRUENO, sin el diente, vuelve a ser una máquina de pastar y se va caminando despacio hacia la izquierda.
HIS_CAMINATA[7]=(x,t)=>{
  if(typeof H2_pastadora!=='function')return;const xx=x-t*0.25;
  if(t%40===0)try{tone('sine',70,55,0.12,0.02);}catch(e){} // paso suave, sin temblor
  H2_pastadora(xx,GROUND,{cuadro:(t>>4)%3,pala:'baja',cara:-1});
};

// ================== M9: LA MUDANZA (codigo-m9.md D) ==================
// Al acercarse al camión de mudanzas (escenario-m9.js, extra 'mudanza'): una silla y una lámpara bajan solas por la rampa
// y se van caminando a la derecha hasta una puerta, y entran; g1 como charla (si alguien es LAUTI, habla primero); a los 5 s
// la puerta se cierra de golpe y las ventanas de esa fachada parpadean dos veces; a los 6 s se apaga una vela.
const HIS_M9={on:false,hecho:false,t:0,x:0};
ON_START.push(()=>{Object.assign(HIS_M9,{on:false,hecho:false,t:0,x:0});});
ON_STEP.push(()=>{
  if(levelIdx!==8||state!=='play')return;const M=HIS_M9;
  if(!M.x){try{const d=ESC_def(),m=d&&ESC_extras(d).find(o=>o.k==='mudanza');if(m)M.x=m.x;}catch(e){}if(!M.x)return;}
  if(!M.on&&!M.hecho&&P&&P.x>M.x-130&&P.x<M.x+60&&!lock&&!(bossRef&&!bossRef.gone)&&!(banner&&banner.t>0)){M.on=true;M.t=0;}
  if(!M.on)return;M.t++;const t=M.t;
  if(t===180)HIS_globo('g1',{primero:'lauti'});
  if(t===300)try{noise(0.08,0.12,400);tone('square',90,60,0.1,0.06);}catch(e){} // la puerta se cierra de golpe
  if(t===360)try{tone('sine',600,300,0.15,0.015);}catch(e){} // se apaga una vela
  if(P.x>M.x+VW*0.7&&t<300)M.t=300;
  if(M.t>=420){M.on=false;M.hecho=true;}
});
ON_DRAW.push(()=>{
  if(levelIdx!==8||!HIS_M9.x)return;const M=HIS_M9,t=M.t,puerta=M.x+150;
  if(M.on&&t>=60&&t<300){ // silla y lámpara: bajan la rampa y caminan hasta la puerta
    for(const[i,f]of[[0,typeof H2_silla==='function'?H2_silla:null],[1,typeof H2_lampara==='function'?H2_lampara:null]]){
      const tt=t-60-i*24;if(tt<0||!f)continue;const x=Math.min(puerta,M.x+84+tt*0.55);if(x>=puerta&&tt>200)continue;
      ctx.globalAlpha=x>=puerta?Math.max(0,1-(tt-(puerta-M.x-84)/0.55)/20):1;f(x,GROUND,{cuadro:x<puerta?(tt>>3)%3:-1,cara:1});ctx.globalAlpha=1;}}
  if(M.on&&t>=300&&t<360){const on=((t-300)>>3)%2===0;if(on){ctx.fillStyle='rgba(8,6,16,0.55)';ctx.fillRect(puerta-30,40,70,GROUND-60);}}
  if((M.on&&t<360)||!M.hecho){ctx.fillStyle='#ffd070';ctx.fillRect(puerta+24,70,1,2);if(typeof LUZ_halo==='function')LUZ_halo(puerta+24.5,70,4,'#ffb050',0.4);} // la vela
});

// ================== M9: caminata (codigo-m9.md I) ==================
// El espejo de EL CASERO bosteza y se duerme donde cayó, y los muebles se acomodan alrededor como un living.
HIS_CAMINATA[8]=(x,t)=>{
  if(typeof H2_living==='function')H2_living(x-70,GROUND);
  if(typeof H2_espejo==='function')H2_espejo(x,GROUND,{cara:t<90?'bostezo':'dormida',t});
};

// ================== M10: ME PUSO PRECIO (codigo-m10.md D) y frases de la misión ==================
// Al cruzar la entrada del templo (M10_GATE): EL TASADOR asoma al borde derecho, a los 2 s tira una etiqueta $ que se pega en
// el pecho del jugador (TAS_ETQ), g1 a los 3 s, y a los 4 s se va corriendo; la etiqueta se despega sola. Además: la frase
// de EL TASADOR al perder el TATÚ, el grito de ¡LIQUIDACIÓN! antes de la persecución y la de EL CUSTODIO en su fase de oro.
const HIS_M10={on:false,hecho:false,t:0,x:0,tatu:false,liq:false,oro:false};
ON_START.push(()=>{Object.assign(HIS_M10,{on:false,hecho:false,t:0,tatu:false,liq:false,oro:false});});
ON_STEP.push(()=>{
  if(levelIdx!==M10_IDX||state!=='play')return;const M=HIS_M10,m=HIS_mision()||{},gate=typeof M10_GATE==='number'?M10_GATE:640;
  if(!M.on&&!M.hecho&&P&&P.x>=gate&&!lock&&!(bossRef&&!bossRef.gone)&&!(banner&&banner.t>0)){M.on=true;M.t=0;M.x=camX+VW-26;}
  if(M.on){M.t++;const t=M.t;
    if(t<240)M.x=Math.max(M.x,camX+VW-30); // queda al borde
    if(t===120&&typeof TAS_ETQ!=='undefined')try{TAS_ETQ.tirar(M.x-4,GROUND-26,P);}catch(e){}
    if(t===180)HIS_globo('g1');
    if(t===240&&typeof TAS_ETQ!=='undefined')try{TAS_ETQ.soltar();}catch(e){}
    if(t>=240)M.x+=2.6;
    if(t>=320||(P.x>gate+VW*0.8&&t<120)){if(t<180)HIS_globo('g1');M.on=false;M.hecho=true;try{if(typeof TAS_ETQ!=='undefined'&&TAS_ETQ.st==='pegada')TAS_ETQ.soltar();}catch(e){}}}
  const b=bossRef;
  if(!M.tatu&&b&&b.type==='j10Tatu'&&(b.hp<=0||b.gone||b.dying)){M.tatu=true;if(m.tatuPierde)HIS_dice(m.tatuPierde,b.x+b.w/2,b.y-8,120);}
  if(!M.liq&&typeof M10_CHASE!=='undefined'&&camX>=M10_CHASE.at-80&&camX<M10_CHASE.at+40){M.liq=true;if(m.liquidacion)HIS_dice(m.liquidacion,camX+VW*0.7,(typeof camY==='number'?camY:0)+30,110,true);}
  if(!M.oro&&b&&b.type==='j10Cust'&&b.phase>=1){M.oro=true;if(m.faseOro)HIS_dice(m.faseOro,b.x+(b.w||40)/2,b.y-8,120);}
});
ON_DRAW.push(()=>{const M=HIS_M10;if(levelIdx!==M10_IDX||!M.on||typeof TAS_dibujar!=='function')return;
  try{TAS_dibujar(M.x,GROUND,{pose:M.t>=240?'corre':'parado',cara:M.t>=240?1:-1});}catch(e){}});

// ================== M5: caminata (codigo-m5.md I) ==================
// La ciudad entera se prende y DON NIEBLA se va flotando, colgado de su dirigible desinflado, chico y lejos, arriba a la izquierda.
HIS_CAMINATA[4]=(x,t)=>{
  if(!HIS_M5.todas&&typeof ESC_M5!=='undefined'&&ESC_M5.todas){HIS_M5.todas=true;ESC_M5.todas();}
  if(typeof CAM_niebla!=='function')return;
  CAM_niebla(Math.round(x-20-t*0.35),Math.round(GROUND-70-t*0.3));
};
