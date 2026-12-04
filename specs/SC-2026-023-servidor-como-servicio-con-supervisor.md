---
id: SC-2026-023-servidor-como-servicio-con-supervisor
tipo: cambio
clase: funcion
estado: lista
nivel: alto
autor: vastudillo            # redacta Claude; firma la persona al pasar a «lista»
creada: 2026-11-27
actualizada: 2026-12-04
programa: Etapa 7 — curación y todo desde el panel (revisión crítica del 2026-11-27)
paso: E9
horas: 24
depende_de: [SC-2026-016]
repos: [kb-mcp]
modulos:
  - kb-mcp/src/supervisor/                 # nuevo: proceso que arranca, vigila y reinicia `kb serve`
  - kb-mcp/src/cli/kb.ts                   # `kb supervisor`
  - kb-mcp/src/http/lifecycle.ts
  - kb-mcp/src/http/admin/router.ts        # estado, reinicio y registro del servidor
  - kb-mcp/scripts/instalar-servidor.ps1   # nuevo: la única consola que queda, una vez
  - kb-mcp/web/pages/ServerPage.js         # nuevo: Sistema → Servidor
cumplimiento:
  datos_personales: false
  datos_pago: false
  toca_auth: true               # guarda la contraseña de la base y la clave del respaldo fuera del entorno del usuario
  toca_multitenencia: false
requiere_aprobacion_humana: true
---

# SC-2026-023 — El servidor arranca con la máquina y se reinicia desde el panel, con un supervisor

## Problema
El servidor es una ventana de PowerShell en la sesión de Windows del administrador: si esa persona no inició sesión,
no hay base de conocimiento ni panel, y Ctrl+C la apaga. Reiniciar después de cada cambio de configuración,
certificado o código se hace en esa ventana. «Todo desde la web» no puede incluir al proceso que sirve la web sin
algo fuera de él que lo arranque y lo vigile.

## Evidencia (verificada el 2026-11-27; citas revisadas el 2026-12-04 sobre `1a3f6b4`, rama `etapa-7`)
- `src/cli/kb.ts:696-764`: `kb serve` es el servidor MCP y el panel en un mismo proceso.
- `herramientas/levantar-servidor.ps1:8,25` (carpeta de la sesión de Claude, fuera del repositorio): pide
  `KB_DB_PASSWORD` en una ventana y lanza `kb serve`; `herramientas/registrar-servidor-al-iniciar.ps1:18-24` lo
  programa «al iniciar sesión», con la ventana minimizada.
- `src/config.ts:118-122,222-226`: una clave mal escrita en `kb.config.json` impide el arranque, y sin servidor no hay
  panel para corregirla.
- `src/http/warnings.ts:19-20` y `src/http/app.ts:97`: el certificado se lee una sola vez, al arrancar.
- `specs/SC-2026-010-constructor-desde-el-panel.md:116` (Fuera de alcance): «Que el servidor mismo arranque con
  Windows» quedó fuera; del reinicio del servidor no se ocupa ninguna spec.
- `specs/SC-2026-007-instalacion-del-constructor.md:5`: instalaba el constructor con una tarea y una cuenta local;
  SC-2026-037 la dejó `abandonada` el 2026-11-30 y nombra a esta spec como su reemplazo.
- `src/backup/codigo.ts:43` (`codeVersion`, de SC-2026-037) ya dice de qué commit y rama corre el código, y
  `src/cli/kb.ts:704` lo escribe al arrancar: la página Servidor lo reutiliza.
- Servidor real: `netstat` muestra los dos puertos en un mismo proceso; el servidor se apaga cuando se cierra la
  sesión o su ventana (la memoria del proyecto anota caídas el 23/11, el 26/11 y el 04/12). Corre desde la carpeta de
  desarrollo, con el vault y la configuración dentro del perfil del administrador (`Desktopase_conocimiento`).

## Comportamiento esperado
- **Instalación, una vez, por consola**: `scripts/instalar-servidor.ps1` (como administrador de Windows) registra la
  tarea «KB supervisor» **al iniciar el sistema**, sin sesión abierta, con una cuenta local propia sin derecho a
  iniciar sesión interactiva, y guarda los secretos de arranque (`KB_DB_PASSWORD`, `KB_RESPALDO_CLAVE`) protegidos
  con DPAPI para esa cuenta. Es la única operación que queda en consola, y la spec lo dice así. El código, el vault
  y la configuración deben estar en carpetas fuera de cualquier perfil de usuario (por ejemplo `C:kb`): el
  instalador lo comprueba, se niega si alguna está dentro de `C:Users`, y da a la cuenta del supervisor permiso
  solo sobre esas carpetas.
- **Supervisor** (`kb supervisor`): arranca `kb serve` como proceso hijo con un canal propio, le pasa los secretos
  solo por ese canal, lo vuelve a arrancar si cae (esperas de 1, 2, 4… hasta 30 minutos) y escribe
  `<configDir>/servidor.log` con rotación a 10 MB. No abre ningún puerto.
