import { useState } from 'react';
import type { Question } from '../../domain/question/Question';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

const PAGE_SIZE = 30;

interface QuestionListProps {
  questions: readonly Question[];
  onEdit: (question: Question) => void;
  onDelete: (question: Question) => void;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Lista pesquisável para encontrar, editar e excluir questões. */
export function QuestionList({
  questions,
  onEdit,
  onDelete,
}: QuestionListProps) {
  const t = messages.authoring;
  const [query, setQuery] = useState('');
  const [onlyDrafts, setOnlyDrafts] = useState(false);
  const needle = normalize(query.trim());
  const matches = questions.filter(
    (q) =>
      (!onlyDrafts || q.status === 'draft') &&
      (!needle ||
        normalize(`${q.statement} ${q.subject} ${q.topic}`).includes(needle)),
  );
  const shown = matches.slice(0, PAGE_SIZE);

  return (
    <Card
      title={t.listTitle}
      aside={
        <span className="hint">{t.showing(shown.length, matches.length)}</span>
      }
    >
      <div className="list-tools">
        <label>
          <span className="visually-hidden">{t.search}</span>
          <input
            type="search"
            placeholder={t.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="check-field">
          <input
            type="checkbox"
            checked={onlyDrafts}
            onChange={(event) => setOnlyDrafts(event.target.checked)}
          />
          {t.onlyDrafts}
        </label>
      </div>
      {shown.length === 0 ? (
        <p className="empty-state">{t.listEmpty}</p>
      ) : (
        <ul className="question-list">
          {shown.map((question) => (
            <li key={question.id}>
              <div>
                <p className="question-list-statement">{question.statement}</p>
                <p className="solve-meta">
                  {[question.subject, question.topic]
                    .filter(Boolean)
                    .join(' · ')}
                  {question.status === 'draft' && (
                    <span className="badge badge-warning">{t.draftBadge}</span>
                  )}
                  {question.origin === 'official' && (
                    <span className="badge">{t.official}</span>
                  )}
                </p>
              </div>
              <div className="actions">
                {question.origin === 'personal' && (
                  <Button variant="secondary" onClick={() => onEdit(question)}>
                    {t.edit}
                  </Button>
                )}
                <Button
                  variant="text"
                  className="is-danger"
                  onClick={() => onDelete(question)}
                >
                  {t.remove}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
