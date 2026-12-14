"""Uso: python3 generar_listas_v2.py  (desde la carpeta herramientas/; lee listas_v1_piloto.js y escribe
../listas.js y ../listas.csv).

Listas versión 2 (14-12-2026). Parte de las listas de la versión 1 (las del piloto final, hechas con
generar_listas.py y la semilla 2026; copiadas sin cambios en listas_v1_piloto.js) y cambia dos cosas para bajar la
dificultad. Todo lo demás queda igual: los 20 pares de cada lista, el orden de las preguntas, el lado de la respuesta
correcta y la práctica.

1. Grilla de estudio: la de 05A con las columnas intercaladas
   - Se parte de la grilla contigua de 05A: filas 1 y 2 con las 10 combinaciones en el orden de la fila del teclado
     (Q-W, W-E, ..., O-Q, y al final las extra, como Q-T; supuesto, porque no se tienen las listas antiguas) y filas 3
     y 4 con sus inversos, en la misma columna (el par de la celda 1 tiene su inverso en la celda 11, etc.).
   - Las columnas se reordenan con un orden fijo, el mismo en los tres bloques: 2-4-1-3-5. Es uno de los dos órdenes
     (de 120) en que ninguna celda comparte una figura con la de al lado en ningún bloque, así que la cadena no queda
     a la vista. Arriba/abajo (una columna por bloque) y en diagonal sí pueden compartir.
   - Sin relación entre la posición en la grilla y el orden de la prueba (|r| <= 0,15), como en la versión 1. Si un
     bloque no lo cumple, se invierte el par de arriba (y su inverso de abajo) que deja |r| más bajo: pasa solo en
     el bloque 3.
   - La grilla de la primera entrega de la versión 2 (14-12; la de menos diagonales con una figura compartida) se
     sigue calculando sin usarse, solo para que la secuencia al azar, y con ella los distractores, sea idéntica a la
     de esa entrega.
2. Distractores con una figura de la lista y una de otro bloque, en ciclo
   - El bloque 1 toma las figuras ajenas del bloque 2, el 2 del 3 y el 3 del 1.
   - Se parte de los distractores de la versión 1: 10 combinaciones por bloque, cada una en ambos órdenes, en dos
     preguntas separadas por al menos 4. En cada combinación se mantiene una figura en su lugar y la otra se cambia
     por una figura ajena, la misma en las dos preguntas (p. ej., RI e IR pasarían a RS y SR). Así los distractores
     siguen pareados (que una combinación se repita en la prueba no indica cuál es la correcta), sin figuras en
     común con el par correcto, y las dos preguntas de una misma combinación correcta siguen con distractores
     distintos.
   - Toda figura de la lista sigue en algún distractor (si no, verla indicaría la opción correcta). Como 10
     combinaciones no se reparten parejo entre 9 figuras (8 en el bloque 3), una figura (dos en el bloque 3) queda en
     dos combinaciones; se elige entre las que salen 6 veces como correctas (en vez de 4), para que cada figura salga
     como distractor cerca de la mitad de las veces que sale como correcta.
   - Se usan todas las figuras del bloque donante. Cada una va en una combinación (2 apariciones), salvo una (dos en
     el bloque 2, cuyo donante tiene 8 figuras), que va en dos (4 apariciones). Todas las apariciones de una misma
     figura ajena quedan separadas por al menos 4 preguntas.
   - La figura ajena cae 5 veces en cada posición de la pantalla: primera o segunda figura del par de la izquierda o
     del de la derecha.
   - Ningún distractor es uno de los pares de ejemplo de las instrucciones (diapositivas.js), en ningún orden.
Entre las soluciones que cumplen todo se elige al azar, con una semilla fija (SEMILLA): el resultado es siempre el
mismo. Al final, verificar() comprueba todas las reglas: las nuevas y las de la versión 1 que se mantienen.
"""
import itertools, json, os, random
from collections import Counter

