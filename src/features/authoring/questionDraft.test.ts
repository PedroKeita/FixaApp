import { describe, expect, it } from 'vitest';
import { sampleQuestions } from '../../app/sampleQuestions';
import type { Question } from '../../domain/question/Question';
import {
  draftFromQuestion,
  emptyDraft,
  questionFromDraft,
} from './questionDraft';

const [base] = sampleQuestions as [Question, ...Question[]];
const newId = () => 'novo';

describe('questionDraft', () => {
  it('cria questão pessoal com gabarito como publicada', () => {
    const draft = {
      ...emptyDraft(),
      statement: 'Q',
      subject: 'Anatomia',
      choices: [
        { id: null, text: 'Um' },
        { id: null, text: '' },
        { id: null, text: 'Dois' },
      ],
      correctIndex: 2,
    };
    const question = questionFromDraft(draft, null, newId);
    expect(question?.id).toBe('novo');
    expect(question?.choices).toEqual([
      { id: 'a', text: 'Um' },
      { id: 'b', text: 'Dois' },
    ]);
    expect(question?.correctChoiceId).toBe('b');
    expect(question?.status).toBe('published');
    expect(question?.cycle).toBe('—');
  });

  it('sem gabarito vira rascunho; incompleta é recusada', () => {
    const draft = { ...emptyDraft(), statement: 'Q', subject: 'S' };
    expect(questionFromDraft(draft, null, newId)).toBeNull();
    draft.choices = [
      { id: null, text: 'a' },
      { id: null, text: 'b' },
    ];
    expect(questionFromDraft(draft, null, newId)?.status).toBe('draft');
  });

  it('na edição mantém ID da questão e das alternativas', () => {
    const draft = draftFromQuestion(base);
    const withoutB = {
      ...draft,
      choices: [
        ...draft.choices.filter((c) => c.id !== 'b'),
        { id: null, text: 'Nova' },
      ],
      correctIndex: 0,
    };
    const edited = questionFromDraft(withoutB, base, newId);
    expect(edited?.id).toBe(base.id);
    expect(edited?.choices.map((c) => c.id)).toEqual(['a', 'c', 'd', 'e']);
    expect(edited?.origin).toBe(base.origin);
  });

  it('preserva desatualizada quando há gabarito', () => {
    const outdated = { ...base, status: 'outdated' as const };
    expect(
      questionFromDraft(draftFromQuestion(outdated), outdated, newId)?.status,
    ).toBe('outdated');
  });
});
