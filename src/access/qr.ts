/**
 * QR codes (ISO/IEC 18004) for the second factor: the otpauth link as a picture the authenticator app
 * scans. No dependency: byte mode, error correction level M (15 %), versions 1 to 10 (up to 213 bytes,
 * the link takes about 150) and the mask with the lowest penalty. Checked module by module against an
 * independent encoder (segno) and read back by an independent decoder (zxing-cpp).
 */

export const QR_MAX_VERSION = 10;
/** The light margin a reader needs around the symbol, in modules. */
export const QR_QUIET_ZONE = 4;

/** Level M, per version (index = version): error correction codewords per block, and blocks. */
const ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
/** Level M in the format bits (L 01, M 00, Q 11, H 10). */
const LEVEL_M = 0;
const BYTE_MODE = 0b0100;

/** The eight masks; a module that is not part of a pattern changes color where its mask says so. */
const MASKS: ReadonlyArray<(x: number, y: number) => boolean> = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** The symbol being drawn: `fixed` marks the modules of the patterns, which data and masks never touch. */
interface Matrix {
  size: number;
  dark: boolean[][];
  fixed: boolean[][];
}

/**
 * The modules of the QR code of `text` (true = dark), rows from the top and columns from the left,
 * without the quiet zone. `mask` fixes one instead of choosing the best, to compare with other encoders.
 */
export function qrModules(text: string, mask?: number): boolean[][] {
  const data = Buffer.from(text, 'utf8');
  const version = smallestVersion(data.length);
  const size = 17 + 4 * version;
  const blank = () => Array.from({ length: size }, () => new Array<boolean>(size).fill(false));
  const matrix: Matrix = { size, dark: blank(), fixed: blank() };
  drawPatterns(matrix, version);
  drawCodewords(matrix, interleave(version, dataCodewords(version, data)));
  const chosen = mask ?? bestMask(matrix);
  applyMask(matrix, chosen);
  drawFormat(matrix, chosen);
  return matrix.dark;
}

/** The dark modules as SVG path data, one rectangle per horizontal run, shifted by `margin`. */
export function qrPath(modules: boolean[][], margin: number = QR_QUIET_ZONE): string {
  let path = '';
  modules.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      const start = x;
      while (row[x + 1]) x++;
      const width = x - start + 1;
      path += `M${start + margin} ${y + margin}h${width}v1h-${width}z`;
    }
  });
  return path;
}

/** Modules left for data and error correction once the patterns are drawn. */
function rawModules(version: number): number {
  let modules = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const alignments = Math.floor(version / 7) + 2;
    modules -= (25 * alignments - 10) * alignments - 55;
    if (version >= 7) modules -= 36;
  }
  return modules;
}

function totalCodewords(version: number): number {
  return Math.floor(rawModules(version) / 8);
}

function dataCapacity(version: number): number {
  return totalCodewords(version) - ECC_PER_BLOCK[version]! * BLOCKS[version]!;
}

/** Bits of the character count in byte mode. */
function countBits(version: number): number {
  return version < 10 ? 8 : 16;
}

function smallestVersion(bytes: number): number {
  for (let version = 1; version <= QR_MAX_VERSION; version++) {
    if (4 + countBits(version) + bytes * 8 <= dataCapacity(version) * 8) return version;
  }
  throw new RangeError(`el texto no entra en un QR de versión ${QR_MAX_VERSION}: tiene ${bytes} bytes`);
}

/** Mode, count and bytes, then the terminator and the alternating pad bytes up to the capacity. */
function dataCodewords(version: number, data: Buffer): number[] {
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(BYTE_MODE, 4);
  push(data.length, countBits(version));
  for (const byte of data) push(byte, 8);
  const capacity = dataCapacity(version);
  push(0, Math.min(4, capacity * 8 - bits.length));
  push(0, (8 - (bits.length % 8)) % 8);
  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) codewords.push(bits.slice(i, i + 8).reduce((byte, bit) => (byte << 1) | bit, 0));
  for (let pad = 0xec; codewords.length < capacity; pad ^= 0xec ^ 0x11) codewords.push(pad);
  return codewords;
}

/** Product in GF(2^8) modulo the QR polynomial x^8 + x^4 + x^3 + x^2 + 1. */
function multiply(x: number, y: number): number {
  let product = 0;
  for (let i = 7; i >= 0; i--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11d);
    product ^= ((y >>> i) & 1) * x;
  }
  return product;
}

