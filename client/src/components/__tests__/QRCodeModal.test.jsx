import { useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import QRCodeModal from '../QRCodeModal.jsx';

vi.mock('qrcode', () => ({
  default: {
    toCanvas: vi.fn((canvas, data, opts, cb) => {
      if (typeof opts === 'function') {
        cb = opts;
      }
      canvas.width = 200;
      canvas.height = 200;
      canvas.getContext = () => ({
        drawImage: vi.fn(),
        fillRect: vi.fn(),
      });
      if (cb) cb(null);
      return Promise.resolve();
    }),
  },
}));

function makeGrid(fill = 0) {
  return new Array(169).fill(fill);
}

function StatefulQRCodeModal({ brightness = makeGrid(1024), initialOpen = true }) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  return (
    <>
      <button data-testid="open-qr" onClick={() => setIsOpen(true)}>
        Open
      </button>
      <QRCodeModal isOpen={isOpen} brightness={brightness} onClose={() => setIsOpen(false)} />
    </>
  );
}

describe('QRCodeModal', () => {
  let onClose;

  beforeEach(() => {
    onClose = vi.fn();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  async function renderModal(props = {}) {
    const result = render(
      <QRCodeModal isOpen={true} brightness={makeGrid(1024)} onClose={onClose} {...props} />,
    );

    await waitFor(() => {
      expect(screen.getByTestId('qr-modal-backdrop')).toBeInTheDocument();
    });

    return result;
  }

  it('renders nothing when not open', () => {
    const { container } = render(
      <QRCodeModal isOpen={false} brightness={makeGrid(1024)} onClose={onClose} />,
    );
    expect(container.innerHTML).toBe('');
  });

  it('shows "nothing to encode" and no QR canvas for all-zero grid', async () => {
    render(<QRCodeModal isOpen={true} brightness={makeGrid(0)} onClose={onClose} />);

    await waitFor(() => {
      expect(screen.getByText(/nothing to encode/i)).toBeInTheDocument();
    });

    expect(screen.queryByTestId('qr-canvas')).toBeNull();
    expect(screen.queryByTestId('copy-button')).toBeNull();
  });

  it('renders QR canvas for non-empty grid', async () => {
    await renderModal({ brightness: makeGrid(2048) });

    expect(screen.getByTestId('qr-canvas')).toBeInTheDocument();
  });

  it('has a Copy button that copies base64url to clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    await renderModal();
    await waitFor(() => {
      expect(screen.getByTestId('copy-button')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('copy-button'));
    });

    expect(writeText).toHaveBeenCalled();
    const copiedValue = writeText.mock.calls[0][0];
    expect(copiedValue).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('calls onClose when the backdrop is clicked', async () => {
    await renderModal();
    const backdrop = screen.getByTestId('qr-modal-backdrop');

    fireEvent.mouseDown(backdrop);
    fireEvent.mouseUp(backdrop);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape is pressed', async () => {
    await renderModal();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows an error when clipboard copy fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    Object.assign(navigator, { clipboard: { writeText } });

    await renderModal();
    await waitFor(() => {
      expect(screen.getByTestId('copy-button')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('copy-button'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('copy-error')).toHaveTextContent(/failed to copy to clipboard/i);
    });

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('shows an error when the clipboard API is unavailable', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      writable: true,
      configurable: true,
    });

    await renderModal();
    await waitFor(() => {
      expect(screen.getByTestId('copy-button')).toBeInTheDocument();
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('copy-button'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('copy-error')).toHaveTextContent(
        /clipboard api is not available in your browser/i,
      );
    });
  });

  it('resets the copied timer when copying again before it expires', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    await renderModal();
    vi.useFakeTimers();
    const copyButton = screen.getByTestId('copy-button');

    await act(async () => {
      fireEvent.click(copyButton);
    });
    expect(copyButton).toHaveTextContent('Copied!');

    await act(async () => {
      vi.advanceTimersByTime(1500);
    });

    await act(async () => {
      fireEvent.click(copyButton);
    });
    expect(writeText).toHaveBeenCalledTimes(2);

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(copyButton).toHaveTextContent('Copied!');

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(copyButton).toHaveTextContent('Copy Pattern Code');
  });

  it('stays mounted during fade-out after onClose triggers, then unmounts', async () => {
    render(<StatefulQRCodeModal />);

    await waitFor(() => {
      expect(screen.getByTestId('qr-modal-backdrop')).toBeInTheDocument();
    });

    vi.useFakeTimers();
    fireEvent.click(screen.getByTestId('qr-modal-close'));

    expect(screen.getByTestId('qr-modal-backdrop')).toBeInTheDocument();
    expect(screen.getByTestId('qr-modal-backdrop').dataset.closing).toBe('true');

    await act(async () => {
      vi.advanceTimersByTime(200);
    });

    expect(screen.queryByTestId('qr-modal-backdrop')).not.toBeInTheDocument();
  });

  it('renders QR canvas when transitioning from closed to open', async () => {
    const QRCodeLib = await import('qrcode');
    QRCodeLib.default.toCanvas.mockClear();

    render(<StatefulQRCodeModal initialOpen={false} />);

    expect(screen.queryByTestId('qr-canvas')).not.toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByTestId('open-qr'));
    });

    await waitFor(() => {
      expect(screen.getByTestId('qr-canvas')).toBeInTheDocument();
    });

    expect(QRCodeLib.default.toCanvas).toHaveBeenCalled();
  });

  it('does not render import pattern controls', async () => {
    await renderModal();
    await waitFor(() => {
      expect(screen.getByTestId('copy-button')).toBeInTheDocument();
    });

    expect(screen.queryByText(/import pattern/i)).toBeNull();
    expect(screen.queryByTestId('qr-modal-import-input')).toBeNull();
    expect(screen.queryByTestId('qr-modal-import-button')).toBeNull();
  });

  it('calls onClose when close button is clicked', async () => {
    await renderModal();
    await waitFor(() => {
      expect(screen.getByTestId('qr-modal-close')).toBeInTheDocument();
    });

    const closeButton = screen.getByTestId('qr-modal-close');
    expect(closeButton).toHaveAttribute('aria-label', 'Close QR code modal');
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
