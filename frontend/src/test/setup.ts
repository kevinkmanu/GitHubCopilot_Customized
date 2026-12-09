/// <reference types="vitest/jsdom" />

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, vi } from 'vitest';

// Node's localStorage global can shadow the simulated browser's storage.
vi.stubGlobal('localStorage', jsdom.window.localStorage);

afterEach(() => {
  cleanup();
  jsdom.window.localStorage.clear();
});

afterAll(() => vi.unstubAllGlobals());
