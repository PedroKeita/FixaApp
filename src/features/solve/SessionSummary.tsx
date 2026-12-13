import type { Attempt, ErrorReason } from '../../domain/attempt/Attempt';
import type { Question } from '../../domain/question/Question';
import { choiceLetter, messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { ProgressBar } from '../../shared/ui/Stat';
import { ReasonPicker } from './AnswerFeedback';

interface SessionSummaryProps {
  questions: readonly Question[];
  attempts: readonly Attempt[];
  onReason: (attemptId: string, reason: ErrorReason | null) => void;
  onRedo: (questions: Question[]) => void;
  onDone: () => void;
}

function letterOf(question: Question, choiceId: string | null): string {
  return choiceLetter(question.choices.findIndex((c) => c.id === choiceId));
}

/** Relatório do fim da sessão, com revisão questão a questão. */
export function SessionSummary({
  questions,
  attempts,
  onReason,
  onRedo,
  onDone,
}: SessionSummaryProps) {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const correct = attempts.filter((attempt) => attempt.isCorrect).length;
  const wrongQuestions = attempts
    .filter((attempt) => !attempt.isCorrect)
    .map((attempt) => byId.get(attempt.questionId))
    .filter((question): question is Question => question !== undefined);
  const percent = attempts.length ? (correct / attempts.length) * 100 : 0;

  return (
    <div className="summary">
      <header className="summary-hero">
        <h1>{messages.summary.title}</h1>
        <p className="summary-score">
          {messages.summary.score(correct, attempts.length)}
        </p>
        <ProgressBar
          value={percent}
          label={messages.summary.title}
          tone="success"
        />
        <div className="actions">
          {wrongQuestions.length > 0 && (
            <Button onClick={() => onRedo(wrongQuestions)}>
              {messages.summary.redoErrors}
            </Button>
          )}
          <Button variant="secondary" onClick={onDone}>
            {messages.summary.done}
          </Button>
        </div>
      </header>
      <ol className="summary-list">
        {attempts.map((attempt) => {
          const question = byId.get(attempt.questionId);
          if (!question) {
            return null;
          }
          return (
            <li
              key={attempt.id}
              className={`summary-item ${attempt.isCorrect ? 'is-correct' : 'is-wrong'}`}
            >
              <details>
                <summary>
                  <span className="summary-mark" aria-hidden="true">
                    {attempt.isCorrect ? '✓' : '✗'}
                  </span>
                  <span className="summary-statement">
                    {question.statement}
                  </span>
                </summary>
                <p>
                  {messages.summary.yourAnswer(
                    letterOf(question, attempt.choiceId),
                  )}
                  {' · '}
                  {messages.solve.correctAnswer(
                    letterOf(question, question.correctChoiceId),
                  )}
                </p>
                {question.explanation && <p>{question.explanation}</p>}
              </details>
              {!attempt.isCorrect && (
                <ReasonPicker
                  value={attempt.errorReason}
                  onChange={(reason) => onReason(attempt.id, reason)}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