- **Sistema → Servidor** (administrador): desde cuándo corre, commit del código, proceso, memoria, reinicios de los
  últimos 7 días con su causa, las últimas 200 líneas del registro, y «Reiniciar» (con confirmación de
  SC-2026-016). Durante el reinicio el panel muestra «El servidor está reiniciando» y vuelve solo cuando `/healthz`
  responde.
- **Vuelta atrás de la configuración**: antes de reiniciar con un `kb.config.json` cambiado, el supervisor guarda el
  anterior. Si el hijo no responde `/healthz` en 90 segundos, restaura el anterior, arranca de nuevo y deja el motivo
  a la vista en Sistema → Servidor y en la auditoría.
- **Secretos**: el panel permite reemplazar la contraseña de la base de cuentas y la clave del respaldo (solo
  escritura, con confirmación); el servidor las entrega al supervisor, que las guarda protegidas y reinicia.
- El constructor de grafos sigue siendo hijo del servidor (SC-2026-010): al reiniciar el servidor se detiene y
  vuelve a arrancar con él.

## Contrato
```yaml
- kb supervisor [--config <carpeta>]              # lo lanza la tarea; no es para uso diario
- canal supervisor ↔ servidor: { tipo: reiniciar } | { tipo: secretos, valores } | { tipo: estado, … }
- GET  /api/admin/server                          # administrador
  respuesta: { desde, commit, pid, memoria_mb, supervisado: boolean,
               reinicios: [{ en, causa: pedido|caida|configuracion_revertida, detalle? }], registro: string[] }
- POST /api/admin/server/restart                  # administrador + confirmación; 202
- PUT  /api/admin/server/secrets/:nombre          # administrador + confirmación; nombre: db | respaldo; nunca se leen
- sin supervisor (lanzado a mano): `supervisado: false`; reinicio y secretos responden 409 NOT_SUPERVISED
- auditoría: `reiniciar_servidor`, `reemplazar_secreto` (nombre, nunca el valor), `configuracion_revertida`
```

## Criterios de aceptación
1. `[mecanico]` `node --test test/supervisor.test.ts` sale 0: al matar al hijo, el supervisor lo arranca de nuevo; un
   pedido de reinicio lo detiene limpio y lo arranca; con una configuración inválida vuelve a la anterior y anota
   `configuracion_revertida`.
2. `[mecanico]` la misma prueba: los secretos no aparecen en el entorno del hijo, en el registro ni en ninguna
   respuesta HTTP.
3. `[mecanico]` `node --test test/admin-api.test.ts` sale 0: reiniciar sin confirmación responde 403
   `CONFIRMATION_REQUIRED`; lanzado a mano responde 409 `NOT_SUPERVISED`.
4. `[manual]` en el servidor real: reiniciar Windows y **no iniciar sesión**; desde otra PC `/healthz` responde 200 en
   menos de 3 minutos.
5. `[manual]` «Reiniciar» desde el panel devuelve el servidor y el constructor sin tocar la consola.
6. `[mecanico]` `npm run check` sale 0.

## Alcance
- Supervisor, instalador, página Servidor, secretos de arranque, vuelta atrás, guías 1 y 3, docs/04,
  `arquitectura-despliegue.md`, `seguridad.md`, `docs/06-relevo.md` (SC-2026-007 ya quedó `abandonada` con
  SC-2026-037).

## Fuera de alcance
- **Actualizar el código desde el panel.** Subir código por la web y ejecutarlo es, por definición, ejecución remota
  de código; además `kb-mcp` no tiene remoto. Se sigue haciendo en la máquina, con el servidor detenido.
- Restaurar un respaldo sobre el vault en uso: SC-2026-025.
- Linux (systemd): el anexo de la guía 1 lo cubre con una unidad equivalente, sin página nueva.

## Para revisar
Firmada el 2026-12-04 («si»): se implementa con las recomendaciones de abajo y con la precisión de que el código, el
vault y la configuración vivan fuera de los perfiles de usuario (`C:kb`), que coincide con el paso manual
pendiente de SC-2026-037 (el servidor real en un clon propio). Toca la autenticación: lleva revisión de seguridad
antes de cerrarse. Queda en la rama `etapa-7` y pasa a `main` con el resto, cuando SC-2026-017 esté en la red.

1. **«Todo desde la web» tiene tres excepciones que no se pueden quitar**: instalar el servidor, actualizar su código
   y recuperarlo cuando ni el supervisor arranca. **Recomendación**: decirlo así a quien lo pidió, por escrito.
2. ¿Tarea programada o servicio de Windows con NSSM? **Recomendación**: tarea «al iniciar el sistema»; no agrega un
   programa de terceros y Windows Server la administra igual.
3. Esta spec es la base de la mudanza al servidor del equipo (172.16.1.188): conviene hacerla allí directamente.

## Trazas
- Revisión crítica del 2026-11-27 (inventario consola ↔ panel, sección B; frente de planes, hallazgos 4 y 5).
- SC-2026-007, SC-2026-010 (supervisor del constructor, cuyo diseño se reutiliza), ADR-013, guía 1.
