# Matriz de cumplimiento con WEB-ENG-STD-001

El estado de `kb-mcp` frente al estándar WEB-ENG-STD-001 (v1.0.0): cuántos requisitos cumple, qué hallazgos abrió la
primera auditoría y en qué quedó cada uno.

**Regla**: esta matriz se actualiza al verificar cada spec de la etapa que la toca, y se vuelve a evaluar entera una vez
por año (la próxima, en diciembre de 2027). El detalle de la primera auditoría (cada requisito con su evidencia, archivo
y línea) se conserva fuera del repositorio, en la carpeta del administrador, porque describe debilidades con su lugar
exacto en el código y el repositorio del código es público.

## Primera auditoría

Del 2026-12-21, sobre `main` = `e3398b3`: 410 requisitos, de los cuales 188 cumplían, 122 cumplían en parte, 27 no
cumplían, 37 no aplicaban y 36 quedaron sin verificar.

| Anexo | Secciones | Requisitos | Cumple | Parcial | No cumple | No aplica | Sin verificar |
|---|---|---:|---:|---:|---:|---:|---:|
| A | Transporte, navegador, sesiones, CSRF, CORS, SSRF y frontend (§3, §5, §8, §13) | 67 | 45 | 7 | 2 | 8 | 5 |
| B | Autenticación, autorización y APIs (§4, §6, §9) | 72 | 45 | 20 | 0 | 5 | 2 |
| C | Entradas, datos, archivos y base de datos (§7, §10, §11, §12) | 68 | 37 | 15 | 4 | 1 | 11 |
| D | Contexto, arquitectura, dependencias, infraestructura, CI/CD, registros, respaldos, calidad y pruebas (§1, §2, §14–18, §25, §27–28) | 115 | 30 | 53 | 13 | 11 | 8 |
| E | Rendimiento y accesibilidad (§19–24, §26) | 88 | 31 | 27 | 8 | 12 | 10 |

## Los hallazgos y su estado

