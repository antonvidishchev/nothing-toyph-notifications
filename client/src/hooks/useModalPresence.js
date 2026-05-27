import { useState, useEffect, useRef } from 'react';

const DEFAULT_FADE_DURATION = 150;

export default function useModalPresence(isOpen, fadeDuration = DEFAULT_FADE_DURATION) {
  const [isMounted, setIsMounted] = useState(isOpen);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const isMountedRef = useRef(isOpen);

  useEffect(() => {
    if (isOpen) {
      isMountedRef.current = true;
      setIsMounted(true);
      setIsAnimatingOut(false);
    } else if (isMountedRef.current) {
      setIsAnimatingOut(true);
      const timer = setTimeout(() => {
        isMountedRef.current = false;
        setIsMounted(false);
        setIsAnimatingOut(false);
      }, fadeDuration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, fadeDuration]);

  return { isMounted, isAnimatingOut };
}
