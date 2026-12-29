import { describe, it, expect, vi, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import StudyScene from '../src/components/home/motion/StudyScene';

describe('StudyScene', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('does not run its typing timers while it is off screen', () => {
    vi.stubGlobal('IntersectionObserver', class {
      observe() {}
      disconnect() {}
    });
    vi.useFakeTimers();
    render(<StudyScene />);
    expect(vi.getTimerCount()).toBe(0);
  });
});