/** The Reed-Solomon generator of `degree`, highest power first and without its leading 1. */
function generator(degree: number): number[] {
  const coefficients = new Array<number>(degree).fill(0);
  coefficients[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      coefficients[j] = multiply(coefficients[j]!, root);
      if (j + 1 < degree) coefficients[j]! ^= coefficients[j + 1]!;
    }
    root = multiply(root, 2);
  }
  return coefficients;
}

/** The error correction codewords of a block: the remainder of its data divided by the generator. */
function remainder(data: number[], divisor: number[]): number[] {
  const result = divisor.map(() => 0);
  for (const byte of data) {
    const factor = byte ^ result.shift()!;
    result.push(0);
    divisor.forEach((coefficient, i) => {
      result[i]! ^= multiply(coefficient, factor);
    });
  }
  return result;
}

/**
 * The data split in blocks, each with its error correction, and interleaved: the first codeword of every
 * block, then the second, and so on. The last blocks may carry one data codeword more than the first.
 */
function interleave(version: number, data: number[]): number[] {
  const blocks = BLOCKS[version]!;
  const ecc = ECC_PER_BLOCK[version]!;
  const total = totalCodewords(version);
  const shortBlocks = blocks - (total % blocks);
  const shortLength = Math.floor(total / blocks) - ecc;
  const divisor = generator(ecc);
  const dataBlocks: number[][] = [];
  let start = 0;
  for (let i = 0; i < blocks; i++) {
    const block = data.slice(start, start + shortLength + (i < shortBlocks ? 0 : 1));
    start += block.length;
    dataBlocks.push(block);
  }
  const eccBlocks = dataBlocks.map((block) => remainder(block, divisor));
  const result: number[] = [];
  for (let i = 0; i <= shortLength; i++) for (const block of dataBlocks) if (i < block.length) result.push(block[i]!);
  for (let i = 0; i < ecc; i++) for (const block of eccBlocks) result.push(block[i]!);
  return result;
}

function fix(matrix: Matrix, x: number, y: number, dark: boolean): void {
  matrix.dark[y]![x] = dark;
  matrix.fixed[y]![x] = true;
}

/** Timing, finders, alignments, the place of the format bits and, from version 7, the version bits. */
function drawPatterns(matrix: Matrix, version: number): void {
  const { size } = matrix;
  for (let i = 0; i < size; i++) {
    fix(matrix, 6, i, i % 2 === 0);
    fix(matrix, i, 6, i % 2 === 0);
  }
  for (const [x, y] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ] as const) {
    drawFinder(matrix, x, y);
  }
  const positions = alignmentPositions(version, size);
  const last = positions.length - 1;
  for (let i = 0; i <= last; i++) {
    for (let j = 0; j <= last; j++) {
      // Those three corners are the finders'.
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      drawAlignment(matrix, positions[i]!, positions[j]!);
    }
  }
  drawFormat(matrix, 0);
  drawVersion(matrix, version);
}

/** A finder centered at (x, y), with its light separator where it fits inside the symbol. */
function drawFinder(matrix: Matrix, x: number, y: number): void {
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const distance = Math.max(Math.abs(dx), Math.abs(dy));
      const [column, row] = [x + dx, y + dy];
      if (column >= 0 && column < matrix.size && row >= 0 && row < matrix.size) fix(matrix, column, row, distance !== 2 && distance !== 4);
    }
  }
}

function drawAlignment(matrix: Matrix, x: number, y: number): void {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) fix(matrix, x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
}

/**
 * Centers of the alignment patterns along each axis: from 6 to 7 modules before the end, evenly spaced.
 * Up to version 10 the spacing is exact; later versions round it, which this module does not need.
 */
function alignmentPositions(version: number, size: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = (size - 13) / (count - 1);
  return Array.from({ length: count }, (_, i) => 6 + i * step);
}

