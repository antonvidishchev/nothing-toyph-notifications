import { useState, useEffect, useCallback } from 'react';
import {
  readColorModeCookie,
  writeColorModeCookie,
  COLOR_MODE_TWO,
  COLOR_MODE_FIVE,
} from '../utils/colorMode.js';

export default function useColorMode() {
  const [colorMode, setColorModeState] = useState(() => readColorModeCookie());

  useEffect(() => {
    writeColorModeCookie(colorMode);
  }, [colorMode]);

  const setColorMode = useCallback((mode) => {
    const normalized = mode === COLOR_MODE_TWO ? COLOR_MODE_TWO : COLOR_MODE_FIVE;
    setColorModeState(normalized);
  }, []);

  const only2Colors = colorMode === COLOR_MODE_TWO;

  return { colorMode, setColorMode, only2Colors };
}
