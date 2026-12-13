/**
 * Converte os bytes de um arquivo em texto. Tenta UTF-8 primeiro; se os bytes
 * não forem UTF-8 válido (CSV salvo pelo Excel em português), usa Windows-1252.
 */
export function decodeText(bytes: ArrayBuffer | Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}
