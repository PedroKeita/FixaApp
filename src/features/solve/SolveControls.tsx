import { confidences, type Confidence } from '../../domain/attempt/Attempt';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Icon } from '../../shared/ui/Icon';
import { ProgressBar } from '../../shared/ui/Stat';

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

interface SolveHeaderProps {
  position: string;
  progress: number;
  isSaved: boolean;
  onExit: () => void;
  onToggleSaved: () => void;
}

/** Topo da resolução: encerrar, posição, salvar e progresso. */
export function SolveHeader(props: SolveHeaderProps) {
  return (
    <>
      <header className="solve-top">
        <Button variant="text" onClick={props.onExit}>
          <Icon name="close" size={18} /> {messages.solve.exit}
        </Button>
        <span className="solve-position">{props.position}</span>
        <Button
          variant="text"
          aria-pressed={props.isSaved}
          onClick={props.onToggleSaved}
        >
          <Icon name="bookmark" size={18} />
          {props.isSaved ? messages.solve.saved : messages.solve.save}
        </Button>
      </header>
      <ProgressBar value={props.progress} label={props.position} />
    </>
  );
}
