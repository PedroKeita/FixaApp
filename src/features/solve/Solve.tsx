import { useState } from 'react';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface SolveProps {
  onFinish: () => void;
}

export function Solve({ onFinish }: SolveProps) {
  const [selected, setSelected] = useState('');
  const [struck, setStruck] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);

  function toggleChoice(choice: string) {
    setSelected(choice);
  }

  return (
    <Card title={messages.solve.title}>
      <p className="progress-label">{messages.solve.progress}</p>
      <div className="progress-track" aria-label={messages.solve.progress}>
        <div className="progress-value progress-one" />
      </div>
      <h2 className="statement">{messages.solve.statement}</h2>
      <div className="choices">
        {messages.solve.choices.map((choice, index) => (
          <div
            className={`choice${struck.includes(choice) ? ' choice-struck' : ''}`}
            key={choice}
            role="button"
            tabIndex={0}
            aria-pressed={selected === choice}
            onClick={() => toggleChoice(choice)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                toggleChoice(choice);
              }
            }}
          >
            <span>{String.fromCharCode(65 + index)}</span>
            {choice}
            <button
              className="strike-button"
              type="button"
              aria-label={`Riscar ${choice}`}
              onClick={(event) => {
                event.stopPropagation();
                setStruck((current) =>
                  current.includes(choice)
                    ? current.filter((item) => item !== choice)
                    : [...current, choice],
                );
              }}
            >
              Riscar
            </button>
          </div>
        ))}
      </div>
      {!answered ? (
        <Button disabled={!selected} onClick={() => setAnswered(true)}>
          {messages.solve.answer}
        </Button>
      ) : (
        <div className="answer-feedback" role="status">
          <strong>{messages.solve.correct}</strong>
          <p>{messages.solve.explanation}</p>
          <Button onClick={onFinish}>{messages.solve.finish}</Button>
        </div>
      )}
    </Card>
  );
}
