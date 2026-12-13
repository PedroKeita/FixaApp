import type { Attempt } from '../attempt/Attempt';
import { parseAttempt } from '../attempt/parseAttempt';
import { parseDailyGoal } from '../goals/dailyGoal';
import type { Question } from '../question/Question';
import { validateQuestion } from './validateQuestion';

/** Todos os dados do aluno guardados no aparelho. */
export interface AppData {
  questions: Question[];
  attempts: Attempt[];
  savedQuestionIds: string[];
  notes: Record<string, string>;
  dailyGoal: number;
}

export interface BackupData extends AppData {
  version: 2;
}

export function createBackup(data: AppData): string {
  const backup: BackupData = { version: 2, ...data };
  return JSON.stringify(backup, null, 2);
}

/** Valida anotações: mapa de ID de questão para texto não vazio. */
export function parseNotes(value: unknown): Record<string, string> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] =>
        typeof entry[1] === 'string' && entry[1].trim() !== '',
    ),
  );
}

export function parseStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? [
        ...new Set(
          value.filter((item): item is string => typeof item === 'string'),
        ),
      ]
    : [];
}

/**
 * Lê um backup versão 1 ou 2 e devolve sempre o formato atual.
 *
 * # Errors
 *
 * Lança erro quando o JSON é inválido, a versão é desconhecida ou alguma
 * questão/tentativa não passa na validação.
 */
export function parseBackup(content: string): BackupData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Backup não contém JSON válido.');
  }
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Backup inválido ou incompatível.');
  }
  const record = parsed as Record<string, unknown>;
  if (
    (record.version !== 1 && record.version !== 2) ||
    !Array.isArray(record.questions) ||
    !Array.isArray(record.attempts) ||
    ('savedQuestionIds' in record && !Array.isArray(record.savedQuestionIds))
  ) {
    throw new Error('Backup inválido ou incompatível.');
  }
  return {
    version: 2,
    questions: record.questions.map(validateQuestion),
    attempts: record.attempts.map((item) => {
      try {
        return parseAttempt(item);
      } catch {
        throw new Error('Backup contém tentativas inválidas.');
      }
    }),
    savedQuestionIds: parseStringList(record.savedQuestionIds),
    notes: parseNotes(record.notes),
    dailyGoal: parseDailyGoal(record.dailyGoal),
  };
}
