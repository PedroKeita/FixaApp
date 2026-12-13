import type { SessionMode } from '../domain/attempt/Attempt';
import type { BackupStatus } from '../domain/data/backupReminder';
import * as edit from '../domain/data/editData';
import type { Question } from '../domain/question/Question';
import { isAnswerable } from '../domain/question/session';
import { Authoring } from '../features/authoring/Authoring';
import { Bank } from '../features/bank/Bank';
import { Home } from '../features/home/Home';
import { Notebook } from '../features/review/Notebook';
import { Performance } from '../features/review/Performance';
import type { Screen } from './Navigation';
import type { AppDataStore } from './useAppData';

interface ScreenViewProps {
  screen: Screen;
  store: AppDataStore;
  dueQuestions: readonly Question[];
  now: Date;
  backup: BackupStatus;
  resumable: { answered: number; total: number } | null;
  unansweredCount: number;
  onStart: (questions: readonly Question[], mode?: SessionMode) => void;
  onQuickStart: () => void;
  onResume: () => void;
  onDiscardSession: () => void;
  onBackup: () => void;
  onNavigate: (screen: Screen) => void;
}

/** Escolhe a tela principal e liga cada uma às ações dos dados. */
export function ScreenView(props: ScreenViewProps) {
  const { store } = props;
  const { data } = store;
  const toggleSaved = (id: string) =>
    store.update((d) => edit.toggleSaved(d, id));
  const setNote = (id: string, text: string) =>
    store.update((d) => edit.setNote(d, id, text));

  switch (props.screen) {
    case 'bank':
      return (
        <Bank
          questions={data.questions}
          attempts={data.attempts}
          onStart={props.onStart}
        />
      );
    case 'notebook':
      return (
        <Notebook
          questions={data.questions}
          attempts={data.attempts}
          savedQuestionIds={data.savedQuestionIds}
          notes={data.notes}
          onNote={setNote}
          onToggleSaved={toggleSaved}
          onSolve={(questions) => props.onStart(questions.filter(isAnswerable))}
        />
      );
    case 'performance':
      return (
        <Performance
          attempts={data.attempts}
          questions={data.questions}
          dueCount={props.dueQuestions.length}
        />
      );
    case 'authoring':
      return (
        <Authoring
          data={data}
          onSaveQuestion={(question) =>
            store.update((d) => edit.upsertQuestion(d, question))
          }
          onDeleteQuestion={(id) =>
            store.update((d) => edit.deleteQuestion(d, id))
          }
          onReplace={(next) => store.update(() => next)}
          onBackupDone={store.markBackup}
        />
      );
    default:
      return (
        <Home
          name={store.name ?? ''}
          attempts={data.attempts}
          dailyGoal={data.dailyGoal}
          dueCount={props.dueQuestions.length}
          unansweredCount={props.unansweredCount}
          now={props.now}
          onGoal={(goal) => store.update(() => ({ dailyGoal: goal }))}
          onReview={() => props.onStart(props.dueQuestions)}
          onQuickStart={props.onQuickStart}
          onOpenBank={() => props.onNavigate('bank')}
          resumable={props.resumable}
          onResume={props.onResume}
          onDiscardSession={props.onDiscardSession}
          backup={props.backup}
          isPersistent={store.isPersistent}
          onBackup={props.onBackup}
        />
      );
  }
}
