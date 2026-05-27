import { COLOR_MODE_FIVE, COLOR_MODE_TWO } from '../utils/colorMode.js';

export default function ColorModeSwitch({ colorMode, onColorModeChange, testIdPrefix }) {
  const testIdBase = testIdPrefix ? `${testIdPrefix}-color-mode` : 'color-mode';
  const ariaLabel = testIdPrefix === 'main' ? 'Main color mode' : 'Color mode';

  return (
    <div
      data-testid={`${testIdBase}-switch`}
      role="radiogroup"
      aria-label={ariaLabel}
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        border: '1px solid #333',
        borderRadius: '6px',
        overflow: 'hidden',
      }}
    >
      <button
        type="button"
        role="radio"
        aria-checked={colorMode === COLOR_MODE_FIVE}
        data-testid={`${testIdBase}-5-button`}
        onClick={() => onColorModeChange?.(COLOR_MODE_FIVE)}
        style={{
          backgroundColor: colorMode === COLOR_MODE_FIVE ? '#fff' : '#111',
          color: colorMode === COLOR_MODE_FIVE ? '#111' : '#fff',
          border: 'none',
          borderRight: '1px solid #333',
          padding: '6px 10px',
          fontSize: '12px',
          fontWeight: colorMode === COLOR_MODE_FIVE ? 'bold' : 'normal',
          cursor: 'pointer',
        }}
      >
        5 Colors
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={colorMode === COLOR_MODE_TWO}
        data-testid={`${testIdBase}-2-button`}
        onClick={() => onColorModeChange?.(COLOR_MODE_TWO)}
        style={{
          backgroundColor: colorMode === COLOR_MODE_TWO ? '#fff' : '#111',
          color: colorMode === COLOR_MODE_TWO ? '#111' : '#fff',
          border: 'none',
          padding: '6px 10px',
          fontSize: '12px',
          fontWeight: colorMode === COLOR_MODE_TWO ? 'bold' : 'normal',
          cursor: 'pointer',
        }}
      >
        2 Colors
      </button>
    </div>
  );
}
