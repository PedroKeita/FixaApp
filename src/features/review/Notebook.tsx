import { useState } from 'react';
import type { Attempt } from '../../domain/attempt/Attempt';
import type { Question } from '../../domain/question/Question';
import { errorNotebook } from '../../domain/review/notebook';
import { choiceLetter, messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Segmented } from '../../shared/ui/Segmented';

interface NotebookProps {
  questions: readonly Question[];
  attempts: readonly Attempt[];
  savedQuestionIds: readonly string[];
  notes: Record<string, string>;
  onNote: (questionId: string, text: string) => void;
  onToggleSaved: (questionId: string) => void;
  onSolve: (questions: Question[]) => void;
}

type Tab = 'errors' | 'saved';

function letter(question: Question, choiceId: string | null): string {
  return choiceLetter(question.choices.findIndex((c) => c.id === choiceId));
}

/** Caderno de erros e questões salvas, com anotações e exportação em PDF. */
export function Notebook(props: NotebookProps) {
  const t = messages.notebook;
  const [tab, setTab] = useState<Tab>('errors');
  const entries = errorNotebook(props.attempts, props.questions);
  const saved = props.questions.filter((q) =>
    props.savedQuestionIds.includes(q.id),
  );
  const list = tab === 'errors' ? entries.map((e) => e.question) : saved;

  return (
    <div className="notebook">
      <header className="page-header">
        <h1 className="page-title">{t.title}</h1>
        <div className="actions no-print">
          <Button
            variant="secondary"
            disabled={!list.length}
            onClick={() => window.print()}
          >
            {t.print}
          </Button>
          <Button disabled={!list.length} onClick={() => props.onSolve(list)}>
            {t.solveAll}
          </Button>
        </div>
      </header>
      <div className="no-print">
        <Segmented<Tab>
          label="Lista"
          name="notebook-tab"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'errors', label: `${t.errorsTab} (${entries.length})` },
            { value: 'saved', label: `${t.savedTab} (${saved.length})` },
          ]}
        />
      </div>
      {list.length === 0 && (
        <p className="empty-state">
          {tab === 'errors' ? t.errorsEmpty : t.savedEmpty}
        </p>
      )}
      <ol className="notebook-list">
        {list.map((question) => {
          const entry = entries.find((e) => e.question.id === question.id);
          return (
            <li key={question.id} className="notebook-item">
              <p className="solve-meta">
                {[question.subject, question.topic].filter(Boolean).join(' · ')}
                {entry && (
                  <span className="badge badge-danger">
                    {t.wrongTimes(entry.wrongCount)}
                  </span>
                )}
                {entry && (
                  <span className="badge">
                    {entry.lastWrong.errorReason
                      ? messages.errorReason[entry.lastWrong.errorReason]
                      : t.noReason}
                  </span>
                )}
              </p>
              <h2 className="notebook-statement">{question.statement}</h2>
              <p className="notebook-answer">
                {entry &&
                  `${messages.summary.yourAnswer(letter(question, entry.lastWrong.choiceId))} · `}
                {messages.solve.correctAnswer(
                  letter(question, question.correctChoiceId),
                )}
                {' — '}
                {
                  question.choices.find(
                    (c) => c.id === question.correctChoiceId,
                  )?.text
                }
              </p>
              {question.explanation && (
                <p className="explanation">{question.explanation}</p>
              )}
              <label className="note-field">
                {messages.solve.noteLabel}
                <textarea
                  value={props.notes[question.id] ?? ''}
                  placeholder={messages.solve.notePlaceholder}
                  onChange={(event) =>
                    props.onNote(question.id, event.target.value)
                  }
                />
              </label>
              {tab === 'saved' && (
                <Button
                  variant="text"
                  className="no-print"
                  onClick={() => props.onToggleSaved(question.id)}
                >
                  {t.remove}
                </Button>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
