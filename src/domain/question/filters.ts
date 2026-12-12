import type { Question } from './Question';

export interface QuestionFilters {
  cycle: string;
  subject: string;
  topic: string;
  source: string;
  difficulty: string;
  status: string;
}

export function emptyQuestionFilters(): QuestionFilters {
  return {
    cycle: '',
    subject: '',
    topic: '',
    source: '',
    difficulty: '',
    status: '',
  };
}

/**
 * Retorna questões que correspondem a todos os filtros informados.
 */
export function filterQuestions(
  questions: readonly Question[],
  filters: QuestionFilters,
): Question[] {
  return questions.filter(
    (question) =>
      (!filters.cycle || question.cycle === filters.cycle) &&
      (!filters.subject || question.subject === filters.subject) &&
      (!filters.topic || question.topic === filters.topic) &&
      (!filters.source || question.source === filters.source) &&
      (!filters.difficulty || question.difficulty === filters.difficulty) &&
      (!filters.status || question.status === filters.status),
  );
}
