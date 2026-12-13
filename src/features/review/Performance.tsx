import { errorReasons, type Attempt } from '../../domain/attempt/Attempt';
import type { Question } from '../../domain/question/Question';
import { calibration, errorReasonCounts } from '../../domain/review/notebook';
import { accuracy, accuracyBySubject } from '../../domain/stats/accuracy';
import { messages } from '../../shared/i18n/messages';
import { Card } from '../../shared/ui/Card';
import { ProgressBar, Stat } from '../../shared/ui/Stat';

interface PerformanceProps {
  attempts: readonly Attempt[];
  questions: readonly Question[];
  dueCount: number;
}

function BarRow({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <li className="bar-row">
      <span className="bar-label">{label}</span>
      <ProgressBar value={value} label={label} />
      <span className="bar-detail">{detail}</span>
    </li>
  );
}

export function Performance({
  attempts,
  questions,
  dueCount,
}: PerformanceProps) {
  const t = messages.performance;
  const subjects = accuracyBySubject(attempts, questions).sort(
    (a, b) => a.accuracy - b.accuracy,
  );
  const reasons = errorReasonCounts(attempts);
  const totalReasons = errorReasons.reduce(
    (sum, reason) => sum + reasons[reason],
    0,
  );
  const rows = calibration(attempts).filter((row) => row.attempts > 0);

  return (
    <div className="performance">
      <h1 className="page-title">{t.title}</h1>
      <div className="stat-row">
        <Stat
          label={t.accuracy}
          value={`${accuracy(attempts)}%`}
          tone="accent"
        />
        <Stat label={t.answered} value={attempts.length} />
        <Stat
          label={t.due}
          value={dueCount}
          tone={dueCount ? 'warning' : 'default'}
        />
      </div>
      <Card title={t.bySubject}>
        {subjects.length === 0 ? (
          <p className="empty-state">{t.empty}</p>
        ) : (
          <ul className="bar-list">
            {subjects.map((stat) => (
              <BarRow
                key={stat.subject}
                label={stat.subject}
                value={stat.accuracy}
                detail={`${stat.accuracy}% · ${t.attempts(stat.attempts)}`}
              />
            ))}
          </ul>
        )}
      </Card>
      <div className="two-col">
        <Card title={t.reasons}>
          {totalReasons === 0 ? (
            <p className="empty-state">{t.reasonsEmpty}</p>
          ) : (
            <ul className="bar-list">
              {errorReasons.map((reason) => (
                <BarRow
                  key={reason}
                  label={messages.errorReason[reason]}
                  value={(reasons[reason] / totalReasons) * 100}
                  detail={String(reasons[reason])}
                />
              ))}
            </ul>
          )}
        </Card>
        <Card title={t.calibration}>
          {rows.length === 0 ? (
            <p className="empty-state">{t.empty}</p>
          ) : (
            <ul className="bar-list">
              {rows.map((row) => (
                <BarRow
                  key={row.confidence}
                  label={messages.confidence[row.confidence]}
                  value={row.accuracy}
                  detail={`${row.accuracy}% · ${t.attempts(row.attempts)}`}
                />
              ))}
            </ul>
          )}
          <p className="hint">{t.calibrationHint}</p>
        </Card>
      </div>
    </div>
  );
}