AQUI = os.path.dirname(os.path.abspath(__file__))
ENTRADA = os.path.join(AQUI, 'listas_v1_piloto.js')
SEMILLA = 20261214
EJEMPLO = ['QD', 'AV', 'EK', 'RN', 'GP', 'TL', 'YC', 'HB', 'UM']   # pares de ejemplo de diapositivas.js
DONANTE = [1, 2, 0]   # bloque (contado desde 0) que aporta las figuras ajenas de cada bloque: 1 <- 2, 2 <- 3, 3 <- 1
SEP_MIN = 5           # diferencia mínima de posición entre preguntas relacionadas (= al menos 4 preguntas entre medio)
R_MAX = 0.15          # máxima correlación (en valor absoluto) entre la posición en la grilla y el orden de la prueba
# grilla contigua de 05A, filas 1 y 2: la cadena de la fila del teclado y, al final, las combinaciones extra
CONTIGUO = ['QW WE ER RT TY YU UI IO OQ QT'.split(), 'AS SD DF FG GH HJ JK KL LA AG'.split(),
            'ZX XC CV VB BN NM MP PZ ZB CM'.split()]
ORDEN_COLUMNAS = [2, 4, 1, 3, 5]   # columnas de la grilla contigua, en el orden en que quedan


def leer_listas(ruta):
    txt = open(ruta, encoding='utf-8').read()
    ini = txt.index('{', txt.index('const LISTAS'))
    return json.loads(txt[ini:txt.rindex('}') + 1])


def pearson(x, y):
    n = len(x); mx = sum(x) / n; my = sum(y) / n
    sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
    return sxy / (sum((a - mx) ** 2 for a in x) * sum((b - my) ** 2 for b in y)) ** 0.5


# ------------------------------------------------------------------------------------------------ 1. grilla
def mitades_validas(combs):
    """Todas las formas de poner las 10 combinaciones en las celdas 0-9 (filas 1 y 2) sin que dos celdas vecinas, de
    lado o de arriba/abajo, compartan una figura. Basta revisar la mitad de arriba: las filas 3 y 4 repiten su
    disposición con los inversos, así que sus vecindades (y la de las filas 2 y 3) son las mismas."""
    sol, orden, usado = [], [None] * 10, [False] * 10
    def bt(p):
        if p == 10:
            sol.append(tuple(orden)); return
        r, c = divmod(p, 5)
        for k in range(10):
            if usado[k]: continue
            if c > 0 and combs[k] & combs[orden[p - 1]]: continue
            if r == 1 and combs[k] & combs[orden[p - 5]]: continue
            usado[k] = True; orden[p] = k
            bt(p + 1)
            usado[k] = False
    bt(0)
    return sol


def diagonales_mitad(a, combs):
    """Diagonales con una figura compartida en la mitad de arriba (en la grilla completa, cada una aparece 3 veces)."""
    return sum(bool(combs[a[c]] & combs[a[5 + d]]) for c in range(5) for d in (c - 1, c + 1) if 0 <= d < 5)


def nueva_grilla(b, rng):
    combs, orden0 = [], {}
    for p in map(tuple, b['estudio']):   # combinaciones en el orden de la grilla v1 (orden0: su primer orden en ella)
        f = frozenset(p)
        if f not in orden0:
            combs.append(f); orden0[f] = p
    validas = mitades_validas(combs)
    diag = [diagonales_mitad(a, combs) for a in validas]
    minimo = min(diag)
    mejores = [a for a, d in zip(validas, diag) if d == minimo]
    objetivos = [tuple(x['objetivo']) for x in b['prueba']]
    rng.shuffle(mejores)
    for a in mejores:
        giros = list(itertools.product((0, 1), repeat=10))   # qué orden de cada combinación va arriba
        rng.shuffle(giros)
        for g in giros:
            arriba = [orden0[combs[a[p]]][::-1] if g[p] else orden0[combs[a[p]]] for p in range(10)]
            est = arriba + [p[::-1] for p in arriba]
            r = pearson(list(range(20)), [est.index(t) for t in objetivos])
            if abs(r) <= R_MAX:
                return est, dict(validas=len(validas), diag_min=minimo, con_minimo=len(mejores), r=r)
    raise RuntimeError('no se encontró una grilla')


