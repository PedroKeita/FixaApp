import { useState } from 'react';
import {
  type Attempt,
  type Confidence,
  type ErrorReason,
  type SessionMode,
} from '../../domain/attempt/Attempt';
import { createAttempt } from '../../domain/attempt/createAttempt';
import { getProgress } from '../../domain/attempt/progress';
import type { ChoiceId, Question } from '../../domain/question/Question';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { AnswerFeedback } from './AnswerFeedback';
import { ConfidenceBar, SolveHeader } from './SolveControls';
import { ChoiceList } from './ChoiceList';
import { SessionSummary } from './SessionSummary';
import { useSolveKeyboard } from './useSolveKeyboard';
import { useSwipeLeft } from './useSwipe';

export interface SolveProps {
  questions: readonly Question[];
  mode: SessionMode;
  savedQuestionIds: readonly string[];
  notes: Record<string, string>;
  onAttempt: (attempt: Attempt) => void;
  onReason: (attemptId: string, reason: ErrorReason | null) => void;
  onToggleSaved: (questionId: string) => void;
  onNote: (questionId: string, text: string) => void;
  onRedo: (questions: Question[]) => void;
  onExit: () => void;
  /** Para retomar: posição inicial e tentativas já feitas nesta sessão. */
  initialIndex?: number;
  initialAttempts?: readonly Attempt[];
  /** Avisa a próxima questão a responder; `null` quando a sessão terminou. */
  onProgress?: (nextIndex: number | null, attemptIds: string[]) => void;
}

export function Solve(props: SolveProps) {
  const { questions, mode, savedQuestionIds, notes } = props;
  const [index, setIndex] = useState(props.initialIndex ?? 0);
  const [selected, setSelected] = useState<ChoiceId | null>(null);
  const [struck, setStruck] = useState<ChoiceId[]>([]);
  const [current, setCurrent] = useState<Attempt | null>(null);
  const [session, setSession] = useState<Attempt[]>([
    ...(props.initialAttempts ?? []),
  ]);
  const [finished, setFinished] = useState(false);
  const question = questions[index];
  const isSaved = question ? savedQuestionIds.includes(question.id) : false;

  function finish() {
    setFinished(true);
    props.onProgress?.(null, []);
  }

  function advance() {
    if (index + 1 >= questions.length) {
      finish();
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setStruck([]);
    setCurrent(null);
    window.scrollTo?.({ top: 0 });
  }

  function answer(confidence: Confidence) {
    if (!question || selected === null || current) {
      return;
    }
    const attempt = createAttempt(question, {
      id: crypto.randomUUID(),
      choiceId: selected,
      struckChoiceIds: struck,
      answeredAt: new Date().toISOString(),
      confidence,
    });
    props.onAttempt(attempt);
    const nextSession = [...session, attempt];
    setSession(nextSession);
    const isLast = index + 1 >= questions.length;
    props.onProgress?.(
      isLast ? null : index + 1,
      nextSession.map((item) => item.id),
    );
    if (mode === 'exam') {
      advance();
    } else {
      setCurrent(attempt);
    }
  }

  function setReason(attemptId: string, reason: ErrorReason | null) {
    props.onReason(attemptId, reason);
    setSession((list) =>
      list.map((item) =>
        item.id === attemptId ? { ...item, errorReason: reason } : item,
      ),
    );
    setCurrent((item) =>
      item?.id === attemptId ? { ...item, errorReason: reason } : item,
    );
  }

  function toggleStrike(choiceId: ChoiceId) {
    setStruck((list) =>
      list.includes(choiceId)
        ? list.filter((id) => id !== choiceId)
        : [...list, choiceId],
    );
  }

  useSolveKeyboard({
    answered: current !== null || finished,
    choiceCount: finished ? 0 : (question?.choices.length ?? 0),
    onSelectIndex: (i) => setSelected(question?.choices[i]?.id ?? null),
    onConfidence: answer,
    onReason: (reason) =>
      current && !current.isCorrect && setReason(current.id, reason),
    onNext: () => !finished && advance(),
    onToggleSave: () =>
      question && !finished && props.onToggleSaved(question.id),
  });
  const swipe = useSwipeLeft(advance, current !== null);

  if (finished) {
    return (
      <SessionSummary
        questions={questions}
        attempts={session}
        onReason={setReason}
        onRedo={props.onRedo}
        onDone={props.onExit}
      />
    );
  }
  if (!question) {
    return (
      <div className="empty-state">
        <p>{messages.solve.empty}</p>
        <Button onClick={props.onExit}>{messages.solve.back}</Button>
      </div>
    );
  }

  const position = messages.solve.position(index + 1, questions.length);
  return (
    <article className="solve" {...swipe}>
      <SolveHeader
        position={position}
        progress={getProgress(index, questions.length)}
        isSaved={isSaved}
        onExit={() => (session.length ? finish() : props.onExit())}
        onToggleSaved={() => props.onToggleSaved(question.id)}
      />
      <p className="solve-meta">
        {[question.subject, question.topic, question.source]
          .filter(Boolean)
          .join(' · ')}
        {mode === 'exam' && (
          <span className="badge">{messages.bank.modeExam}</span>
        )}
      </p>
      <h1 className="statement">{question.statement}</h1>
      <ChoiceList
        question={question}
        selected={selected}
        struck={struck}
        revealed={current !== null}
        onSelect={setSelected}
        onToggleStrike={toggleStrike}
      />
      {current ? (
        <>
          <AnswerFeedback
            question={question}
            attempt={current}
            note={notes[question.id] ?? ''}
            onReason={(reason) => setReason(current.id, reason)}
            onNote={(text) => props.onNote(question.id, text)}
          />
          <div className="solve-actions">
            <Button onClick={advance}>
              {index + 1 >= questions.length
                ? messages.solve.finish
                : messages.solve.next}
            </Button>
          </div>
        </>
      ) : (
        <ConfidenceBar disabled={selected === null} onAnswer={answer} />
      )}
      <p className="shortcuts-hint">{messages.solve.shortcuts}</p>
    </article>
  );
}
