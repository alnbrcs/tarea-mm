/* Tarea de metamemoria asociativa con fuentes falsas (jsPsych 8)
   =============================================================
   Diseño: la tarea original (E-Prime) con todos los bloques armados como su lista 05A, con las listas de la
   versión 2 (listas.js; ver LEEME.txt).
   Cada bloque:
     1. Estudio: la lista completa de 20 pares se muestra en una grilla de 4 x 5 durante 60 s.
     2. Prueba: 20 ensayos. Fijación de 1 s; luego "¿Cuál estaba en la lista?" con dos pares: uno
        estudiado y un distractor con un glifo de la lista y uno de otra lista. Se elige con las flechas
        (máximo 8 s, como la original; si no responde, "¡Muy lento!" por 1 s).
     3. "¿Cuán seguro/a está de su respuesta?": de 1 (Muy Inseguro) a 4 (Muy Seguro).
   Fases: práctica con letras (la de la tarea original, con retroalimentación) y 3 bloques fijos, iguales para todos
   (listas.js: 9, 9 y 8 glifos). Solo los bloques se usan para meta-d' y M-ratio.
   Símbolos: los 26 glifos de FUENTEFALSA.ttf, la fuente de la tarea original, dibujados con
   trazo normal desde su cuadrícula de celdas (fuentes/fuentefalsa_glifos.js). La práctica usa
   letras reales. */

// ===========================================================================
// PARÁMETROS (se pueden ajustar después del piloto)
// ===========================================================================
const CONFIG = {
  // Tiempos
  SEG_ESTUDIO: 60,            // memorización de cada lista de 20 pares, como la original (el piloto final usó 90 s)
  SEG_ESTUDIO_PRACTICA: 30,   // práctica: la lista original de 20 pares de letras, 30 s como en la original
  AVISO_SEG: 10,              // aviso "Quedan 10 segundos" en cada memorización, como la original; null = sin aviso
                              // (la diapositiva 3 de instrucciones lo anuncia con este mismo número)
  DUR_FIJACION: 1000,         // ms; cruz de fijación antes de cada lista y antes de cada elección
  LIMITE_ELECCION: 8000,      // ms, como la original; null = sin límite
  LIMITE_CONFIANZA: 30000,    // ms; null = sin límite
  DUR_MUY_LENTO: 1000,        // ms; pantalla "¡Muy lento!" si no responde la elección a tiempo (como la original)
  DUR_FEEDBACK_PRACTICA: 1200,
  // Presentación
  TAMANO_SIMBOLO_VH: 5.3,     // alto de un glifo típico (10 celdas de la fuente), en % del alto de la pantalla, como la
                              // original (38 de 720 px). Se redondea para que cada celda mida un número entero de
                              // píxeles (bordes nítidos) y se reduce si la grilla no cabe.
  GROSOR_EXTRA: 0.25,         // engrosamiento del trazo, en celdas (+25%), redondeado a píxeles enteros
  // Espaciado de la lista de práctica original (MemoriaPractice, 16:9, 1280 x 720), medido en alturas de glifo de la
  // original (38 de 720 px), para todas las listas:
  COLUMNA_GLIFOS: 5.81,       // distancia entre centros de columnas: 220,8 px = 5,81 alturas de glifo
  FILA_GLIFOS: 3.28,          // distancia entre centros de filas: 124,8 px = 3,28 alturas de glifo
  SEPARACION_PAR: 1,          // espacio entre los dos glifos de un par, en celdas (4 px = 1,05 celdas)
  // Datos
  DATAPIPE_ID: 'Ih1Q38yyEMW2', // experimento en DataPipe (pipe.jspsych.org), que guarda cada CSV en Google Drive.
                              // '' = no se envía nada: el CSV solo se descarga en el computador.
};

// ===========================================================================
// Símbolos
// ===========================================================================
// svgGlifo (fuentes/fuentefalsa_glifos.js) dibuja cada glifo desde su cuadrícula de celdas.
// Los glifos se registran en los datos con la letra que ocupan en FUENTEFALSA.ttf (como en las listas originales: QW, AS...)
const CONJUNTO_SIMBOLOS = {
  nombre: l => l,
  html: l => '<span class="simbolo">' + svgGlifo(l) + '</span>',
};
// Práctica: letras mayúsculas reales (los pares de la práctica original), en Inter de trazo normal
const CONJUNTO_LETRAS = {
  nombre: l => l,
  html: l => '<span class="letra">' + l + '</span>',
};