def grilla_intercalada(nb, b):
    """La grilla contigua de 05A con las columnas en ORDEN_COLUMNAS; filas 3 y 4, los inversos de las filas 1 y 2."""
    c = CONTIGUO[nb]
    assert {frozenset(p) for p in c} == {frozenset(p) for p in b['estudio']}, 'el orden contiguo no es el de la lista'
    cols = [k - 1 for k in ORDEN_COLUMNAS]
    arriba = [tuple(c[k]) for k in cols] + [tuple(c[5 + k]) for k in cols]
    objetivos = [tuple(x['objetivo']) for x in b['prueba']]
    r_de = lambda arr: pearson(list(range(20)), [(arr + [p[::-1] for p in arr]).index(t) for t in objetivos])
    invertido = None
    if abs(r_de(arriba)) > R_MAX:            # se invierte el par de arriba que deja |r| más bajo
        mejor, p = min((abs(r_de(arriba[:q] + [arriba[q][::-1]] + arriba[q + 1:])), q) for q in range(10))
        if mejor > R_MAX:
            raise RuntimeError(f'bloque {nb + 1}: invertir un par no basta para |r| <= {R_MAX}')
        arriba[p] = arriba[p][::-1]; invertido = '-'.join(arriba[p])
    return arriba + [p[::-1] for p in arriba], dict(r=r_de(arriba), invertido=invertido)


# ------------------------------------------------------------------------------------------------ 2. distractores
def asignar_ajenas(combs, fig, donantes, prohibidos, rng):
    """Una figura ajena por combinación: todas las donantes usadas, ninguna más de dos veces, sus apariciones separadas
    por al menos 4 preguntas, sin repetir una combinación ni formar un par de ejemplo."""
    n, asig, usos = len(combs), [None] * len(combs), Counter()
    def cabe(k, F):
        if usos[F] == 2 or frozenset((fig[k], F)) in prohibidos: return False
        for m in range(k):
            if asig[m] != F: continue
            if fig[m] == fig[k]: return False   # sería la misma combinación dos veces
            if any(abs(p - q) < SEP_MIN for p in combs[k] for q in combs[m]): return False
        return True
    def bt(k):
        if k == n: return True
        if n - k < sum(1 for F in donantes if usos[F] == 0): return False
        cand = list(donantes); rng.shuffle(cand)
        for F in cand:
            if cabe(k, F):
                asig[k] = F; usos[F] += 1
                if bt(k + 1): return True
                asig[k] = None; usos[F] -= 1
        return False
    return list(asig) if bt(0) else None


def nuevos_distractores(nb, bloques, rng):
    b = bloques[nb]; lista = b['lista']; donantes = bloques[DONANTE[nb]]['lista']; pr = b['prueba']
    # combinaciones distractoras de la versión 1: cada una en dos preguntas, en órdenes opuestos
    preg = {}
    for i, x in enumerate(pr):
        preg.setdefault(frozenset(x['distractor']), []).append(i)
    combs = sorted(preg.values())
    assert len(combs) == 10 and all(len(v) == 2 and pr[v[0]]['distractor'] == pr[v[1]]['distractor'][::-1]
                                    for v in combs), 'los distractores de la versión 1 no están pareados'
    lado_dis = ['derecha' if x['lado'] == 'izquierda' else 'izquierda' for x in pr]   # lado en que se ve el distractor
    n_correcta = Counter(g for x in pr for g in x['objetivo'])
    preferidas = {g for g in lista if n_correcta[g] == max(n_correcta.values())}
    prohibidos = {frozenset(e) for e in EJEMPLO if set(e) & set(lista) and set(e) & set(donantes)}
    # qué figura se queda en cada combinación: q = 0, la 1.ª del distractor de su primera pregunta; q = 1, la 2.ª.
    # La figura ajena ocupa el lugar de la otra: en la primera pregunta el lugar 1 - q, en la segunda el lugar q.
    opciones = []
    for queda in itertools.product((0, 1), repeat=10):
        fig = [pr[i]['distractor'][q] for (i, j), q in zip(combs, queda)]
        veces = Counter(fig)
        if set(veces) != set(lista) or max(veces.values()) > 2: continue
        if any(v == 2 and g not in preferidas for g, v in veces.items()): continue
        lugares = Counter()
        for (i, j), q in zip(combs, queda):
            lugares[(lado_dis[i], 1 - q)] += 1; lugares[(lado_dis[j], q)] += 1
        if sorted(lugares.values()) != [5, 5, 5, 5]: continue
        opciones.append((queda, fig))
    rng.shuffle(opciones)
    for queda, fig in opciones:
        ajenas = asignar_ajenas(combs, fig, donantes, prohibidos, rng)
        if ajenas: break
    else:
        raise RuntimeError(f'bloque {nb + 1}: no se encontraron distractores')
    nuevos = [None] * len(pr)
    for (i, j), q, F in zip(combs, queda, ajenas):
        d = list(pr[i]['distractor']); d[1 - q] = F; nuevos[i] = d
        d = list(pr[j]['distractor']); d[q] = F; nuevos[j] = d
    return nuevos, dict(opciones=len(opciones))


