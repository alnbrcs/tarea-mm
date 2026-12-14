# Prepara los datos de la tarea de metamemoria (versión navegador) para HMeta-d
# ---------------------------------------------------------------------------
# Lee todos los CSV de la carpeta "datos", usa SOLO la fase principal (los 3
# bloques de 20 ensayos; no la práctica) y excluye los ensayos sin respuesta
# (límite de 8 s) y los ensayos sin confianza (límite de 30 s). Genera:
#   1. datos_hmetad_ensayos.csv : un ensayo por fila, formato del paquete
#      hmetad de R (participant, stimulus, response, confidence).
#   2. nR_S1.csv y nR_S2.csv    : conteos por participante para HMeta-d en
#      MATLAB (una fila por participante, 8 columnas).
#   3. descriptivos_participantes.csv : chequeos por participante.
#
# Codificación: estímulo/respuesta 0 = izquierda, 1 = derecha; confianza 1 a 4.
# Uso: copiar este archivo junto a la carpeta "datos" (con los CSV descargados)
# y ejecutarlo en R o RStudio. Solo usa R base (y el paquete jsonlite si
# INCLUIR_PARCIALES = TRUE).

carpeta <- "datos"
K <- 4  # niveles de confianza

# Opcional: sesiones cortadas. DataPipe deja lo registrado en Google Drive como
# CODIGO_sSESION_FECHA-xxxxxxxx.partial.json; cada pregunta respondida trae su
# fila del CSV en el campo "fila". Con TRUE se leen también esos archivos (si de
# la misma sesión también está el CSV, se usa el CSV). Requiere jsonlite.
INCLUIR_PARCIALES <- FALSE

archivos <- list.files(carpeta, pattern = "\\.csv$", full.names = TRUE)
leer <- function(f) read.csv(f, stringsAsFactors = FALSE, fileEncoding = "UTF-8-BOM",
                             colClasses = c(participante = "character", sesion = "character"))
tablas <- lapply(archivos, leer)

# Convierte un .partial.json en una tabla con las mismas columnas que el CSV
leer_parcial <- function(f) {
  pantallas <- jsonlite::fromJSON(f, simplifyVector = FALSE)
  filas <- Filter(Negate(is.null), lapply(pantallas, function(p) p$fila))
  if (length(filas) == 0) return(NULL)
  columnas <- names(filas[[1]])
  texto <- do.call(rbind, lapply(filas, function(x) vapply(columnas, function(cl) {
    v <- x[[cl]]
    if (is.null(v)) "" else as.character(v)
  }, "")))
  tabla <- as.data.frame(texto, stringsAsFactors = FALSE)
  for (cl in setdiff(columnas, c("participante", "sesion"))) tabla[[cl]] <- type.convert(tabla[[cl]], as.is = TRUE)
  tabla
}
if (INCLUIR_PARCIALES) {
  if (!requireNamespace("jsonlite", quietly = TRUE))
    stop("Para leer los .partial.json hay que instalar jsonlite: install.packages(\"jsonlite\")")
  parciales <- list.files(carpeta, pattern = "\\.partial\\.json$", full.names = TRUE)
  con_csv <- sub("-[0-9a-f]{8}\\.partial\\.json$", "", basename(parciales)) %in% sub("\\.csv$", "", basename(archivos))
  if (any(con_csv)) message("Se omiten (ya está su CSV): ", paste(basename(parciales[con_csv]), collapse = ", "))
  tablas <- c(tablas, lapply(parciales[!con_csv], leer_parcial))
}
tablas <- Filter(Negate(is.null), tablas)
if (length(tablas) == 0) stop("No hay datos en la carpeta: ", carpeta)
todo <- do.call(rbind, tablas)
if (any(todo$modo_rapido == 1)) {
  warning("Hay archivos en MODO RÁPIDO (solo de prueba); se excluyen.")
  todo <- todo[todo$modo_rapido == 0, ]
}

principal <- todo[todo$fase == "principal", ]
d <- principal[principal$omitida == 0 & principal$confianza_omitida == 0, ]

