import type { ChoiceId } from '../question/Question';

/** Quão seguro o aluno estava ao responder. */
export type Confidence = 'sure' | 'unsure' | 'guess';

/** Motivo declarado pelo aluno para um erro. */
export type ErrorReason = 'knowledge' | 'confusion' | 'misread' | 'guess';

export type SessionMode = 'study' | 'exam';

export interface Attempt {
  id: string;
  questionId: string;
  choiceId: ChoiceId;
  isCorrect: boolean;
  struckChoiceIds: ChoiceId[];
  answeredAt: string;
  confidence: Confidence | null;
  errorReason: ErrorReason | null;
}

export const confidences: readonly Confidence[] = ['sure', 'unsure', 'guess'];

export const errorReasons: readonly ErrorReason[] = [
  'knowledge',
  'confusion',
  'misread',
  'guess',
];
