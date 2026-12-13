import type { Question } from '../question/Question';
import { PackageValidationError } from './ValidationError';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

/**
 * Valida e converte uma entrada externa para uma questão reconhecida.
 *
 * # Errors
 *
 * Retorna [`PackageValidationError`] quando campos obrigatórios estão ausentes
 * ou possuem tipos incompatíveis.
 */
export function validateQuestion(value: unknown): Question {
  if (!isRecord(value)) {
    throw new PackageValidationError('A questão deve ser um objeto.');
  }

  const requiredStrings = [
    'id',
    'statement',
    'cycle',
    'subject',
    'source',
    'difficulty',
  ];
  for (const field of requiredStrings) {
    if (!isString(value[field]) || value[field].trim() === '') {
      throw new PackageValidationError(`Campo obrigatório inválido: ${field}.`);
    }
  }

  for (const field of ['explanation', 'reference', 'topic']) {
    if (!isString(value[field])) {
      throw new PackageValidationError(`Campo de texto inválido: ${field}.`);
    }
  }

  if (!Array.isArray(value.choices) || value.choices.length < 2) {
    throw new PackageValidationError(
      'A questão precisa de pelo menos duas alternativas.',
    );
  }

  const choices = value.choices.map((choice, index) => {
    if (
      !isRecord(choice) ||
      !isString(choice.id) ||
      choice.id.trim() === '' ||
      !isString(choice.text) ||
      choice.text.trim() === ''
    ) {
      throw new PackageValidationError(
        `Alternativa inválida na posição ${index + 1}.`,
      );
    }
    return { id: choice.id, text: choice.text };
  });

  if (
    value.status !== 'draft' &&
    value.status !== 'published' &&
    value.status !== 'outdated'
  ) {
    throw new PackageValidationError('Status da questão inválido.');
  }
  if (value.origin !== 'official' && value.origin !== 'personal') {
    throw new PackageValidationError('Origem da questão inválida.');
  }
  if (
    value.correctChoiceId !== null &&
    (!isString(value.correctChoiceId) ||
      !choices.some((choice) => choice.id === value.correctChoiceId))
  ) {
    throw new PackageValidationError(
      'Gabarito não corresponde a uma alternativa.',
    );
  }
  if (
    value.year !== null &&
    (typeof value.year !== 'number' || !Number.isInteger(value.year))
  ) {
    throw new PackageValidationError('Ano inválido.');
  }

  return {
    id: value.id as string,
    statement: value.statement as string,
    image: isString(value.image) ? value.image : null,
    choices,
    correctChoiceId:
      value.correctChoiceId === null ? null : (value.correctChoiceId as string),
    explanation: value.explanation as string,
    reference: value.reference as string,
    cycle: value.cycle as string,
    subject: value.subject as string,
    topic: value.topic as string,
    source: value.source as string,
    year: value.year === null ? null : (value.year as number),
    difficulty: value.difficulty as string,
    status: value.status,
    origin: value.origin,
  };
}