ensayos <- data.frame(
  participant = d$participante,
  stimulus    = as.integer(d$lado_correcto == "derecha"),
  response    = as.integer(d$respuesta == "derecha"),
  confidence  = as.integer(d$confianza),
  correct     = as.integer(d$correcta)
)
write.csv(ensayos, "datos_hmetad_ensayos.csv", row.names = FALSE)

# Conteos en el orden de HMeta-d (Fleming, trials2counts): para cada estímulo,
# respuesta 0 con confianza K..1 y luego respuesta 1 con confianza 1..K
conteos <- function(x, estimulo) {
  s <- x[x$stimulus == estimulo, ]
  c(sapply(K:1, function(k) sum(s$response == 0 & s$confidence == k)),
    sapply(1:K, function(k) sum(s$response == 1 & s$confidence == k)))
}
participantes <- unique(ensayos$participant)
nR_S1 <- t(sapply(participantes, function(p) conteos(ensayos[ensayos$participant == p, ], 0)))
nR_S2 <- t(sapply(participantes, function(p) conteos(ensayos[ensayos$participant == p, ], 1)))
rownames(nR_S1) <- rownames(nR_S2) <- participantes
write.csv(nR_S1, "nR_S1.csv")
write.csv(nR_S2, "nR_S2.csv")

# Descriptivos para revisar cada sesión
desc <- do.call(rbind, lapply(participantes, function(p) {
  x <- d[d$participante == p, ]
  todos <- principal[principal$participante == p, ]
  data.frame(
    participante = p,
    n_ensayos = nrow(todos),
    sin_respuesta = sum(todos$omitida == 1),
    sin_confianza = sum(todos$confianza_omitida == 1),
    n_bloques = length(unique(x$bloque)),
    acierto = round(mean(x$correcta), 3),
    acierto_b1 = round(mean(x$correcta[x$bloque == 1]), 3),
    acierto_b2 = round(mean(x$correcta[x$bloque == 2]), 3),
    acierto_b3 = round(mean(x$correcta[x$bloque == 3]), 3),
    confianza_media = round(mean(x$confianza), 2),
    conf_aciertos = round(mean(x$confianza[x$correcta == 1]), 2),
    conf_errores = round(mean(x$confianza[x$correcta == 0]), 2),
    prop_conf_modal = round(max(table(x$confianza)) / nrow(x), 2),
    prop_resp_izquierda = round(mean(x$respuesta == "izquierda"), 2),
    conf_rapidas_200ms = sum(x$rt_confianza < 0.2),
    alto_simbolo_px = x$alto_simbolo_px[1]
  )
}))
write.csv(desc, "descriptivos_participantes.csv", row.names = FALSE)
print(desc)

# Señales de alerta: acierto fuera de 65-95%, una sola confianza en >85% de los
# ensayos, muchas confianzas demasiado rápidas, muchos ensayos sin respuesta o
# sesión incompleta (menos de 60 ensayos).
# 65%: bajo ese acierto la estimación del M-ratio se vuelve poco confiable (Guggenmos, 2021);
# 95%: casi sin errores (techo); con tan pocos errores el M-ratio tampoco se estima bien.
alerta <- desc$acierto < 0.65 | desc$acierto > 0.95 | desc$prop_conf_modal > 0.85 |
  desc$conf_rapidas_200ms > 5 | desc$sin_respuesta > 8 | desc$n_ensayos < 60
if (any(alerta)) cat("\nRevisar a:", paste(desc$participante[alerta], collapse = ", "), "\n")

# --- Ajuste del modelo -------------------------------------------------------
# MATLAB (HMeta-d, Fleming 2017):
#   S1 = readmatrix('nR_S1.csv', 'Range', 2);  S2 = readmatrix('nR_S2.csv', 'Range', 2);
#   S1 = S1(:, 2:end); S2 = S2(:, 2:end);   % quitar la columna de nombres
#   nR_S1 = num2cell(S1, 2)'; nR_S2 = num2cell(S2, 2)';
#   fit = fit_meta_d_mcmc_group(nR_S1, nR_S2);
#   exp(fit.mu_logMratio)   % M-ratio grupal; fit.Mratio = M-ratio por participante
#
# R (paquete hmetad, usa datos_hmetad_ensayos.csv): ver el tutorial en
#   https://metacoglab.github.io/hmetad_tutorial/
