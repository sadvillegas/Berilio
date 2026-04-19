import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

describe('useSmoothScroll', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Mock requestAnimationFrame
    global.requestAnimationFrame = vi.fn((cb) => {
      setTimeout(cb, 16);
      return 1;
    });
    
    global.cancelAnimationFrame = vi.fn();
    
    // Mock window.scrollY
    Object.defineProperty(window, 'scrollY', {
      writable: true,
      value: 0,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should initialize with scrollY value of 0', () => {
    const { result } = renderHook(() => useSmoothScroll());
    expect(result.current).toBe(0);
  });

  it('should update when window scrolls', () => {
    const { result } = renderHook(() => useSmoothScroll());
    
    // Simulate scroll
    window.scrollY = 100;
    act(() => {
      window.dispatchEvent(new Event('scroll'));
      // Wait for animation frame
      vi.advanceTimersByTime(16);
    });
    
    // Value should be interpolated (not immediately 100)
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThanOrEqual(100);
  });
});