/** Level and mask with their BCH code, in its two copies, and the dark module that is always there. */
function drawFormat(matrix: Matrix, mask: number): void {
  const { size } = matrix;
  const data = (LEVEL_M << 3) | mask;
  let check = data;
  for (let i = 0; i < 10; i++) check = (check << 1) ^ ((check >>> 9) * 0x537);
  const bits = ((data << 10) | check) ^ 0x5412;
  const bit = (i: number) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) fix(matrix, 8, i, bit(i));
  fix(matrix, 8, 7, bit(6));
  fix(matrix, 8, 8, bit(7));
  fix(matrix, 7, 8, bit(8));
  for (let i = 9; i < 15; i++) fix(matrix, 14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) fix(matrix, size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) fix(matrix, 8, size - 15 + i, bit(i));
  fix(matrix, 8, size - 8, true);
}

/** From version 7, the version with its BCH code, next to the top right and bottom left finders. */
function drawVersion(matrix: Matrix, version: number): void {
  if (version < 7) return;
  let check = version;
  for (let i = 0; i < 12; i++) check = (check << 1) ^ ((check >>> 11) * 0x1f25);
  const bits = (version << 12) | check;
  for (let i = 0; i < 18; i++) {
    const dark = ((bits >>> i) & 1) === 1;
    const a = matrix.size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    fix(matrix, a, b, dark);
    fix(matrix, b, a, dark);
  }
}

/** The codewords in the zigzag: two columns at a time from the right, up and down in turns. */
function drawCodewords(matrix: Matrix, codewords: number[]): void {
  const { size } = matrix;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    // The vertical timing pattern takes a whole column.
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let step = 0; step < size; step++) {
      const y = upward ? size - 1 - step : step;
      for (const x of [right, right - 1]) {
        if (matrix.fixed[y]![x] || i >= codewords.length * 8) continue;
        matrix.dark[y]![x] = ((codewords[i >>> 3]! >>> (7 - (i & 7))) & 1) === 1;
        i++;
      }
    }
  }
}

function applyMask(matrix: Matrix, mask: number): void {
  const inverts = MASKS[mask]!;
  for (let y = 0; y < matrix.size; y++) {
    for (let x = 0; x < matrix.size; x++) {
      if (!matrix.fixed[y]![x] && inverts(x, y)) matrix.dark[y]![x] = !matrix.dark[y]![x];
    }
  }
}

/** The mask with the lowest penalty, each tried with its format bits drawn. */
function bestMask(matrix: Matrix): number {
  let best = 0;
  let lowest = Infinity;
  for (let mask = 0; mask < MASKS.length; mask++) {
    applyMask(matrix, mask);
    drawFormat(matrix, mask);
    const { runs, blocks, finders, balance } = qrPenalty(matrix.dark);
    const score = runs + blocks + finders + balance;
    if (score < lowest) [best, lowest] = [mask, score];
    applyMask(matrix, mask);
  }
  return best;
}

/**
 * How hard a symbol is to read (ISO/IEC 18004 7.8.3), the lower the better: runs of five or more of one
 * color, 2×2 blocks of one color, shapes like a finder next to four light modules (the quiet zone counts
 * as light), and a share of dark modules far from half.
 */
export function qrPenalty(dark: boolean[][]): { runs: number; blocks: number; finders: number; balance: number } {
  const size = dark.length;
  const columns = dark.map((_, x) => dark.map((row) => row[x]!));
  const margin = '0'.repeat(QR_QUIET_ZONE);
  let runs = 0;
  let finders = 0;
  let blocks = 0;
  for (const line of [...dark, ...columns]) {
    let run = 1;
    for (let i = 1; i <= size; i++) {
      if (i < size && line[i] === line[i - 1]) {
        run++;
        continue;
      }
      if (run >= 5) runs += run - 2;
      run = 1;
    }
    const text = margin + line.map((module) => (module ? '1' : '0')).join('') + margin;
    for (const finder of ['10111010000', '00001011101']) {
      for (let at = text.indexOf(finder); at >= 0; at = text.indexOf(finder, at + 1)) finders += 40;
    }
  }
  for (let y = 0; y + 1 < size; y++) {
    for (let x = 0; x + 1 < size; x++) {
      const color = dark[y]![x];
      if (dark[y]![x + 1] === color && dark[y + 1]![x] === color && dark[y + 1]![x + 1] === color) blocks += 3;
    }
  }
  const total = size * size;
  const darkModules = dark.flat().filter(Boolean).length;
  // Ten points for every full 5 % between the share of dark modules and half.
  return { runs, blocks, finders, balance: Math.floor(Math.abs(darkModules * 20 - total * 10) / total) * 10 };
}
