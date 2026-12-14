"""Uso: python3 generar_listas.py (desde esta carpeta; escribe ../listas.js y ../listas.csv).
Versión 1 de las listas: la del piloto final, guardada sin cambios en listas_v1_piloto.js. La tarea usa ahora la
versión 2, que generar_listas_v2.py arma a partir de estas listas (cambia la grilla y los distractores). Ojo: este
script escribe ../listas.js y ../listas.csv, así que correrlo reemplaza las listas de la versión 2.

Arma las 3 listas fijas de la tarea (9, 9 y 8 glifos) con las reglas y propiedades de la lista 05A original.

Reglas de 05A que se mantienen:
  - 20 pares estudiados = 10 combinaciones de glifos, cada una en ambos órdenes (AB y BA). En 05A, cada glifo va
    con sus dos vecinos de la fila del teclado (ciclo Q-W-E-R-T-Y-U-I-O-P-Q). Aquí: ciclo de la fila + cuerdas
    (1 en los bloques de 9 glifos, 2 en el de 8: versión B1) para llegar a 10 combinaciones.
  - Prueba: cada par estudiado se pregunta una vez (20 preguntas), 10 con la respuesta correcta a la izquierda
    y 10 a la derecha.
  - Distractor: combina dos glifos de la misma lista que nunca se estudiaron juntos (en ningún orden), y no
    comparte ningún glifo con el par correcto de su pregunta.
Cambios respecto de 05A, para quitar dos atajos detectados en el piloto (22-11-2026):
  - Grilla de estudio desordenada (fija para todos). En 05A, las combinaciones iban en el orden de la fila (QW, WE,
    ER...: una cadena) y sus inversas justo debajo, en la misma columna. Ahora AB y BA nunca comparten fila ni
    columna ni se tocan (tampoco en diagonal), y dos celdas vecinas nunca comparten un glifo.
  - Distractores pareados: 10 combinaciones libres, cada una en ambos órdenes (como los pares correctos). En 05A
    cada distractor aparecía una sola vez, así que una combinación que se repetía en la prueba siempre era la
    correcta. Además, cada glifo aparece exactamente las mismas veces como correcto y como distractor, y las dos
    preguntas de una misma combinación correcta llevan combinaciones distractoras distintas.
Orden fijo de las preguntas (igual para todos):
  - Las dos preguntas de una misma combinación (correcta o distractora) tienen la respuesta correcta en lados
    distintos (las correctas) y van separadas por al menos 4 preguntas.
  - Nunca más de 3 respuestas correctas seguidas del mismo lado; dos preguntas seguidas no repiten glifos del
    par correcto; sin relación entre la posición en la grilla y el orden de la prueba.
"""
import itertools, json, os, random, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
import numpy as np
from scipy.optimize import linear_sum_assignment

BLOQUES = [  # (glifos en el orden del ciclo, cuerdas como pares de posiciones en el ciclo)
    ('QWERTYUIO', [(0, 4)]),
    ('ASDFGHJKL', [(0, 4)]),
    ('ZXCVBNMP', [(0, 4), (2, 6)]),
]
SEP_MIN = 5          # diferencia mínima de posición entre preguntas relacionadas (= al menos 4 preguntas entre medio)
RACHA_MAX = 3


def combinaciones(glifos, cuerdas):
    n = len(glifos)
    ciclo = [(glifos[i], glifos[(i + 1) % n]) for i in range(n)]
    extra = [(glifos[a], glifos[b]) for a, b in cuerdas]
    return ciclo + extra


def buscar_distractores_pareados(glifos, comb_est, rng, intentos=300000):
    """10 combinaciones libres, cada una en ambos órdenes (20 distractores), con el mismo número de compañeros
    por glifo que en los pares estudiados: cada glifo aparece exactamente las mismas veces como correcto y como
    distractor. Las dos preguntas de una misma combinación correcta llevan combinaciones distractoras distintas."""
    grado = {x: sum(x in c for c in comb_est) for x in glifos}
    est = {frozenset(c) for c in comb_est}
    libres = [c for c in itertools.combinations(glifos, 2) if frozenset(c) not in est]
    objetivos = [c for c in comb_est] + [c[::-1] for c in comb_est]
    for _ in range(intentos):
        rng.shuffle(libres); elegidas, gr = [], {x: 0 for x in glifos}
        for a, b in libres:
            if gr[a] < grado[a] and gr[b] < grado[b]: elegidas.append((a, b)); gr[a] += 1; gr[b] += 1
        if len(elegidas) != 10: continue
        dis = elegidas + [c[::-1] for c in elegidas]
        ruido = np.array([[rng.random() for _ in dis] for _ in objetivos])
        costo = np.array([[1000 if set(t) & set(d) else 0 for d in dis] for t in objetivos]) + ruido
        r, cc = linear_sum_assignment(costo)
        if costo[r, cc].sum() >= 1000: continue
        asig = {objetivos[i]: dis[j] for i, j in zip(r, cc)}
        if any(frozenset(asig[t]) == frozenset(asig[t[::-1]]) for t in objetivos): continue
        return asig
    return None


