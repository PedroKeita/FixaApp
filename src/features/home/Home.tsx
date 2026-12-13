import type { Attempt } from '../../domain/attempt/Attempt';
import {
  answeredToday,
  DAILY_GOAL_OPTIONS,
  goalStreak,
} from '../../domain/goals/dailyGoal';
import { accuracy } from '../../domain/stats/accuracy';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { Icon } from '../../shared/ui/Icon';
import { ProgressBar, Stat } from '../../shared/ui/Stat';

interface HomeProps {
  name: string;
  attempts: readonly Attempt[];
  dailyGoal: number;
  dueCount: number;
  unansweredCount: number;
  now: Date;
  onGoal: (goal: number) => void;
  onReview: () => void;
  onQuickStart: () => void;
  onOpenBank: () => void;
}

export function Home(props: HomeProps) {
  const { attempts, dailyGoal, dueCount, now } = props;
  const t = messages.home;
  const done = answeredToday(attempts, now);
  const streak = goalStreak(attempts, dailyGoal, now);
  const goalMet = done >= dailyGoal;

  return (
    <div className="home">
      <h1 className="page-title">{t.greeting(props.name)}</h1>

      <Card
        className={`goal-card${goalMet ? ' is-done' : ''}`}
        title={t.goalTitle}
      >
        <div className="goal-row">
          <p className="goal-count">
            <strong>{done}</strong>
            <span>/ {dailyGoal}</span>
          </p>
          <p className="streak" title={t.streakHint}>
            <Icon name="flame" size={22} />
            {t.streak(streak)}
          </p>
        </div>
        <ProgressBar
          value={(done / dailyGoal) * 100}
          label={t.goalProgress(done, dailyGoal)}
          tone={goalMet ? 'success' : 'accent'}
        />
        <div className="goal-footer">
          <span>{goalMet ? t.goalDone : t.goalProgress(done, dailyGoal)}</span>
          <label className="inline-field">
            {t.goalLabel}
            <select
              value={dailyGoal}
              onChange={(event) => props.onGoal(Number(event.target.value))}
            >
              {DAILY_GOAL_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      <Card
        title={t.reviewTitle}
        className={`review-card${dueCount > 0 ? ' has-due' : ''}`}
      >
        <p className="review-count">
          {dueCount > 0 ? t.reviewDue(dueCount) : t.reviewEmpty}
        </p>
        <Button disabled={dueCount === 0} onClick={props.onReview}>
          {t.reviewNow}
        </Button>
      </Card>

      <Card title={t.quickTitle}>
        <p>{t.quickText}</p>
        <div className="actions">
          <Button
            variant="secondary"
            disabled={props.unansweredCount === 0}
            onClick={props.onQuickStart}
          >
            {t.quickStart}
          </Button>
          <Button variant="text" onClick={props.onOpenBank}>
            {t.openBank}
          </Button>
        </div>
      </Card>

      <div className="stat-row">
        <Stat
          label={t.accuracy}
          value={`${accuracy(attempts)}%`}
          tone="accent"
        />
        <Stat label={t.answered} value={attempts.length} />
      </div>
    </div>
  );
}
