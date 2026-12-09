import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';
import 'vitest';

/* eslint-disable @typescript-eslint/no-empty-object-type -- Vitest matchers use interface merging. */
declare module 'vitest' {
  interface Assertion<T> extends TestingLibraryMatchers<unknown, T> {}
  interface AsymmetricMatchersContaining extends TestingLibraryMatchers<unknown, unknown> {}
}
