import { useState } from 'react';
import type { SessionMode } from '../domain/attempt/Attempt';
import type { Question } from '../domain/question/Question';
import { buildSession, isAnswerable } from '../domain/question/session';
import { dueReviews } from '../domain/review/spacedReview';
import { Authoring } from '../features/authoring/Authoring';
import { Bank } from '../features/bank/Bank';
import { FirstOpening } from '../features/first-opening/FirstOpening';
import { Home } from '../features/home/Home';
import { Notebook } from '../features/review/Notebook';
import { Performance } from '../features/review/Performance';
import { Solve } from '../features/solve/Solve';
import { messages } from '../shared/i18n/messages';
import { Button } from '../shared/ui/Button';
import { STORAGE_KEYS } from '../storage/local/localAppData';
import { Navigation, type Screen } from './Navigation';
import { useAppData } from './useAppData';
import './styles/index.css';

const SAMPLE_SESSION_SIZE = 3;
const QUICK_SESSION_SIZE = 10;

interface Session {
  id: number;
  questions: readonly Question[];
  mode: SessionMode;
  returnTo: Screen;
}

export function App() {
  const store = useAppData();
  const { data } = store;
  const [name, setName] = useState(() =>
    window.localStorage.getItem(STORAGE_KEYS.name),
  );
  const [screen, setScreen] = useState<Screen>('home');
  const [session, setSession] = useState<Session | null>(null);
  const now = new Date();
  const due = dueReviews(data.attempts, now);
  const byId = new Map(
    data.questions.map((question) => [question.id, question]),
  );

  function start(questions: readonly Question[], mode: SessionMode = 'study') {
    setSession({ id: Date.now(), questions, mode, returnTo: screen });
  }

  function quickQuestions() {
    return buildSession(
      data.questions,
      data.attempts,
      { progress: 'unanswered', order: 'random', limit: QUICK_SESSION_SIZE },
      Math.random,
    );
  }

  if (name === null) {
    return (
      <FirstOpening
        onStart={(chosen, tryNow) => {
          window.localStorage.setItem(STORAGE_KEYS.name, chosen);
          setName(chosen);
          if (tryNow) {
            start(
              data.questions.filter(isAnswerable).slice(0, SAMPLE_SESSION_SIZE),
            );
          }
        }}
      />
    );
  }

  const dueQuestions = due
    .map((item) => byId.get(item.questionId))
    .filter((question): question is Question => question !== undefined);

  return (
    <div className={`app-shell${session ? ' is-focus' : ''}`}>
      {!session && (
        <Navigation
          current={screen}
          dueCount={dueQuestions.length}
          onNavigate={setScreen}
        />
      )}
      <main className="app-main">
        {store.problems.length > 0 && (
          <div className="alert" role="alert">
            <p>{messages.dataProblems}</p>
            <ul>
              {store.problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
            <Button variant="secondary" onClick={store.dismissProblems}>
              {messages.dismiss}
            </Button>
          </div>
        )}
        {session ? (
          <Solve
            key={session.id}
            questions={session.questions}
            mode={session.mode}
            savedQuestionIds={data.savedQuestionIds}
            notes={data.notes}
            onAttempt={store.addAttempt}
            onReason={store.setErrorReason}
            onToggleSaved={store.toggleSaved}
            onNote={store.setNote}
            onRedo={(questions) => start(questions, 'study')}
            onExit={() => {
              setScreen(session.returnTo);
              setSession(null);
            }}
          />
        ) : (
          renderScreen()
        )}
      </main>
    </div>
  );

  function renderScreen() {
    switch (screen) {
      case 'bank':
        return (
          <Bank
            questions={data.questions}
            attempts={data.attempts}
            onStart={start}
          />
        );
      case 'notebook':
        return (
          <Notebook
            questions={data.questions}
            attempts={data.attempts}
            savedQuestionIds={data.savedQuestionIds}
            notes={data.notes}
            onNote={store.setNote}
            onToggleSaved={store.toggleSaved}
            onSolve={(questions) => start(questions.filter(isAnswerable))}
          />
        );
      case 'performance':
        return (
          <Performance
            attempts={data.attempts}
            questions={data.questions}
            dueCount={dueQuestions.length}
          />
        );
      case 'authoring':
        return <Authoring data={data} onReplace={store.replaceAll} />;
      default:
        return (
          <Home
            name={name ?? ''}
            attempts={data.attempts}
            dailyGoal={data.dailyGoal}
            dueCount={dueQuestions.length}
            unansweredCount={quickQuestions().length}
            now={now}
            onGoal={store.setDailyGoal}
            onReview={() => start(dueQuestions)}
            onQuickStart={() => start(quickQuestions())}
            onOpenBank={() => setScreen('bank')}
          />
        );
    }
  }
}
