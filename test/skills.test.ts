import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { statusOf } from '../src/http/errors.ts';
import { SUGGESTIONS, type KbErrorCode } from '../src/service/errors.ts';

/** The skills shipped for Claude Code (`docs/skills/`) speak the server's vocabulary: its error codes and suggestions. */

const REPO = new URL('../', import.meta.url);
/** Names in backticks that are not error codes or suggestions: MCP tools, operations, variables and the OAuth 401. */
const KNOWN = new Set([
  'get_project',
  'search_knowledge',
  'list_entries',
  'get_entry',
  'get_related',
  'get_change_history',
  'validate_entry',
  'create_entry',
  'update_entry',
  'propose_change',
  'audit_vault',
  'restore_version',
  'add_relation',
  'KB_URL',
  'KB_TOKEN',
  'invalid_token',
]);

test('la skill /kb-doc nombra el script y solo códigos y sugerencias que el servidor emite', async () => {
  const text = await readFile(new URL('docs/skills/kb-doc/SKILL.md', REPO), 'utf8');
  assert.match(text, /^---\r?\nname: kb-doc\r?\ndescription: .+\r?\n---\r?\n/, 'frontmatter de una skill: name y description en una línea');
  assert.ok(text.includes('kb-subir.mjs'), 'la skill llama al script');

  const tokens = [...text.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]!).filter((token) => !KNOWN.has(token));
  const codes = new Set(tokens.filter((token) => /^[A-Z]+(?:_[A-Z]+)+$/.test(token)));
  const suggestions = new Set(tokens.filter((token) => /^[a-z]+(?:_[a-z]+)+$/.test(token)));
  for (const code of codes) assert.equal(typeof statusOf(code as KbErrorCode), 'number', `${code} no es un código de error del servidor`);
  for (const suggestion of suggestions) assert.ok((SUGGESTIONS as readonly string[]).includes(suggestion), `${suggestion} no es una sugerencia del servidor`);
  assert.ok(codes.size >= 5 && suggestions.size >= 3, 'la tabla de rechazos cubre los casos del servidor');
});
