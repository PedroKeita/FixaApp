import type { SessionMode } from './Attempt';

/** Sessão em andamento, guardada para ser retomada depois de fechar o app. */
export interface SavedSession {
  questionIds: string[];
  mode: SessionMode;
  /** Próxima questão a responder. */
  index: number;
  /** Tentativas já feitas nesta sessão, para o relatório final. */
  attemptIds: string[];
}

function isStringList(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

/** Valida a sessão salva; devolve `null` se estiver ausente, inválida ou concluída. */
export function parseSavedSession(value: unknown): SavedSession | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const record = value as Record<string, unknown>;
  const { questionIds, attemptIds, index, mode } = record;
  if (
    !isStringList(questionIds) ||
    !isStringList(attemptIds) ||
    (mode !== 'study' && mode !== 'exam') ||
    typeof index !== 'number' ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= questionIds.length
  ) {
    return null;
  }
  return { questionIds, attemptIds, index, mode };
}
