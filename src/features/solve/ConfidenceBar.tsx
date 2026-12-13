import { confidences, type Confidence } from '../../domain/attempt/Attempt';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';

interface ConfidenceBarProps {
  disabled: boolean;
  onAnswer: (confidence: Confidence) => void;
}

/** Responder já declarando a confiança: um clique em vez de dois. */
export function ConfidenceBar({ disabled, onAnswer }: ConfidenceBarProps) {
  return (
    <div
      className="confidence-bar"
      role="group"
      aria-label={messages.solve.confidenceTitle}
    >
      <span>{messages.solve.confidenceTitle}</span>
      {confidences.map((confidence, index) => (
        <Button
          key={confidence}
          variant={confidence === 'sure' ? 'primary' : 'secondary'}
          disabled={disabled}
          onClick={() => onAnswer(confidence)}
        >
          <kbd aria-hidden="true">{index + 1}</kbd>{' '}
          {messages.confidence[confidence]}
        </Button>
      ))}
    </div>
  );
}
