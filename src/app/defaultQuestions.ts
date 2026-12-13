import { validateQuestion } from '../domain/package/validateQuestion';
import type { Question } from '../domain/question/Question';

/** Banco padrão: questões do Guyton, uma parte por arquivo. */
const parts = import.meta.glob<unknown[]>('../data/guyton/*.json', {
  eager: true,
  import: 'default',
});

export const defaultQuestions: readonly Question[] = Object.keys(parts)
  .sort()
  .flatMap((path) => parts[path] ?? [])
  .map(validateQuestion);
