import type { Question } from '../../domain/question/Question';

export interface DraftChoice {
  /** ID original; `null` para alternativas novas. */
  id: string | null;
  text: string;
}

export interface QuestionDraft {
  statement: string;
  subject: string;
  topic: string;
  cycle: string;
  source: string;
  explanation: string;
  reference: string;
  choices: DraftChoice[];
  correctIndex: number | null;
}

export const MIN_CHOICES = 2;
export const MAX_CHOICES = 5;

export function emptyDraft(): QuestionDraft {
  return {
    statement: '',
    subject: '',
    topic: '',
    cycle: '',
    source: '',
    explanation: '',
    reference: '',
    choices: Array.from({ length: 4 }, () => ({ id: null, text: '' })),
    correctIndex: null,
  };
}

export function draftFromQuestion(question: Question): QuestionDraft {
  const index = question.choices.findIndex(
    (c) => c.id === question.correctChoiceId,
  );
  return {
    statement: question.statement,
    subject: question.subject,
    topic: question.topic,
    cycle: question.cycle === '—' ? '' : question.cycle,
    source: question.source,
    explanation: question.explanation,
    reference: question.reference,
    choices: question.choices.map((choice) => ({
      id: choice.id,
      text: choice.text,
    })),
    correctIndex: index >= 0 ? index : null,
  };
}

function assignIds(
  choices: readonly DraftChoice[],
  previousIds: readonly string[],
): { id: string; text: string }[] {
  // Letras já usadas pela questão nunca são reaproveitadas: respostas antigas
  // a uma alternativa removida não podem passar a apontar para uma nova.
  const used = new Set([
    ...previousIds,
    ...choices.map((c) => c.id).filter((id): id is string => !!id),
  ]);
  const free = 'abcdefghij'.split('').filter((letter) => !used.has(letter));
  return choices.map((choice) => ({
    id: choice.id ?? (free.shift() as string),
    text: choice.text,
  }));
}

/**
 * Converte o rascunho do formulário em questão. Alternativas vazias saem; as
 * que já existiam mantêm o ID, para as respostas antigas continuarem válidas.
 * Devolve `null` se faltar enunciado, disciplina ou duas alternativas.
 */
export function questionFromDraft(
  draft: QuestionDraft,
  base: Question | null,
  newId: () => string,
): Question | null {
  const filled = draft.choices
    .map((choice, index) => ({ ...choice, text: choice.text.trim(), index }))
    .filter((choice) => choice.text);
  if (
    !draft.statement.trim() ||
    !draft.subject.trim() ||
    filled.length < MIN_CHOICES
  ) {
    return null;
  }
  const choices = assignIds(filled, base?.choices.map((c) => c.id) ?? []);
  const correctPosition = filled.findIndex(
    (c) => c.index === draft.correctIndex,
  );
  const correctChoiceId = choices[correctPosition]?.id ?? null;
  const keepsOutdated = base?.status === 'outdated' && correctChoiceId !== null;
  return {
    id: base?.id ?? newId(),
    statement: draft.statement.trim(),
    image: base?.image ?? null,
    choices,
    correctChoiceId,
    explanation: draft.explanation.trim(),
    reference: draft.reference.trim(),
    cycle: draft.cycle.trim() || '—',
    subject: draft.subject.trim(),
    topic: draft.topic.trim(),
    source: draft.source.trim() || 'Pessoal',
    year: base?.year ?? null,
    difficulty: base?.difficulty ?? 'medium',
    status: keepsOutdated
      ? 'outdated'
      : correctChoiceId
        ? 'published'
        : 'draft',
    origin: base?.origin ?? 'personal',
  };
}
