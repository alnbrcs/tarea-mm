"""Uso: python3 extraer_glifos.py (desde esta carpeta). Extrae de ../fuentes/FUENTEFALSA.ttf la cuadrícula de celdas de cada glifo (A-Z; las minúsculas son copias)
y escribe fuentes/fuentefalsa_glifos.js con un trazado SVG por glifo (celdas de 64 unidades = 1)."""
import json, os, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); TTF = os.path.join(AQUI, '..', 'fuentes', 'FUENTEFALSA.ttf')
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
FNT = ImageFont.truetype(TTF, 1024 // 64 * 20)
f = TTFont(TTF); glyf = f['glyf']; cmap = f.getBestCmap()
ALTO = 11                                    # celdas verticales del cuadro común (y = 0..11 sobre la línea base)
salida = {}
for c in range(ord('A'), ord('Z') + 1):
    g = glyf[cmap[c]]; coords, ends, flags = g.getCoordinates(glyf); coords = np.array(coords) / 64.0
    assert np.all(coords == np.round(coords)), 'coordenada fuera de la grilla'
    # rasterizar con FreeType (PIL) a 20 px por celda, con la línea base fija, y leer el centro de cada celda
    x0, x1 = int(coords[:, 0].min()), int(coords[:, 0].max())
    P = 20; im = Image.new('L', ((x1 + 2) * P, (ALTO + 4) * P), 0)
    ImageDraw.Draw(im).text((0, (ALTO + 2) * P), chr(c), font=FNT, fill=255, anchor='ls')
    a = np.array(im) > 127; base = (ALTO + 2) * P
    celdas = np.zeros((ALTO, x1 - x0), bool)          # fila 0 = arriba (y entre 10 y 11 celdas sobre la base)
    for r in range(ALTO):
        for k in range(x1 - x0):
            celdas[r, k] = a[base - (ALTO - r) * P + P // 2, (x0 + k) * P + P // 2]
    # control: ninguna tinta fuera del cuadro y celdas completas (sin medias celdas)
    tinta = a.sum(); assert tinta == celdas.sum() * P * P, (chr(c), tinta, celdas.sum() * P * P)
    filas = [''.join('#' if v else '.' for v in fila) for fila in celdas]
    # trazado: corridas horizontales de celdas llenas
    d = []
    for r, fila in enumerate(celdas):
        k = 0
        while k < len(fila):
            if fila[k]:
                j = k
                while j < len(fila) and fila[j]: j += 1
                d.append(f'M{k} {r}h{j - k}v1h-{j - k}z'); k = j
            else: k += 1
    salida[chr(c)] = {'ancho': int(x1 - x0), 'filas': filas, 'd': ''.join(d)}
FUNCION = r"""
// Engrosamiento del trazo, en celdas: cada celda llena crece "a" hacia la izquierda y hacia arriba, y "b" hacia la
// derecha y hacia abajo. tarea.js lo ajusta a píxeles enteros de la pantalla (ajustarTamano); este es el valor de
// partida (+25%), que usan las miniaturas de las instrucciones.
var FF_ENGROSE = { a: 0.125, b: 0.125 };

// Dibuja un glifo como SVG: 10 celdas = 1em (el tamaño de letra del elemento que lo contiene). Todos comparten el
// cuadro vertical de la fuente (11 celdas), así que quedan alineados en la línea base. crispEdges: bordes nítidos.
function svgGlifo(letra) {
  const g = FUENTEFALSA[letra], a = FF_ENGROSE.a, b = FF_ENGROSE.b;
  const d = g.d.replace(/M(\d+) (\d+)h(\d+)v1h-\d+z/g, (m, x, y, w) => {
    const W = Number(w) + a + b;
    return 'M' + (Number(x) - a) + ' ' + (Number(y) - a) + 'h' + W + 'v' + (1 + a + b) + 'h-' + W + 'z';
  });
  const ancho = g.ancho + a + b, alto = 11 + a + b;
  return '<svg viewBox="' + (-a) + ' ' + (-a) + ' ' + ancho + ' ' + alto + '" style="width:' + (ancho / 10) + 'em;height:' +
    (alto / 10) + 'em" shape-rendering="crispEdges" aria-hidden="true"><path d="' + d + '"/></svg>';
}
"""
js = ('/* Figuras de FUENTEFALSA.ttf (la fuente de la tarea original): cada glifo es una cuadrícula de celdas\n'
      '   cuadradas. "d" es su trazado SVG en celdas (x de 0 a ancho, y de 0 a 11 desde arriba; la línea base es y = 11),\n'
      '   generado desde la fuente sin cambios. Mayúsculas y minúsculas de la fuente son iguales; se usan las mayúsculas. */\n'
      'const FUENTEFALSA = ' + json.dumps({k: {'ancho': v['ancho'], 'd': v['d']} for k, v in salida.items()}, separators=(',', ':')) + ';\n' +
      FUNCION)
open(os.path.join(AQUI, '..', 'fuentes', 'fuentefalsa_glifos.js'), 'w').write(js)
for k in 'QAZ': print(k, salida[k]['ancho']); print('\n'.join(salida[k]['filas']))
print('bytes js:', len(js))
