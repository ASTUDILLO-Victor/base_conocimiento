import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { QR_QUIET_ZONE, qrModules, qrPath, qrPenalty } from '../src/access/qr.ts';
import { otpauthUri } from '../src/access/totp.ts';

/** A symbol as text, one row per line: `#` dark, `.` light. */
function drawn(modules: boolean[][]): string {
  return modules.map((row) => row.map((dark) => (dark ? '#' : '.')).join('')).join('\n');
}

function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

// The expected symbols were checked module by module against segno 1.6.6 (same version, level M, byte
// mode and mask; segno pads with a whole zero byte where ISO 18004 7.4.10 adds none, so that one step was
// set to the standard's) and every one was read back to its text by zxing-cpp 3.1.1. The 8 masks of each
// of 42 texts matched; the 6 cases below keep it, as a drawing or as the sha256 of the drawing.

test('el QR de un texto corto, módulo por módulo: versión 1, nivel M, la máscara de menor penalidad', () => {
  assert.equal(
    drawn(qrModules('HOLA')),
    [
      '#######..#.#..#######',
      '#.....#.#####.#.....#',
      '#.###.#...#...#.###.#',
      '#.###.#..##.#.#.###.#',
      '#.###.#.#####.#.###.#',
      '#.....#...##..#.....#',
      '#######.#.#.#.#######',
      '.........#...........',
      '#.#.#.#..#..#...#..#.',
      '.##.##.#.#.#.#.#..##.',
      '.#######.###.###.#.##',
      '#..#.#...#.###.##..#.',
      '.##..####.##.###..#..',
      '........#.....#...##.',
      '#######...#.#...#.###',
      '#.....#.......#....#.',
      '#.###.#.###.#.#.#.###',
      '#.###.#....#.#.#.#.#.',
      '#.###.#.##.#.###.##.#',
      '#.....#..#####.###.#.',
      '#######.####.###..###',
    ].join('\n'),
  );
});

test('el QR del enlace del segundo factor y de los casos que cambian la estructura: bloques desparejos, versión escrita, versión 10 y UTF-8', () => {
  const cases: Array<[string, string, number, string]> = [
    [
      'el enlace otpauth (versión 8, cuatro bloques)',
      otpauthUri(Buffer.from('12345678901234567890', 'ascii'), 'vastudillo'),
      49,
      'b1e9713fe193ce9f758d97a7972639d32201d566ffed493bb9678a5f098a81d6',
    ],
    ['versión 9: tres bloques cortos y dos largos', 'y'.repeat(170), 53, 'bd1b20d55a7613c7544e2791bf0ebad95f40e65fba7ed2f5548fc7373558a913'],
    ['versión 10 llena: el conteo pasa a 16 bits', 'z'.repeat(213), 57, 'e1472b1a94a2ad88f3d3375976d19ad367668bbb21aa72cf386e08b16fe5ca61'],
    ['versión 7: la primera que lleva la versión escrita', 'x'.repeat(120), 45, '9d284324e97f5964ed98bb0e830a59f01b6a32f80a7f241f92f3089eb88e778a'],
    ['texto con eñes y euro, en bytes UTF-8', 'contraseña ñandú €', 25, 'd23f81e0a455f600b11f95ef37fde1a3415c6036336e8b4a31ec28820e6a90eb'],
  ];
  for (const [what, text, side, expected] of cases) {
    const modules = qrModules(text);
    assert.equal(modules.length, side, what);
    assert.ok(
      modules.every((row) => row.length === side),
      what,
    );
    assert.equal(sha256(drawn(modules)), expected, what);
  }
  const masks = Array.from({ length: 8 }, (_, mask) => drawn(qrModules('x'.repeat(120), mask)));
  assert.equal(new Set(masks).size, 8, 'cada máscara da otro símbolo');
  assert.equal(sha256(masks.join('\n')), 'ef1bc38e870adadec03528aa24dc8082798ef65ff7cfcb99ed007d7a34ab5b0b', 'las ocho máscaras, como las de segno');
});

test('la versión es la más chica en la que entra el texto, y lo que no entra en la 10 se rechaza', () => {
  const sides = [1, 14, 15, 26, 27, 152, 153, 180, 181, 213].map((bytes) => qrModules('a'.repeat(bytes)).length);
  assert.deepEqual(sides, [21, 21, 25, 25, 29, 49, 53, 53, 57, 57]);
  assert.equal(qrModules('ñ'.repeat(7)).length, 21, 'cuentan los bytes: 7 eñes son 14');
  assert.equal(qrModules('ñ'.repeat(8)).length, 25);
  assert.throws(
    () => qrModules('a'.repeat(214)),
    (error: unknown) => {
      assert.ok(error instanceof RangeError);
      assert.equal(error.message, 'el texto no entra en un QR de versión 10: tiene 214 bytes');
      return true;
    },
  );
});

test('la penalidad de cada máscara, regla por regla: tramos largos, bloques de 2×2, formas de buscador y equilibrio de oscuros', () => {
  // A finder shape on the first row, the rest light. Runs: 6 light rows of 7 (5 each) and columns of 6 or
  // 7 light (4 or 5); blocks: the 5×6 light 2×2 blocks under it; finders: the shape with the quiet zone on
  // both sides counts twice; balance: 5 dark of 49 is 39.8 % from half, 7 full steps of 5 %.
  const finder = [[true, false, true, true, true, false, true], ...Array.from({ length: 6 }, () => new Array<boolean>(7).fill(false))];
  assert.deepEqual(qrPenalty(finder), { runs: 60, blocks: 90, finders: 80, balance: 70 });
  // Runs, blocks and balance as segno counts them (its N1, N2 and N4: the same in all 336 symbols compared).
  const { runs, blocks, balance } = qrPenalty(qrModules('HOLA'));
  assert.deepEqual({ runs, blocks, balance }, { runs: 177, blocks: 87, balance: 0 });
});

test('el dibujo en SVG: un rectángulo por tramo oscuro de cada fila, corrido por el margen', () => {
  const modules = [
    [true, true, false, true],
    [false, false, false, false],
    [false, true, true, true],
  ];
  assert.equal(qrPath(modules, 1), 'M1 1h2v1h-2zM4 1h1v1h-1zM2 3h3v1h-3z');
  assert.equal(QR_QUIET_ZONE, 4);
  assert.equal(qrPath(modules), 'M4 4h2v1h-2zM7 4h1v1h-1zM5 6h3v1h-3z', 'sin margen dado, deja la zona en blanco de 4 módulos');
  assert.equal(qrPath([[false, false]]), '');
});
