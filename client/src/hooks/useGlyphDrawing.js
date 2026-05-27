import { useCallback, useEffect, useRef } from 'react';
import {
  CIRCULAR_MASK,
  nextBrightness,
  prevBrightness,
  nextBinaryBrightness,
  prevBinaryBrightness,
} from '../utils/gridConstants.js';

const LEFT_MOUSE_BUTTON = 0;
const RIGHT_MOUSE_BUTTON = 2;
const LEFT_MOUSE_BUTTON_MASK = 1;
const RIGHT_MOUSE_BUTTON_MASK = 2;

function isExpectedMouseButtonPressed(buttons, button) {
  const expectedMask =
    button === RIGHT_MOUSE_BUTTON ? RIGHT_MOUSE_BUTTON_MASK : LEFT_MOUSE_BUTTON_MASK;
  return (buttons & expectedMask) !== 0;
}

export default function useGlyphDrawing({ grid, setGrid, only2Colors }) {
  const isDrawingRef = useRef(false);
  const drawingButtonRef = useRef(null);
  const drawValueRef = useRef(null);
  const suppressNextClickRef = useRef(false);

  const stopDrawing = useCallback(() => {
    isDrawingRef.current = false;
    drawingButtonRef.current = null;
    drawValueRef.current = null;
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    window.addEventListener('mouseup', stopDrawing);
    window.addEventListener('blur', stopDrawing);
    return () => {
      window.removeEventListener('mouseup', stopDrawing);
      window.removeEventListener('blur', stopDrawing);
    };
  }, [stopDrawing]);

  const setCellBrightness = useCallback(
    (index, value) => {
      if (!CIRCULAR_MASK[index]) return;
      setGrid((prev) => {
        if (prev[index] === value) return prev;
        const next = [...prev];
        next[index] = value;
        return next;
      });
    },
    [setGrid],
  );

  const getDrawValue = useCallback(
    (currentValue, button) => {
      const isRightClick = button === RIGHT_MOUSE_BUTTON;
      if (only2Colors) {
        return isRightClick
          ? prevBinaryBrightness(currentValue)
          : nextBinaryBrightness(currentValue);
      }
      return isRightClick ? prevBrightness(currentValue) : nextBrightness(currentValue);
    },
    [only2Colors],
  );

  const handleCellMouseDown = useCallback(
    (index, event) => {
      if (!CIRCULAR_MASK[index]) return;
      if (event.button !== LEFT_MOUSE_BUTTON && event.button !== RIGHT_MOUSE_BUTTON) return;

      event.preventDefault();
      const nextValue = getDrawValue(grid[index], event.button);
      suppressNextClickRef.current = event.button === LEFT_MOUSE_BUTTON;
      isDrawingRef.current = true;
      drawingButtonRef.current = event.button;
      drawValueRef.current = nextValue;
      setCellBrightness(index, nextValue);
    },
    [getDrawValue, grid, setCellBrightness],
  );

  const handleCellMouseEnter = useCallback(
    (index, event) => {
      if (!isDrawingRef.current || !CIRCULAR_MASK[index]) return;

      const drawingButton = drawingButtonRef.current;
      const drawValue = drawValueRef.current;
      if (drawingButton === null || drawValue === null) return;

      if (!isExpectedMouseButtonPressed(event.buttons, drawingButton)) {
        stopDrawing();
        return;
      }

      setCellBrightness(index, drawValue);
    },
    [setCellBrightness, stopDrawing],
  );

  const handleCellClick = useCallback(
    (index) => {
      if (!CIRCULAR_MASK[index]) return;

      if (suppressNextClickRef.current) {
        suppressNextClickRef.current = false;
        return;
      }

      const nextValue = getDrawValue(grid[index], LEFT_MOUSE_BUTTON);
      setCellBrightness(index, nextValue);
    },
    [getDrawValue, grid, setCellBrightness],
  );

  const handleCellContextMenu = useCallback((event) => {
    event.preventDefault();
  }, []);

  return {
    handleCellMouseDown,
    handleCellMouseEnter,
    handleCellClick,
    handleCellContextMenu,
    stopDrawing,
  };
}
