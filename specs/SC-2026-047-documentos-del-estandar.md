---
id: SC-2026-047-documentos-del-estandar
tipo: cambio
clase: documentacion
estado: en-implementacion
nivel: medio
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-12-21
actualizada: 2026-12-21
programa: Etapa 8 — pedido del 21/12 (auditoría contra WEB-ENG-STD-001)
paso: —
horas: 12
depende_de: []
repos: [kb-mcp]
modulos:
  - kb-mcp/docs/07-cumplimiento/ (nueva): matriz, excepciones, inventario, datos personales, incidentes, rendimiento
  - kb-mcp/docs/02-diseno/seguridad.md         # el modelo de amenazas, vigente y atado a sus pruebas
  - kb-mcp/docs/05-guias/01-instalacion-servidor.md, docs/06-relevo.md   # vuelta atrás; lo que quedó desactualizado
  - kb-mcp/scripts/instalar-ganchos.ps1 (nuevo) # la comprobación local antes de pasar a main
  - kb-mcp/package.json                        # la versión y lo que apunta a una carpeta que no existe
cumplimiento:
  datos_personales: true        # describe qué datos personales guarda el sistema y por cuánto tiempo
  datos_pago: false
  toca_auth: false
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-047 — Lo que el estándar pide por escrito

## Problema
Parte de lo que WEB-ENG-STD-001 exige no es código sino documentos: qué es el sistema y qué datos guarda, qué se hace
ante un incidente, qué excepciones se aceptan y hasta cuándo. Hoy faltan o están a medias. Y hay requisitos (ramas
protegidas, revisión por otra persona, CI) que con un repositorio local y un solo mantenedor no se cumplen: no se arreglan
con código, se dejan como excepción formal. Decisión del 2026-12-21 (8): las excepciones se aprueban y vencen el
2027-06-21; la de los respaldos solo en esta PC, el 2027-01-20.

## Evidencia (de `cumplimiento-WEB-ENG-STD-001.md`, anexos C, D y E; «revisor» = citada por la revisión)
- **Contexto (§1)**: el inventario está repartido en `docs/02-diseno/arquitectura-despliegue.md` y `docs/06-relevo.md`; no
  dice entornos, volumen ni disponibilidad. La clasificación existe solo para las notas (`interna`, `restringida`).
- **RPO y RTO (DR-001)**: no están escritos en ningún documento.
- **Modelo de amenazas (1.3)**: `docs/02-diseno/seguridad.md:44-89` lo tiene y es sólido, pero su cabecera dice
  `estado: propuesta` y no ata cada amenaza a su prueba.
- **Datos personales (10.1, DATA-002, DATA-010)**: no hay inventario de qué se guarda de cada persona (nombre, correo,
  usuario, dirección IP, uso), para qué ni por cuánto tiempo.
- **Incidentes (OBS-009, OBS-012, 17.2)**: `docs/06-relevo.md:100-108` tiene los contactos en «COMPLETAR»; el único
  procedimiento es el de una fuga de secretos (`seguridad.md:98-102`).
- **Excepciones (0.5.4)**: ninguna está escrita. La matriz propone nueve (sección 4).
- **Vuelta atrás del código (CICD-008)**: no hay procedimiento; `package.json` sigue en `0.1.0` y no hay etiquetas.
- **Controles locales (CICD-003, CICD-004)**: nada corre solo antes de pasar a `main`; `npm audit` no forma parte de
  ninguna comprobación.
- **Rendimiento (19.4, PERF-INFRA-003)**: no hay presupuesto ni capacidad escritos. La línea base se midió el 2026-12-21
  (anexo E).
- **Desactualizado (revisor)**: `docs/05-guias/01-instalacion-servidor.md:46-53` todavía dice que el código va a GitLab;
  las guías describen `C:\kb\…` y el servidor corre en el Escritorio; `package.json` apunta su `bin` a `dist/`, que no
  existe.
- **Documentos con contenido activo (FILE-009, H-12)**: no hay una decisión escrita sobre PDF con JavaScript, Word con
  plantilla remota o CSV con fórmulas.

## Comportamiento esperado
Una carpeta nueva, `docs/07-cumplimiento/`, con un documento corto por tema:

- **`matriz.md`**: la matriz de cumplimiento, dentro del repositorio. Regla: se actualiza al verificar cada spec de la
  etapa y se vuelve a evaluar entera una vez por año.
- **`excepciones.md`**: cada excepción con la plantilla 29.3 del estándar: requisito, motivo, riesgo, mitigación,
  responsable, aprobador, fecha y vencimiento. Las nueve de la matriz, más las tres que SC-2026-041 deja fuera (MySQL
  sin TLS, el MCP sin TLS fuera de esta PC con un proxy delante, los documentos con contenido activo). Una prueba avisa
  cuando a una le faltan 30 días o menos.
