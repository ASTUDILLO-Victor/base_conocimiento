import assert from 'node:assert/strict';
import { test } from 'node:test';
import { baseView, contributionsBody, moduleViews, projectIndexBody, rootIndexBody } from '../src/knowledge/views.ts';

// Golden texts: they land in the vault byte for byte and Obsidian Bases parses them as YAML.
// A change here changes what every new module, project index or user profile looks like.

test('una vista base es un bloque YAML de Bases con sus filtros y columnas en orden', () => {
  assert.equal(
    baseView('Pendientes', [`'verificacion == "pendiente"'`, 'file.inFolder("Proyectos")'], ['file.name', 'tipo']),
    `\`\`\`base
filters:
  and:
    - 'verificacion == "pendiente"'
    - file.inFolder("Proyectos")
views:
  - type: table
    name: Pendientes
    order:
      - file.name
      - tipo
\`\`\``,
  );
});

test('un módulo nuevo recibe sus opciones, los cambios que lo enlazan y sus documentos', () => {
  const views = moduleViews('muranov2-erp', 'Proyectos/muranov2-erp/Modulos/activos-fijos', 'MOD-ERP-AF');
  assert.deepEqual(Object.keys(views), ['Opciones', 'Cambios que lo afectan', 'Documentos']);
  assert.equal(
    views['Opciones'],
    `\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Modulos/activos-fijos/Opciones")
views:
  - type: table
    name: Opciones
    order:
      - file.name
      - titulo
      - verificacion
\`\`\``,
  );
  assert.equal(
    views['Cambios que lo afectan'],
    `\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Cambios")
    - file.hasLink("MOD-ERP-AF")
views:
  - type: table
    name: Cambios
    order:
      - file.name
      - tipo
      - titulo
      - estado_cambio
      - actualizado
\`\`\``,
  );
  assert.equal(
    views['Documentos'],
    `\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Modulos/activos-fijos/doc")
    - 'tipo == "documento"'
views:
  - type: table
    name: Documentos
    order:
      - file.name
      - titulo
      - formato
      - version
      - actualizado
\`\`\``,
  );
});

test('Contribuciones.md lista las notas que enlazan al usuario', () => {
  assert.equal(
    contributionsBody({ user: 'dev1', name: 'Ana Pérez' }),
    `# Contribuciones de Ana Pérez

Vista informativa: notas que enlazan a este usuario (creación, actualización, responsable, revisión).
La fuente de verdad es el historial: \`get_change_history\` con \`autor\`.

\`\`\`base
filters:
  and:
    - file.hasLink("USR-dev1")
views:
  - type: table
    name: Contribuciones
    order:
      - file.name
      - tipo
      - titulo
      - actualizado
\`\`\`
`,
  );
});

test('el índice de un proyecto tiene una tabla por tipo de contenido', () => {
  assert.equal(
    projectIndexBody('muranov2_erp', 'muranov2-erp'),
    `# Índice — muranov2_erp

## Módulos

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Modulos")
    - 'tipo == "modulo"'
views:
  - type: table
    name: Módulos
    order:
      - file.name
      - titulo
      - estado
      - actualizado
\`\`\`

## Opciones

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Modulos")
    - 'tipo == "opcion"'
views:
  - type: table
    name: Opciones
    order:
      - file.name
      - titulo
      - modulo
      - verificacion
\`\`\`

## Cambios

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Cambios")
    - 'tipo != "indice"'
views:
  - type: table
    name: Cambios
    order:
      - file.name
      - tipo
      - titulo
      - estado_cambio
      - actualizado
\`\`\`

## Decisiones

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp/Arquitectura")
    - 'tipo == "decision"'
views:
  - type: table
    name: Decisiones
    order:
      - file.name
      - titulo
      - estado_decision
      - actualizado
\`\`\`

## Documentos

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp")
    - 'tipo == "documento"'
views:
  - type: table
    name: Documentos
    order:
      - file.name
      - titulo
      - modulo
      - formato
      - version
      - actualizado
\`\`\`

## Conocimiento por verificar

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp")
    - 'verificacion == "pendiente"'
    - 'estado != "archivado"'
    - 'estado != "obsoleto"'
    - 'tipo != "proyecto"'
    - 'tipo != "modulo"'
    - 'tipo != "opcion"'
    - 'tipo != "documento"'
views:
  - type: table
    name: Conocimiento por verificar
    order:
      - file.name
      - tipo
      - titulo
      - creado_por
      - creado
\`\`\`

## Catálogo por aceptar

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos/muranov2-erp")
    - 'verificacion == "pendiente"'
    - 'estado != "archivado"'
    - 'estado != "obsoleto"'
    - 'tipo != "fix"'
    - 'tipo != "funcionalidad"'
    - 'tipo != "decision"'
    - 'tipo != "conocimiento"'
    - 'tipo != "opcion-nueva"'
    - 'tipo != "arquitectura"'
views:
  - type: table
    name: Catálogo por aceptar
    order:
      - file.name
      - tipo
      - titulo
      - creado_por
      - creado
\`\`\`
`,
  );
});

test('INDEX.md de la raíz muestra los proyectos, la cola de verificación y las propuestas', () => {
  assert.equal(
    rootIndexBody(),
    `# Proyectos

\`\`\`base
filters:
  and:
    - file.inFolder("Proyectos")
    - 'tipo == "proyecto"'
views:
  - type: table
    name: Proyectos
    order:
      - file.name
      - titulo
      - estado_proyecto
      - actualizado
\`\`\`

## Conocimiento por verificar

\`\`\`base
filters:
  and:
    - 'verificacion == "pendiente"'
    - 'estado != "archivado"'
    - 'estado != "obsoleto"'
    - 'tipo != "proyecto"'
    - 'tipo != "modulo"'
    - 'tipo != "opcion"'
    - 'tipo != "documento"'
views:
  - type: table
    name: Conocimiento por verificar
    order:
      - file.name
      - tipo
      - titulo
      - creado_por
      - creado
\`\`\`

## Catálogo por aceptar

\`\`\`base
filters:
  and:
    - 'verificacion == "pendiente"'
    - 'estado != "archivado"'
    - 'estado != "obsoleto"'
    - 'tipo != "fix"'
    - 'tipo != "funcionalidad"'
    - 'tipo != "decision"'
    - 'tipo != "conocimiento"'
    - 'tipo != "opcion-nueva"'
    - 'tipo != "arquitectura"'
views:
  - type: table
    name: Catálogo por aceptar
    order:
      - file.name
      - tipo
      - titulo
      - creado_por
      - creado
\`\`\`

## Propuestas pendientes

\`\`\`base
filters:
  and:
    - file.inFolder("_Propuestas")
    - 'estado_propuesta == "pendiente"'
views:
  - type: table
    name: Propuestas
    order:
      - file.name
      - tipo_cambio
      - entrada
      - solicitante
\`\`\`
`,
  );
});
