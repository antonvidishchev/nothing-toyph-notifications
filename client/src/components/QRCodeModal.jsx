import { useState, useEffect, useRef, useCallback } from 'react';
import QRCode from 'qrcode';
import ModalShell from './ModalShell.jsx';
import { isGridEmpty } from '../utils/gridHelpers.js';
import { encodePattern } from '../utils/qrPayload.js';

const URI_PREFIX = 'glyphtoy://pattern/';

let cachedLogo = null;
function getLogo() {
  if (!cachedLogo) {
    cachedLogo = new Image();
    cachedLogo.src = '/logo.png';
  }
  return cachedLogo;
}

export default function QRCodeModal({ isOpen, brightness, onClose }) {
  const [encodedString, setEncodedString] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const canvasRef = useRef(null);
  const copiedTimerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setCopied(false);
      setCopyError('');
    }
  }, [isOpen]);

  const renderQR = useCallback(async () => {
    if (!canvasRef.current || isGridEmpty(brightness)) return;

    const encoded = encodePattern(brightness);
    setEncodedString(encoded);

    const uri = `${URI_PREFIX}${encoded}`;
    const canvas = canvasRef.current;

    await QRCode.toCanvas(canvas, uri, {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 300,
      color: { dark: '#000000', light: '#ffffff' },
    });

    const ctx = canvas.getContext('2d');
    const logo = getLogo();
    const drawLogo = () => {
      const logoSize = canvas.width * 0.18;
      const x = (canvas.width - logoSize) / 2;
      const y = (canvas.height - logoSize) / 2;
      const padding = 4;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - padding, y - padding, logoSize + padding * 2, logoSize + padding * 2);
      ctx.drawImage(logo, x, y, logoSize, logoSize);
    };
    if (logo.complete && logo.naturalWidth > 0) {
      drawLogo();
    } else {
      logo.onload = drawLogo;
    }
  }, [brightness]);

  useEffect(() => {
    if (isOpen && !isGridEmpty(brightness)) {
      renderQR();
    }
  }, [isOpen, brightness, renderQR]);

  // Re-trigger QR render when the canvas element mounts into the DOM.
  // ModalShell defers mounting children by one render cycle, so the canvas
  // may not exist when the above effect first fires.
  const canvasCallbackRef = useCallback(
    (node) => {
      canvasRef.current = node;
      if (node && isOpen && !isGridEmpty(brightness)) {
        renderQR();
      }
    },
    [isOpen, brightness, renderQR],
  );

  useEffect(() => {
    return () => clearTimeout(copiedTimerRef.current);
  }, []);

  const handleCopy = useCallback(async () => {
    if (!encodedString) return;

    if (!navigator.clipboard?.writeText) {
      setCopyError('Clipboard API is not available in your browser');
      return;
    }

    try {
      await navigator.clipboard.writeText(encodedString);
      setCopied(true);
      setCopyError('');
      clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      setCopyError('Failed to copy to clipboard. Please try again.');
      console.error('Clipboard error:', error);
    }
  }, [encodedString]);

  const empty = isGridEmpty(brightness);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="QR code modal"
      testId="qr-modal-backdrop"
    >
      <div
        style={{
          background: '#1a1a1a',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '400px',
          width: '90%',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
        }}
      >
        <button
          data-testid="qr-modal-close"
          aria-label="Close QR code modal"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            background: 'none',
            border: 'none',
            color: '#888',
            fontSize: '20px',
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          X
        </button>

        <h2 style={{ margin: '0 0 16px', fontSize: '1.2rem', color: '#fff' }}>QR Code</h2>

        {empty ? (
          <div
            style={{
              color: '#888',
              textAlign: 'center',
              padding: '40px 20px',
              fontSize: '14px',
            }}
          >
            Nothing to encode — draw a pattern on the grid first.
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <canvas
                ref={canvasCallbackRef}
                data-testid="qr-canvas"
                style={{ borderRadius: '8px' }}
              />
            </div>

            <button
              data-testid="copy-button"
              onClick={handleCopy}
              style={{
                width: '100%',
                backgroundColor: copied ? '#2a8b2a' : '#333',
                color: '#fff',
                border: '1px solid ' + (copied ? '#3a9b3a' : '#555'),
                borderRadius: '6px',
                padding: '10px',
                fontSize: '14px',
                cursor: 'pointer',
                marginBottom: '16px',
              }}
            >
              {copied ? 'Copied!' : 'Copy Pattern Code'}
            </button>

            {copyError && (
              <div
                data-testid="copy-error"
                style={{
                  color: '#ff6b6b',
                  fontSize: '13px',
                  marginBottom: '12px',
                  padding: '8px',
                  backgroundColor: 'rgba(255, 107, 107, 0.1)',
                  borderRadius: '4px',
                  border: '1px solid rgba(255, 107, 107, 0.3)',
                }}
              >
                {copyError}
              </div>
            )}
          </>
        )}
      </div>
    </ModalShell>
  );
}
