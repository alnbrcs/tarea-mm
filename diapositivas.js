/* Diapositivas de instrucciones, adaptadas de las de la tarea original (E-Prime) a la
   configuración actual: barra espaciadora para avanzar, pares de figuras, listas de 20 pares
   (60 s), flechas del teclado para elegir y confianza de 1 a 4.
   Los esquemas usan pantallas en miniatura dibujadas con los mismos glifos de la tarea (FUENTEFALSA). */
const DIAPOSITIVAS = (() => {
  // ---------------------------------------------------------------------------
  // Pantallas en miniatura
  // ---------------------------------------------------------------------------
  // glifos de FUENTEFALSA (svgGlifo en fuentes/fuentefalsa_glifos.js), con la letra que ocupan en la fuente
  const sim = l => '<span class="simbolo">' + svgGlifo(l) + '</span>';
  const par = (a, b) => '<span class="m-par">' + sim(a) + sim(b) + '</span>';
  // Pares de ejemplo (fijos, para que todos vean las mismas instrucciones). Cada uno junta glifos de bloques
  // distintos, así que ninguno es un par estudiado de la tarea, y generar_listas_v2.py los excluye de los
  // distractores: ninguno aparece en la tarea.
  const EJEMPLO = [['Q', 'D'], ['A', 'V'], ['E', 'K'], ['R', 'N'], ['G', 'P'], ['T', 'L'], ['Y', 'C'], ['H', 'B'], ['U', 'M']];

  function contenidoMini(tipo) {
    if (tipo === 'fijacion') return '<span class="m-cruz">+</span>';
    if (tipo === 'estudio') return '<div class="m-grilla">' + EJEMPLO.map(p => par(p[0], p[1])).join('') + '</div>';
    // Elección y confianza: la misma pantalla de la tarea (mismo HTML y proporciones), reducida a la miniatura,
    // como las miniaturas de las instrucciones originales. Solo los glifos van más grandes que en proporción (10% del
    // ancho de la miniatura, igual que en la miniatura de la lista) para que se distingan.
    if (tipo === 'eleccion') {
      // a la izquierda un par estudiado (AV); a la derecha un distractor como los de la tarea: una figura de la lista de
      // ejemplo (E, de EK) y una que no está en ella (O). EO no aparece en la tarea, ni como par estudiado ni como distractor.
      const parT = (a, b) => '<span class="par">' + sim(a) + sim(b) + '</span>';
      return '<div class="m-marco"><p class="consigna">¿Cuál estaba en la lista?</p>' +
        '<div class="alt izq">' + parT('A', 'V') + '<p class="tecla">Flecha<br>IZQUIERDA</p></div>' +
        '<div class="alt der">' + parT('E', 'O') + '<p class="tecla">Flecha<br>DERECHA</p></div></div>';
    }
    if (tipo === 'confianza') {   // mismo contenido que HTML_CONFIANZA (tarea.js)
      return '<div class="m-marco"><p class="consigna">¿Cuán seguro/a está de su respuesta?</p>' +
        '<div class="opcion" style="--k:0"><b>1</b><span>Muy<br>Inseguro</span></div>' +
        '<div class="opcion" style="--k:1"><b>2</b><span>Algo<br>Inseguro</span></div>' +
        '<div class="opcion" style="--k:2"><b>3</b><span>Algo<br>Seguro</span></div>' +
        '<div class="opcion" style="--k:3"><b>4</b><span>Muy<br>Seguro</span></div></div>';
    }
    return '';
  }

  let nSvg = 0;
  const TEXTO_NOTA_FLECHAS = 'Para responder debe presionar la flecha IZQUIERDA o DERECHA del teclado.';
  const TEXTO_NOTA_CONFIANZA = 'Para responder debe presionar en el teclado el número (1 a 4) que corresponde con su sensación de seguridad.';
  /* Cascada de pantallas con flecha de tiempo.
     La flecha corre paralela a la cascada, por debajo y a la izquierda de las pantallas, sin tocarlas.
     op.w: ancho de cada pantalla (u); op.bucle: flecha curva de vuelta al inicio;
     op.notas: agrega las notas de la etapa de recuerdo (flechas y confianza), unidas a las pantallas
     con líneas punteadas. Las coordenadas se calculan con la primera pantalla en x = 0 y luego se
     desplazan para que nada quede con x negativo. */
  function cascada(tipos, op = {}) {
    const w = op.w || 13, h = w * 0.75, dx = w * 0.6, dy = h * 0.72, n = tipos.length, L = n - 1;
    const pend = dy / dx, sep = 1.2;                      // pendiente de la cascada; separación de la flecha
    const oy = op.bucle ? 6.5 : 1;
    const xLinea = y => -sep + (y - (oy + h + sep)) / pend;  // x de la flecha a la altura y
    const yLinea = x => oy + h + sep + pend * (x + sep);
    const xIni = xLinea(oy + h * 0.7), yIni = oy + h * 0.7;
    const xFin = L * dx + w * 0.45, yFin = yLinea(xFin);
    // rótulo "Tiempo", a la izquierda de la flecha (al inicio, o cerca del final si hay notas)
    const yRot = op.notas ? yFin - 3.5 : oy + h + 1.6;
    const tTop = yRot - 1.4, tLeft = xLinea(yRot) - (op.notas ? 9.8 : 9.6);
    // notas
    const nw1 = 17, nw2 = 18, nh = 15;
    let n1, n2;
    if (op.notas) {
      const yc = oy + h + 0.45 * dy;                     // a la altura del borde izquierdo de la 2.ª pantalla, bajo la 1.ª
      n1 = { x: xLinea(yc - 3) - 1.2 - nw1, y: yc - 3, w: nw1, texto: TEXTO_NOTA_FLECHAS,
             linea: [null, yc, dx, yc] };                // desde el borde derecho de la nota hasta el borde de la pantalla
      n1.linea[0] = n1.x + nw1;
      n2 = { x: xFin + 1.5, y: oy + L * dy + h + 3.5, w: nw2, texto: TEXTO_NOTA_CONFIANZA };
      n2.linea = [n2.x + 2.5, n2.y, n2.x + 2.5, oy + L * dy + h];
    }
    // desplazamiento horizontal para que todo quede dentro
    const minX = Math.min(xIni, tLeft, op.notas ? n1.x : 0);
    const sh = 0.5 - minX;
    const X = x => +(x + sh).toFixed(2);
    const W = X(Math.max(L * dx + w + (op.bucle ? 6 : 1), xFin + 1, op.notas ? n2.x + nw2 + 0.5 : 0));
    const H = +Math.max(yFin + 1, tTop + 3.5, op.notas ? n2.y + nh : 0).toFixed(2);
    const id = 'flecha' + (++nSvg);
    const svg = (contenido, z) => '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:calc(var(--u)*' + W +
      ');height:calc(var(--u)*' + H + ');z-index:' + z + '">' + contenido + '</svg>';
    const punta = '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" ' +
      'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#000"/></marker></defs>';
    let trazos = punta + '<line x1="' + X(xIni) + '" y1="' + yIni + '" x2="' + X(xFin) + '" y2="' + yFin +
      '" stroke="#000" stroke-width="0.22" marker-end="url(#' + id + ')"/>';
    if (op.bucle) {
      const sx = L * dx + w * 0.8, sy = oy + L * dy, ex = w + 0.6, ey = oy + h * 0.25;
      trazos += '<path d="M' + X(sx) + ',' + sy + ' C' + X(sx + 5) + ',' + (sy - h * 1.2) + ' ' + X(ex + dx * 1.6) + ',' + (ey - h * 0.9) +
        ' ' + X(ex) + ',' + ey + '" fill="none" stroke="#000" stroke-width="0.22" marker-end="url(#' + id + ')"/>';
    }
    if (op.notas) {
      [n1, n2].forEach(nt => {
        trazos += '<line x1="' + X(nt.linea[0]) + '" y1="' + nt.linea[1] + '" x2="' + X(nt.linea[2]) + '" y2="' + nt.linea[3] +
          '" stroke="#000" stroke-width="0.22" stroke-dasharray="0.7 0.55"/>';
      });
    }
    let html = '<div class="m-casc" style="width:calc(var(--u)*' + W + ');height:calc(var(--u)*' + H + ')">' + svg(trazos, 0);
    tipos.forEach((t, i) => {
      html += '<div class="m-pant" style="left:calc(var(--u)*' + X(i * dx) + ');top:calc(var(--u)*' + (oy + i * dy) +
        ');width:calc(var(--u)*' + w + ');height:calc(var(--u)*' + h + ');--mw:' + w + ';z-index:' + (i + 1) + '">' + contenidoMini(t) + '</div>';
    });
    html += '<span class="m-tiempo" style="left:calc(var(--u)*' + X(tLeft) + ');top:calc(var(--u)*' + tTop + ')">Tiempo</span>';
    if (op.notas) {
      [n1, n2].forEach(nt => {
        html += '<div class="m-nota" style="left:calc(var(--u)*' + X(nt.x) + ');top:calc(var(--u)*' + nt.y +
          ');width:calc(var(--u)*' + nt.w + ');z-index:20">' + nt.texto + '</div>';
      });
    }
    return html + '</div>';
  }

  // ---------------------------------------------------------------------------
  // Textos
  // ---------------------------------------------------------------------------
  const pie = txt => '<p class="d-pie">Presione la BARRA ESPACIADORA para ' + txt + '</p>';
  const PIE = pie('continuar');
  const centro = (contenido, margen) => '<div class="d-centro" style="margin-top:calc(var(--u)*' + (margen || 2) + ')">' + contenido + '</div>';

  const L_RETENCION =
    '<li>Se le presentará una lista con 20 pares de figuras, y usted deberá memorizar qué pares aparecen juntos.</li>' +
    // %SEG_ESTUDIO% lo reemplaza tarea.js con CONFIG.SEG_ESTUDIO
    '<li>Tendrá %SEG_ESTUDIO% segundos para memorizar los 20 pares.</li>' +
    // %AVISO_SEG% lo reemplaza tarea.js con CONFIG.AVISO_SEG (si es null, la viñeta no aparece)
    '<li>Cuando queden %AVISO_SEG% segundos para finalizar esta etapa de retención, usted verá un texto en la parte inferior de la pantalla que le avisará.</li>';
  const L_RECUERDO =
    '<li>Las figuras se irán de la pantalla y aparecerá una serie de preguntas con dos alternativas.</li>' +
    '<li>Su tarea consiste en indicar cuál de las dos alternativas corresponde a un par que estaba en la lista memorizada.</li>' +
    '<li>Para indicar su respuesta debe presionar la flecha IZQUIERDA o DERECHA del teclado. Tiene 8 segundos para responder.</li>';
  const L_CONFIANZA =
    '<li>Finalmente, se le preguntará <span class="d-rojo">cuán seguro(a) está de la respuesta que acaba de dar</span> en una escala ' +
    'que va <span class="d-rojo">de (1) muy inseguro a (4) muy seguro</span>. Para responder debe presionar en el teclado el número ' +
    'que corresponde con su propia sensación de seguridad.</li>';

  const ESQUEMA_RECUERDE =
    '<div class="d-cols">' +
    '<div><p class="d-col-titulo">Primero se presentará la<br><span class="d-verde">etapa de retención</span></p>' +
    centro(cascada(['fijacion', 'estudio'], { w: 12 }), 3) + '</div>' +
    '<div><p class="d-col-titulo">Luego se presentará la<br><span class="d-naranja">etapa de recuerdo</span></p>' +
    centro(cascada(['fijacion', 'eleccion', 'confianza'], { w: 11, bucle: true, notas: true }), 0) + '</div>' +
    '</div>';

  const inicio = [
    // 1. Portada
    '<div class="d-logos"><img src="img/logo-ciae.png" alt="CIAE"><img src="img/logo-ie.png" alt="Instituto de Estudios Avanzados en Educación"></div>' +
    '<div class="d-portada"><p>LABORATORIO DE NEUROCIENCIAS,</p><p>COGNICIÓN Y EDUCACIÓN</p></div>' + PIE,

    // 2. Introducción
    '<p class="d-titulo">INSTRUCCIONES</p>' +
    '<p style="line-height:1.9">A continuación usted deberá responder una <span class="d-azul">tarea de memoria</span><br>' +
    'que consta de <span class="d-azul">2 etapas</span>.</p>' +
    '<img class="d-icono" src="img/icono-memoria.png" alt="">' + PIE,

    // 3. Primera etapa
    '<p class="d-titulo">TAREA</p><p class="d-sub">La <span class="d-verde">primera etapa</span> es de retención.</p>' +
    '<ul class="d-lista">' + L_RETENCION + '</ul>' + centro(cascada(['fijacion', 'estudio'], { w: 17 }), 4) + PIE,

    // 4. Segunda etapa
    '<p class="d-titulo">TAREA</p><p class="d-sub">La <span class="d-naranja">segunda etapa</span> es de recuerdo.</p>' +
    '<ul class="d-lista">' + L_RECUERDO + '</ul>' + centro(cascada(['fijacion', 'eleccion'], { w: 17 }), 2) + PIE,

    // 5. Segunda etapa, con la confianza
    '<p class="d-titulo">TAREA</p><p class="d-sub">La <span class="d-naranja">segunda etapa</span> es de recuerdo.</p>' +
    '<ul class="d-lista">' + L_RECUERDO + L_CONFIANZA + '</ul>' + centro(cascada(['fijacion', 'eleccion', 'confianza'], { w: 12 }), 0) + PIE,

    // 6. Importante
    '<p class="d-titulo">TAREA</p><p class="d-sub d-azul-osc">IMPORTANTE</p>' +
    '<div class="d-cols">' +
    '<div><p class="d-col-titulo">La <span class="d-naranja">etapa de recuerdo</span> (preguntas con alternativas) se repetirá ' +
    '20 veces, una por cada par de la lista.</p>' + centro(cascada(['fijacion', 'eleccion', 'confianza'], { bucle: true }), 3) + '</div>' +
    '<div><p class="d-col-titulo">Una vez contestadas las 20 preguntas, comenzará una <span class="d-verde">nueva etapa de retención</span>, ' +
    'seguida por <span class="d-naranja">su respectiva etapa de recuerdo</span>.</p>' +
    centro(cascada(['fijacion', 'estudio'], { w: 10 }) + cascada(['fijacion', 'eleccion', 'confianza'], { w: 10, bucle: true }), 3) +
    '</div></div>' + PIE,

    // 7. Práctica
    '<p class="d-titulo">PRÁCTICA</p>' +
    '<p>Antes de comenzar con la tarea se realizará una sesión de práctica.<br>El propósito de esta etapa es que se familiarice con la tarea.</p>' +
    '<p style="margin-top:calc(var(--u)*1.5)">En la práctica verá <span class="d-azul">letras</span> en lugar de figuras, y se le indicará si acertó.</p>' +
    '<p class="d-rojo-vivo" style="margin:calc(var(--u)*2.5) 0 calc(var(--u)*1.5)">Recuerde:</p>' + ESQUEMA_RECUERDE +
    pie('comenzar la práctica'),
  ];

  // 8. Tras la práctica
  const finPractica =
    '<p class="d-titulo" style="font-size:calc(var(--u)*3);line-height:1.4">¡BIEN! La práctica terminó.<br>Ahora comenzaremos con la tarea.</p>' +
    '<p>Ahora verá <span class="d-azul">figuras</span> en lugar de letras, y ya no se le indicará si acertó.</p>' +
    '<p class="d-rojo-vivo" style="margin:calc(var(--u)*2.5) 0 calc(var(--u)*1.5)">Recuerde:</p>' + ESQUEMA_RECUERDE +
    pie('comenzar la tarea');

  // 9. Final
  // pie para el participante (sirve también a distancia), como "Presione 2 para finalizar" del cartel final original
  const fin = '<div class="d-final"><p>¡MUY BIEN!</p><p>LA TAREA HA FINALIZADO.</p><p>GRACIAS POR PARTICIPAR.</p></div>' +
    pie('finalizar');

  // 10. Entre bloques (cartelfinbloques.png de la tarea original, con la barra espaciadora en vez del "2")
  const nuevoCiclo = '<div class="d-ciclo"><p>¡ATENCIÓN!</p><p>UN NUEVO CICLO DE</p>' +
    '<p><span class="d-verde-ciclo">RETENCIÓN</span> Y <span class="d-naranja">RECUERDO</span></p><p>ESTÁ POR EMPEZAR</p></div>' +
    pie('comenzar el nuevo ciclo');

  return { inicio, finPractica, fin, nuevoCiclo };
})();
