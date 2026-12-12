import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface ReviewProps {
  onSolve: () => void;
}

export function Review({ onSolve }: ReviewProps) {
  return (
    <div className="page-grid">
      <Card title={messages.review.title}>
        <div className="metrics">
          <div>
            <span>{messages.review.saved}</span>
            <strong>{messages.review.savedValue}</strong>
          </div>
          <div>
            <span>{messages.review.errors}</span>
            <strong>{messages.review.errorsValue}</strong>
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
