'use strict';
// Óxido · cartel SE VENDE v3 (M1, al doble) · Personajes · maqueta, lo integra Código.
// Formas claras: una tabla clara con tinta de 2, letras legibles (la fuente del juego al doble) y UN solo desgaste
// (la punta de abajo a la derecha astillada). Cuelga de un hilo con un agujero arriba al medio.
// Devuelve un lienzo _x2: mide lo mismo en el mundo que el de hoy (w = texto + 12; alto = 3 de hilo + la tabla, unos 13 unidades).
// Al ubicarlo, usar el ancho de mundo cv.mw (= cv.width / 2), no cv.width.
let V3C_cv = null;
function V3_cartelSeVende(texto, pf) {
  if (V3C_cv) return V3C_cv;
  const T = pf ? pf(texto, '#3a2414') : null, tw = T ? T.width : 30, th = T ? T.height : 5, w = tw + 12, W = w * 2, H = 6 + 2 + 3 + th * 2 + 3 + 2;
  const K = '#17141f', LUZ = '#f2e0b4', MED = '#d8bc86', SOM = '#a8885a';
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
  const cx = Math.floor(W / 2) - 1;
  R(cx, 0, 2, 7, K);                                                    // hilo
  R(0, 6, W, H - 6, K);                                                  // tinta de afuera (2 puntos)
  R(2, 8, W - 4, H - 10, MED); R(2, 8, W - 4, 2, LUZ); R(2, H - 4, W - 4, 2, SOM); // tabla: 3 valores
  R(2, 8, 2, H - 12, LUZ);                                               // luz del lado del fuego (izquierda), por dentro
  R(cx, 9, 2, 2, K);                                                     // agujero del hilo
  // el único desgaste: la punta de abajo a la derecha astillada (la tinta sigue el corte)
  g.clearRect(W - 5, H - 3, 5, 3); g.clearRect(W - 3, H - 5, 3, 2);
  R(W - 7, H - 4, 2, 2, K); R(W - 5, H - 6, 2, 3, K); R(W - 3, H - 7, 2, 2, K);
  if (T) g.drawImage(T, 0, 0, T.width, T.height, Math.round((W - tw * 2) / 2), 11, tw * 2, th * 2); // letras al doble, nítidas
  cv._x2 = true; cv.mw = w;
  return (V3C_cv = cv);
}
