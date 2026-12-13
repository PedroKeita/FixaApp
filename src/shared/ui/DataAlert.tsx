import { messages } from '../i18n/messages';
import { Button } from './Button';

interface DataAlertProps {
  problems: readonly string[];
  onDismiss: () => void;
}

/** Avisos sobre dados corrompidos ou falhas de gravação. */
export function DataAlert({ problems, onDismiss }: DataAlertProps) {
  if (problems.length === 0) {
    return null;
  }
  return (
    <div className="alert" role="alert">
      <p>{messages.dataProblems}</p>
      <ul>
        {problems.map((problem) => (
          <li key={problem}>{problem}</li>
        ))}
      </ul>
      <Button variant="secondary" onClick={onDismiss}>
        {messages.dismiss}
      </Button>
    </div>
  );
}
