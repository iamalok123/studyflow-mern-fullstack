import { beforeEach, vi } from 'vitest';
import { clearResources } from '../src/lib/resource';

beforeEach(() => {
  clearResources();
});

if (typeof window !== 'undefined') {
  window.HTMLElement.prototype.scrollIntoView = vi.fn();
}
