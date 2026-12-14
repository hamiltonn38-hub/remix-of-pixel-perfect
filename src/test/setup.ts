import "@testing-library/jest-dom";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// Node 26 expõe globalThis.localStorage sem --localstorage-file como undefined;
// garante armazenamento em memória consistente no ambiente jsdom/vitest.
const memStore = new Map<string, string>();
const memoryStorage: Storage = {
  get length() {
    return memStore.size;
  },
  clear: () => memStore.clear(),
  getItem: (key: string) => memStore.get(key) ?? null,
  key: (index: number) => Array.from(memStore.keys())[index] ?? null,
  removeItem: (key: string) => {
    memStore.delete(key);
  },
  setItem: (key: string, value: string) => {
    memStore.set(key, String(value));
  },
};

Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  writable: true,
  value: memoryStorage,
});
if (typeof window !== "undefined") {
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    writable: true,
    value: memoryStorage,
  });
}
