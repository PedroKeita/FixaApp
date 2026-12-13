import { isTauri } from '@tauri-apps/api/core';
import { migrateOnce } from './appDataRepository';
import { createIndexedDbStore } from './indexeddb/indexedDbStore';
import { createWebStorageStore } from './local/localKeyValue';
import type { KeyValueStore } from './ports/KeyValueStore';
import { openTauriSqliteStore } from './sqlite/sqliteStore';

export interface OpenedStore {
  store: KeyValueStore;
  /** Avisos para o aluno (ex.: caiu no armazenamento de reserva). */
  warnings: string[];
}

async function openPreferred(): Promise<KeyValueStore> {
  if (isTauri()) {
    return openTauriSqliteStore();
  }
  if (typeof indexedDB === 'undefined') {
    throw new Error('IndexedDB indisponível.');
  }
  return createIndexedDbStore(indexedDB);
}

/**
 * Escolhe o armazenamento: SQLite no desktop, IndexedDB no navegador e
 * localStorage como reserva. Migra os dados antigos do localStorage uma vez.
 */
export async function openAppStore(): Promise<OpenedStore> {
  const local = createWebStorageStore(window.localStorage);
  try {
    const store = await openPreferred();
    await migrateOnce(store, local);
    return { store, warnings: [] };
  } catch {
    return {
      store: local,
      warnings: [
        'Armazenamento principal indisponível; usando o armazenamento simples do navegador. Faça backups com frequência.',
      ],
    };
  }
}

/**
 * Pede ao navegador para não apagar os dados sozinho (importante no Safari).
 * Devolve `true` se o armazenamento está protegido.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (isTauri()) {
    return true;
  }
  try {
    const manager = navigator.storage;
    if (!manager?.persist) {
      return false;
    }
    return (await manager.persisted()) || (await manager.persist());
  } catch {
    return false;
  }
}
