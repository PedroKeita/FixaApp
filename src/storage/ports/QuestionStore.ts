import type { Question } from '../../domain/question/Question';

export interface QuestionStore {
  listQuestions(): Promise<Question[]>;
  getQuestion(id: string): Promise<Question | null>;
  saveQuestion(question: Question): Promise<void>;
}