| # | Prioridad | Requisitos | Hallazgo | Estado |
|---|---|---|---|---|
| H-01 | P1 | DR-004, DR-005, DR-009, DR-001 | Los respaldos están solo en esta PC; no hay RPO y RTO escritos | RPO y RTO en `inventario.md`; la copia fuera de la PC sigue abierta: excepción EXC-08, vence el 2027-01-20 |
| H-02 | P1 | NET-004, INFRA-017 | El certificado HTTPS vence el 2027-01-28 y nadie tiene a cargo renovarlo | Abierto, operativo: el responsable lo completa el administrador en `inventario.md` |
| H-03 | P1 | ACL-008, ACL-009 | Un contribuidor podía quitar la restricción a una entrada sin propuesta | Cerrado por SC-2026-041 |
| H-04 | P1 | ARCH-004, INFRA-007, DATA-006 | El servidor corre a mano, con los secretos en variables de usuario | Abierto, operativo: el supervisor (SC-2026-023) está hecho; falta instalarlo como tarea |
| H-05 | P2 | AUTH-010, ACL-003 | Un token personal de administrador restauraba versiones por MCP sin segundo factor | Cerrado por SC-2026-041 |
| H-06 | P2 | INPUT-002, FILE-012 | El detector de secretos crecía con el cuadrado del largo | Cerrado por SC-2026-041 |
| H-07 | P2 | ACL-007, 6.1 | Un administrador de algunos proyectos ejercía operaciones de todo el servidor | Cerrado por SC-2026-041 |
| H-08 | P2 | DATA-003, INFRA-013, API-012 | La conexión a MySQL va sin cifrar | Excepciones EXC-05 y EXC-10 |
| H-09 | P2 | DATA-010, DATA-001, DATA-002, 10.1 | Sin retención de intentos, tokens y códigos; sin inventario de datos personales | Cerrado: purga en SC-2026-041 y `datos-personales.md` |
| H-10 | P2 | SUP-002, SUP-005, SUP-011, SUP-006 | Dependencias sin revisión periódica; sin SBOM | `npm run audit` en el gancho local y `npm run sbom` (SC-2026-041); SBOM publicado: excepción EXC-03 |
| H-11 | P2 | OBS-009, OBS-012, 17.2, OBS-006 | Sin procedimiento de incidentes ni contactos | `incidentes.md`; los contactos los completa el administrador; sin monitor externo: excepción EXC-09 |
| H-12 | P2 | FILE-009 | Documentos con contenido activo sin análisis | Lo barato en SC-2026-041; el resto, excepción EXC-12 |
| H-13 | P2 | CICD-001, CICD-002, CICD-004, CICD-009 | Sin CI, sin ramas protegidas, un solo mantenedor | Excepciones EXC-01 y EXC-02, y el gancho local (`scripts/instalar-ganchos.ps1`) |
| H-14 | P2 | DATA-008, DATA-007 | Sin rotación de `clave.key` ni segunda copia de la clave del respaldo | Abierto, operativo: dónde está la segunda copia lo completa el administrador en `inventario.md` |
| H-15 | P3 | NET-014, NET-008, 9.1 | `X-Powered-By` y rechazos sin cabeceras comunes | Cerrado por SC-2026-041 |
| H-16 | P3 | ACL-006 | Por el ID se sabía si existía una entrada de otro proyecto | Cerrado por SC-2026-041 |
| H-17 | P3 | 8.3, INPUT-010 | La dirección de un repositorio se validaba solo por su forma | Cerrado por SC-2026-041 |
| H-18 | P2 | API-008, PERF-BE-006, PERF-BE-014 | Un `git` colgado bloqueaba las escrituras | Cerrado por SC-2026-041 |
| H-19 | P3 | ACL-011, AUTH-012 | Cambios de rol sin antes y después; restablecer el 2FA de un administrador sin aviso | Cerrado por SC-2026-041 |
| H-20 | P3 | NET-001, NET-003 | El MCP sin TLS fuera de esta PC solo advierte; sin redirección a HTTPS | Excepciones EXC-06 y EXC-11 |
| H-21 | P3 | AUTH-016, 4.1, 4.2, INPUT-002, INPUT-014 | Lista corta de contraseñas, vuelta de OAuth a cualquier puerto local, inactividad informada por el navegador | Lo de código en SC-2026-041; la vuelta de OAuth, excepción EXC-07 |
| H-22 | P2 | PERF-FE-002, PERF-FE-004, PERF-FE-016, PERF-BE-005 | El panel bajaba 1.098 KB en 235 pedidos sin comprimir | Cerrado por SC-2026-041 y SC-2026-042: 6 pedidos y unos 240 KB con gzip (`rendimiento.md`) |
| H-23 | P2 | PERF-INFRA-007 | `/healthz` decía que todo estaba bien con MySQL caído | Cerrado por SC-2026-041 |
| H-24 | P2 | PERF-BE-001, PERF-BE-016, PERF-BE-007 | Una búsqueda muy amplia frenaba el servidor | Cerrado por SC-2026-041 |
| H-25 | P2 | A11Y-002, A11Y-013, A11Y-005 | Con teclado o lector de pantalla el panel costaba | Cerrado por SC-2026-042 |
| H-26 | P3 | 19.4, PERF-FE-018, PERF-BE-013, PERF-INFRA-003 | Sin presupuesto de rendimiento ni capacidad escrita | Cerrado: `rendimiento.md` y una línea de registro por pedido (SC-2026-041) |
| H-27 | P3 | A11Y-007, A11Y-011, A11Y-015, 24.1 | Tres contrastes bajos y nunca probado con lector de pantalla | Contrastes en SC-2026-042; el recorrido con lector de pantalla sigue sin hacerse |
| H-28 | P3 | PERF-BE-014, PERF-BE-015, PERF-BE-002 | Ajustes menores de rendimiento | Cerrado por SC-2026-041 |

## Declaración

`kb-mcp` **no se declara conforme** a WEB-ENG-STD-001 (sección 33): siguen abiertos H-01, H-02, H-04 y H-14, que son
operativos, y quedan requisitos sin verificar (la configuración del equipo, el servidor de MySQL, pruebas dinámicas de
seguridad, de carga y con lector de pantalla). Se vuelve a evaluar al cerrar esos cuatro y, como mucho, en diciembre de 2027.