# ------------------------------------------------------------------------------------------------ verificación
def verificar(v1, v2):
    assert v2['practica'] == v1['practica'], 'la práctica cambió'
    ejemplos = {frozenset(e) for e in EJEMPLO}
    vistos = set()
    for nb, (b1, b2) in enumerate(zip(v1['bloques'], v2['bloques'])):
        g = set(b2['lista']); donantes = set(v2['bloques'][DONANTE[nb]]['lista'])
        assert b2['lista'] == b1['lista'] and not (g & vistos), 'glifos compartidos entre bloques'
        vistos |= g
        est = [tuple(p) for p in b2['estudio']]
        assert sorted(est) == sorted(tuple(p) for p in b1['estudio']), 'cambiaron los pares estudiados'
        # grilla: inverso en la misma columna, dos filas más abajo; celdas de lado sin figuras comunes
        assert all(est[p + 10] == est[p][::-1] for p in range(10)), 'un inverso no está dos filas más abajo'
        for p, q in itertools.combinations(range(20), 2):
            (r, c), (s, d) = divmod(p, 5), divmod(q, 5)
            if r == s and abs(c - d) == 1:
                assert not set(est[p]) & set(est[q]), 'dos celdas de lado comparten una figura'
        pr1, pr2 = b1['prueba'], b2['prueba']
        # prueba: mismos pares correctos, mismo orden y mismos lados que en la versión 1
        assert [x['objetivo'] for x in pr2] == [x['objetivo'] for x in pr1], 'cambió el orden de la prueba'
        assert [x['lado'] for x in pr2] == [x['lado'] for x in pr1], 'cambió algún lado'
        assert all(est[x['posicion_en_grilla'] - 1] == tuple(x['objetivo']) for x in pr2), 'posición en la grilla'
        assert abs(pearson(list(range(20)), [x['posicion_en_grilla'] for x in pr2])) <= R_MAX, 'grilla y orden'
        lados = [x['lado'] for x in pr2]
        assert lados.count('izquierda') == 10
        assert all(len(set(lados[k:k + 4])) > 1 for k in range(17)), 'más de 3 correctas seguidas del mismo lado'
        assert all(not set(pr2[k]['objetivo']) & set(pr2[k + 1]['objetivo']) for k in range(19)), 'glifos seguidos'
        # distractores
        dis = [tuple(x['distractor']) for x in pr2]
        for x, d, x1 in zip(pr2, dis, pr1):
            assert len(set(d) & g) == 1 and len(set(d) & donantes) == 1, 'distractor sin una figura de cada tipo'
            assert not set(d) & set(x['objetivo']), 'distractor comparte una figura con el par correcto'
            assert frozenset(d) not in ejemplos, 'distractor igual a un par de ejemplo'
            assert sum(a != b for a, b in zip(d, x1['distractor'])) == 1, 'cambió más de una figura del distractor'
        assert len(set(dis)) == 20 and all(d[::-1] in dis for d in dis), 'distractores no pareados'
        parejas = lambda pr: sorted(sorted(i for i, x in enumerate(pr) if frozenset(x['distractor']) == f)
                                    for f in {frozenset(x['distractor']) for x in pr})
        assert parejas(pr2) == parejas(pr1), 'cambiaron las preguntas que comparten distractor'
        por_obj = {}
        for x, d in zip(pr2, dis):
            por_obj.setdefault(frozenset(x['objetivo']), set()).add(frozenset(d))
        assert all(len(v) == 2 for v in por_obj.values()), 'misma combinación correcta con el mismo distractor'
        for f in por_obj:
            i, j = [k for k, x in enumerate(pr2) if frozenset(x['objetivo']) == f]
            assert lados[i] != lados[j], 'las dos preguntas de una combinación en el mismo lado'
        ajena = [next(a for a in d if a in donantes) for d in dis]
        for i, j in itertools.combinations(range(20), 2):
            if (frozenset(pr2[i]['objetivo']) == frozenset(pr2[j]['objetivo']) or frozenset(dis[i]) == frozenset(dis[j])
                    or ajena[i] == ajena[j]):
                assert j - i >= SEP_MIN, 'preguntas relacionadas demasiado cerca'
        n_cor = Counter(a for x in pr2 for a in x['objetivo'])
        n_dis = Counter(a for d in dis for a in d if a in g)
        assert set(n_dis) == g and set(n_dis.values()) <= {2, 4}, 'figura de la lista sin distractor o repetida'
        assert all(n_cor[a] == max(n_cor.values()) for a in n_dis if n_dis[a] == 4)
        n_aj = Counter(ajena)
        assert set(n_aj) == donantes and set(n_aj.values()) <= {2, 4}, 'figura donante sin usar o repetida'
        lugares = Counter(('derecha' if x['lado'] == 'izquierda' else 'izquierda', d.index(a))
                          for x, d, a in zip(pr2, dis, ajena))
        assert sorted(lugares.values()) == [5, 5, 5, 5], 'la figura ajena no cae parejo en la pantalla'
    return True


