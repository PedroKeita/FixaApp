import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { createIndexedDbStore } from './indexeddb/indexedDbStore';
import {
  createMemoryStore,
  createWebStorageStore,
} from './local/localKeyValue';
import type { KeyValueStore } from './ports/KeyValueStore';
import { createSqliteStore, type SqlDatabase } from './sqlite/sqliteStore';

/** Banco falso que entende apenas as consultas usadas pelo `sqliteStore`. */
function fakeSqlite(): SqlDatabase {
  let rows = new Map<string, string>();
  return {
    async execute(query, bind = []) {
      const values = bind as string[];
      if (query.startsWith('INSERT')) {
        const next = new Map(rows);
        for (let i = 0; i < values.length; i += 2) {
          next.set(values[i] as string, values[i + 1] as string);
        }
        rows = next;
      } else if (query.startsWith('DELETE')) {
        rows = new Map([...rows].filter(([key]) => !values.includes(key)));
      }
      return {};
    },
    async select<T>(_query: string, bind: unknown[] = []) {
      return [...rows]
        .filter(([key]) => bind.includes(key))
        .map(([key, value]) => ({ key, value })) as T;
    },
  };
}

const factories: [string, () => Promise<KeyValueStore>][] = [
  ['memória', async () => createMemoryStore()],
  [
    'localStorage',
    async () => {
      window.localStorage.clear();
      return createWebStorageStore(window.localStorage);
    },
  ],
  ['IndexedDB', () => createIndexedDbStore(new IDBFactory(), 'teste')],
  ['SQLite', () => createSqliteStore(fakeSqlite())],
];

describe.each(factories)('contrato de armazenamento: %s', (_name, create) => {
  it('lê chaves ausentes como undefined', async () => {
    const store = await create();
    expect(await store.getMany(['x'])).toEqual({ x: undefined });
  });

  it('grava várias chaves e relê', async () => {
    const store = await create();
    await store.setMany({ a: '1', b: '"dois"' });
    await store.setMany({ a: '3' });
    expect(await store.getMany(['a', 'b'])).toEqual({ a: '3', b: '"dois"' });
  });

  it('remove chaves', async () => {
    const store = await create();
    await store.setMany({ a: '1', b: '2' });
    await store.remove(['a', 'zz']);
    expect(await store.getMany(['a', 'b'])).toEqual({ a: undefined, b: '2' });
  });

  it('aceita listas vazias', async () => {
    const store = await create();
    await store.setMany({});
    await store.remove([]);
    expect(await store.getMany([])).toEqual({});
  });
});

describe('localStorage atômico', () => {
  it('desfaz gravação parcial quando a cota estoura', async () => {
    let calls = 0;
    const values = new Map<string, string>([['a', 'velho']]);
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        calls += 1;
        if (calls === 2) {
          throw new Error('quota');
        }
        values.set(key, value);
      },
      removeItem: (key: string) => values.delete(key),
    } as unknown as Storage;
    const store = createWebStorageStore(storage);
    await expect(store.setMany({ a: 'novo', b: 'x' })).rejects.toThrow('quota');
    expect(values.get('a')).toBe('velho');
    expect(values.has('b')).toBe(false);
  });
});
