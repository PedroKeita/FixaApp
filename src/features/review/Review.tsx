import { messages } from '../../shared/i18n/messages';
import type { Attempt } from '../../domain/attempt/Attempt';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface ReviewProps {
  attempts: readonly Attempt[];
  onSolve: () => void;
}

export function Review({ attempts, onSolve }: ReviewProps) {
  const correct = attempts.filter((attempt) => attempt.isCorrect).length;
  const accuracy =
    attempts.length === 0 ? 0 : Math.round((correct / attempts.length) * 100);
  const errors = attempts.length - correct;

  return (
    <div className="page-grid">
      <Card title={messages.review.title}>
        <div className="metrics">
          <div>
            <span>Acerto geral</span>
            <strong>{accuracy}%</strong>
          </div>
          <div>
            <span>{messages.review.saved}</span>
            <strong>{messages.review.savedValue}</strong>
          </div>
          <div>
            <span>{messages.review.errors}</span>
            <strong>{errors}</strong>
          </div>
        </div>
        <Button onClick={onSolve}>{messages.review.solveErrors}</Button>
      </Card>
      <Card title={messages.review.performance}>
        <p>
          {messages.review.anatomy}: {messages.review.anatomyValue}
        </p>
        <p>
          {messages.review.physiology}: {messages.review.physiologyValue}
        </p>
      </Card>
    </div>
  );
}
