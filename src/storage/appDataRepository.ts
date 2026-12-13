import { parseAttempt } from '../domain/attempt/parseAttempt';
import {
  parseSavedSession,
  type SavedSession,
} from '../domain/attempt/savedSession';
import { parseDailyGoal } from '../domain/goals/dailyGoal';
import {
  parseNotes,
  parseStringList,
  type AppData,
} from '../domain/package/backup';
import { validateQuestion } from '../domain/package/validateQuestion';
import type { Question } from '../domain/question/Question';
import type { KeyValueStore } from './ports/KeyValueStore';

export const STORAGE_KEYS = {
  name: 'fixaapp-name',
  questions: 'fixaapp-questions',
  attempts: 'fixaapp-attempts',
  savedQuestionIds: 'fixaapp-saved-questions',
  notes: 'fixaapp-notes',
  dailyGoal: 'fixaapp-daily-goal',
  session: 'fixaapp-session',
  lastBackupAt: 'fixaapp-last-backup',
  migratedFromLocal: 'fixaapp-migrated-from-local',
} as const;

const ALL_KEYS = Object.values(STORAGE_KEYS);

export interface StoredState {
  name: string | null;
  data: AppData;
  session: SavedSession | null;
  lastBackupAt: string | null;
}

export interface LoadResult {
  state: StoredState;
  /** Itens corrompidos descartados, para avisar o aluno. */
  problems: string[];
}

const UNREADABLE = Symbol('unreadable');

function parseJson(raw: string | undefined): unknown {
  if (raw === undefined) {
    return undefined;
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return UNREADABLE;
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

/** Lê e valida tudo; nunca confia no conteúdo armazenado. */
export async function loadState(
  store: KeyValueStore,
  fallbackQuestions: readonly Question[],
): Promise<LoadResult> {
  const raw = await store.getMany(ALL_KEYS);
  const json = (key: string) => parseJson(raw[key]);
  const problems: string[] = [];
  const questions = json(STORAGE_KEYS.questions);
  const name = json(STORAGE_KEYS.name);
  const lastBackupAt = json(STORAGE_KEYS.lastBackupAt);
  const state: StoredState = {
    name: typeof name === 'string' ? name : (raw[STORAGE_KEYS.name] ?? null),
    data: {
      questions:
        questions === undefined
          ? [...fallbackQuestions]
          : parseList(questions, validateQuestion, 'Questões', problems),
      attempts: parseList(
        json(STORAGE_KEYS.attempts),
        parseAttempt,
        'Tentativas',
        problems,
      ),
      savedQuestionIds: parseStringList(json(STORAGE_KEYS.savedQuestionIds)),
      notes: parseNotes(json(STORAGE_KEYS.notes)),
      dailyGoal: parseDailyGoal(json(STORAGE_KEYS.dailyGoal)),
    },
    session: parseSavedSession(json(STORAGE_KEYS.session)),
    lastBackupAt: typeof lastBackupAt === 'string' ? lastBackupAt : null,
  };
  return { state, problems: [...new Set(problems)] };
}

/** Grava campos de dados juntos, numa única operação atômica. */
export function saveData(
  store: KeyValueStore,
  data: Partial<AppData>,
): Promise<void> {
  return store.setMany(
    Object.fromEntries(
      Object.entries(data).map(([field, value]) => [
        STORAGE_KEYS[field as keyof AppData],
        JSON.stringify(value),
      ]),
    ),
  );
}

export function saveName(store: KeyValueStore, name: string): Promise<void> {
  return store.setMany({ [STORAGE_KEYS.name]: JSON.stringify(name) });
}

export function saveSession(
  store: KeyValueStore,
  session: SavedSession | null,
): Promise<void> {
  return session
    ? store.setMany({ [STORAGE_KEYS.session]: JSON.stringify(session) })
    : store.remove([STORAGE_KEYS.session]);
}

export function saveLastBackup(
  store: KeyValueStore,
  at: string,
): Promise<void> {
  return store.setMany({ [STORAGE_KEYS.lastBackupAt]: JSON.stringify(at) });
}

/**
 * Copia os dados do protótipo (localStorage) para o armazenamento definitivo,
 * uma única vez, sem apagar a origem. Devolve `true` quando copiou algo.
 */
export async function migrateOnce(
  target: KeyValueStore,
  source: KeyValueStore,
): Promise<boolean> {
  const marker = await target.getMany([STORAGE_KEYS.migratedFromLocal]);
  if (marker[STORAGE_KEYS.migratedFromLocal] !== undefined) {
    return false;
  }
  const existing = await source.getMany(ALL_KEYS);
  const entries = Object.fromEntries(
    Object.entries(existing).filter(
      (entry): entry is [string, string] =>
        entry[1] !== undefined && entry[0] !== STORAGE_KEYS.migratedFromLocal,
    ),
  );
  await target.setMany({
    ...entries,
    [STORAGE_KEYS.migratedFromLocal]: JSON.stringify(new Date().toISOString()),
  });
  return Object.keys(entries).length > 0;
}
