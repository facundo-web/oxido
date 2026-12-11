'use strict';
// Óxido · EL FRIGORÍFICO DE EL TASADOR (misión nueva entre la 9 y el templo). De Mecánicas.
// Diseño: notas/mecanicas/hielo.md (aprobado por Facu el 11 dic) · Historia: notas/guion/nivel-hielo.md · Arte: notas/arte/fichas/frigorifico.md
// Prefijo FRI_ (lo de dibujo de Personajes también usa FRI_, en js/arte-frigorifico.js: acá no se repite ningún nombre).
// Va DESPUÉS de mision10.js/jefes10.js, de terreno.js y de vehiculos2.js; js/jefes-frigorifico.js va después de este y
// js/escenario-frigorifico.js después de los dos (se registra por theme:'frigorifico').
// No depende del número de misión: se suma con LEVELS.push y FRI_IDX solo se usa al cargar (orden-misiones.js lo corre); en juego se pregunta L===FRI_LVL.
//
// LA MECÁNICA: el piso es hielo en tramos de largo desparejo y se derrite DETRÁS TUYO. Un frente invisible (FRI.f)
// avanza de izquierda a derecha; cada tramo que alcanza pasa por GRIETA (~2 s) → GOTEO (~1 s) → CAE (se hunde y queda
// agua). Los LUGARES FIRMES (cemento con franja negra y ámbar) no se derriten: el frente frena ahí hasta que todos
// salen, y espera 1 s más (el respiro). En las arenas también frena. Si te quedás lejos adelante, el frente se apura un
// poco (nunca desaparece de la pantalla); si te quedás atrás, no te espera.
// Caer al agua: −1 ♥ y aparecés adelante sobre piso sano (nunca trabado). El RESORTE (de ruedas) es pesado: el tramo
// debajo se agrieta el doble de rápido y, si se queda quieto en hielo sano, lo agrieta él solo. Si cae: −¼ de blindaje.
// El hielo resbala (zona de terreno.js). Los prisioneros están congelados en bloques: 3 tiros rompen el bloque y después
// se los libera pasando por delante, como siempre.
// Datos para el dibujo (Escenarios): L.hielo = {tramos:[{x0,x1,est,k,flota?,y?}], firmes:[{x0,x1}], frente, puerta, peso}.

// ================== el nivel ==================
const FRI_ARENA_MINI=1100,FRI_ARENA_EMB=2480,FRI_ARENA_JEFE=3020;
// lugares firmes (cemento): la entrada, dos respiros, las dos arenas de cemento y el lugar del RESORTE
const FRI_FIRMES=[{x0:0,x1:124},{x0:700,x1:784},{x0:FRI_ARENA_MINI-10,x1:FRI_ARENA_MINI+W},{x0:1900,x1:1992},
  {x0:FRI_ARENA_EMB-10,x1:FRI_ARENA_EMB+W}];
