import {
  errorReasons,
  type Attempt,
  type ErrorReason,
} from '../../domain/attempt/Attempt';
import type { Question } from '../../domain/question/Question';
import { choiceLetter, messages } from '../../shared/i18n/messages';

interface ReasonPickerProps {
  value: ErrorReason | null;
  onChange: (reason: ErrorReason | null) => void;
}

/** Chips para o aluno dizer por que errou; clicar de novo desmarca. */
export function ReasonPicker({ value, onChange }: ReasonPickerProps) {
  return (
    <div
      className="reason-picker"
      role="group"
      aria-label={messages.solve.reasonTitle}
    >
      <span className="reason-title">{messages.solve.reasonTitle}</span>
      <div className="chips">
        {errorReasons.map((reason, index) => (
          <button
            key={reason}
            type="button"
            className="chip"
            aria-pressed={value === reason}
            onClick={() => onChange(value === reason ? null : reason)}
          >
            <kbd aria-hidden="true">{index + 1}</kbd>
            {messages.errorReason[reason]}
          </button>
        ))}
      </div>
    </div>
  );
}

interface AnswerFeedbackProps {
  question: Question;
  attempt: Attempt;
  note: string;
  onReason: (reason: ErrorReason | null) => void;
  onNote: (text: string) => void;
}

function hintFor(attempt: Attempt): string | null {
  if (!attempt.isCorrect && attempt.confidence === 'sure') {
    return messages.solve.confidentError;
  }
  if (attempt.isCorrect && attempt.confidence !== 'sure') {
    return messages.solve.luckyGuess;
  }
  return null;
}

/** Correção imediata do modo estudo: resultado, motivo, explicação e anotação. */
export function AnswerFeedback({
  question,
  attempt,
  note,
  onReason,
  onNote,
}: AnswerFeedbackProps) {
  const correctIndex = question.choices.findIndex(
    (choice) => choice.id === question.correctChoiceId,
  );
  const hint = hintFor(attempt);
  return (
    <section
      className={`feedback ${attempt.isCorrect ? 'is-correct' : 'is-wrong'}`}
      aria-live="polite"
    >
      <p className="feedback-result" role="status">
        <strong>
          {attempt.isCorrect
            ? messages.solve.correct
            : messages.solve.incorrect}
        </strong>
        {!attempt.isCorrect && (
          <span>
            {messages.solve.correctAnswer(choiceLetter(correctIndex))}
          </span>
        )}
      </p>
      {hint && <p className="feedback-hint">{hint}</p>}
      {!attempt.isCorrect && (
        <ReasonPicker value={attempt.errorReason} onChange={onReason} />
      )}
      {question.explanation && (
        <p className="explanation">{question.explanation}</p>
      )}
      {question.reference && (
        <p className="reference">
          {messages.solve.reference(question.reference)}
        </p>
      )}
      <label className="note-field">
        {messages.solve.noteLabel}
        <textarea
          value={note}
          placeholder={messages.solve.notePlaceholder}
          onChange={(event) => onNote(event.target.value)}
        />
      </label>
    </section>
  );
}
