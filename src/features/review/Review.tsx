import { messages } from '../../shared/i18n/messages';
import type { Attempt } from '../../domain/attempt/Attempt';
import type { Question } from '../../domain/question/Question';
import { accuracy, accuracyBySubject } from '../../domain/stats/accuracy';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface ReviewProps {
  attempts: readonly Attempt[];
  questions: readonly Question[];
  savedQuestionIds: readonly string[];
  onSolveErrors: () => void;
  onSolve: () => void;
}

export function Review({
  attempts,
  questions,
  savedQuestionIds,
  onSolveErrors,
  onSolve,
}: ReviewProps) {
  const overallAccuracy = accuracy(attempts);
  const disciplineStats = accuracyBySubject(attempts, questions);
  const errorCount = new Set(
    attempts
      .filter((attempt) => !attempt.isCorrect)
      .map((attempt) => attempt.questionId),
  ).size;

  return (
    <div className="page-grid">
      <Card title={messages.review.title}>
        <div className="metrics">
          <div>
            <span>Acerto geral</span>
            <strong>{overallAccuracy}%</strong>
          </div>
          <div>
            <span>{messages.review.saved}</span>
            <strong>{savedQuestionIds.length}</strong>
          </div>
          <div>
            <span>{messages.review.errors}</span>
            <strong>{errorCount}</strong>
          </div>
        </div>
        <Button disabled={errorCount === 0} onClick={onSolveErrors}>
          {messages.review.solveErrors}
        </Button>
        <Button variant="text" onClick={onSolve}>
          Resolver banca
        </Button>
      </Card>
      <Card title={messages.review.performance}>
        {disciplineStats.length === 0 ? (
          <p>Responda questões para calcular o desempenho.</p>
        ) : (
          disciplineStats.map((stat) => (
            <p key={stat.subject}>
              {stat.subject}: {stat.accuracy}% ({stat.attempts} tentativas)
            </p>
          ))
        )}
      </Card>
    </div>
  );
}