// Alto de los símbolos: TAMANO_SIMBOLO_VH del alto de la ventana, redondeado a celdas de un número entero de
// píxeles del monitor. Se recalcula si cambia la ventana (p. ej. al pasar a pantalla completa).
function ajustarTamano() {
  const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
  let celda = Math.max(1, Math.round(CONFIG.TAMANO_SIMBOLO_VH / 100 * H * dpr / 10));   // píxeles del monitor
  // Los pares de la grilla de estudio (5 columnas, 4 filas) deben caber en la ventana y terminar sobre el aviso de
  // tiempo (2,3 alturas de glifo = ancho del par más ancho; 1,2 = alto de un glifo con su engrosamiento).
  const cabe = c => {
    const alto = 10 * c / dpr;
    return (4 * CONFIG.COLUMNA_GLIFOS + 2.3) * alto <= 0.98 * W && (3 * CONFIG.FILA_GLIFOS + 1.2) * alto <= 0.84 * H;
  };
  while (celda > 1 && !cabe(celda)) celda--;
  T.altoSimboloPx = 10 * celda / dpr;
  // engrosamiento en píxeles enteros, repartido entre izquierda/arriba y derecha/abajo
  const extra = Math.max(1, Math.round(CONFIG.GROSOR_EXTRA * celda));
  FF_ENGROSE.a = Math.floor(extra / 2) / celda;
  FF_ENGROSE.b = (extra - Math.floor(extra / 2)) / celda;
  const raiz = document.documentElement.style;
  raiz.setProperty('--tam', T.altoSimboloPx + 'px');
  raiz.setProperty('--col', CONFIG.COLUMNA_GLIFOS);
  raiz.setProperty('--fila', CONFIG.FILA_GLIFOS);
  raiz.setProperty('--sep-par', CONFIG.SEPARACION_PAR);
}

// ===========================================================================
// Estado de la sesión
// ===========================================================================
const PARAMS = new URLSearchParams(window.location.search);
const MODO_RAPIDO = PARAMS.has('rapido');          // solo para revisar la tarea: tiempos 20 veces más cortos
const ESCALA_TIEMPO = MODO_RAPIDO ? 0.05 : 1;

const T = {
  info: {},
  filas: [],
  archivo: '',
  contadorGlobal: 0,
  actual: null,          // bloque en curso (o la práctica)
  ensayo: null,          // ensayo de prueba en curso
  altoSimboloPx: null,
  terminada: false,
  nota: '',
  descargado: false,     // sin DataPipe: el CSV se descarga una sola vez
};
window.TAREA = T;   // permite revisar el estado desde la consola

const COLUMNAS = ['participante', 'sesion', 'fecha', 'modo_rapido', 'navegador',
  'pantalla', 'ventana', 'alto_simbolo_px', 'fase', 'bloque', 'lista', 'n_glifos', 'seg_estudio',
  'ensayo_bloque', 'ensayo_global', 'posicion_en_grilla', 'objetivo_izq', 'objetivo_der', 'distractor_izq',
  'distractor_der', 'lado_correcto',
  'respuesta', 'omitida', 'correcta', 'rt', 'confianza', 'rt_confianza', 'confianza_omitida', 'lista_estudio',
  'version_listas'];

// ===========================================================================
// Datos: CSV, respaldo en el navegador y descarga
// ===========================================================================
function aCSV(filas) {
  const esc = v => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return COLUMNAS.join(',') + '\n' + filas.map(f => COLUMNAS.map(c => esc(f[c])).join(',')).join('\n') + '\n';
}

function respaldar() {
  try {
    localStorage.setItem('metamemoria|' + T.archivo, aCSV(T.filas));
  } catch (e) { /* sin espacio o almacenamiento bloqueado: se sigue igual */ }
}

