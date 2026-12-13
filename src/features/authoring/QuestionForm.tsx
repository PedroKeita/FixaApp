import { useState } from 'react';
import type { Question } from '../../domain/question/Question';
import { choiceLetter, messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

const MIN_CHOICES = 2;
const MAX_CHOICES = 5;
const EMPTY = {
  statement: '',
  subject: '',
  topic: '',
  cycle: '',
  source: '',
  explanation: '',
  reference: '',
};

type Fields = typeof EMPTY;

interface QuestionFormProps {
  onSave: (question: Question) => void;
}

/** Cria uma questão pessoal completa; sem gabarito, ela fica como rascunho. */
export function QuestionForm({ onSave }: QuestionFormProps) {
  const t = messages.authoring;
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [choices, setChoices] = useState<string[]>(['', '', '', '']);
  const [correct, setCorrect] = useState<number | null>(null);
  const [status, setStatus] = useState('');

  function field(name: keyof Fields, label: string, multiline = false) {
    const props = {
      value: fields[name],
      onChange: (event: { target: { value: string } }) =>
        setFields((current) => ({ ...current, [name]: event.target.value })),
    };
    return (
      <label className={multiline ? 'span-all' : undefined}>
        {label}
        {multiline ? <textarea {...props} /> : <input {...props} />}
      </label>
    );
  }

  function save() {
    const filled = choices
      .map((text, index) => ({ text: text.trim(), index }))
      .filter((c) => c.text);
    if (
      !fields.statement.trim() ||
      !fields.subject.trim() ||
      filled.length < MIN_CHOICES
    ) {
      setStatus(t.required);
      return;
    }
    const correctChoice = filled.find((choice) => choice.index === correct);
    onSave({
      id: `personal-${crypto.randomUUID()}`,
      statement: fields.statement.trim(),
      image: null,
      choices: filled.map((choice, i) => ({
        id: choiceLetter(i).toLowerCase(),
        text: choice.text,
      })),
      correctChoiceId: correctChoice
        ? choiceLetter(filled.indexOf(correctChoice)).toLowerCase()
        : null,
      explanation: fields.explanation.trim(),
      reference: fields.reference.trim(),
      cycle: fields.cycle.trim() || '—',
      subject: fields.subject.trim(),
      topic: fields.topic.trim(),
      source: fields.source.trim() || 'Pessoal',
      year: null,
      difficulty: 'medium',
      status: correctChoice ? 'published' : 'draft',
      origin: 'personal',
    });
    setFields(EMPTY);
    setChoices(['', '', '', '']);
    setCorrect(null);
    setStatus(correctChoice ? t.savedPublished : t.savedDraft);
  }

  return (
    <Card title={t.formTitle} className="form-card">
      <div className="form-grid">
        {field('statement', t.statement, true)}
        {field('subject', t.subject)}
        {field('topic', t.topic)}
        {field('cycle', t.cycle)}
        {field('source', t.source)}
      </div>
      <fieldset className="choice-editor">
        <legend>Alternativas e gabarito</legend>
        {choices.map((text, index) => {
          const letter = choiceLetter(index);
          return (
            <div key={letter} className="choice-edit-row">
              <input
                type="radio"
                name="correct-choice"
                aria-label={t.correctLabel(letter)}
                checked={correct === index}
                onChange={() => setCorrect(index)}
              />
              <label>
                <span className="visually-hidden">{t.choice(letter)}</span>
                <input
                  aria-label={t.choice(letter)}
                  placeholder={t.choice(letter)}
                  value={text}
                  onChange={(event) =>
                    setChoices((list) =>
                      list.map((item, i) =>
                        i === index ? event.target.value : item,
                      ),
                    )
                  }
                />
              </label>
              {choices.length > MIN_CHOICES && (
                <Button
                  variant="text"
                  aria-label={t.removeChoice(letter)}
                  onClick={() => {
                    setChoices((list) => list.filter((_, i) => i !== index));
                    setCorrect((value) =>
                      value === index
                        ? null
                        : value !== null && value > index
                          ? value - 1
                          : value,
                    );
                  }}
                >
                  ×
                </Button>
              )}
            </div>
          );
        })}
        {choices.length < MAX_CHOICES && (
          <Button
            variant="text"
            onClick={() => setChoices((list) => [...list, ''])}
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
        {status && <p role="status">{status}</p>}
      </div>
    </Card>
  );
}