// bloques de hielo en el agua de la arena de DON ESCARCHA (entre bloque y bloque, agua desde el principio)
const FRI_BLOQUES=[[3020,3074],[3092,3146],[3164,3218],[3236,3290],[3308,3340]];
const FRI_LVL={name:'MISIÓN 10 · EL FRIGORÍFICO',short:'10 · EL FRIGORÍFICO',theme:'frigorifico',end:FRI_ARENA_JEFE+W,music:'l9',
  platforms:[
    // estantes de acero con lo robado (no se derriten: son un lugar alto, pero el frente pasa por abajo)
    {x:210,y:126,w:50,k:'estante'},{x:330,y:96,w:44,k:'estante'},{x:520,y:124,w:52,k:'estante'},
    {x:730,y:108,w:40,k:'estante'},{x:900,y:114,w:48,k:'estante'},
    {x:1180,y:124,w:44,k:'estante'},{x:1330,y:104,w:40,k:'estante'},
    {x:1560,y:116,w:50,k:'estante'},{x:1700,y:94,w:44,k:'estante'},{x:1930,y:112,w:44,k:'estante'},
    {x:2120,y:116,w:52,k:'estante'},{x:2300,y:98,w:44,k:'estante'},
    {x:2560,y:122,w:44,k:'estante'},{x:2700,y:118,w:40,k:'estante'},{x:2880,y:114,w:50,k:'estante'}],
  tunnels:[],pyramids:[],
  covers:[{x:60,w:22,h:14,k:'bloque',hp:12},{x:742,w:20,h:15,k:'bloque',hp:12},{x:1250,w:22,h:14,k:'bloque',hp:12},
    {x:1960,w:20,h:15,k:'bloque',hp:12},{x:2620,w:22,h:14,k:'bloque',hp:12}],
  // las cajas, solo sobre cemento (en el hielo quedarían flotando cuando se derrite)
  crates:[{x:96,drop:'H'},{x:712,drop:'G'},{x:1120,drop:'R'},{x:1390,drop:'+'},{x:1914,drop:'F'},{x:2500,drop:'S'},{x:2760,drop:'E'}],
  extraCrates:[{x:340,y:96,p:0.5},{x:1710,y:94,p:0.6},{x:2310,y:98,p:0.6}],
  turrets:[],mechs:[1940],
  // la misión con más prisioneros: en el cemento y arriba de los estantes (nunca sobre hielo que se derrite)
  prisoners:[{x:24,k:'item'},{x:226,y:108,k:'ally'},{x:540,y:106,k:'item'},{x:756,k:'item'},{x:914,y:96,k:'ally'},
    {x:1340,y:86,k:'item'},{x:1574,y:98,k:'item'},{x:1974,k:'ally'},{x:2134,y:98,k:'item'},{x:2712,y:100,k:'ally'},{x:2894,y:96,k:'item'}],
  extraPrisoners:[{x:1192,y:106,p:0.5,k:'item'},{x:2570,y:104,p:0.5,k:'ally'}],
  decor:[],
  events:[
    {at:60,spawn:[{t:'soldier',x:'R',d:60}]},
    {at:180,spawn:[{t:'soldier',x:'R'},{t:'drone',x:'R',d:70}]},
    {at:330,spawn:[{t:'grenadier',x:'R'},{t:'soldier',x:'R',d:40}]},
    {at:480,spawn:[{t:'shield',x:'R'},{t:'soldier',x:530,y:98,d:30}]},
    {at:620,spawn:[{t:'drone',x:'R'},{t:'soldier',x:'R',d:50}]},
    {at:800,spawn:[{t:'soldier',x:'R'},{t:'grenadier',x:'R',d:60}]},
    {at:940,spawn:[{t:'shield',x:'R'},{t:'drone',x:'R',d:40},{t:'soldier',x:'R',d:90}]},
    {at:1440,spawn:[{t:'soldier',x:'R'},{t:'soldier',x:1570,y:98,d:30}]},
    {at:1600,spawn:[{t:'grenadier',x:'R'},{t:'drone',x:'R',d:60}]},
    {at:1760,spawn:[{t:'shield',x:'R'},{t:'soldier',x:'R',d:40},{t:'drone',x:'R',d:100}]},
    {at:2020,spawn:[{t:'soldier',x:'R'},{t:'grenadier',x:'R',d:50}]},
    {at:2180,spawn:[{t:'drone',x:'R'},{t:'soldier',x:2310,y:80,d:30},{t:'shield',x:'R',d:80}]},
    {at:2340,spawn:[{t:'soldier',x:'R'},{t:'soldier',x:'R',d:40},{t:'drone',x:'R',d:90}]},
    {at:2820,spawn:[{t:'grenadier',x:'R'},{t:'soldier',x:'R',d:40}]},
    {at:2900,spawn:[{t:'shield',x:'R'},{t:'drone',x:'R',d:50}]}],
  arenas:[
    // jefe chico a un tercio (sobre cemento); una emboscada (sobre cemento); el villano al final (sobre bloques en el agua)
    {at:FRI_ARENA_MINI,mini:true},
    {at:FRI_ARENA_EMB,waves:[
      [{t:'soldier',x:'R'},{t:'soldier',x:'L',d:40},{t:'drone',x:'R',d:80}],
      [{t:'grenadier',x:'R'},{t:'shield',x:'R',d:40},{t:'soldier',x:'L',d:70}],
      [{t:'shield',x:'R'},{t:'drone',x:'L',d:30},{t:'grenadier',x:'R',d:60},{t:'soldier',x:'L',d:100}]]},
    {at:FRI_ARENA_JEFE,boss:true}],
  vaults:[]};