function descargar(nombre, texto) {
  const blob = new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function registrarFila(extra) {
  const a = T.actual, e = T.ensayo;
  const fila = Object.assign({}, T.info, {
    alto_simbolo_px: T.altoSimboloPx, fase: a.fase, bloque: a.fase === 'practica' ? 0 : a.n, lista: a.lista,
    n_glifos: a.lista.length, seg_estudio: a.segEstudio, ensayo_bloque: a.i + 1, ensayo_global: ++T.contadorGlobal,
    posicion_en_grilla: e.posicion,
    objetivo_izq: a.conj.nombre(e.objetivo[0]), objetivo_der: a.conj.nombre(e.objetivo[1]),
    distractor_izq: a.conj.nombre(e.distractor[0]), distractor_der: a.conj.nombre(e.distractor[1]),
    lado_correcto: e.ladoCorrecto,
    lista_estudio: a.listaTexto,
  }, extra);
  T.filas.push(fila);
  a.filas.push(fila);
  respaldar();
  return fila;
}

// ===========================================================================
// Pantallas
// ===========================================================================
function htmlPar(conj, par) {
  // letras de la práctica: juntas como texto ("EF"), como en la imagen original; glifos: separados por SEPARACION_PAR
  return '<span class="par' + (conj === CONJUNTO_LETRAS ? ' letras' : '') + '">' + conj.html(par[0]) + conj.html(par[1]) + '</span>';
}

function columnasGrilla(k) {
  const filas = Math.ceil(k / 5);
  return Math.ceil(k / filas);
}

function htmlEstudio() {
  const a = T.actual;
  const celdas = a.pares.map(p => '<div class="celda">' + htmlPar(a.conj, p) + '</div>').join('');
  return '<div data-pantalla="estudio" class="grilla" style="grid-template-columns: repeat(' +
    columnasGrilla(a.pares.length) + ', calc(var(--tam) * var(--col)))">' + celdas + '</div>' +
    (CONFIG.AVISO_SEG ? '<div class="aviso-tiempo" id="aviso-tiempo">Quedan <b>' + CONFIG.AVISO_SEG + ' segundos</b></div>' : '');
}

function htmlEleccion() {
  const a = T.actual, e = T.ensayo;
  const izq = e.ladoCorrecto === 'izquierda' ? e.objetivo : e.distractor;
  const der = e.ladoCorrecto === 'izquierda' ? e.distractor : e.objetivo;
  // textos y disposición de la original (P01_Meta10A_Der); "Flecha" en lugar de "Click" porque se responde con el teclado
  return '<div data-pantalla="eleccion" class="marco">' +
    '<p class="consigna">¿Cuál estaba en la lista?</p>' +
    '<div class="alt izq">' + htmlPar(a.conj, izq) + '<p class="tecla">Flecha<br>IZQUIERDA</p></div>' +
    '<div class="alt der">' + htmlPar(a.conj, der) + '<p class="tecla">Flecha<br>DERECHA</p></div></div>';
}

// textos y disposición de la original (Diapositiva22)
const HTML_CONFIANZA =
  '<div data-pantalla="confianza" class="marco">' +
  '<p class="consigna">¿Cuán seguro/a está de su respuesta?</p>' +
  '<div class="opcion" style="--k:0"><b>1</b><span>Muy<br>Inseguro</span></div>' +
  '<div class="opcion" style="--k:1"><b>2</b><span>Algo<br>Inseguro</span></div>' +
  '<div class="opcion" style="--k:2"><b>3</b><span>Algo<br>Seguro</span></div>' +
  '<div class="opcion" style="--k:3"><b>4</b><span>Muy<br>Seguro</span></div></div>';

// Pone en las instrucciones los segundos de memorización y del aviso de tiempo (o quita la viñeta si no hay aviso)
function textoAviso(html) {
  html = html.replace(/%SEG_ESTUDIO%/g, CONFIG.SEG_ESTUDIO);
  return CONFIG.AVISO_SEG ? html.replace(/%AVISO_SEG%/g, CONFIG.AVISO_SEG)
                          : html.replace(/<li>[^<]*%AVISO_SEG%[^<]*<\/li>/g, '');
}

function pantallaDiapo(html, nombre, extra) {
  return Object.assign({
    type: jsPsychHtmlKeyboardResponse,
    stimulus: '<div class="diapo" data-pantalla="' + nombre + '">' + html + '</div>',
    choices: [' '],
  }, extra || {});
}

// Guardado de los datos
// - Con DataPipe (CONFIG.DATAPIPE_ID), como en la réplica de la tarea original: la extensión de DataPipe para jsPsych
//   (jspsych/extension-pipe.js) va guardando cada ensayo durante la sesión, para recuperar las sesiones que se cortan
//   (llegan a Google Drive como .partial.json), y al terminar envía el CSV. Mientras tanto muestra "Guardando datos…"
//   y luego "Datos guardados…". Si el envío falla, el CSV se descarga en el computador y aparece un aviso.
// - Sin DataPipe (CONFIG.DATAPIPE_ID = ''): el CSV se descarga al llegar a la diapositiva final, como antes.
// En ambos casos queda el respaldo del navegador mientras no se confirme el envío.
const mensajeFinal = html => '<div class="texto final" data-pantalla="datos-guardados">' + html + '</div>';

function extensionDataPipe() {
  return {
    type: jsPsychExtensionPipe,
    params: {
      experiment_id: CONFIG.DATAPIPE_ID,
      filename: () => T.archivo,
      data_string: () => aCSV(T.filas),   // sin BOM: con BOM, la validación de DataPipe no reconoce el primer campo
      wait_message: mensajeFinal('<p>Guardando datos. Por favor, no cierre esta página.</p>'),
      done_message: mensajeFinal('<p>Datos guardados. ¡Gracias por participar! Ya puede cerrar esta página.</p>'),
      on_save: resultado => {
        window.onbeforeunload = null;
        if (resultado.ok) {
          try { localStorage.removeItem('metamemoria|' + T.archivo); } catch (e) { /* almacenamiento bloqueado */ }
          return;
        }
        descargar(T.archivo, aCSV(T.filas));
        document.getElementById('tarea').innerHTML = mensajeFinal(
          '<p>No se pudieron enviar los datos por internet.</p>' +
          '<p>Se descargó en este computador:<br><b>' + T.archivo + '</b></p>' +
          '<p>Por favor, envíeselo a la persona a cargo del estudio.</p>');
      },
    },
  };
}

function guardarDatos() {
  if (CONFIG.DATAPIPE_ID || T.descargado) return;
  T.descargado = true;
  window.onbeforeunload = null;
  respaldar();
  descargar(T.archivo, aCSV(T.filas));
}

// ===========================================================================
// Bloques (listas fijas de listas.js, iguales para todos)
// ===========================================================================
function prepararBloque(fase, def, n) {
  const conj = fase === 'practica' ? CONJUNTO_LETRAS : CONJUNTO_SIMBOLOS;
  T.actual = {
    fase, conj, n, lista: def.lista, pares: def.estudio, prueba: def.prueba, k: def.prueba.length,
    segEstudio: fase === 'practica' ? CONFIG.SEG_ESTUDIO_PRACTICA : CONFIG.SEG_ESTUDIO,
    i: 0, filas: [],
    listaTexto: def.estudio.map(p => conj.nombre(p[0]) + '-' + conj.nombre(p[1])).join('|'),
  };
}

function nodoMiniblock() {
  // Entre bloques (antes de los bloques 2 y 3): el cartel de la tarea original. La práctica y el bloque 1
  // parten directo desde la diapositiva anterior, como en la original.
  const inicio = {
    timeline: [{
      type: jsPsychHtmlKeyboardResponse,
      stimulus: () => '<div class="diapo" data-pantalla="nuevo-ciclo">' + DIAPOSITIVAS.nuevoCiclo + '</div>',
      choices: [' '],
    }],
    conditional_function: () => T.actual.fase === 'principal' && T.actual.n > 1,
  };
  const estudio = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: htmlEstudio,
    choices: 'NO_KEYS',
    trial_duration: () => T.actual.segEstudio * 1000 * ESCALA_TIEMPO,
    on_load: () => {
      if (!CONFIG.AVISO_SEG) return;
      const espera = (T.actual.segEstudio - CONFIG.AVISO_SEG) * 1000 * ESCALA_TIEMPO;
      T.timerAviso = setTimeout(() => {
        const el = document.getElementById('aviso-tiempo'); if (el) el.style.visibility = 'visible';
      }, Math.max(0, espera));
    },
    on_finish: () => clearTimeout(T.timerAviso),
  };
  // Cruz de fijación de 1 s antes de cada lista (como la original)
  const fijacionEstudio = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: '<div data-pantalla="fijacion-estudio" class="fijacion">+</div>',
    choices: 'NO_KEYS',
    trial_duration: () => CONFIG.DUR_FIJACION * ESCALA_TIEMPO,
  };
  const fijacion = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: '<div data-pantalla="fijacion" class="fijacion">+</div>',
    choices: 'NO_KEYS',
    trial_duration: () => CONFIG.DUR_FIJACION * ESCALA_TIEMPO,
    on_start: () => {
      const a = T.actual, p = a.prueba[a.i];
      T.ensayo = { objetivo: p.objetivo, distractor: p.distractor, ladoCorrecto: p.lado,
                   posicion: p.posicion_en_grilla };
    },
  };
  const eleccion = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: htmlEleccion,
    choices: ['ArrowLeft', 'ArrowRight'],
    trial_duration: () => CONFIG.LIMITE_ELECCION ? CONFIG.LIMITE_ELECCION * ESCALA_TIEMPO : null,
    on_finish: data => {
      const e = T.ensayo;
      if (data.response === null || data.response === undefined) {
        e.omitida = true;
        data.fila = registrarFila({ respuesta: '', omitida: 1, correcta: '', rt: '', confianza: '', rt_confianza: '', confianza_omitida: 0 });
      } else {
        e.omitida = false;
        e.respuesta = String(data.response).toLowerCase() === 'arrowleft' ? 'izquierda' : 'derecha';
        e.correcta = e.respuesta === e.ladoCorrecto ? 1 : 0;
        e.rt = data.rt;
      }
    },
  };
  // Si no respondió en 8 s: "¡Muy lento!" por 1 s y luego la cruz del ensayo siguiente (sin confianza), como la original
  const muyLento = {
    timeline: [{
      type: jsPsychHtmlKeyboardResponse,
      stimulus: '<div data-pantalla="muy-lento" class="muy-lento">¡Muy lento!</div>',
      choices: 'NO_KEYS',
      trial_duration: () => CONFIG.DUR_MUY_LENTO * ESCALA_TIEMPO,
    }],
    conditional_function: () => T.ensayo.omitida,
  };
  const confianza = {
    timeline: [{
      type: jsPsychHtmlKeyboardResponse,
      stimulus: HTML_CONFIANZA,
      choices: ['1', '2', '3', '4'],
      trial_duration: () => CONFIG.LIMITE_CONFIANZA ? CONFIG.LIMITE_CONFIANZA * ESCALA_TIEMPO : null,
      on_finish: data => {
        const e = T.ensayo, sinConfianza = data.response === null || data.response === undefined;
        data.fila = registrarFila({
          respuesta: e.respuesta, omitida: 0, correcta: e.correcta, rt: (e.rt / 1000).toFixed(3),
          confianza: sinConfianza ? '' : parseInt(data.response, 10),
          rt_confianza: sinConfianza ? '' : (data.rt / 1000).toFixed(3),
          confianza_omitida: sinConfianza ? 1 : 0,
        });
      },
    }],
    conditional_function: () => !T.ensayo.omitida,
  };
  const retro = {
    timeline: [{
      type: jsPsychHtmlKeyboardResponse,
      stimulus: () => '<div data-pantalla="retro" class="retro">' +
        (T.ensayo.correcta ? 'Correcto' : 'Incorrecto') + '</div>',
      choices: 'NO_KEYS',
      trial_duration: () => CONFIG.DUR_FEEDBACK_PRACTICA * ESCALA_TIEMPO,
    }],
    conditional_function: () => T.actual.fase === 'practica' && !T.ensayo.omitida,   // sin respuesta: ya vio "¡Muy lento!"
  };
  const prueba = {
    timeline: [fijacion, eleccion, muyLento, confianza, retro],
    loop_function: () => { T.actual.i += 1; return T.actual.i < T.actual.k; },
  };
  return {
    timeline: [inicio, fijacionEstudio, estudio, prueba],
    conditional_function: () => T.actual !== null,
  };
}

