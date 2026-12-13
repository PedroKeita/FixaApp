import { useState } from 'react';
import type { SessionMode } from '../domain/attempt/Attempt';
import { createBackup } from '../domain/package/backup';
import { backupStatus } from '../domain/data/backupReminder';
import * as edit from '../domain/data/editData';
import { localDayKey } from '../domain/goals/dailyGoal';
import type { Question } from '../domain/question/Question';
import { buildSession, isAnswerable } from '../domain/question/session';
import { dueReviews } from '../domain/review/spacedReview';
import { FirstOpening } from '../features/first-opening/FirstOpening';
import { Solve } from '../features/solve/Solve';
import { downloadText } from '../shared/download';
import { messages } from '../shared/i18n/messages';
import { openAppStore, type OpenedStore } from '../storage/openAppStore';
import { DataAlert } from '../shared/ui/DataAlert';
import { Navigation, type Screen } from './Navigation';
import { ScreenView } from './ScreenView';
import { useAppData, type AppDataStore } from './useAppData';
import { useStudySession } from './useStudySession';
import { defaultQuestions } from './defaultQuestions';
import './styles/index.css';

const SAMPLE_SESSION_SIZE = 3;
const QUICK_SESSION_SIZE = 10;
// Início desativado temporariamente; volte para 'home' ao reativar.
const START_SCREEN: Screen = 'bank';

interface AppProps {
  /** Permite aos testes injetar o armazenamento. */
  openStore?: () => Promise<OpenedStore>;
  /** Tela inicial; os testes usam 'home'. */
  startScreen?: Screen;
  /** Questões de quem abre o app pela primeira vez. */
  defaultQuestions?: readonly Question[];
}

export function App({
  openStore = openAppStore,
  startScreen = START_SCREEN,
  defaultQuestions: defaults = defaultQuestions,
}: AppProps) {
  const store = useAppData(openStore, defaults);
  if (!store) {
    return (
      <main className="loading" aria-busy="true">
        <p className="brand">
          Fixa<span>App</span>
        </p>
        <p>{messages.loading}</p>
      </main>
    );
  }
  return <LoadedApp store={store} startScreen={startScreen} />;
}

function LoadedApp({
  store,
  startScreen,
}: {
  store: AppDataStore;
  startScreen: Screen;
}) {
  const { data } = store;
  const [screen, setScreen] = useState<Screen>(startScreen);
  const study = useStudySession(store);
  const now = new Date();
  const byId = new Map(
    data.questions.map((question) => [question.id, question]),
  );
  const dueQuestions = dueReviews(data.attempts, now)
    .map((item) => byId.get(item.questionId))
    .filter((question): question is Question => question !== undefined);
  const start = (questions: readonly Question[], mode: SessionMode = 'study') =>
    study.start(questions, mode, screen);
  const quickQuestions = () =>
    buildSession(
      data.questions,
      data.attempts,
      { progress: 'unanswered', order: 'random', limit: QUICK_SESSION_SIZE },
      Math.random,
    );
  const backupNow = () => {
    downloadText(createBackup(data), `fixaapp-backup-${localDayKey(now)}.json`);
    store.markBackup();
  };

  if (store.name === null) {
    return (
      <FirstOpening
        onStart={(chosen, tryNow) => {
          store.setName(chosen);
          if (tryNow) {
            start(
              data.questions.filter(isAnswerable).slice(0, SAMPLE_SESSION_SIZE),
            );
          }
        }}
      />
    );
  }

  const active = study.active;
  return (
    <div className={`app-shell${active ? ' is-focus' : ''}`}>
      {!active && (
        <Navigation
          current={screen}
          dueCount={dueQuestions.length}
          onNavigate={setScreen}
        />
      )}
      <main className="app-main">
        <DataAlert
          problems={store.problems}
          onDismiss={store.dismissProblems}
        />
        {active ? (
          <Solve
            key={active.id}
            questions={active.questions}
            mode={active.mode}
            initialIndex={active.initialIndex}
            initialAttempts={active.initialAttempts}
            savedQuestionIds={data.savedQuestionIds}
            notes={data.notes}
            onAttempt={(attempt) =>
              store.update((d) => edit.addAttempt(d, attempt))
            }
            onReason={(id, reason) =>
              store.update((d) => edit.setErrorReason(d, id, reason))
            }
            onToggleSaved={(id) => store.update((d) => edit.toggleSaved(d, id))}
            onNote={(id, text) =>
              store.update((d) => edit.setNote(d, id, text))
            }
            onProgress={study.progress}
            onRedo={(questions) => start(questions, 'study')}
            onExit={() => setScreen(study.exit() ?? startScreen)}
          />
        ) : (
          <ScreenView
            screen={screen}
            store={store}
            dueQuestions={dueQuestions}
            now={now}
            backup={backupStatus(store.lastBackupAt, data.attempts.length, now)}
            resumable={study.resumable}
            unansweredCount={quickQuestions().length}
            onStart={start}
            onQuickStart={() => start(quickQuestions())}
            onResume={() => study.resume(screen)}
            onDiscardSession={study.discard}
            onBackup={backupNow}
            onNavigate={setScreen}
          />
        )}
      </main>
    </div>
  );
}