FRI_LVL.events.sort((a,b)=>a.at-b.at);
const FRI_IDX=LEVELS.push(FRI_LVL)-1; // índice al cargar: orden-misiones.js (Código) lo mueve delante del templo y corre las tablas
const FRI_aca=()=>typeof L!=='undefined'&&L===FRI_LVL;
// el vehículo de la misión: RESORTE (de ruedas). El VENTARRÓN no va: volando, el piso no importaría.
if(typeof V2_MISION!=='undefined')V2_MISION[FRI_IDX]='ruedas';

// ================== números para ajustar ==================
// FRI_N.v: lo que avanza el frente por cuadro según la dificultad (FÁCIL, NORMAL, DIFÍCIL). Los jugadores corren 1,3–1,75.
const FRI_N={v:[0.30,0.38,0.46],vPrimero:0.26,grieta:[150,120,100],goteo:[70,60,50],cae:20,respiro:60,apuro:0.012,
  distApuro:40,inicio:150,pesoQuieto:90,golpesBloque:3};
const FRI_dif=()=>clamp(typeof difficulty==='number'?difficulty:1,0,2);

// ================== textos (Textos los puede reemplazar en TX.frigorifico) ==================
// Textos ya los escribió (textos.js): TX.enMision.frigorifico y TX.historia.frigorifico. Si faltan, van estos.
const FRI_TX=()=>{const em=typeof TX!=='undefined'&&TX.enMision&&TX.enMision.frigorifico||{},hi=typeof TX!=='undefined'&&TX.historia&&TX.historia.frigorifico||{};
  const una=t=>String(t).replace(/\n/g,' ');
  return{parlante:una(hi.parlante||'¡CERRÁ, QUE SE VA EL FRÍO!'),derrite:em.derrite||'¡EL PISO SE DERRITE! ¡SEGUÍ ▶!',bloque:em.hielo||'PRISIONEROS EN EL HIELO: ¡ROMPELO!'};};

// ================== estado ==================
const FRI={caidas:0,f:-1e9,parado:null,respiro:0,t:0,camion:null,avisoBloque:0,sonT:0,hielo:null};
const FRI_hash=n=>{const s=Math.sin(n*91.7+17.3)*43758.5453;return s-Math.floor(s);};
// arma los tramos: hielo entre los lugares firmes (24 a 48 px, desparejos) y los bloques de la arena del villano
function FRI_armar(){
  const tr=[],firmes=FRI_FIRMES.map(f=>({...f}));let i=0;
  const huecos=[];let x=0;for(const f of FRI_FIRMES){if(f.x0>x)huecos.push([x,f.x0]);x=Math.max(x,f.x1);}huecos.push([x,FRI_ARENA_JEFE]);
  for(const[a,b]of huecos){let x=a;while(x<b){let w=24+Math.floor(FRI_hash(i*3.1+x)*25);if(b-x-w<24)w=b-x;tr.push({x0:x,x1:x+w,est:'firme',k:0,i:i++,peso:0});x+=w;}}
  // arena del villano: bloques que flotan y agua entre ellos (agua desde el principio)
  let prev=FRI_ARENA_JEFE;
  for(const[a,b]of FRI_BLOQUES){if(a>prev)tr.push({x0:prev,x1:a,est:'cae',k:1,i:i++,arena:1,flota:true,agua:1});
    tr.push({x0:a,x1:b,est:'firme',k:0,i:i++,arena:1,flota:true,y:GROUND,peso:0});prev=b;}
  return{tramos:tr,firmes,frente:-1e9,puerta:40,peso:null};
}
// ¿hay piso sano en x? (cemento, o un tramo que todavía no se hundió)
function FRI_tramoEn(x){const h=FRI.hielo;if(!h)return null;for(const t of h.tramos)if(x>=t.x0&&x<t.x1)return t;return null;}
function FRI_firmeEn(x){for(const f of FRI.hielo.firmes)if(x>=f.x0&&x<f.x1)return f;return null;}
function FRI_sano(x){if(FRI_firmeEn(x))return true;const t=FRI_tramoEn(x);return !t||t.est==='firme'||(t.est==='grieta'&&t.k<0.6);}
// los pozos de agua (momentos.js los usa para que el piso no sostenga: jugadores, vehículos y enemigos)
function FRI_pozo(t){if(typeof MO_pozos!=='undefined'&&!t.pozo){t.pozo={x0:t.x0,x1:t.x1,fri:1};MO_pozos.push(t.pozo);}}

