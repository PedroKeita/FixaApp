import type { KeyValueStore } from '../ports/KeyValueStore';

/** Subconjunto da API do `@tauri-apps/plugin-sql` usado aqui (facilita testes). */
export interface SqlDatabase {
  execute(query: string, bindValues?: unknown[]): Promise<unknown>;
  select<T>(query: string, bindValues?: unknown[]): Promise<T>;
}

const CREATE_TABLE =
  'CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)';

function placeholders(count: number, perRow: number): string {
  return Array.from(
    { length: count },
    (_, row) =>
      `(${Array.from({ length: perRow }, (_, col) => `$${row * perRow + col + 1}`).join(', ')})`,
  ).join(', ');
}

/**
 * Armazenamento do app desktop (Tauri). Gravações múltiplas usam um único
 * `INSERT ... ON CONFLICT`, que o SQLite executa de forma atômica.
 */
export async function createSqliteStore(
  db: SqlDatabase,
): Promise<KeyValueStore> {
  await db.execute(CREATE_TABLE);
  return {
    kind: 'sqlite',
    async getMany(keys) {
      if (keys.length === 0) {
        return {};
      }
      const marks = keys.map((_, index) => `$${index + 1}`).join(', ');
      const rows = await db.select<{ key: string; value: string }[]>(
        `SELECT key, value FROM kv WHERE key IN (${marks})`,
        [...keys],
      );
      const found = new Map(rows.map((row) => [row.key, row.value]));
      return Object.fromEntries(keys.map((key) => [key, found.get(key)]));
    },
    async setMany(entries) {
      const pairs = Object.entries(entries);
      if (pairs.length === 0) {
        return;
      }
      await db.execute(
        `INSERT INTO kv (key, value) VALUES ${placeholders(pairs.length, 2)} ` +
          'ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        pairs.flat(),
      );
    },
    async remove(keys) {
      if (keys.length === 0) {
        return;
      }
      const marks = keys.map((_, index) => `$${index + 1}`).join(', ');
      await db.execute(`DELETE FROM kv WHERE key IN (${marks})`, [...keys]);
    },
  };
}

/** Abre o banco do Tauri sob demanda, sem carregar o plugin na versão web. */
export async function openTauriSqliteStore(): Promise<KeyValueStore> {
  const { default: Database } = await import('@tauri-apps/plugin-sql');
  return createSqliteStore(await Database.load('sqlite:fixaapp.db'));
}
