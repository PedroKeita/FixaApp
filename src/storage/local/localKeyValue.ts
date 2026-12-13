import type { KeyValueStore } from '../ports/KeyValueStore';

/**
 * Implementação sobre `localStorage` (ou `sessionStorage`). Usada como reserva
 * quando IndexedDB não existe e como origem da migração.
 */
export function createWebStorageStore(storage: Storage): KeyValueStore {
  return {
    kind: 'local',
    async getMany(keys) {
      return Object.fromEntries(
        keys.map((key) => [key, storage.getItem(key) ?? undefined]),
      );
    },
    async setMany(entries) {
      const previous = Object.keys(entries).map(
        (key) => [key, storage.getItem(key)] as const,
      );
      try {
        for (const [key, value] of Object.entries(entries)) {
          storage.setItem(key, value);
        }
      } catch (error) {
        for (const [key, value] of previous) {
          if (value === null) {
            storage.removeItem(key);
          } else {
            storage.setItem(key, value);
          }
        }
        throw error;
      }
    },
    async remove(keys) {
      keys.forEach((key) => storage.removeItem(key));
    },
  };
}

/** Implementação em memória, para testes. */
export function createMemoryStore(
  initial: Record<string, string> = {},
): KeyValueStore {
  let values = new Map(Object.entries(initial));
  return {
    kind: 'memory',
    async getMany(keys) {
      return Object.fromEntries(keys.map((key) => [key, values.get(key)]));
    },
    async setMany(entries) {
      values = new Map([...values, ...Object.entries(entries)]);
    },
    async remove(keys) {
      values = new Map([...values].filter(([key]) => !keys.includes(key)));
    },
  };
}