ON_START.push(()=>{
  FRI.hielo=null;if(!FRI_aca())return;
  FRI.hielo=FRI_armar();FRI_LVL.hielo=FRI.hielo;
  FRI.f=-1e9;FRI.caidas=0;FRI.parado=null;FRI.respiro=0;FRI.t=0;FRI.avisoBloque=0;FRI.sonT=0;
  FRI.camion={x:150,t:0};
  for(const t of FRI.hielo.tramos)if(t.agua)FRI_pozo(t);
  // el hielo de este lugar no lleva rampas de chatarra (quedarían flotando cuando se derrite)
  if(typeof V2_rampas!=='undefined')V2_rampas.length=0;
  // prisioneros congelados (los que ya rescataste en otra vuelta no cambian nada: se arma de nuevo cada partida)
  for(const pr of prisoners)pr.fri=FRI_N.golpesBloque;
  if(typeof ESC_frigoDeshielo==='function')ESC_frigoDeshielo(false);
});
// el hielo resbala (zonas de terreno.js): una por cada tira de hielo; el cemento no. Se suman acá (y no con TR_MISION)
// porque el ON_START de terreno.js corre antes que este y todavía no hay tramos.
function FRI_zonasHielo(){const z=[];let a=null,b=null;
  const cerrar=()=>{if(a!==null)z.push({tipo:'hielo',x0:a,x1:b,y:GROUND,agarre:0.14});a=null;};
  for(const t of FRI.hielo.tramos){if(t.agua){cerrar();continue;}if(a===null)a=t.x0;else if(t.x0!==b){cerrar();a=t.x0;}b=t.x1;}cerrar();return z;}
ON_START.push(()=>{if(FRI_aca()&&FRI.hielo&&typeof TR!=='undefined'&&TR_ON())TR.zonas.push(...FRI_zonasHielo());});

// ================== el frente y los tramos ==================
function FRI_paso(){
  const h=FRI.hielo,d=FRI_dif();FRI.t++;
  // la intro: el camión de la banda sale a toda velocidad con la puerta puesta; después grita DON ESCARCHA por el parlante
  const c=FRI.camion;if(c){c.t++;c.x-=c.t<20?1.5:4;if(c.t%3===0)dust(c.x+30,GROUND,2);
    if(c.t===1){shake=Math.max(shake,3);noise(0.5,0.15,500);}
    if(c.x<-80){FRI.camion=null;setBanner(FRI_TX().parlante,110);tone('square',220,180,0.25,0.04);}}
  if(FRI.t===FRI_N.inicio+10)setBanner(FRI_TX().derrite,90);
  if(FRI.t<FRI_N.inicio)return;
  if(FRI.f<-1e8)FRI.f=FRI_FIRMES[0].x1-4;
  // ¿dónde frena? en el próximo lugar firme, hasta que todos lo dejaron atrás (y 1 s más de respiro)
  const vivos=players.filter(p=>!p.dead);const xMin=vivos.length?Math.min(...vivos.map(p=>(p.ride||p).x)):camX;
  const lockOn=typeof lock!=='undefined'&&lock;
  if(FRI.respiro>0)FRI.respiro--;
  else if(!lockOn){
    const f=h.firmes.find(f=>f.x1>FRI.f+1)||{x0:FRI_ARENA_JEFE,x1:1e9};
    if(FRI.f>=f.x0){ // parado en el cemento
      if(xMin>f.x1+8&&f.x1<1e8){FRI.f=f.x1;FRI.respiro=FRI_N.respiro;}}
    else{let v=FRI.f<FRI_FIRMES[1].x0?FRI_N.vPrimero:FRI_N.v[d];
      const lejos=camX-FRI_N.distApuro-FRI.f;if(lejos>0)v+=lejos*FRI_N.apuro; // si quedaste lejos adelante, se apura un poco
      FRI.f=Math.min(f.x0,FRI.f+v);}
  }
  // el peso del RESORTE: el tramo debajo se agrieta el doble de rápido; quieto en hielo sano, lo agrieta solo
  h.peso=null;const pesos=new Set();
  for(const m of mechs){if(m.dying||!m.onGround)continue;const t=FRI_tramoEn(m.x+m.w/2);if(!t||t.agua||FRI_firmeEn(m.x+m.w/2))continue;
    pesos.add(t);h.peso=[t.x0,t.x1];if(t.est==='firme'&&!t.arena){t.peso+=Math.abs(m.v2v||0)<0.3?1:0.25;if(t.peso>FRI_N.pesoQuieto){t.est='grieta';t.k=0;}}}
  const dur={grieta:FRI_N.grieta[d],goteo:FRI_N.goteo[d],cae:FRI_N.cae};
  let enPantalla=false,suena=null;
  for(const t of h.tramos){
    if(t.agua)continue;
    if(t.est==='firme'){if(!t.arena&&t.x0<FRI.f){t.est='grieta';t.k=0;}else continue;}
    const visto=t.x1>camX-8&&t.x0<camX+VW+8;
    t.k+=(pesos.has(t)?2:1)/dur[t.est];
    if(t.k>=1){
      if(t.est==='grieta'){t.est='goteo';t.k=0;if(visto)suena=suena||'goteo';}
      else if(t.est==='goteo'){t.est='cae';t.k=0;FRI_pozo(t);if(visto)suena='cae';
        for(let i=0;i<6;i++)parts.push({k:'p',x:rand(t.x0,t.x1),y:GROUND,vx:rand(-0.6,0.6),vy:rand(-2,-0.6),g:0.12,life:rand(16,26),maxl:26,size:1,col:pick(['#c8e0ec','#f4f8fc','#9ec0d4'])});}
      else{t.k=1;t.agua=1;}}
    else if(t.est==='grieta'&&t.k<0.02&&visto)suena=suena||'grieta';
    if(visto)enPantalla=true;
  }
  // el borde del agua (para la niebla del dibujo): el último tramo que ya se hundió, de izquierda a derecha
  let fr=-1e9;for(const t of h.tramos){if(t.arena)break;if(t.est==='cae')fr=t.x1;else if(!FRI_firmeEn(t.x0))break;}
  h.frente=fr;
  // sonidos (como mucho uno cada 5 cuadros): crac, gota, plof
  if(suena&&T-FRI.sonT>=5){FRI.sonT=T;
    if(suena==='grieta')noise(0.05,0.05,3800);else if(suena==='goteo')tone('sine',1400,900,0.05,0.025);else{noise(0.18,0.09,400);tone('sine',180,70,0.15,0.04);}}
  FRI_caidas();
}

