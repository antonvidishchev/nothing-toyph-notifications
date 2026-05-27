import { TOTAL_CELLS, CIRCULAR_MASK } from './gridConstants.js';

/** Creates an empty 169-element grid filled with zeros. */
export function createEmptyGrid() {
  return new Array(TOTAL_CELLS).fill(0);
}

/** Zeroes out all non-mask positions in a grid copy. */
export function maskGrid(grid) {
  return grid.map((val, i) => (CIRCULAR_MASK[i] ? val : 0));
}

/** Maps only active (masked) cells, leaving inactive cells unchanged. */
export function mapActiveCells(grid, fn) {
  return grid.map((val, i) => (CIRCULAR_MASK[i] ? fn(val, i) : val));
}

/** Converts a grid to binary (0/4095) using 2048 threshold. */
export function toBinaryGrid(grid) {
  return grid.map((val, i) => {
    if (!CIRCULAR_MASK[i]) return val;
    return val >= 2048 ? 4095 : 0;
  });
}

/** Checks if all grid values are zero. */
export function isGridEmpty(grid) {
  return grid.every((v) => v === 0);
}
