# Rendimiento y capacidad

La línea base medida, el presupuesto del panel y la capacidad esperada (§19.4 y PERF-INFRA-003 de WEB-ENG-STD-001,
hallazgo H-26). Las mediciones son de laboratorio y de esta PC.

## Línea base

**Antes del rediseño** (2026-12-21, matriz de cumplimiento, anexo E; código `e3398b3`): la pantalla de ingreso hacía
235 pedidos y bajaba 1.098 KB sin comprimir (229 módulos de JavaScript sin empaquetar ni minificar, 3 hojas de estilo y la
fuente). En frío: FCP de 724 a 828 ms y LCP de 760 a 856 ms; al recargar, de 344 a 532 ms y de 376 a 584 ms. TTFB de 5 a
11 ms, CLS 0,005 y ninguna tarea de más de 50 ms.

**Hoy** (2026-12-25, `web/dist/` de `etapa-7`): el panel se empaqueta y se minifica (SC-2026-041 y SC-2026-042):

| Archivo | Sin comprimir | gzip | brotli |
|---|---:|---:|---:|
| `app-*.js` (todo el panel) | 758.052 B | 208.281 B | 158.003 B |
| `estilos-*.css` | 100.455 B | 18.874 B | 15.420 B |
| `index.html` | 628 B | 360 B | 227 B |
| `theme-*.js` | 276 B | 211 B | 177 B |
| Fuentes (`woff2`, ya comprimidas) | 41.900 B | — | — |

La primera carga son 6 pedidos y unos 240 KB con gzip; los archivos llevan su huella en el nombre y se guardan en la
caché del navegador sin volver a preguntar.

## Presupuesto del panel

| Qué | Tope | Quién lo controla |
|---|---|---|
| La hoja de estilos | 100 KB sin comprimir | `test/web-build.test.ts` (sube solo con una decisión del administrador: era de 60 KB hasta el 2026-12-24) |
| El JavaScript del panel | 800 KB sin comprimir, 220 KB con gzip | Revisión al verificar cada spec que toca el panel |
| Pedidos de la primera carga | 10 | Revisión al verificar cada spec que toca el panel |
| LCP de la pantalla de ingreso en esta PC | 1 s en frío | Medición manual al cerrar una etapa |
| Una búsqueda amplia de la base | 500 ms con 2.000 notas | Medición manual con un vault sintético al cerrar una etapa (la de la matriz dio de 0,6 a 2,2 s antes de SC-2026-041) |

Un cambio que pase un tope se decide antes de integrarlo: se achica o se sube el tope con su motivo, aquí.

## Capacidad esperada

- **Personas**: del orden de diez desarrolladores y unos pocos revisores a la vez. El servidor limita los pedidos por
  minuto por dirección y por usuario (`requestsPerMinutePerIp`, `requestsPerMinute`) y como mucho 4 verificaciones de
  contraseña a la vez.
- **Notas**: el índice de búsqueda vive en memoria y crece con las notas; un mapa de base de datos de 933 tablas se
  importó sin problemas. Su memoria con el vault real no está medida: se mide en Servidor al cerrar la etapa.
- **Documentos**: hasta `limits.maxDocumentBytes` cada uno; su texto para la búsqueda se guarda aparte y una búsqueda extrae
  como mucho 10 textos que falten (SC-2026-068).
- **Grafos**: en memoria quedan como mucho `graphs.maxLoaded` grafos; el más grande medido pesa unos 120 MB en disco y la
  peor consulta tardó 1,04 s.
- **Disco**: lo que más crece son los adjuntos, los grafos y los respaldos (se conservan los que diga `backup.keep`).

Cuando el equipo crezca más allá de esto, lo primero que hay que mirar es la memoria del proceso (Servidor, en el panel)
y el tiempo de las búsquedas amplias.