function prepararNodo(fase, def, n) {
  return { type: jsPsychCallFunction, func: () => prepararBloque(fase, def, n) };
}

const practica = { timeline: [prepararNodo('practica', LISTAS.practica, 0), nodoMiniblock()] };

// Los 3 bloques, en el orden fijo de listas.js (9, 9 y 8 glifos)
const bloques = LISTAS.bloques.map((def, i) => ({ timeline: [prepararNodo('principal', def, i + 1), nodoMiniblock()] }));

// Textos: ver diapositivas.js (instrucciones adaptadas de la tarea original)

// ===========================================================================
// Inicio
// ===========================================================================
function fechaArchivo(d) {
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '_' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}

async function cargarFuente() {
  // texto: Inter (fuentes/inter.css); se carga antes de empezar para que nunca se vea otra fuente.
  // Los glifos de la tarea no necesitan fuente: se dibujan como SVG (fuentes/fuentefalsa_glifos.js).
  await Promise.all(['400 16px Inter', '700 16px Inter', 'italic 400 16px Inter', 'italic 700 16px Inter'].map(x => document.fonts.load(x)));
  return document.fonts.check('700 16px Inter') && document.fonts.check('400 16px Inter') && typeof FUENTEFALSA === 'object';
}

function iniciarTarea(codigo, sesion) {
  // Durante la tarea el clic derecho no abre el menú del navegador
  document.addEventListener('contextmenu', e => e.preventDefault());
  const ahora = new Date();
  const limpio = codigo.replace(/[^A-Za-z0-9_-]/g, '_');
  // en modo rápido el nombre termina en _RAPIDO, para reconocer y borrar las pruebas en Google Drive
  T.archivo = limpio + '_s' + sesion.replace(/[^A-Za-z0-9_-]/g, '_') + '_' + fechaArchivo(ahora) +
    (MODO_RAPIDO ? '_RAPIDO' : '') + '.csv';
  T.info = {
    participante: codigo, sesion: sesion,
    fecha: ahora.toISOString().slice(0, 16).replace('T', ' '),
    modo_rapido: MODO_RAPIDO ? 1 : 0,
    navegador: navigator.userAgent,
    pantalla: screen.width + 'x' + screen.height,
    ventana: window.innerWidth + 'x' + window.innerHeight,
    version_listas: LISTAS.version || 1,   // versión de listas.js (las del piloto, sin número, son la 1)
  };
  ajustarTamano();
  window.addEventListener('resize', ajustarTamano);

  const jsPsych = initJsPsych({
    display_element: 'tarea',
    extensions: CONFIG.DATAPIPE_ID ? [extensionDataPipe()] : [],
    on_finish: () => {
      T.terminada = true;
      if (CONFIG.DATAPIPE_ID) return;   // la extensión de DataPipe envía los datos y muestra los mensajes finales
      guardarDatos();
      mostrarFinal();
    },
  });
  T.jsPsych = jsPsych;

  // Ctrl + Shift + Q: el investigador termina la sesión (los datos se guardan igual)
  document.addEventListener('keydown', ev => {
    if (ev.ctrlKey && ev.shiftKey && (ev.key === 'Q' || ev.key === 'q') && !T.terminada) {
      T.nota = 'Sesión terminada por el investigador.';
      jsPsych.abortExperiment();
    }
  });
  window.onbeforeunload = () => '¿Salir de la tarea? Los datos se guardan como respaldo en el navegador.';

  const timeline = [
    { type: jsPsychFullscreen, fullscreen_mode: true,
      message: '<p>La tarea se mostrará en pantalla completa.</p>', button_label: 'Continuar' },
    ...DIAPOSITIVAS.inicio.map((html, i) => pantallaDiapo(textoAviso(html), 'instrucciones-' + (i + 1))),
    practica,
    pantallaDiapo(DIAPOSITIVAS.finPractica, 'inicio-tarea'),
    ...bloques,
    pantallaDiapo(DIAPOSITIVAS.fin, 'fin', { on_load: guardarDatos }),   // sin DataPipe, los datos se descargan al mostrarla
    { type: jsPsychFullscreen, fullscreen_mode: false },
  ];
  document.getElementById('inicio').style.display = 'none';
  jsPsych.run(timeline);
}

