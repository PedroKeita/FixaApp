import type { ChoiceId } from '../question/Question';

export interface Attempt {
  questionId: string;
  choiceId: ChoiceId;
  isCorrect: boolean;
  struckChoiceIds: ChoiceId[];
  answeredAt: string;
}
