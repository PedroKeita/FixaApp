import { useState } from 'react';
import type { Attempt, SessionMode } from '../domain/attempt/Attempt';
import type { Question } from '../domain/question/Question';
import type { AppDataStore } from './useAppData';
import type { Screen } from './Navigation';

export interface ActiveSession {
  id: number;
  questions: readonly Question[];
  mode: SessionMode;
  returnTo: Screen;
  initialIndex: number;
  initialAttempts: readonly Attempt[];
}

export interface StudySession {
  active: ActiveSession | null;
  /** Sessão salva que pode ser retomada, já resolvida contra as questões atuais. */
  resumable: { answered: number; total: number } | null;
  start: (
    questions: readonly Question[],
    mode: SessionMode,
    returnTo: Screen,
  ) => void;
  resume: (returnTo: Screen) => void;
  discard: () => void;
  progress: (nextIndex: number | null, attemptIds: string[]) => void;
  exit: () => Screen | null;
}

/** Controla a sessão de resolução ativa e a sessão salva para retomar. */
export function useStudySession(store: AppDataStore): StudySession {
  const [active, setActive] = useState<ActiveSession | null>(null);
  const saved = store.session;
  const byId = new Map(store.data.questions.map((q) => [q.id, q]));
  const savedQuestions = saved
    ? saved.questionIds
        .map((id) => byId.get(id))
        .filter((q): q is Question => !!q)
    : [];
  const isResumable =
    saved !== null &&
    savedQuestions.length === saved.questionIds.length &&
    !active;

  function open(session: Omit<ActiveSession, 'id'>) {
    setActive({ ...session, id: Date.now() });
  }

  return {
    active,
    resumable:
      isResumable && saved
        ? { answered: saved.index, total: saved.questionIds.length }
        : null,
    start(questions, mode, returnTo) {
      store.setSession({
        questionIds: questions.map((q) => q.id),
        mode,
        index: 0,
        attemptIds: [],
      });
      open({ questions, mode, returnTo, initialIndex: 0, initialAttempts: [] });
    },
    resume(returnTo) {
      if (!saved) {
        return;
      }
      const ids = new Set(saved.attemptIds);
      open({
        questions: savedQuestions,
        mode: saved.mode,
        returnTo,
        initialIndex: saved.index,
        initialAttempts: store.data.attempts.filter((a) => ids.has(a.id)),
      });
    },
    discard: () => store.setSession(null),
    progress(nextIndex, attemptIds) {
      if (nextIndex === null || !store.session) {
        store.setSession(null);
        return;
      }
      store.setSession({ ...store.session, index: nextIndex, attemptIds });
    },
    exit() {
      const returnTo = active?.returnTo ?? null;
      setActive(null);
      store.setSession(null);
      return returnTo;
    },
  };
}
