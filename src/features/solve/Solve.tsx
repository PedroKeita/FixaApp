import { useState } from 'react';
import type { Attempt } from '../../domain/attempt/Attempt';
import { createAttempt } from '../../domain/attempt/createAttempt';
import { getProgress } from '../../domain/attempt/progress';
import type { ChoiceId, Question } from '../../domain/question/Question';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface SolveProps {
  questions: readonly Question[];
  onAttempt: (attempt: Attempt) => void;
  savedQuestionIds: readonly string[];
  onSaveQuestion: (questionId: string) => void;
  onFinish: () => void;
}

export function Solve({
  questions,
  onAttempt,
  savedQuestionIds,
  onSaveQuestion,
  onFinish,
}: SolveProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<ChoiceId | null>(null);
  const [struck, setStruck] = useState<ChoiceId[]>([]);
  const [answered, setAnswered] = useState(false);
  const [currentAttempt, setCurrentAttempt] = useState<Attempt | null>(null);
  const question = questions[index];

  if (!question) {
    return (
      <Card title={messages.solve.title}>
        <p>Não há questões selecionadas.</p>
        <Button onClick={onFinish}>{messages.solve.finish}</Button>
      </Card>
    );
  }

  function toggleChoice(choice: ChoiceId) {
    setSelected(choice);
  }

  function answer() {
    if (!question || selected === null) {
      return;
    }
    const attempt = createAttempt(
      question,
      selected,
      struck,
      new Date().toISOString(),
    );
    setCurrentAttempt(attempt);
    setAnswered(true);
    onAttempt(attempt);
  }

  function advance() {
    if (index + 1 >= questions.length) {
      onFinish();
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
    setStruck([]);
    setAnswered(false);
    setCurrentAttempt(null);
  }

  const progress = getProgress(index, questions.length);

  return (
    <Card title={messages.solve.title}>
      <p className="progress-label">
        Questão {index + 1} de {questions.length}
      </p>
      <div
        className="progress-track"
        aria-label={`Questão ${index + 1} de ${questions.length}`}
      >
        <div className="progress-value" style={{ width: `${progress}%` }} />
      </div>
      <h2 className="statement">{question.statement}</h2>
      <Button
        variant="secondary"
        onClick={() => onSaveQuestion(question.id)}
        disabled={savedQuestionIds.includes(question.id)}
      >
        {savedQuestionIds.includes(question.id)
          ? 'Questão salva'
          : 'Salvar questão'}
      </Button>
      <div className="choices">
        {question.choices.map((choice, choiceIndex) => (
          <div
            className={`choice${struck.includes(choice.id) ? ' choice-struck' : ''}`}
            key={choice.id}
            role="button"
            tabIndex={0}
            aria-pressed={selected === choice.id}
            onClick={() => toggleChoice(choice.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                toggleChoice(choice.id);
              }
            }}
          >
            <span>{String.fromCharCode(65 + choiceIndex)}</span>
            {choice.text}
            <button
              className="strike-button"
              type="button"
              aria-label={`Riscar ${choice.text}`}
              onClick={(event) => {
                event.stopPropagation();
                setStruck((current) =>
                  current.includes(choice.id)
                    ? current.filter((item) => item !== choice.id)
                    : [...current, choice.id],
                );
              }}
            >
              Riscar
            </button>
          </div>
        ))}
      </div>
      {!answered ? (
        <Button disabled={selected === null} onClick={answer}>
          {messages.solve.answer}
        </Button>
      ) : (
        <div className="answer-feedback" role="status">
          <strong>{currentAttempt?.isCorrect ? 'Correto' : 'Incorreto'}</strong>
          <p>{question.explanation}</p>
          {question.reference && <p>Referência: {question.reference}</p>}
          <Button onClick={advance}>
            {index + 1 >= questions.length
              ? messages.solve.finish
              : 'Próxima questão'}
          </Button>
        </div>
      )}
    </Card>
  );
}
