import { PackageValidationError } from '../package/ValidationError';
import {
  confidences,
  errorReasons,
  type Attempt,
  type Confidence,
  type ErrorReason,
} from './Attempt';

function pick<T extends string>(
  options: readonly T[],
  value: unknown,
): T | null {
  return options.find((option) => option === value) ?? null;
}

/**
 * Valida uma tentativa externa. Tentativas antigas, sem `id`, confiança ou
 * motivo de erro, recebem valores derivados e determinísticos.
 *
 * # Errors
 *
 * Lança [`PackageValidationError`] quando os campos essenciais são inválidos.
 */
export function parseAttempt(value: unknown): Attempt {
  if (typeof value !== 'object' || value === null) {
    throw new PackageValidationError('Tentativa inválida.');
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.questionId !== 'string' ||
    typeof record.choiceId !== 'string' ||
    typeof record.isCorrect !== 'boolean' ||
    !Array.isArray(record.struckChoiceIds) ||
    typeof record.answeredAt !== 'string'
  ) {
    throw new PackageValidationError('Tentativa inválida.');
  }
  return {
    id:
      typeof record.id === 'string' && record.id
        ? record.id
        : `${record.questionId}@${record.answeredAt}`,
    questionId: record.questionId,
    choiceId: record.choiceId,
    isCorrect: record.isCorrect,
    struckChoiceIds: record.struckChoiceIds.filter(
      (item): item is string => typeof item === 'string',
    ),
    answeredAt: record.answeredAt,
    confidence: pick<Confidence>(confidences, record.confidence),
    errorReason: pick<ErrorReason>(errorReasons, record.errorReason),
  };
}