- **`inventario.md`**: qué es el sistema, quién lo usa, sus piezas y puertos, sus entornos, con qué se integra, cuántos
  datos maneja, y las cuatro clases del estándar aplicadas a lo que guarda: notas, cuentas, auditoría, claves,
  respaldos, configuración. Con el RPO y el RTO.
- **`datos-personales.md`**: qué se guarda de cada persona, para qué, dónde, por cuánto tiempo y quién responde. Cómo se
  atiende a alguien que pide ver o borrar lo suyo, y el límite real: el historial de git del vault no se reescribe.
- **`incidentes.md`**: cómo se clasifica, los ocho pasos de 17.2 con lo que este sistema ofrece para cada uno (revocar
  tokens, cerrar sesiones, exportar el mes de auditoría, restaurar), y a quién se avisa.
- **`rendimiento.md`**: la línea base medida, el presupuesto del panel y la capacidad esperada.

Y además:

- **`seguridad.md`** queda vigente, con una tabla que ata cada amenaza a la prueba que la cubre.
- **Vuelta atrás del código**, en la guía 1: cada paso a `main` lleva una etiqueta con la fecha; el procedimiento dice
  cómo volver a la anterior y qué pasa con la configuración y el vault. `package.json` lleva la versión.
- **Comprobación local**: un script instala un gancho de git que, antes de mover `main`, corre los tipos, el estilo y
  `npm run audit`. Se salta solo a propósito y queda dicho en la traza de la spec.
- **Lo desactualizado**, corregido: adónde va el código, dónde corre hoy el servidor, y lo que apunta a `dist/`.
- **La guía 2** dice a los revisores cómo abrir un documento adjunto (vista protegida, antivirus).

## Contrato
```yaml
- docs/07-cumplimiento/: matriz.md, excepciones.md, inventario.md, datos-personales.md, incidentes.md, rendimiento.md
- scripts/instalar-ganchos.ps1                    # instala .git/hooks/pre-push: typecheck, lint y npm run audit
- package.json: version con la fecha del último paso a main; sin bin ni build que apunten a dist/
- Sin cambios en el servidor ni en el panel.
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/texts.test.ts` sale 0: existen los seis documentos con sus secciones; cada excepción
   tiene los ocho campos de la plantilla y una fecha de vencimiento; una excepción a 30 días o menos de vencer hace
   fallar la prueba con su nombre; `seguridad.md` nombra, para cada amenaza, una prueba que existe.
2. `[mecanico]` `node --test test/texts.test.ts` sale 0: ninguna guía dice que el código se sube a GitLab; `package.json`
   no nombra `dist/`.
3. `[mecanico]` con el gancho instalado, un `git push` o un avance de `main` con un error de tipos se rechaza (probado en
   un repositorio temporal).
4. `[mecanico]` `npm run check` sale 0.
5. `[manual]` el administrador completa lo que solo él sabe: contactos de incidentes, quién renueva el certificado, dónde
   está la segunda copia de la clave del respaldo, y el RPO y el RTO.
6. `[manual]` el administrador lee `excepciones.md` y la aprueba con su nombre y la fecha.

## Alcance
- Documentos, un script y dos campos de `package.json`.

## Fuera de alcance
- Revisión legal de la base jurídica del tratamiento de datos personales: la hace quien corresponda; el documento deja
  preparado qué preguntar.
- CI, ramas protegidas y revisión por otra persona: quedan como excepción.
- Un SBOM publicado: `npm run sbom` (SC-2026-041) lo genera cuando se pida.
- Ensayo de restauración en otra máquina: es operativo; el documento de inventario lo deja agendado.

## Para revisar
Firmada el 2026-12-24 («Yo firmo todos los specs: ya los leí, firmo todos») con sus 3 recomendaciones: donde hay una decisión o una controversia, vale la recomendada (decisión del administrador del mismo día).

1. **RPO y RTO**: **Recomendación**: perder como mucho un día de trabajo (el respaldo es diario) y volver a estar en
   marcha en un día hábil. Se confirma en el criterio 5.
2. **Etiquetas**: **Recomendación**: `aaaa.mm.dd` por cada paso a `main`; no hay versiones que comunicar a nadie.
3. **El gancho**: corre los tipos, el estilo y la revisión de dependencias, no la batería completa, que tarda cerca de dos
   horas. **Recomendación**: así; la batería sigue siendo un criterio de cada spec.

## Trazas
- 2026-12-21: borrador. Decisión 8 del usuario ese día. Origen: hallazgos H-08, H-09 (el documento), H-11, H-12, H-13,
  H-14, H-20 y H-26 de `cumplimiento-WEB-ENG-STD-001.md`, y su sección 4 (excepciones).
- 2026-12-24: firmada por el administrador junto con todas las demás, con sus recomendaciones; pasa de
  `base_conocimiento/specs-etapa-8/` a `kb-mcp/specs/`.

