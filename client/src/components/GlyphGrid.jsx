import { useState, useCallback } from 'react';
import useColorMode from '../hooks/useColorMode.js';
import useGlyphDrawing from '../hooks/useGlyphDrawing.js';
import useGlyphEditor from '../hooks/useGlyphEditor.js';
import { GRID_SIZE, CIRCULAR_MASK, brightnessToColor } from '../utils/gridConstants.js';
import { createEmptyGrid, toBinaryGrid } from '../utils/gridHelpers.js';
import { CELL_SIZE, GAP } from '../constants/ui.js';
import { COLOR_MODE_FIVE, COLOR_MODE_TWO } from '../utils/colorMode.js';
import ColorModeSwitch from './ColorModeSwitch.jsx';
import CropModal from './CropModal.jsx';
import EditorToolbar from './EditorToolbar.jsx';
import PatternCodePanel from './PatternCodePanel.jsx';
import QRCodeModal from './QRCodeModal.jsx';

/**
 * GlyphGrid — renders the 13×13 LED matrix with circular mask.
 *
 * Active pixels are interactive circles that cycle through 5 brightness levels
 * on click. Inactive corner pixels are visually distinct and non-interactive.
 *
 * Supports optional controlled mode via `grid` and `onGridChange` props.
 * When props are not provided, manages its own state (uncontrolled).
 *
 * @param {Object} props
 * @param {number[]} [props.grid] - External grid state (169-element array)
 * @param {function} [props.onGridChange] - Callback when grid changes
 */
export default function GlyphGrid({ grid: externalGrid, onGridChange } = {}) {
  const [internalGrid, setInternalGrid] = useState(() => createEmptyGrid());

  const grid = externalGrid !== undefined ? externalGrid : internalGrid;
  const setGrid = onGridChange !== undefined ? onGridChange : setInternalGrid;

  const { colorMode, setColorMode, only2Colors } = useColorMode();

  const handleColorModeChange = useCallback(
    (mode) => {
      const normalizedMode = mode === COLOR_MODE_TWO ? COLOR_MODE_TWO : COLOR_MODE_FIVE;
      setColorMode(normalizedMode);

      if (normalizedMode === COLOR_MODE_TWO && colorMode !== COLOR_MODE_TWO) {
        setGrid((prev) => {
          const next = toBinaryGrid(prev);
          const changed = next.some((value, index) => value !== prev[index]);
          return changed ? next : prev;
        });
      }
    },
    [colorMode, setColorMode, setGrid],
  );

  const {
    handleCellMouseDown,
    handleCellMouseEnter,
    handleCellClick,
    handleCellContextMenu,
    stopDrawing,
  } = useGlyphDrawing({
    grid,
    setGrid,
    only2Colors,
  });

  const {
    imageUploadRef,
    jsonImportRef,
    cropModalOpen,
    cropFile,
    qrModalOpen,
    uploadError,
    importError,
    liveEncoded,
    shareCopyError,
    shareCopySuccess,
    handleUploadClick,
    handleFileChange,
    handleCropClose,
    handleCropConfirm,
    handleExport,
    handleImportClick,
    handleImportChange,
    handleQrCodeClick,
    handleQrModalClose,
    handleInvert,
    handleClear,
    handleShareCopy,
  } = useGlyphEditor({
    grid,
    setGrid,
  });

  const rows = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    const cells = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      const index = row * GRID_SIZE + col;
      const isActive = CIRCULAR_MASK[index];
      const baseBrightness = grid[index];

      cells.push(
        <div
          key={index}
          data-testid={`cell-${index}`}
          data-active={String(isActive)}
          data-brightness={String(baseBrightness)}
          onContextMenu={handleCellContextMenu}
          onMouseDown={(event) => handleCellMouseDown(index, event)}
          onMouseEnter={(event) => handleCellMouseEnter(index, event)}
          onMouseUp={stopDrawing}
          onClick={() => handleCellClick(index)}
          style={{
            width: CELL_SIZE,
            height: CELL_SIZE,
            backgroundColor: isActive ? brightnessToColor(baseBrightness) : 'transparent',
            border: isActive ? '1px solid #333' : 'none',
            cursor: isActive ? 'pointer' : 'default',
            transition: 'background-color 0.1s ease',
            userSelect: 'none',
          }}
        />,
      );
    }
    rows.push(
      <div
        key={row}
        data-testid={`row-${row}`}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
          gap: `${GAP}px`,
        }}
      >
        {cells}
      </div>,
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: `${GAP}px`,
        padding: '16px',
      }}
    >
      {rows}
      <div
        style={{
          marginTop: '10px',
          width: '100%',
          maxWidth: `${GRID_SIZE * (CELL_SIZE + GAP)}px`,
        }}
      >
        <ColorModeSwitch
          colorMode={colorMode}
          onColorModeChange={handleColorModeChange}
          testIdPrefix="main"
        />
      </div>
      <EditorToolbar
        onInvert={handleInvert}
        onClear={handleClear}
        onUpload={handleUploadClick}
        onExport={handleExport}
        onImport={handleImportClick}
        onQrCode={handleQrCodeClick}
        imageUploadRef={imageUploadRef}
        jsonImportRef={jsonImportRef}
        onImageUploadChange={handleFileChange}
        onJsonImportChange={handleImportChange}
      />
      {uploadError && (
        <div
          data-testid="upload-error"
          style={{
            color: '#ff6b6b',
            backgroundColor: '#331111',
            border: '1px solid #552222',
            borderRadius: '6px',
            padding: '8px 16px',
            marginTop: '8px',
            fontSize: '13px',
            maxWidth: '400px',
            textAlign: 'center',
          }}
        >
          {uploadError}
        </div>
      )}
      {importError && (
        <div
          data-testid="import-error"
          style={{
            color: '#ff6b6b',
            backgroundColor: '#331111',
            border: '1px solid #552222',
            borderRadius: '6px',
            padding: '8px 16px',
            marginTop: '8px',
            fontSize: '13px',
            maxWidth: '400px',
            textAlign: 'center',
          }}
        >
          {importError}
        </div>
      )}

      <PatternCodePanel
        encodedPattern={liveEncoded}
        onCopy={handleShareCopy}
        copyError={shareCopyError}
        copySuccess={shareCopySuccess}
      />

      <CropModal
        isOpen={cropModalOpen}
        file={cropFile}
        onConfirm={handleCropConfirm}
        onClose={handleCropClose}
        colorMode={colorMode}
        onColorModeChange={handleColorModeChange}
      />
      <QRCodeModal isOpen={qrModalOpen} brightness={grid} onClose={handleQrModalClose} />
    </div>
  );
}
