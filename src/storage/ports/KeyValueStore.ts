/**
 * Porta de persistência do app: pares chave/texto JSON.
 *
 * Todas as implementações (localStorage, IndexedDB, SQLite) seguem o mesmo
 * contrato, verificado pela suíte em `keyValueContract.ts`. A validação do
 * conteúdo acontece fora daqui, em `appDataRepository`.
 */
export interface KeyValueStore {
  /** Nome curto do armazenamento, para diagnóstico. */
  readonly kind: 'local' | 'indexeddb' | 'sqlite' | 'memory';
  /** Lê as chaves pedidas; chaves ausentes ficam `undefined`. */
  getMany(keys: readonly string[]): Promise<Record<string, string | undefined>>;
  /** Grava todas as entradas de uma vez: ou todas entram, ou nenhuma. */
  setMany(entries: Readonly<Record<string, string>>): Promise<void>;
  /** Remove chaves; ausentes são ignoradas. */
  remove(keys: readonly string[]): Promise<void>;
}