// Sin DataPipe: resumen para el investigador, como antes
function mostrarFinal() {
  const cont = document.getElementById('tarea');
  const pp = T.filas.filter(f => f.fase === 'principal' && f.omitida === 0);
  const pct = filas => filas.length ? (100 * filas.reduce((s, f) => s + f.correcta, 0) / filas.length).toFixed(0) + '%' : '—';
  const porBloque = LISTAS.bloques.map((b, i) => 'bloque ' + (i + 1) + ': ' + pct(pp.filter(f => f.bloque === i + 1))).join(', ');
  const om = T.filas.filter(f => f.fase === 'principal' && f.omitida === 1).length;
  cont.innerHTML = '<div class="texto final" data-pantalla="datos-guardados">' +
    '<p><b>Datos guardados</b> en la carpeta de descargas como:</p><p class="archivo">' + T.archivo + '</p>' +
    '<p>Acierto: ' + pct(pp) + ' (' + porBloque + ') &nbsp;|&nbsp; sin respuesta: ' + om + '</p>' +
    (T.nota ? '<p>' + T.nota + '</p>' : '') +
    '<p><button id="redescargar">Descargar de nuevo</button></p></div>';
  document.getElementById('redescargar').onclick = () => descargar(T.archivo, aCSV(T.filas));
}

