import { parseAttempt } from '../../domain/attempt/parseAttempt';
import { parseDailyGoal } from '../../domain/goals/dailyGoal';
import {
  parseNotes,
  parseStringList,
  type AppData,
} from '../../domain/package/backup';
import { validateQuestion } from '../../domain/package/validateQuestion';
import type { Question } from '../../domain/question/Question';

export const STORAGE_KEYS = {
  name: 'fixaapp-name',
  questions: 'fixaapp-questions',
  attempts: 'fixaapp-attempts',
  saved: 'fixaapp-saved-questions',
  notes: 'fixaapp-notes',
  dailyGoal: 'fixaapp-daily-goal',
} as const;

type DataKey = keyof AppData;

const KEY_BY_FIELD: Record<DataKey, string> = {
  questions: STORAGE_KEYS.questions,
  attempts: STORAGE_KEYS.attempts,
  savedQuestionIds: STORAGE_KEYS.saved,
  notes: STORAGE_KEYS.notes,
  dailyGoal: STORAGE_KEYS.dailyGoal,
};

export interface LoadResult {
  data: AppData;
  /** Itens corrompidos descartados durante a leitura, para avisar o aluno. */
  problems: string[];
}

function readJson(storage: Storage, key: string): unknown {
  const raw = storage.getItem(key);
  if (raw === null) {
    return undefined;
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function parseList<T>(
  value: unknown,
  parse: (item: unknown) => T,
  label: string,
  problems: string[],
): T[] {
  if (value !== undefined && !Array.isArray(value)) {
    problems.push(`${label}: dados ilegíveis foram ignorados.`);
    return [];
  }
  const valid: T[] = [];
  for (const item of value ?? []) {
    try {
      valid.push(parse(item));
    } catch {
      problems.push(`${label}: um item inválido foi ignorado.`);
    }
  }
  return valid;
}

/** Lê e valida tudo o que está salvo no navegador. Nunca confia no conteúdo. */
export function loadAppData(
  storage: Storage,
  fallbackQuestions: readonly Question[],
): LoadResult {
  const problems: string[] = [];
  const rawQuestions = readJson(storage, STORAGE_KEYS.questions);
  const questions =
    rawQuestions === undefined
      ? [...fallbackQuestions]
      : parseList(rawQuestions, validateQuestion, 'Questões', problems);
  return {
    data: {
      questions,
      attempts: parseList(
        readJson(storage, STORAGE_KEYS.attempts),
        parseAttempt,
        'Tentativas',
        problems,
      ),
      savedQuestionIds: parseStringList(readJson(storage, STORAGE_KEYS.saved)),
      notes: parseNotes(readJson(storage, STORAGE_KEYS.notes)),
      dailyGoal: parseDailyGoal(readJson(storage, STORAGE_KEYS.dailyGoal)),
    },
    problems: [...new Set(problems)],
  };
}

/**
 * Grava um campo. Devolve a mensagem de erro em vez de lançar, para a interface
 * avisar quando o navegador recusar (cota cheia, modo privado).
 */
export function saveField<K extends DataKey>(
  storage: Storage,
  field: K,
  value: AppData[K],
): string | null {
  try {
    storage.setItem(KEY_BY_FIELD[field], JSON.stringify(value));
    return null;
  } catch {
    return 'Não foi possível salvar no aparelho. Faça um backup agora.';
  }
}
