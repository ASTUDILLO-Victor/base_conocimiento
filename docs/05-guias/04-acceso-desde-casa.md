---
titulo: Guía 4 · Usar la base de conocimiento desde cualquier red
subtitulo: La base se publica en una dirección fija de internet, protegida por los tokens, y se usa igual desde la oficina o desde la casa
corto: Guía 4 · Desde cualquier red
dirigida: Cada desarrollador, revisor o lector que use la base desde su casa o desde otra red, y el administrador (Victor), que mantiene encendida la PC del servidor.
cubre: Qué cambió el 2026-12-24; lo que hace cada persona una sola vez (volver a conectar Claude Code con la dirección nueva); cómo comprobar que funciona; lo que hace el administrador; qué hacer si algo no sale.
fuente: Decisión del administrador del 2026-12-24 y documentación de Tailscale Funnel (tailscale.com/docs)
---

# Guía 4 · Usar la base de conocimiento desde cualquier red

Desde el 2026-12-24 el servidor de la base de conocimiento es la PC del administrador, que puede estar en la oficina, en su casa o en cualquier otra red. Para llegar a ella desde cualquier lugar, la base se publica en una dirección fija de internet:

```
https://kb.tail25ceab.ts.net
```

La publica Tailscale Funnel desde la PC del servidor, con un certificado válido. Nadie instala nada: la dirección funciona desde cualquier red y con cualquier conexión a internet.

**La protegen los tokens.** La dirección es pública: cualquiera puede llegar a ella, pero sin un token válido la base no responde nada. Por eso el token se cuida como una contraseña (Guía 2): solo va en la variable `KB_TOKEN`, nunca en un chat, un correo o un repositorio. El panel de administración no se publica: sigue solo en la PC del servidor.

## 1. Lo que hace cada persona, una sola vez

Claude Code guarda la dirección de la base al conectarse, así que hay que conectarlo de nuevo con la dirección nueva. El token es el mismo y no se toca. No hace falta ser administrador de la PC.

1. Cerrar Claude Code y VS Code.
2. Abrir una ventana de cmd y escribir, una línea por vez:

   ```
   claude mcp remove kb --scope user
   claude mcp remove kb-grafos --scope user
   C:\kb-kit\instalar.cmd -Url https://kb.tail25ceab.ts.net -Modo token
   ```

   La segunda línea puede decir que `kb-grafos` no existe: no importa. El instalador guarda la dirección nueva en `KB_URL`, conecta la base y pregunta si se quieren también los grafos de código. Termina con **Listo.** en verde.

3. Si el kit no está en `C:\kb-kit`, pedirlo al administrador (Guía 2, sección del kit).

La línea `kb-murano.viamatica.com` del archivo `hosts`, si se había agregado, ya no se usa y puede quedar como está.

## 2. Comprobar que funciona

1. Abrir en el navegador **https://kb.tail25ceab.ts.net/healthz**. Tiene que responder con `"ok":true`, sin aviso de certificado.
2. Abrir una ventana nueva de cmd: `claude mcp list` tiene que mostrar `kb … Connected`.

## 3. Lo que cambió en las cuentas

Las cuentas pasaron a la PC del servidor desde el respaldo del 2026-12-23. Viajaron los usuarios, sus roles, sus proyectos y sus **tokens**, que siguen valiendo. No viajaron las contraseñas ni el segundo factor: quien entre al panel con usuario y contraseña pide al administrador una contraseña temporal, entra con ella, elige una nueva y vuelve a configurar el segundo factor.

## 4. Lo que hace el administrador

En la PC del servidor quedan tres piezas:

- **Docker Desktop abierto.** En Docker corren la base de cuentas (MySQL, contenedor `kb-mysql`, solo para esta PC) y el túnel (`kb-tunel`, carpeta `base_conocimiento\kb-tunel`). Los dos arrancan solos cuando Docker Desktop arranca.
- **El servidor**, en su propia ventana de PowerShell: `levantar-servidor.ps1`. Ctrl+C lo apaga.
- **La PC encendida y con internet** mientras el equipo trabaja: si se suspende, se apaga o se queda sin red, nadie llega a la base.

Para apagar la publicación en internet, en la carpeta `base_conocimiento\kb-tunel`:

```
docker compose exec tailscale tailscale funnel --https=443 off
```

Y para volver a encenderla:

```
docker compose exec tailscale tailscale funnel --bg --https=443 https+insecure://127.0.0.1:8787
```

## 5. Si algo no sale

- **`/healthz` no abre**: la PC del servidor está apagada o sin internet, Docker Desktop está cerrado, o el servidor no está levantado. Avisar al administrador.
- **`/healthz` abre pero `claude mcp list` no conecta**: el token venció o se renovó. Pedir al administrador uno nuevo y cambiar `KB_TOKEN` (Guía 2).
- **El instalador dice que la conexión ya estaba**: faltó el `claude mcp remove kb --scope user` del paso 1.
- **Los grafos no se actualizan**: el constructor de grafos lee el GitLab de la empresa; si ese GitLab solo se ve desde la oficina, los grafos se construyen cuando la PC del servidor está allí.
