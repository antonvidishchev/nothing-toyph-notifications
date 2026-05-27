import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import useMediaQuery from '../useMediaQuery';

describe('useMediaQuery', () => {
  let matchMediaMock;
  let addEventListenerMock;
  let removeEventListenerMock;
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    // Create mock implementation
    addEventListenerMock = vi.fn();
    removeEventListenerMock = vi.fn();

    matchMediaMock = vi.fn((query) => ({
      media: query,
      matches: false,
      addEventListener: addEventListenerMock,
      removeEventListener: removeEventListenerMock,
    }));

    window.matchMedia = matchMediaMock;
  });

  afterEach(() => {
    vi.clearAllMocks();
    window.matchMedia = originalMatchMedia;
  });

  it('returns true when media query matches initially', () => {
    matchMediaMock.mockReturnValue({
      media: '(min-width: 700px)',
      matches: true,
      addEventListener: addEventListenerMock,
      removeEventListener: removeEventListenerMock,
    });

    const { result } = renderHook(() => useMediaQuery('(min-width: 700px)'));
    expect(result.current).toBe(true);
  });

  it('returns false when media query does not match initially', () => {
    matchMediaMock.mockReturnValue({
      media: '(min-width: 700px)',
      matches: false,
      addEventListener: addEventListenerMock,
      removeEventListener: removeEventListenerMock,
    });

    const { result } = renderHook(() => useMediaQuery('(min-width: 700px)'));
    expect(result.current).toBe(false);
  });

  it('updates return value when media query match changes', async () => {
    let changeHandler;

    matchMediaMock.mockReturnValue({
      media: '(min-width: 700px)',
      matches: false,
      addEventListener: vi.fn((event, handler) => {
        if (event === 'change') {
          changeHandler = handler;
        }
      }),
      removeEventListener: removeEventListenerMock,
    });

    const { result } = renderHook(() => useMediaQuery('(min-width: 700px)'));
    expect(result.current).toBe(false);

    // Simulate media query change by calling the handler wrapped in act
    act(() => {
      changeHandler({ matches: true });
    });

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });

  it('cleans up event listener on unmount', () => {
    matchMediaMock.mockReturnValue({
      media: '(min-width: 700px)',
      matches: false,
      addEventListener: addEventListenerMock,
      removeEventListener: removeEventListenerMock,
    });

    const { unmount } = renderHook(() => useMediaQuery('(min-width: 700px)'));

    // Event listener should be added
    expect(addEventListenerMock).toHaveBeenCalledWith('change', expect.any(Function));

    unmount();

    // Event listener should be removed
    expect(removeEventListenerMock).toHaveBeenCalledWith('change', expect.any(Function));
  });

  it('handles missing window.matchMedia gracefully', () => {
    window.matchMedia = undefined;

    const { result } = renderHook(() => useMediaQuery('(min-width: 700px)'));
    // Should return false when matchMedia is not available
    expect(result.current).toBe(false);
  });

  it('handles rerender with different query string', async () => {
    let changeHandler; // eslint-disable-line no-unused-vars
    const mockMql = {
      media: '(min-width: 700px)',
      matches: true,
      addEventListener: vi.fn((event, handler) => {
        if (event === 'change') {
          changeHandler = handler;
        }
      }),
      removeEventListener: removeEventListenerMock,
    };

    matchMediaMock.mockReturnValue(mockMql);

    const { result, rerender } = renderHook(({ query }) => useMediaQuery(query), {
      initialProps: { query: '(min-width: 700px)' },
    });

    expect(result.current).toBe(true);
    expect(matchMediaMock).toHaveBeenCalledWith('(min-width: 700px)');

    // Change query and rerender
    const mockMql2 = {
      media: '(min-width: 900px)',
      matches: false,
      addEventListener: vi.fn((event, handler) => {
        if (event === 'change') {
          changeHandler = handler;
        }
      }),
      removeEventListener: removeEventListenerMock,
    };

    matchMediaMock.mockReturnValue(mockMql2);

    rerender({ query: '(min-width: 900px)' });

    await waitFor(() => {
      expect(matchMediaMock).toHaveBeenCalledWith('(min-width: 900px)');
      expect(result.current).toBe(false);
    });

    // Old listener should be removed and new one added
    expect(removeEventListenerMock).toHaveBeenCalled();
  });

  it('syncs initial state with matchMedia result in useEffect', async () => {
    let changeHandler; // eslint-disable-line no-unused-vars

    // Initially return false in useState
    matchMediaMock.mockReturnValue({
      media: '(min-width: 700px)',
      matches: false,
      addEventListener: vi.fn((event, handler) => {
        if (event === 'change') {
          changeHandler = handler;
        }
      }),
      removeEventListener: removeEventListenerMock,
    });

    const { result } = renderHook(() => useMediaQuery('(min-width: 700px)'));
    expect(result.current).toBe(false);

    // useEffect will set matches to the current state
    // The hook ensures consistency between state and actual media query
    expect(matchMediaMock).toHaveBeenCalled();
  });
});
