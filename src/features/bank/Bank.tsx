import { useState } from 'react';
import type { Question } from '../../domain/question/Question';
import {
  emptyQuestionFilters,
  filterQuestions,
  type QuestionFilters,
} from '../../domain/question/filters';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface BankProps {
  questions: readonly Question[];
  onStart: (questions: readonly Question[]) => void;
}

export function Bank({ questions, onStart }: BankProps) {
  const [filters, setFilters] = useState<QuestionFilters>(emptyQuestionFilters);
  const results = filterQuestions(questions, filters);

  function updateFilter(field: keyof QuestionFilters, value: string) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  function uniqueValues(field: keyof Question) {
    return Array.from(
      new Set(
        questions
          .map((question) => question[field])
          .filter((value): value is string => typeof value === 'string'),
      ),
    );
  }

  return (
    <div className="bank-layout">
      <Card title={messages.bank.title}>
        <div className="filter-grid">
          <label>
            {messages.bank.cycle}
            <select
              value={filters.cycle}
              onChange={(event) => updateFilter('cycle', event.target.value)}
            >
              <option value="">Todos</option>
              {uniqueValues('cycle').map((value) => (
                <option key={value} value={value}>
                  Ciclo {value}
                </option>
              ))}
            </select>
          </label>
          <label>
            {messages.bank.subject}
            <select
              value={filters.subject}
              onChange={(event) => updateFilter('subject', event.target.value)}
            >
              <option value="">Todos</option>
              {uniqueValues('subject').map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          {(['topic', 'source', 'difficulty', 'status'] as const).map(
            (field) => (
              <label key={field}>
                {
                  messages.bank[
                    field as 'topic' | 'source' | 'difficulty' | 'status'
                  ]
                }
                <select
                  value={filters[field]}
                  onChange={(event) => updateFilter(field, event.target.value)}
                >
                  <option value="">Todos</option>
                  {uniqueValues(field).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            ),
          )}
        </div>
      </Card>
      <Card>
        <p aria-live="polite">
          {results.length}{' '}
          {results.length === 1 ? 'questão encontrada' : 'questões encontradas'}
        </p>
        <Button
          disabled={results.length === 0}
          onClick={() => onStart(results)}
        >
          {messages.bank.start}
        </Button>
      </Card>
    </div>
  );
}