// ================== caer al agua ==================
// lugar sano para aparecer: adelante del que cayó (o, en la arena del villano, el bloque sano más cercano)
function FRI_aparecer(x,w){
  const lo=camX+4,hi=camX+VW-(w||8)-4,ok=xx=>FRI_sano(xx)&&FRI_sano(xx+(w||8));
  for(let d=12;d<VW;d+=4){const xx=x+d;if(xx>hi)break;if(ok(xx))return xx;}
  for(let d=4;d<VW;d+=4){const xx=x-d;if(xx<lo)break;if(ok(xx))return xx;}
  return clamp(x,lo,hi);
}
function FRI_caidas(){
  const enAgua=o=>{const t=FRI_tramoEn(o.x+(o.w||8)/2);return t&&t.pozo;};
  for(const p of players){if(p.dead||p.ride||p._liana)continue;
    if(p.y>GROUND+6&&enAgua(p)){
      p.inv=0;FRI.caidas++;withP(p,()=>hurtPlayer(1));
      if(!p.dead){p.x=FRI_aparecer(p.x,8);p.y=GROUND-18;p.vy=0;p.onGround=true;p.plat=null;p.inv=Math.max(p.inv,60);FRI_salpica(p.x+4);}}}
  for(const m of mechs){if(m.dying||m.y+m.h<GROUND+24||!enAgua(m))continue;
    m.armor=Math.max(1,m.armor-Math.ceil(m.max/4));m.x=FRI_aparecer(m.x,m.w);m.y=GROUND-m.h;m.vy=0;m.onGround=true;m.plat=null;FRI_salpica(m.x+m.w/2);
    if(m.ride&&m.by){m.by.x=m.x+m.w/2-4;m.by.y=m.y+m.h-18;}}
  for(const e of enemies)if(!e.gone&&!isBoss(e)&&e.y>GROUND+12&&enAgua(e)){e.gone=true;FRI_salpica(e.x+e.w/2);}
}
function FRI_salpica(x){for(let i=0;i<8;i++)parts.push({k:'p',x:x+rand(-4,4),y:GROUND+2,vx:rand(-1.2,1.2),vy:rand(-2.8,-1),g:0.16,life:rand(18,28),maxl:28,size:i%3?1:2,col:pick(['#4a6e8e','#c8e0ec','#f4f8fc'])});
  noise(0.2,0.12,700);}

