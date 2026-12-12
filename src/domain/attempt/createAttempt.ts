import type { ChoiceId, Question } from '../question/Question';
import type { Attempt } from './Attempt';
import { isCorrectAnswer } from '../question/answer';

/**
 * Cria uma tentativa a partir de uma decisão confirmada pelo aluno.
 *
 * # Errors
 *
 * Não há erros recuperáveis: questões sem gabarito recebem `isCorrect=false`.
 */
export function createAttempt(
  question: Question,
  choiceId: ChoiceId,
  struckChoiceIds: readonly ChoiceId[],
  answeredAt: string,
): Attempt {
  return {
    questionId: question.id,
    choiceId,
    isCorrect: isCorrectAnswer(question, choiceId),
    struckChoiceIds: [...struckChoiceIds],
    answeredAt,
  };
}
