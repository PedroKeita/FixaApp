export type ChoiceId = string;

export type QuestionStatus = 'draft' | 'published' | 'outdated';

export type QuestionOrigin = 'official' | 'personal';

export interface Choice {
  id: ChoiceId;
  text: string;
}

export interface Question {
  id: string;
  statement: string;
  image: string | null;
  choices: Choice[];
  correctChoiceId: ChoiceId | null;
  explanation: string;
  reference: string;
  cycle: string;
  subject: string;
  topic: string;
  source: string;
  year: number | null;
  difficulty: string;
  status: QuestionStatus;
  origin: QuestionOrigin;
}