// ================== prisioneros congelados ==================
// el bloque de hielo frena las balas; con FRI_N.golpesBloque tiros se rompe y queda atado como siempre (se lo libera pasando)
{const fp0=freePris;freePris=function(pr){if(FRI_aca()&&pr.fri>0){FRI_avisarBloque(pr);return;}return fp0.apply(this,arguments);};}
const FRI_cajaBloque=pr=>({x:pr.x-3,y:pr.y-3,w:16,h:22});
function FRI_avisarBloque(pr){if(T-FRI.avisoBloque>240){FRI.avisoBloque=T;setBanner(FRI_TX().bloque,60);}}
function FRI_balasBloques(){
  for(const pr of prisoners){if(!(pr.fri>0)||pr.state!=='tied')continue;const r=FRI_cajaBloque(pr);
    for(const b of pbul){if(b.gone||b.x<r.x||b.x>r.x+r.w||b.y<r.y||b.y>r.y+r.h)continue;
      b.gone=true;pr.fri--;pr.friF=6;spark(b.x,b.y,'#e8f4fa',-Math.sign(b.vx)||1);noise(0.06,0.06,3000);
      if(pr.fri<=0){pr.friRompe=0;for(let i=0;i<(typeof FRI_trozos==='function'?4:14);i++)parts.push({k:'p',x:r.x+rand(0,r.w),y:r.y+rand(0,r.h),vx:rand(-1.6,1.6),vy:rand(-2.6,-0.4),g:0.16,life:rand(22,36),maxl:36,size:i%3?1:2,col:pick(['#c8e0ec','#f4f8fc','#9ec0d4'])});
        noise(0.25,0.14,2200);tone('triangle',1800,600,0.12,0.035);}
      break;}
    // las granadas y explosiones también lo rompen (una vez por explosión)
  }
}
// el bloque: el de Personajes si está (FRI_bloque, opaco y con el prisionero adentro); si no, uno provisorio transparente
function FRI_dibBloque(pr){
  if(typeof FRI_bloque==='function'){FRI_bloque(pr.x+5,pr.y+18,{rotura:clamp(FRI_N.golpesBloque-pr.fri,0,2),t:T});return;} // dibujo de Personajes (con el prisionero adentro)
  const r=FRI_cajaBloque(pr),x=q(r.x),y=q(r.y),f=pr.friF>0;
  ctx.save();ctx.globalAlpha=f?0.75:0.5;ctx.fillStyle=f?'#ffffff':'#bfe0f0';
  ctx.beginPath();ctx.moveTo(x+1,y+3);ctx.lineTo(x+6,y);ctx.lineTo(x+14,y+1);ctx.lineTo(x+16,y+9);ctx.lineTo(x+15,y+20);ctx.lineTo(x+9,y+22);ctx.lineTo(x,y+19);ctx.closePath();ctx.fill();
  ctx.globalAlpha=0.9;ctx.strokeStyle='#e8f6fc';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='#f4fbff';ctx.fillRect(x+3,y+3,1,6);ctx.fillRect(x+4,y+2,3,1);
  // grietas según los golpes que recibió
  ctx.strokeStyle='#6a90b0';const n=FRI_N.golpesBloque-pr.fri;
  if(n>=1){ctx.beginPath();ctx.moveTo(x+8,y+1);ctx.lineTo(x+7,y+8);ctx.lineTo(x+10,y+12);ctx.stroke();}
  if(n>=2){ctx.beginPath();ctx.moveTo(x+1,y+12);ctx.lineTo(x+6,y+14);ctx.lineTo(x+5,y+19);ctx.stroke();}
  ctx.restore();
}

// ================== el RESORTE en el hielo: derrapa más ==================
function FRI_derrape(){
  for(const m of mechs){if(m.dying||!m.onGround||m.v2!=='ruedas')continue;const cx=m.x+m.w/2;
    if(FRI_firmeEn(cx)||!FRI_tramoEn(cx)){m._friV=null;continue;}
    const dx=m.x-(m._friX??m.x);m._friX=m.x;if(m._friV==null){m._friV=dx;continue;}
    const v=m._friV+(dx-m._friV)*0.35;m.x=clamp(m.x+v-dx,camX+2,camX+VW-m.w-2);m._friV=v;m._friX=m.x;}
}

