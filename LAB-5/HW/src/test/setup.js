import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);
// jsdom has no IntersectionObserver. This inert default keeps an effect that runs
// after a test has finished (React flushes effects a moment after the DOM commit)
// from crashing with "IntersectionObserver is not defined". Tests that need to
// drive the observer stub their own with vi.stubGlobal and restore this one.
class InertIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver ??= InertIntersectionObserver;