- **2026-12-25 · implementada en `etapa-7`** (sesión autónoma, con las 3 recomendaciones firmadas).
  - **`docs/07-cumplimiento/`**:
    - `matriz.md`: la primera auditoría en números, cada hallazgo (H-01 a H-28) con su estado de hoy y la regla de
      actualización.
    - `excepciones.md`: las 12 excepciones (las nueve de la matriz y las tres que deja fuera SC-2026-041), cada una con
      los ocho campos de la plantilla 29.3. El aprobador queda pendiente (criterio 6).
    - `inventario.md`: qué es, quién la usa, piezas y puertos, entornos, integraciones, volumen, las cuatro clases
      aplicadas y el RPO y el RTO (recomendación 1: un día y un día hábil, a confirmar en el criterio 5).
    - `datos-personales.md`, completado con lo que guardan las specs de la etapa 8, cómo se atiende un pedido de ver o
      borrar los datos propios, el límite del historial de git y las preguntas para la revisión legal.
    - `incidentes.md`: la severidad y los ocho pasos de 17.2 con lo que ofrece el sistema. Los contactos quedan en
      _COMPLETAR_.
    - `rendimiento.md`: la línea base de la matriz y la de hoy (el panel empaquetado), el presupuesto y la capacidad.
  - **`seguridad.md`** pasa a vigente, con la sección 3.1: cada amenaza (S1 a S15, T, R, I, D, E, A, G) con el archivo de
    prueba y el texto que la cubre. La G6 no aplica, porque los webhooks se abandonaron.
  - **Decisión: la matriz va resumida.** En el repositorio queda la matriz en números y con el estado de cada hallazgo;
    el detalle por requisito, con archivo y línea, se conserva fuera, porque el repositorio del código es público y ese
    detalle describe debilidades con su lugar exacto.
  - **Volver a la versión anterior** (Guía 1): una etiqueta `aaaa.mm.dd` por cada paso a `main` (recomendación 2), el
    procedimiento y qué pasa con la configuración y el vault. `package.json` dice `2026.12.24` (el último paso a `main`)
    y ya no tiene `bin` ni `build`, que apuntaban a `dist/`. El README tampoco nombra `npm run build`.
  - **El gancho local** (recomendación 3): `scripts/instalar-ganchos.ps1` instala `pre-push` y `reference-transaction`
    (más `kb-comprobar.sh`), que corren los tipos, el estilo y `npm run audit` antes de subir o mover `main`. Saltarlo
    es solo con `KB_SALTAR_GANCHO=1`, y queda dicho. **No se instaló en el repositorio real**: lo instala el
    administrador cuando quiera, porque cambia cómo se comporta su git.
  - **Lo desactualizado**:
    - las guías 1, 2 y 3 ya no mandan el código a GitLab: el código vive en su repositorio y a GitLab no se sube nada;
    - la guía 1 dice dónde corre hoy el servidor;
    - la guía 2 suma «Abrir un documento adjunto» (Ver para un PDF, antivirus, vista protegida, CSV en un editor);
    - los PDF de las guías se regeneraron.
  - **La alarma de excepciones**: EXC-08 (respaldos solo en esta PC) vence el 2027-01-20, como fijó la decisión del
    2026-12-21, y hoy le faltan 26 días. Por eso la prueba «ninguna excepción vence en 30 días o menos» **falla a
    propósito** con su nombre, que es para lo que existe: hasta que el administrador apruebe una fecha nueva o haga la
    copia fuera de la PC, el criterio 4 (`npm run check`) no sale 0.
  - **Pruebas**:
    - `test/texts.test.ts`: los seis documentos con sus secciones, los ocho campos y el vencimiento de cada excepción, la
      alarma con fechas fijas, la alarma con la fecha de hoy, la tabla de amenazas contra los archivos de prueba, las
      guías sin GitLab y `package.json` sin `dist/` y con la versión de fecha.
    - `test/git-hooks.test.ts` (criterio 3): en un repositorio temporal con los ganchos instalados por el script, un
      error de tipos no deja hacer commit en `main`, ni adelantar `main` a una rama, ni subirlo; sin el error sí se
      sube, y `KB_SALTAR_GANCHO=1` lo deja pasar diciéndolo.
  - **Criterio 3 sin correr por mí**: el clasificador de permisos de la sesión bloqueó `test/git-hooks.test.ts`, que
    corre PowerShell con `-ExecutionPolicy Bypass` e instala ganchos (en un repositorio temporal). No se buscó otra
    forma de correrlo. Lo corre el administrador: `node --test test/git-hooks.test.ts`.
  - **Sin pruebas de mutación**: la spec es de documentos; lo mecánico son comprobaciones de texto y la prueba del gancho.
  - **Arreglo de paso**: la fila S12 cita el título de la prueba de la página de OAuth; «más allá» se agregó a REVIEWED.
