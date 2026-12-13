import { useCallback, useState } from 'react';
import type { Attempt, ErrorReason } from '../domain/attempt/Attempt';
import type { AppData } from '../domain/package/backup';
import type { Question } from '../domain/question/Question';
import { loadAppData, saveField } from '../storage/local/localAppData';
import { sampleQuestions } from './sampleQuestions';

export interface AppDataActions {
  data: AppData;
  problems: string[];
  dismissProblems: () => void;
  setQuestions: (questions: readonly Question[]) => void;
  addAttempt: (attempt: Attempt) => void;
  setErrorReason: (attemptId: string, reason: ErrorReason | null) => void;
  toggleSaved: (questionId: string) => void;
  setNote: (questionId: string, text: string) => void;
  setDailyGoal: (goal: number) => void;
  replaceAll: (data: AppData) => void;
}

/** Estado dos dados do aluno, sempre validado na leitura e gravado a cada mudança. */
export function useAppData(): AppDataActions {
  const [initial] = useState(() =>
    loadAppData(window.localStorage, sampleQuestions),
  );
  const [data, setData] = useState<AppData>(initial.data);
  const [problems, setProblems] = useState<string[]>(initial.problems);

  const update = useCallback(
    <K extends keyof AppData>(
      field: K,
      next: (value: AppData[K]) => AppData[K],
    ) => {
      setData((current) => {
        const value = next(current[field]);
        const error = saveField(window.localStorage, field, value);
        if (error) {
          setProblems((list) => [...new Set([...list, error])]);
        }
        return { ...current, [field]: value };
      });
    },
    [],
  );

  return {
    data,
    problems,
    dismissProblems: () => setProblems([]),
    setQuestions: (questions) => update('questions', () => [...questions]),
    addAttempt: (attempt) => update('attempts', (list) => [...list, attempt]),
    setErrorReason: (attemptId, reason) =>
      update('attempts', (list) =>
        list.map((item) =>
          item.id === attemptId ? { ...item, errorReason: reason } : item,
        ),
      ),
    toggleSaved: (questionId) =>
      update('savedQuestionIds', (list) =>
        list.includes(questionId)
          ? list.filter((id) => id !== questionId)
          : [...list, questionId],
      ),
    setNote: (questionId, text) =>
      update('notes', (notes) => {
        const rest = Object.fromEntries(
          Object.entries(notes).filter(([id]) => id !== questionId),
        );
        return text.trim() ? { ...rest, [questionId]: text } : rest;
      }),
    setDailyGoal: (goal) => update('dailyGoal', () => goal),
    replaceAll: (next) => {
      (Object.keys(next) as (keyof AppData)[]).forEach((field) =>
        update(field, () => next[field] as never),
      );
    },
  };
}
