import type { AppData } from '../package/backup';

export interface MergeResult {
  data: AppData;
  addedQuestions: number;
  addedAttempts: number;
  /** Questões com o mesmo ID mas conteúdo diferente; a versão local é mantida. */
  conflicts: number;
}

/**
 * Junta um backup aos dados atuais sem apagar nada. Questões e tentativas são
 * identificadas por ID; em conflito, o dado deste aparelho prevalece.
 */
export function mergeData(current: AppData, incoming: AppData): MergeResult {
  const questionsById = new Map(current.questions.map((q) => [q.id, q]));
  const newQuestions = incoming.questions.filter(
    (q) => !questionsById.has(q.id),
  );
  const conflicts = incoming.questions.filter((q) => {
    const local = questionsById.get(q.id);
    return local !== undefined && JSON.stringify(local) !== JSON.stringify(q);
  }).length;

  const attemptIds = new Set(current.attempts.map((a) => a.id));
  const newAttempts = incoming.attempts.filter((a) => !attemptIds.has(a.id));

  return {
    data: {
      questions: [...current.questions, ...newQuestions],
      attempts: [...current.attempts, ...newAttempts].sort((a, b) =>
        a.answeredAt.localeCompare(b.answeredAt),
      ),
      savedQuestionIds: [
        ...new Set([...current.savedQuestionIds, ...incoming.savedQuestionIds]),
      ],
      notes: { ...incoming.notes, ...current.notes },
      dailyGoal: current.dailyGoal,
    },
    addedQuestions: newQuestions.length,
    addedAttempts: newAttempts.length,
    conflicts,
  };
}

/** IDs que já existem localmente ou se repetem dentro do próprio lote. */
export function duplicateIds(
  existing: readonly { id: string }[],
  incoming: readonly { id: string }[],
): string[] {
  const seen = new Set(existing.map((item) => item.id));
  const duplicates = new Set<string>();
  for (const item of incoming) {
    if (seen.has(item.id)) {
      duplicates.add(item.id);
    }
    seen.add(item.id);
  }
  return [...duplicates];
}
