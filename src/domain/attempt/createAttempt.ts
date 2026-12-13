import type { ChoiceId, Question } from '../question/Question';
import type { Attempt, Confidence } from './Attempt';
import { isCorrectAnswer } from '../question/answer';

export interface AttemptInput {
  id: string;
  choiceId: ChoiceId;
  struckChoiceIds: readonly ChoiceId[];
  answeredAt: string;
  confidence: Confidence | null;
}

/**
 * Cria uma tentativa a partir de uma decisão confirmada pelo aluno.
 *
 * # Errors
 *
 * Não há erros recuperáveis: questões sem gabarito recebem `isCorrect=false`.
 */
export function createAttempt(
  question: Question,
  input: AttemptInput,
): Attempt {
  return {
    id: input.id,
    questionId: question.id,
    choiceId: input.choiceId,
    isCorrect: isCorrectAnswer(question, input.choiceId),
    struckChoiceIds: [...input.struckChoiceIds],
    answeredAt: input.answeredAt,
    confidence: input.confidence,
    errorReason: null,
  };
}