def ordenar_grilla(pares, rng, intentos=500):
    """Grilla de 4 x 5 desordenada (fija para todos): AB y BA nunca en la misma fila, la misma columna ni en celdas
    que se tocan (incluida la diagonal), y dos celdas vecinas (arriba/abajo/izquierda/derecha) nunca comparten un glifo."""
    def toca(p, q, diag):
        (r, c), (s, d) = divmod(p, 5), divmod(q, 5)
        return abs(r - s) + abs(c - d) == 1 or (diag and abs(r - s) == 1 and abs(c - d) == 1)
    orden = [None] * 20
    def ok(p, par):
        r, c = divmod(p, 5)
        for q in range(p):
            o = orden[q]; s, d = divmod(q, 5)
            if set(o) == set(par) and (r == s or c == d or toca(p, q, True)): return False
            if toca(p, q, False) and set(o) & set(par): return False
        return True
    for _ in range(intentos):
        usados, pasos = set(), [0]
        def bt(p):
            if p == 20: return True
            pasos[0] += 1
            if pasos[0] > 20000: return False
            cand = [x for x in pares if x not in usados]; rng.shuffle(cand)
            for par in cand:
                if ok(p, par):
                    orden[p] = par; usados.add(par)
                    if bt(p + 1): return True
                    usados.discard(par)
            return False
        if bt(0): return list(orden)
    raise RuntimeError('sin grilla')


def ordenar_prueba(objetivos, distractores, rng, intentos=200000):
    n = len(objetivos)
    comb = [frozenset(t) for t in objetivos]
    dcomb = [frozenset(d) for d in distractores]
    # lados: en cada combinación, un orden a la izquierda y el otro a la derecha
    relacion = [[comb[i] == comb[j] or dcomb[i] == dcomb[j] for j in range(n)] for i in range(n)]

    def compatible(perm, it, lado):
        p = len(perm)
        # preguntas relacionadas (misma combinación o mismo distractor repetido) separadas
        if any(relacion[it][perm[q]] for q in range(max(0, p - SEP_MIN + 1), p)): return False
        # dos preguntas seguidas no repiten glifos del par correcto
        if p and set(objetivos[it]) & set(objetivos[perm[-1]]): return False
        # nunca más de RACHA_MAX respuestas correctas seguidas del mismo lado
        if p >= RACHA_MAX and all(lado[perm[-k]] == lado[it] for k in range(1, RACHA_MAX + 1)): return False
        return True

    def construir(perm, resto, lado, presupuesto):
        if not resto: return perm
        if presupuesto[0] <= 0: return None
        cand = resto[:]; rng.shuffle(cand)
        for it in cand:
            presupuesto[0] -= 1
            if compatible(perm, it, lado):
                r = construir(perm + [it], [x for x in resto if x != it], lado, presupuesto)
                if r: return r
        return None

    for _ in range(intentos):
        # lados: en cada combinación, un orden a la izquierda y el otro a la derecha
        lado = {}
        for c in sorted(set(comb), key=sorted):   # orden fijo (independiente del hash)
            i, j = [k for k in range(n) if comb[k] == c]
            if rng.random() < 0.5: lado[i], lado[j] = 'izquierda', 'derecha'
            else: lado[i], lado[j] = 'derecha', 'izquierda'
        perm = construir([], list(range(n)), lado, [5000])
        if not perm: continue
        # sin relación entre el orden de estudio (posición en la grilla) y el orden de prueba
        if abs(np.corrcoef(perm, range(n))[0, 1]) > 0.15: continue
        return perm, lado
    raise RuntimeError('no se encontró un orden de prueba')


