import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { TOTAL_CELLS, invertBrightness } from '../utils/gridConstants.js';
import {
  createEmptyGrid,
  isGridEmpty as checkGridEmpty,
  mapActiveCells,
  maskGrid,
} from '../utils/gridHelpers.js';
import { validateImageFile } from '../utils/imageProcessing.js';
import { downloadExportJSON, parseImportFile } from '../utils/jsonIO.js';
import { encodePattern } from '../utils/qrPayload.js';

function isValidBrightnessGrid(brightness) {
  return brightness && Array.isArray(brightness) && brightness.length === TOTAL_CELLS;
}

export default function useGlyphEditor({ grid, setGrid }) {
  const imageUploadRef = useRef(null);
  const jsonImportRef = useRef(null);

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropFile, setCropFile] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [importError, setImportError] = useState(null);
  const [shareCopyError, setShareCopyError] = useState('');
  const [shareCopySuccess, setShareCopySuccess] = useState(false);

  const handleUploadClick = useCallback(() => {
    setUploadError(null);
    imageUploadRef.current?.click();
  }, []);

  const handleFileChange = useCallback((event) => {
    const file = event.target.files?.[0];
    if (imageUploadRef.current) imageUploadRef.current.value = '';
    if (!file) return;

    setUploadError(null);

    try {
      validateImageFile(file);
      setCropFile(file);
      setCropModalOpen(true);
    } catch (error) {
      setUploadError(error.message || 'Failed to process image.');
    }
  }, []);

  const handleCropClose = useCallback(() => {
    setCropModalOpen(false);
    setCropFile(null);
  }, []);

  const handleCropConfirm = useCallback(
    (brightness) => {
      if (isValidBrightnessGrid(brightness)) {
        setGrid([...brightness]);
      }
      setCropModalOpen(false);
      setCropFile(null);
    },
    [setGrid],
  );

  const handleExport = useCallback(() => {
    downloadExportJSON(maskGrid(grid));
  }, [grid]);

  const handleImportClick = useCallback(() => {
    setImportError(null);
    jsonImportRef.current?.click();
  }, []);

  const handleImportChange = useCallback(
    async (event) => {
      const file = event.target.files?.[0];
      if (jsonImportRef.current) jsonImportRef.current.value = '';
      if (!file) return;

      setImportError(null);

      const result = await parseImportFile(file);
      if (result.valid) {
        setGrid(result.grid);
      } else {
        setImportError(result.error);
      }
    },
    [setGrid],
  );

  const handleQrCodeClick = useCallback(() => {
    setQrModalOpen(true);
  }, []);

  const handleQrModalClose = useCallback(() => {
    setQrModalOpen(false);
  }, []);

  const handleInvert = useCallback(() => {
    setGrid((prev) => mapActiveCells(prev, invertBrightness));
  }, [setGrid]);

  const handleClear = useCallback(() => {
    setGrid(createEmptyGrid());
  }, [setGrid]);

  const isGridEmpty = useMemo(() => checkGridEmpty(grid), [grid]);
  const liveEncoded = useMemo(() => {
    if (isGridEmpty) return '';

    try {
      return encodePattern(grid);
    } catch {
      return '';
    }
  }, [grid, isGridEmpty]);

  useEffect(() => {
    setShareCopyError('');
    setShareCopySuccess(false);
  }, [liveEncoded]);

  const handleShareCopy = useCallback(async () => {
    setShareCopyError('');
    setShareCopySuccess(false);

    if (!liveEncoded) return;

    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
      setShareCopyError('Clipboard is unavailable in this browser context.');
      return;
    }

    try {
      await navigator.clipboard.writeText(liveEncoded);
      setShareCopySuccess(true);
    } catch {
      setShareCopyError('Failed to copy pattern code.');
    }
  }, [liveEncoded]);

  return {
    imageUploadRef,
    jsonImportRef,
    cropModalOpen,
    cropFile,
    qrModalOpen,
    uploadError,
    importError,
    isGridEmpty,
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
  };
}
