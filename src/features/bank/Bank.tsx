import { useState } from 'react';
import type { Attempt, SessionMode } from '../../domain/attempt/Attempt';
import type { Question } from '../../domain/question/Question';
import {
  emptyQuestionFilters,
  filterQuestions,
  type QuestionFilters,
} from '../../domain/question/filters';
import {
  buildSession,
  // isAnswerable,
  type SessionOptions,
} from '../../domain/question/session';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { SessionSettings } from './SessionSettings';

interface BankProps {
  questions: readonly Question[];
  attempts: readonly Attempt[];
  onStart: (questions: readonly Question[], mode: SessionMode) => void;
}

/* Filtros desativados temporariamente.
const FILTER_FIELDS = [
  'cycle',
  'subject',
  'topic',
  'source',
  'difficulty',
  'status',
] as const;

function uniqueValues(
  questions: readonly Question[],
  field: keyof QuestionFilters,
) {
  return [
    ...new Set(questions.map((question) => question[field]).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
}
*/

export function Bank({ questions, attempts, onStart }: BankProps) {
  // Filtros desativados temporariamente: a sessão usa todas as questões.
  // const [filters, setFilters] = useState<QuestionFilters>(emptyQuestionFilters);
  const filters: QuestionFilters = emptyQuestionFilters();
  const [mode, setMode] = useState<SessionMode>('study');
  const [options, setOptions] = useState<SessionOptions>({
    progress: 'all',
    order: 'random',
    limit: 20,
  });
  const filtered = filterQuestions(questions, filters);
  const session = buildSession(filtered, attempts, options, () => 0.5);
  // const drafts = filtered.filter((question) => !isAnswerable(question)).length;
  // const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="bank-layout">
      <h1 className="page-title">{messages.bank.title}</h1>
      {/* Filtros desativados temporariamente.
      <Card
        title={messages.bank.filters}
        aside={
          hasFilters && (
            <Button
              variant="text"
              onClick={() => setFilters(emptyQuestionFilters())}
            >
              {messages.bank.clear}
            </Button>
          )
        }
      >
        <div className="filter-grid">
          {FILTER_FIELDS.map((field) => (
            <label key={field}>
              {messages.bank[field]}
              <select
                value={filters[field]}
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    [field]: event.target.value,
                  }))
                }
              >
                <option value="">{messages.bank.all}</option>
                {uniqueValues(questions, field).map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </Card>
      */}
      <Card title={messages.bank.session} className="session-card">
        <SessionSettings
          mode={mode}
          options={options}
          onMode={setMode}
          onOptions={setOptions}
        />
        <div className="session-footer">
          {/* Contagem de questões desativada temporariamente.
          <p className="session-count" aria-live="polite">
            <strong>{messages.bank.found(session.length)}</strong>
            {drafts > 0 && (
              <span className="hint">{messages.bank.drafts(drafts)}</span>
            )}
          </p>
          */}
          <Button
            disabled={session.length === 0}
            onClick={() =>
              onStart(
                buildSession(filtered, attempts, options, Math.random),
                mode,
              )
            }
          >
            {messages.bank.start}
          </Button>
        </div>
      </Card>
    </div>
  );
}