def verificar(bloques):
    vistos = set()
    for b in bloques:
        g = set(b['lista']); assert not (g & vistos), 'glifos compartidos entre bloques'; vistos |= g
        est = [tuple(p) for p in b['estudio']]
        assert len(est) == 20 and len(set(est)) == 20
        assert all(p[::-1] in est for p in est), 'falta un orden de alguna combinación'
        comb_est = {frozenset(p) for p in est}
        assert len(comb_est) == 10
        pr = b['prueba']
        assert sorted(tuple(x['objetivo']) for x in pr) == sorted(est), 'no se pregunta cada par una vez'
        assert sum(x['lado'] == 'izquierda' for x in pr) == 10
        for x in pr:
            d, t = tuple(x['distractor']), tuple(x['objetivo'])
            assert set(d) <= g and len(set(d)) == 2
            assert frozenset(d) not in comb_est, 'distractor estudiado'
            assert not set(d) & set(t), 'distractor comparte glifo'
        # distractores: 10 combinaciones, cada una en ambos órdenes; mismas apariciones por glifo que los correctos
        dis = [tuple(x['distractor']) for x in pr]
        assert len(set(dis)) == 20 and all(d[::-1] in dis for d in dis), 'distractores no pareados'
        for x in g:
            assert sum(x in p for p in est) == sum(x in d for d in dis), 'frecuencia de glifo distinta'
        por_obj = {}
        for x in pr: por_obj.setdefault(frozenset(x['objetivo']), set()).add(frozenset(x['distractor']))
        assert all(len(v) == 2 for v in por_obj.values()), 'misma combinación correcta con el mismo distractor'
        # en la grilla: AB y BA no comparten fila ni columna ni se tocan; vecinas no comparten glifos
        for p in range(20):
            for q in range(p):
                (r, c), (s_, d_) = divmod(p, 5), divmod(q, 5)
                if set(est[p]) == set(est[q]): assert r != s_ and c != d_ and max(abs(r - s_), abs(c - d_)) > 1
                if abs(r - s_) + abs(c - d_) == 1: assert not set(est[p]) & set(est[q])
    return True


def main(semilla=2026):
    rng = random.Random(semilla)
    bloques = []
    for nb, (glifos, cuerdas) in enumerate(BLOQUES, 1):
        comb = combinaciones(glifos, cuerdas)
        asig = buscar_distractores_pareados(glifos, comb, rng)
        assert asig, 'sin solución de distractores'
        estudio = ordenar_grilla(comb + [c[::-1] for c in comb], rng)   # grilla desordenada, fija para todos
        dis = [asig[p] for p in estudio]
        perm, lado = ordenar_prueba(estudio, dis, rng)
        prueba = [{'objetivo': list(estudio[i]), 'distractor': list(dis[i]), 'lado': lado[i],
                   'posicion_en_grilla': i + 1} for i in perm]
        bloques.append({'lista': glifos, 'estudio': [list(p) for p in estudio], 'prueba': prueba})
        fo = {g: sum(g in p for p in estudio) for g in glifos}; fd = {g: sum(g in x['distractor'] for x in prueba) for g in glifos}
        print(f'Bloque {nb} ({glifos})')
        print('  apariciones como correcto / como distractor:', ' '.join(f'{g}{fo[g]}/{fd[g]}' for g in glifos))
    verificar(bloques)
    # práctica: la de la tarea original, sin cambios (imagen MemoriaPractice: 20 pares de letras, fila por fila,
    # y las preguntas practica1-5 en su orden). No sigue las reglas de 05A (p. ej. RT es TR invertido, AA no se estudió).
    est = ['EF', 'TR', 'BB', 'AC', 'NC', 'FV', 'HH', 'JJ', 'KM', 'BN', 'YI', 'RC', 'ES', 'NM', 'ON', 'EC', 'RR', 'DT', 'AW', 'WW']
    preg = [('EF', 'AA', 'derecha'), ('AC', 'NN', 'derecha'), ('BN', 'RT', 'izquierda'), ('BB', 'CW', 'izquierda'), ('KM', 'MM', 'izquierda')]
    letras = ''.join(dict.fromkeys(''.join(est)))
    practica = {'lista': letras, 'estudio': [list(p) for p in est],
                'prueba': [{'objetivo': list(t), 'distractor': list(d), 'lado': l, 'posicion_en_grilla': est.index(t) + 1}
                           for t, d, l in preg]}
    return {'practica': practica, 'bloques': bloques, 'semilla_generador': semilla}


if __name__ == '__main__':
    L = main()
    cab = ('/* Listas fijas de la tarea (iguales para todos los participantes), generadas con generar_listas.py.\n'
           '   Reglas de la lista 05A original: ver LEEME.txt. "estudio" está en el orden de la grilla (fila por fila);\n'
           '   "prueba" está en el orden en que se presentan las preguntas. lado = lado de la respuesta correcta. */\n')
    open(os.path.join(AQUI, '..', 'listas.js'), 'w').write(cab + 'const LISTAS = ' + json.dumps(L, ensure_ascii=False, indent=1) + ';\n')
    with open(os.path.join(AQUI, '..', 'listas.csv'), 'w', encoding='utf-8') as f:
        f.write('bloque,lista,pregunta,par_correcto,distractor,lado_correcto,posicion_en_grilla\n')
        for nb, b in [(0, L['practica'])] + list(enumerate(L['bloques'], 1)):
            for i, x in enumerate(b['prueba'], 1):
                f.write(f"{'practica' if nb == 0 else nb},{b['lista']},{i},{''.join(x['objetivo'])},{''.join(x['distractor'])},"
                        f"{x['lado']},{x['posicion_en_grilla']}\n")
    print('listas.js y listas.csv escritos')
