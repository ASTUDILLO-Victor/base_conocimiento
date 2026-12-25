---
id: SC-2026-047-documentos-del-estandar
tipo: cambio
clase: documentacion
estado: lista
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
