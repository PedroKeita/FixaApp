import type { KeyValueStore } from '../ports/KeyValueStore';

const DB_VERSION = 1;
const STORE = 'kv';

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('Transação cancelada.'));
  });
}

function openDatabase(factory: IDBFactory, name: string): Promise<IDBDatabase> {
  const request = factory.open(name, DB_VERSION);
  request.onupgradeneeded = () => {
    if (!request.result.objectStoreNames.contains(STORE)) {
      request.result.createObjectStore(STORE);
    }
  };
  return requestToPromise(request);
}

/**
 * Armazenamento da PWA. Cada chave vira um registro; gravações múltiplas usam
 * uma única transação, então restauração e importação são atômicas.
 */
export async function createIndexedDbStore(
  factory: IDBFactory,
  name = 'fixaapp',
): Promise<KeyValueStore> {
  const db = await openDatabase(factory, name);
  return {
    kind: 'indexeddb',
    async getMany(keys) {
      const transaction = db.transaction(STORE, 'readonly');
      const store = transaction.objectStore(STORE);
      const values = await Promise.all(
        keys.map((key) =>
          requestToPromise(store.get(key) as IDBRequest<unknown>),
        ),
      );
      return Object.fromEntries(
        keys.map((key, index) => {
          const value = values[index];
          return [key, typeof value === 'string' ? value : undefined];
        }),
      );
    },
    async setMany(entries) {
      const transaction = db.transaction(STORE, 'readwrite');
      const store = transaction.objectStore(STORE);
      for (const [key, value] of Object.entries(entries)) {
        store.put(value, key);
      }
      await transactionDone(transaction);
    },
    async remove(keys) {
      const transaction = db.transaction(STORE, 'readwrite');
      const store = transaction.objectStore(STORE);
      keys.forEach((key) => store.delete(key));
      await transactionDone(transaction);
    },
  };
}
