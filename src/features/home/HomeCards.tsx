import type { BackupStatus } from '../../domain/data/backupReminder';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { ProgressBar } from '../../shared/ui/Stat';

interface ResumeCardProps {
  answered: number;
  total: number;
  onResume: () => void;
  onDiscard: () => void;
}

/** Sessão interrompida que pode ser retomada de onde parou. */
export function ResumeCard({
  answered,
  total,
  onResume,
  onDiscard,
}: ResumeCardProps) {
  const t = messages.home;
  return (
    <Card title={t.resumeTitle} className="resume-card">
      <p className="review-count">{t.resumeText(answered, total)}</p>
      <ProgressBar value={(answered / total) * 100} label={t.resumeTitle} />
      <div className="actions">
        <Button onClick={onResume}>{t.resume}</Button>
        <Button variant="text" onClick={onDiscard}>
          {t.discard}
        </Button>
      </div>
    </Card>
  );
}

interface BackupReminderProps {
  status: BackupStatus;
  isPersistent: boolean;
  onBackup: () => void;
}

/** Aviso de backup: sem conta nem nuvem, é a única proteção contra perda. */
export function BackupReminder({
  status,
  isPersistent,
  onBackup,
}: BackupReminderProps) {
  const t = messages.backupReminder;
  if (!status.isDue) {
    return null;
  }
  return (
    <div className="backup-reminder" role="note">
      <div>
        <strong>
          {status.daysSince === null ? t.never : t.daysAgo(status.daysSince)}
        </strong>
        <p>{isPersistent ? t.text : t.textAtRisk}</p>
      </div>
      <Button onClick={onBackup}>{t.action}</Button>
    </div>
  );
}
