import { useState } from 'react';
import type { Question } from '../../domain/question/Question';
import { choiceLetter, messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import {
  draftFromQuestion,
  emptyDraft,
  MAX_CHOICES,
  MIN_CHOICES,
  questionFromDraft,
  type QuestionDraft,
} from './questionDraft';

type TextField = Exclude<keyof QuestionDraft, 'choices' | 'correctIndex'>;

interface QuestionFormProps {
  /** Questão em edição; ausente para cadastrar uma nova. */
  initial?: Question;
  onSave: (question: Question) => void;
  onCancel?: () => void;
}

/** Cria ou edita uma questão; sem gabarito, ela fica como rascunho. */
export function QuestionForm({ initial, onSave, onCancel }: QuestionFormProps) {
  const t = messages.authoring;
  const [draft, setDraft] = useState<QuestionDraft>(() =>
    initial ? draftFromQuestion(initial) : emptyDraft(),
  );
  const [status, setStatus] = useState('');

  function field(name: TextField, label: string, multiline = false) {
    const props = {
      value: draft[name],
      onChange: (event: { target: { value: string } }) =>
        setDraft((current) => ({ ...current, [name]: event.target.value })),
    };
    return (
      <label className={multiline ? 'span-all' : undefined}>
        {label}
        {multiline ? <textarea {...props} /> : <input {...props} />}
      </label>
    );
  }

  function setChoiceText(index: number, text: string) {
    setDraft((current) => ({
      ...current,
      choices: current.choices.map((c, i) =>
        i === index ? { ...c, text } : c,
      ),
    }));
  }

  function removeChoice(index: number) {
    setDraft((current) => {
      const correct = current.correctIndex;
      return {
        ...current,
        choices: current.choices.filter((_, i) => i !== index),
        correctIndex:
          correct === index
            ? null
            : correct !== null && correct > index
              ? correct - 1
              : correct,
      };
    });
  }

  function save() {
    const question = questionFromDraft(
      draft,
      initial ?? null,
      () => `personal-${crypto.randomUUID()}`,
    );
    if (!question) {
      setStatus(t.required);
      return;
    }
    onSave(question);
    if (!initial) {
      setDraft(emptyDraft());
    }
    setStatus(
      initial
        ? t.updated
        : question.correctChoiceId
          ? t.savedPublished
          : t.savedDraft,
    );
  }

  return (
    <Card title={initial ? t.editTitle : t.formTitle} className="form-card">
      <div className="form-grid">
        {field('statement', t.statement, true)}
        {field('subject', t.subject)}
        {field('topic', t.topic)}
        {field('cycle', t.cycle)}
        {field('source', t.source)}
      </div>
      <fieldset className="choice-editor">
        <legend>Alternativas e gabarito</legend>
        {draft.choices.map((choice, index) => {
          const letter = choiceLetter(index);
          return (
            <div
              key={`${choice.id ?? 'novo'}-${index}`}
              className="choice-edit-row"
            >
              <input
                type="radio"
                name={`correct-choice-${initial?.id ?? 'new'}`}
                aria-label={t.correctLabel(letter)}
                checked={draft.correctIndex === index}
                onChange={() =>
                  setDraft((d) => ({ ...d, correctIndex: index }))
                }
              />
              <input
                aria-label={t.choice(letter)}
                placeholder={t.choice(letter)}
                value={choice.text}
                onChange={(event) => setChoiceText(index, event.target.value)}
              />
              {draft.choices.length > MIN_CHOICES && (
                <Button
                  variant="text"
                  aria-label={t.removeChoice(letter)}
                  onClick={() => removeChoice(index)}
                >
                  ×
                </Button>
              )}
            </div>
          );
        })}
        {draft.choices.length < MAX_CHOICES && (
          <Button
            variant="text"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                choices: [...d.choices, { id: null, text: '' }],
              }))
            }
          >
            + {t.addChoice}
          </Button>
        )}
      </fieldset>
      <div className="form-grid">
        {field('explanation', t.explanation, true)}
        {field('reference', t.reference)}
      </div>
      <div className="actions">
        <Button onClick={save}>{t.save}</Button>
        {onCancel && (
          <Button variant="text" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        {status && <p role="status">{status}</p>}
      </div>
    </Card>
  );
}
