/** Depois deste intervalo sem backup, o app passa a lembrar. */
export const BACKUP_REMINDER_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface BackupStatus {
  /** Dias desde o último backup; `null` se nunca foi feito. */
  daysSince: number | null;
  isDue: boolean;
}

/** Só lembra quando há progresso a perder (pelo menos uma resposta). */
export function backupStatus(
  lastBackupAt: string | null,
  attemptCount: number,
  now: Date,
): BackupStatus {
  const last = lastBackupAt ? Date.parse(lastBackupAt) : Number.NaN;
  const daysSince = Number.isNaN(last)
    ? null
    : Math.max(0, Math.floor((now.getTime() - last) / DAY_MS));
  return {
    daysSince,
    isDue:
      attemptCount > 0 &&
      (daysSince === null || daysSince >= BACKUP_REMINDER_DAYS),
  };
}