// Recuperación de respaldos (sesiones interrumpidas)
function mostrarRespaldos() {
  const lista = document.getElementById('respaldos');
  const claves = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const c = localStorage.key(i);
      if (c && c.startsWith('metamemoria|')) claves.push(c);
    }
  } catch (e) { /* almacenamiento bloqueado */ }
  claves.sort().reverse();
  if (!claves.length) { lista.innerHTML = '<p>No hay respaldos guardados en este navegador.</p>'; return; }
  lista.innerHTML = '<p>Respaldos en este navegador:</p>' + claves.map((c, i) =>
    '<div class="respaldo">' + c.slice(12) + ' <button data-i="' + i + '" class="bajar">Descargar</button>' +
    ' <button data-i="' + i + '" class="borrar">Borrar</button></div>').join('');
  lista.querySelectorAll('.bajar').forEach(b => {
    b.onclick = () => descargar(claves[b.dataset.i].slice(12), localStorage.getItem(claves[b.dataset.i]));
  });
  lista.querySelectorAll('.borrar').forEach(b => {
    b.onclick = () => { if (confirm('¿Borrar este respaldo?')) { localStorage.removeItem(claves[b.dataset.i]); mostrarRespaldos(); } };
  });
}

window.addEventListener('DOMContentLoaded', async () => {
  ['img/logo-ciae.png', 'img/logo-ie.png', 'img/icono-memoria.png'].forEach(src => { new Image().src = src; });
  if (MODO_RAPIDO) document.getElementById('aviso-rapido').style.display = 'block';
  let ok = false;
  try { ok = await cargarFuente(); } catch (e) { ok = false; }
  if (!ok) {
    document.getElementById('inicio').innerHTML = '<p class="error">No se pudieron cargar las fuentes (Inter o los glifos de FUENTEFALSA). ' +
      'Revisa que la carpeta "fuentes" esté junto a index.html.</p>';
    return;
  }
  document.getElementById('formulario').addEventListener('submit', ev => {
    ev.preventDefault();
    const codigo = document.getElementById('codigo').value.trim();
    const sesion = document.getElementById('sesion').value.trim();
    if (!codigo) { document.getElementById('codigo').focus(); return; }
    const campoSesion = document.getElementById('sesion');
    // solo números enteros desde 1 (badInput: Firefox deja escribir letras en campos numéricos)
    if (campoSesion.validity.badInput || !/^[1-9][0-9]*$/.test(sesion)) { campoSesion.focus(); return; }
    iniciarTarea(codigo, sesion);
  });
  document.getElementById('ver-respaldos').addEventListener('click', ev => { ev.preventDefault(); mostrarRespaldos(); });
});
