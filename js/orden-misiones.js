'use strict';
// Óxido · Orden de las misiones (Código). Prefijo MIS_. Va justo antes de juego.js (después de todo lo demás).
// EL FRIGORÍFICO (Mecánicas, theme:'frigorifico') entra como MISIÓN 10 y el templo pasa a ser la 11. Su archivo carga
// después de pieles.js, así que se registra con un LEVELS.push común y queda DESPUÉS del templo; acá se lo mueve adelante:
//   · LEVELS, BOSSES y todas las tablas por índice de misión se corren (la del frigorífico pasa a la 9, el templo a la 10).
//   · M10_IDX (el templo) se actualiza. El código del templo compara con M10_IDX, nunca con un número.
//   · Dientes y engranajes dorados siguen siendo 10: MIS_num(i) da el número de diente/engranaje de la misión i
//     (1..10) y 0 para el frigorífico, que no da diente ni tiene engranaje.
//   · Lo guardado se migra una sola vez ('oxido-orden'): récords, tiempos, notas, mejor avance, misión desbloqueada e
//     historial. Los engranajes no cambian: se guardan por número de engranaje (1..10), que es el mismo de antes.
// Sin nivel de frigorífico no hace nada (MIS.frigo = −1 y MIS_num(i) = i + 1, como antes).
const MIS={frigo:-1};
function MIS_num(i){const F=MIS.frigo;if(F<0||i<F)return i+1;return i===F?0:i;}
// mueve la entrada 'de' a la posición 'a' (a < de) y corre +1 las del medio; sirve para arrays y objetos con claves numéricas
function MIS_rota(t,de,a){
  if(!t||typeof t!=='object')return;const has=k=>Object.prototype.hasOwnProperty.call(t,k);
  const v=t[de],tenia=has(de);
  for(let i=de;i>a;i--){if(has(i-1))t[i]=t[i-1];else delete t[i];}
  if(tenia)t[a]=v;else delete t[a];
}
// las tablas que se leen con el índice de la misión (las que no existen se saltean)
const MIS_TABLAS=['BOSSES','PIELES','PI_DRON','PI_GRAN','PI_CACHE','PA_FORMAS','PA_W','PA_HECHO','RS_ATA','TR_MISION','CAT_SPOTS',
  'RI_VERBO','V2_MISION','HIS_CAMINATA','JT_PAR','NM_PREF','NV_BASE','MU_GUARDIAN','TX.historia.misiones'];
{
  const F0=LEVELS.findIndex(l=>l&&l.theme==='frigorifico'),T0=typeof M10_IDX==='number'?M10_IDX:-1;
  if(F0>=0&&T0>=0&&F0>T0){
    const lv=LEVELS.splice(F0,1)[0];LEVELS.splice(T0,0,lv);
    for(const n of MIS_TABLAS){let t=null;try{t=(0,eval)(n);}catch(e){}MIS_rota(t,F0,T0);}
    M10_IDX=T0+1;MIS.frigo=T0;
  }else if(F0>=0)MIS.frigo=F0;
  if(MIS.frigo>=0&&TX.historia&&TX.historia.misiones&&!TX.historia.misiones[MIS.frigo]&&TX.historia.frigorifico)
    TX.historia.misiones[MIS.frigo]=TX.historia.frigorifico; // entrada, pierde y globos de DON ESCARCHA (Textos, ficha 11)
}
// ---------- migración de lo guardado: todo lo de la misión ≥ 10 (índice ≥ 9) pasa a la siguiente ----------
function MIS_migrar(){
  const F=MIS.frigo;if(F<0||store.get('oxido-orden')==='frigo')return;
  const leer=k=>{try{const o=JSON.parse(store.get(k)||'null');return o&&typeof o==='object'?o:null;}catch(e){return null;}};
  const guardar=(k,o)=>{try{store.set(k,JSON.stringify(o));}catch(e){}};
  const corre=o=>{const r={};for(const k of Object.keys(o)){const m=/^(.*\|)(\d+)$/.exec(k);if(m&&+m[2]>=F)r[m[1]+(+m[2]+1)]=o[k];else r[k]=o[k];}return r;}; // 'dificultad|índice'
  for(const k of['oxido-mejor-mision','oxido-mejor-avance','oxido-misiones']){const o=leer(k);if(o&&!Array.isArray(o))guardar(k,corre(o));}
  const jt=leer('oxido-tiempos');if(jt&&jt.mejor&&typeof jt.mejor==='object'){jt.mejor=corre(jt.mejor);guardar('oxido-tiempos',jt);}
  const ll=leer('oxido-mejor-llegada');if(ll){for(const k of Object.keys(ll)){const n=+ll[k];if(n&&Math.floor((n%1000)/10)>=F)ll[k]=n+10;}guardar('oxido-mejor-llegada',ll);} // vuelta·1000 + índice·10 + tramo
  const u=+(store.get('oxido-nivel')||0);if(u>=F)store.set('oxido-nivel',u+1); // quien llegó al templo lo sigue teniendo (y el frigorífico también)
  const h=leer('oxido-historial');if(h){for(const lista of[h.records,h.recordsAy])if(Array.isArray(lista))for(const r of lista)if(r&&typeof r.level==='number'&&r.level>=F)r.level++;guardar('oxido-historial',h);}
  store.set('oxido-orden','frigo');
  // lo que ya se leyó al cargar
  try{unlocked=+(store.get('oxido-nivel')||0);}catch(e){}
  try{if(typeof NM_leer==='function')NM_G=NM_leer();}catch(e){}
  try{if(typeof JT_leer==='function')JT_G=JT_leer();}catch(e){}
  try{if(typeof HIST_load==='function')HIST=HIST_load();}catch(e){}
}
MIS_migrar();
