import { describe, it, expect } from 'vitest';
import { CIRCULAR_MASK, TOTAL_CELLS } from '../gridConstants.js';
import {
  createEmptyGrid,
  isGridEmpty,
  mapActiveCells,
  maskGrid,
  toBinaryGrid,
} from '../gridHelpers.js';

describe('gridHelpers', () => {
  it('createEmptyGrid returns a zero-filled 169-cell grid', () => {
    const grid = createEmptyGrid();

    expect(grid).toHaveLength(TOTAL_CELLS);
    expect(grid.every((value) => value === 0)).toBe(true);
  });

  it('maskGrid zeroes inactive cells and preserves active cells', () => {
    const grid = Array.from({ length: TOTAL_CELLS }, (_, index) => index + 1);
    const masked = maskGrid(grid);

    masked.forEach((value, index) => {
      expect(value).toBe(CIRCULAR_MASK[index] ? grid[index] : 0);
    });
  });

  it('mapActiveCells transforms only active cells', () => {
    const grid = Array.from({ length: TOTAL_CELLS }, (_, index) => index);
    const mapped = mapActiveCells(grid, (value) => value + 10);

    mapped.forEach((value, index) => {
      expect(value).toBe(CIRCULAR_MASK[index] ? grid[index] + 10 : grid[index]);
    });
  });

  it('toBinaryGrid thresholds only active cells', () => {
    const grid = Array.from({ length: TOTAL_CELLS }, (_, index) => (index % 2 === 0 ? 1500 : 2500));
    const binary = toBinaryGrid(grid);

    binary.forEach((value, index) => {
      if (!CIRCULAR_MASK[index]) {
        expect(value).toBe(grid[index]);
        return;
      }
      expect(value).toBe(grid[index] >= 2048 ? 4095 : 0);
    });
  });

  it('isGridEmpty detects empty and non-empty grids', () => {
    const emptyGrid = createEmptyGrid();
    const nonEmptyGrid = createEmptyGrid();
    nonEmptyGrid[CIRCULAR_MASK.findIndex(Boolean)] = 4095;

    expect(isGridEmpty(emptyGrid)).toBe(true);
    expect(isGridEmpty(nonEmptyGrid)).toBe(false);
  });
});
