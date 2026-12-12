import type { Question } from '../../domain/question/Question';
import type { QuestionStore } from '../ports/QuestionStore';

export class MemoryQuestionStore implements QuestionStore {
  private readonly questions = new Map<string, Question>();

  constructor(initialQuestions: Question[] = []) {
    for (const question of initialQuestions) {
      this.questions.set(question.id, question);
    }
  }

  async listQuestions(): Promise<Question[]> {
    return Array.from(this.questions.values());
  }

  async getQuestion(id: string): Promise<Question | null> {
    return this.questions.get(id) ?? null;
  }

  async saveQuestion(question: Question): Promise<void> {
    this.questions.set(question.id, question);
  }
}
