export function getProgress(index: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.min(100, Math.max(0, ((index + 1) / total) * 100));
}
