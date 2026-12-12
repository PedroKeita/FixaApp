import type { ChoiceId, Question } from './Question';

/**
 * Indica se a alternativa escolhida corresponde ao gabarito confirmado.
 *
 * Questões sem gabarito confirmado nunca são corrigidas.
 */
export function isCorrectAnswer(
  question: Question,
  choiceId: ChoiceId,
): boolean {
  return (
    question.correctChoiceId !== null && question.correctChoiceId === choiceId
  );
}