// ================== ganchos ==================
ON_STEP.push(()=>{
  if(!FRI_aca()||!FRI.hielo||state!=='play')return;
  FRI_paso();FRI_balasBloques();FRI_derrape();
  for(const pr of prisoners){if(pr.friF>0)pr.friF--;if(pr.friRompe!=null&&pr.friRompe<=36)pr.friRompe++;}
});
ON_DRAW.push(()=>{
  if(!FRI_aca()||!FRI.hielo)return;
  for(const pr of prisoners){if(pr.x<camX-20||pr.x>camX+VW+20)continue;
    if(pr.fri>0&&pr.state==='tied')FRI_dibBloque(pr);
    else if(pr.friRompe!=null&&pr.friRompe<=36&&typeof FRI_trozos==='function')FRI_trozos(pr.x+5,pr.y+18,pr.friRompe);}
  // el camión de la intro (provisorio, hasta que Arte lo dibuje: FRI_camionArte(x,t))
  const c=FRI.camion;if(c&&c.x>-90){if(typeof FRI_camionArte==='function')FRI_camionArte(c.x,c.t);else FRI_dibCamion(c.x);}
  // piso de respaldo: si el escenario del frigorífico no está cargado, el agua y las grietas igual se ven
  if(!(typeof ESC!=='undefined'&&ESC.defs&&ESC.defs.get&&ESC.defs.get(FRI_LVL)))FRI_dibPiso();
});
function FRI_dibCamion(x){x=q(x);const y=GROUND;
  ctx.fillStyle='#17141f';ctx.fillRect(x-1,y-25,58,20);
  ctx.fillStyle='#7a5a3a';ctx.fillRect(x,y-24,38,18);ctx.fillStyle='#a8463a';ctx.fillRect(x+38,y-20,18,14);ctx.fillStyle='#bfe0f0';ctx.fillRect(x+48,y-18,6,5);
  ctx.fillStyle='#d8dce4';ctx.fillRect(x-6,y-26,8,22);ctx.fillStyle='#8a929c';ctx.fillRect(x-4,y-16,3,2); // la puerta del frigorífico, puesta
  ctx.fillStyle='#17141f';for(const wx of[8,44]){ctx.beginPath();ctx.arc(x+wx,y-4,4,0,7);ctx.fill();}
  ctx.fillStyle='#e8a030';ctx.fillRect(x+30,y-30,8,6); // la etiqueta de EL TASADOR
}
function FRI_dibPiso(){
  const h=FRI.hielo,col={firme:'#c8e0ec',grieta:'#b0d0e2',goteo:'#6a90b0',cae:'#2a4a66'};
  for(const f of h.firmes){if(f.x1<camX||f.x0>camX+VW)continue;ctx.fillStyle='#6a6460';ctx.fillRect(f.x0,GROUND,f.x1-f.x0,H-GROUND);
    ctx.fillStyle='#e8a030';for(let x=f.x0;x<f.x1;x+=8)ctx.fillRect(x,GROUND,4,2);}
  for(const t of h.tramos){if(t.x1<camX||t.x0>camX+VW)continue;const s=t.est==='cae'?Math.round(t.k*10):0;
    ctx.fillStyle='#2a4a66';ctx.fillRect(t.x0,GROUND,t.x1-t.x0,H-GROUND);
    if(t.agua)continue;ctx.fillStyle=col[t.est];ctx.fillRect(t.x0+1,(t.y||GROUND)+s,t.x1-t.x0-2,8);
    if(t.est!=='firme'){ctx.strokeStyle='#f4f8fc';ctx.lineWidth=1;ctx.beginPath();const n=1+Math.floor((t.est==='grieta'?t.k:1)*3);
      for(let j=0;j<n;j++){const a=t.x0+3+FRI_hash(t.i+j)*(t.x1-t.x0-6);ctx.moveTo(a,GROUND+s);ctx.lineTo(a+3,GROUND+s+3);ctx.lineTo(a+1,GROUND+s+6);}ctx.stroke();}}
}
// para Pruebas: cuánto falta derretir, dónde está el frente y cuántos bloques quedan
window.FRI_estado=()=>FRI.hielo?{caidas:FRI.caidas,f:Math.round(FRI.f),frente:Math.round(FRI.hielo.frente),
  agua:FRI.hielo.tramos.filter(t=>t.agua||t.est==='cae').length,tramos:FRI.hielo.tramos.length,
  congelados:prisoners.filter(p=>p.fri>0&&p.state==='tied').length}:null;
