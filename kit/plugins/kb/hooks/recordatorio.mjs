#!/usr/bin/env node
// Recordatorio al abrir Claude Code (hook SessionStart del plugin kb): lo que muestra se agrega al
// contexto de la sesión. No usa la red ni falla nunca: una sesión no se frena por un recordatorio. Al
// arrancar, el MCP todavía no conectó y el gancho mcp_tool no corre: por eso el recordatorio pide
// consultar get_my_work; antes de cada pedido lo consulta el gancho UserPromptSubmit (SC-2026-046).
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const SKILLS =
  'Base de conocimiento del equipo (MCP kb): antes de investigar o cambiar código, use /kb:contexto con la tarea; al terminar, /kb:cerrar registra lo resuelto con su estado real. Documentos: /kb:doc. QA: /kb:qa. Líder: /kb:lider. Antes de la primera tarea consulte get_my_work: si `frenado` es verdadero, no empiece trabajo nuevo; diga por qué y ofrezca corregir lo devuelto, completar la evidencia o integrar lo verificado, que siempre se puede hacer. Si el servidor no responde, dígalo y siga: sin respuesta no se frena. Lo que un revisor le devolvió aparece en `devueltas` de get_project, y /kb:contexto lo muestra primero: se corrige antes que lo nuevo. Cada entrada trae su `confianza`: lo que no está verificado es una hipótesis que se comprueba en el código.';

/**
 * The lines to show for these environment variables: the skills, and what is missing to use them. With
 * OAuth (`KB_AUTH=oauth`, set by the installer) nothing is: Claude Code signs in through the browser and
 * /kb:doc gets the server and a ticket from the MCP.
 */
export function reminder(env) {
  const lines = [SKILLS];
  if (env.KB_AUTH?.trim() === 'oauth') return lines;
  if (!env.KB_TOKEN?.trim()) {
    lines.push('Falta la variable KB_TOKEN: el MCP kb no va a conectar. El usuario la define con su token y vuelve a abrir Claude Code.');
  }
  if (!env.KB_URL?.trim()) {
    lines.push('Falta la variable KB_URL: /kb:doc no puede subir documentos hasta que el usuario la defina.');
  }
  return lines;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    process.stdout.write(`${reminder(process.env).join('\n')}\n`);
  } catch {
    // Nothing to remind is better than a session that does not start.
  }
}