# ------------------------------------------------------------------------------------------------ principal
def main():
    v1 = leer_listas(ENTRADA)
    rng = random.Random(SEMILLA)
    v2 = {'practica': v1['practica'], 'bloques': [], 'semilla_generador': v1['semilla_generador'],
          'version': 2, 'semilla_version_2': SEMILLA}
    for nb, b in enumerate(v1['bloques']):
        nueva_grilla(b, rng)   # sin usarse: mantiene la secuencia al azar de la primera entrega (ver arriba)
        est, ig = grilla_intercalada(nb, b)
        dis, idd = nuevos_distractores(nb, v1['bloques'], rng)
        prueba = [{'objetivo': x['objetivo'], 'distractor': d, 'lado': x['lado'],
                   'posicion_en_grilla': est.index(tuple(x['objetivo'])) + 1} for x, d in zip(b['prueba'], dis)]
        v2['bloques'].append({'lista': b['lista'], 'estudio': [list(p) for p in est], 'prueba': prueba})
        print(f"Bloque {nb + 1} ({b['lista']}): r grilla-prueba = {ig['r']:+.3f}"
              + (f"; par invertido arriba: {ig['invertido']}" if ig['invertido'] else '')
              + f"; {idd['opciones']} formas de elegir la figura que se queda")
        for fila in range(4):
            print('   ', ' '.join('-'.join(p) for p in est[fila * 5:fila * 5 + 5]))
    verificar(v1, v2)
    print('verificación: todas las reglas se cumplen')
    return v2


def escribir(v2):
    cab = ('/* Listas fijas de la tarea (iguales para todos los participantes), versión 2 (14-12-2026), generadas con\n'
           '   herramientas/generar_listas_v2.py a partir de las de la versión 1 (las del piloto, guardadas en\n'
           '   herramientas/listas_v1_piloto.js). Cambios: la grilla contigua de 05A con las columnas intercaladas (orden\n'
           '   2-4-1-3-5; cada inverso dos filas más abajo) y distractores con una figura de la lista y una de otro bloque\n'
           '   (el 1 toma del 2, el 2 del 3 y el 3 del 1). "estudio" está en el orden de la grilla (fila por fila);\n'
           '   "prueba" está en el orden en que se presentan las preguntas. lado = lado de la respuesta correcta. */\n')
    with open(os.path.join(AQUI, '..', 'listas.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(cab + 'const LISTAS = ' + json.dumps(v2, ensure_ascii=False, indent=1) + ';\n')
    with open(os.path.join(AQUI, '..', 'listas.csv'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('bloque,lista,pregunta,par_correcto,distractor,lado_correcto,posicion_en_grilla\n')
        for nb, b in [(0, v2['practica'])] + list(enumerate(v2['bloques'], 1)):
            for i, x in enumerate(b['prueba'], 1):
                f.write(f"{'practica' if nb == 0 else nb},{b['lista']},{i},{''.join(x['objetivo'])},"
                        f"{''.join(x['distractor'])},{x['lado']},{x['posicion_en_grilla']}\n")
    print('listas.js y listas.csv escritos')


if __name__ == '__main__':
    escribir(main())
