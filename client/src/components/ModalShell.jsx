import { useEffect, useRef } from 'react';
import useModalPresence from '../hooks/useModalPresence.js';

const DEFAULT_FADE_DURATION = 150;
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      !element.hasAttribute('disabled') && element.getAttribute('aria-hidden') !== 'true',
  );
}

export default function ModalShell({
  isOpen,
  onClose,
  children,
  ariaLabel,
  testId,
  fadeDuration = DEFAULT_FADE_DURATION,
}) {
  const { isMounted, isAnimatingOut } = useModalPresence(isOpen, fadeDuration);
  const dialogRef = useRef(null);
  const mouseDownOnBackdrop = useRef(false);
  const previousActiveElementRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    previousActiveElementRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusInitialElement = () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusableElements = getFocusableElements(dialog);
      (focusableElements[0] || dialog).focus();
    };

    focusInitialElement();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusableElements = getFocusableElements(dialog);
      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;
      const isFocusInside = activeElement instanceof Node && dialog.contains(activeElement);

      if (event.shiftKey) {
        if (activeElement === firstElement || !isFocusInside) {
          event.preventDefault();
          lastElement.focus();
        }
        return;
      }

      if (activeElement === lastElement || !isFocusInside) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousActiveElementRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isMounted) return null;

  const handleBackdropMouseDown = (event) => {
    mouseDownOnBackdrop.current = event.target === event.currentTarget;
  };

  const handleBackdropDismiss = (event) => {
    if (event.target === event.currentTarget && mouseDownOnBackdrop.current) {
      mouseDownOnBackdrop.current = false;
      onClose();
      return;
    }

    mouseDownOnBackdrop.current = false;
  };

  return (
    <div
      data-testid={testId}
      data-closing={isAnimatingOut ? 'true' : undefined}
      onMouseDown={handleBackdropMouseDown}
      onMouseUp={handleBackdropDismiss}
      onClick={handleBackdropDismiss}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        opacity: isOpen && !isAnimatingOut ? 1 : 0,
        transition: `opacity ${fadeDuration}ms ease`,
        pointerEvents: isAnimatingOut ? 'none' : undefined,
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        tabIndex={-1}
        style={{ outline: 'none' }}
      >
        {children}
      </div>
    </div>
  );
}
