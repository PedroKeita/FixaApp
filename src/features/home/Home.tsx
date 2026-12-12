import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface HomeProps {
  onContinue: () => void;
  onOpenBank: () => void;
  onOpenErrors: () => void;
}

export function Home({ onContinue, onOpenBank, onOpenErrors }: HomeProps) {
  return (
    <div className="page-grid">
      <Card title={messages.home.title}>
        <p>{messages.home.progress}</p>
        <div className="progress-track" aria-label={messages.home.progress}>
          <div className="progress-value" />
        </div>
        <Button onClick={onContinue}>{messages.home.continue}</Button>
      </Card>
      <Card title={messages.home.accuracy}>
        <p className="metric">{messages.home.accuracyValue}</p>
      </Card>
      <Card>
        <Button variant="secondary" onClick={onOpenErrors}>
          {messages.home.errors}
        </Button>
        <Button variant="text" onClick={onOpenBank}>
          {messages.navigation.bank}
        </Button>
      </Card>
    </div>
  );
}
