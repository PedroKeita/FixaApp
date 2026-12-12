import type { Question } from '../question/Question';
import { validateQuestion } from './validateQuestion';
import { PackageValidationError } from './ValidationError';

/**
 * Valida o conteúdo JSON de um pacote antes de importá-lo.
 *
 * # Errors
 *
 * Retorna [`PackageValidationError`] para JSON inválido ou questões inválidas.
 */
export function parsePackage(content: string): Question[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new PackageValidationError('O pacote não contém JSON válido.');
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new PackageValidationError(
      'O pacote precisa conter uma lista de questões.',
    );
  }

  return parsed.map(validateQuestion);
}
