import { useState } from 'react';
import type { Attempt } from '../domain/attempt/Attempt';
import type { Question } from '../domain/question/Question';
import { Bank } from '../features/bank/Bank';
import { Authoring } from '../features/authoring/Authoring';
import { FirstOpening } from '../features/first-opening/FirstOpening';
import { Home } from '../features/home/Home';
import { Review } from '../features/review/Review';
import { Solve } from '../features/solve/Solve';
import { messages } from '../shared/i18n/messages';
import { Button } from '../shared/ui/Button';
import { sampleQuestions } from './sampleQuestions';
import './styles.css';

type Screen = 'home' | 'bank' | 'solve' | 'review' | 'authoring';

export function App() {
  const [started, setStarted] = useState(
    () => window.localStorage.getItem('fixaapp-name') !== null,
  );
  const [screen, setScreen] = useState<Screen>('home');
  const [activeQuestions, setActiveQuestions] =
    useState<readonly Question[]>(sampleQuestions);
  const [attempts, setAttempts] = useState<Attempt[]>(() => {
    const saved = window.localStorage.getItem('fixaapp-attempts');
    if (!saved) {
      return [];
    }
    try {
      return JSON.parse(saved) as Attempt[];
    } catch {
      return [];
    }
  });
  const [questions, setQuestions] = useState<readonly Question[]>(() => {
    const saved = window.localStorage.getItem('fixaapp-questions');
    if (!saved) {
      return sampleQuestions;
    }
    try {
      return JSON.parse(saved) as readonly Question[];
    } catch {
      return sampleQuestions;
    }
  });

  function updateQuestions(nextQuestions: readonly Question[]) {
    setQuestions(nextQuestions);
    window.localStorage.setItem(
      'fixaapp-questions',
      JSON.stringify(nextQuestions),
    );
  }

  function restoreData(
    nextQuestions: readonly Question[],
    nextAttempts: readonly Attempt[],
  ) {
    updateQuestions(nextQuestions);
    setAttempts([...nextAttempts]);
    window.localStorage.setItem(
      'fixaapp-attempts',
      JSON.stringify(nextAttempts),
    );
  }

  if (!started) {
    return <FirstOpening onStart={() => setStarted(true)} />;
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <button
          className="brand-button"
          type="button"
          onClick={() => setScreen('home')}
        >
          FixaApp
        </button>
        <nav aria-label="Navegação principal">
          <Button variant="text" onClick={() => setScreen('home')}>
            {messages.navigation.home}
          </Button>
          <Button variant="text" onClick={() => setScreen('bank')}>
            {messages.navigation.bank}
          </Button>
          <Button variant="text" onClick={() => setScreen('review')}>
            {messages.navigation.review}
          </Button>
          <Button variant="text" onClick={() => setScreen('authoring')}>
            {messages.navigation.authoring}
          </Button>
        </nav>
      </header>

      <main className="app-main">
        {screen === 'home' && (
          <Home
            onContinue={() => setScreen('solve')}
            onOpenBank={() => setScreen('bank')}
            onOpenErrors={() => setScreen('review')}
          />
        )}
        {screen === 'bank' && (
          <Bank
            questions={questions}
            onStart={(questions) => {
              setActiveQuestions(questions);
              setScreen('solve');
            }}
          />
        )}
        {screen === 'solve' && (
          <Solve
            questions={activeQuestions}
            onAttempt={(attempt) =>
              setAttempts((current) => {
                const nextAttempts = [...current, attempt];
                window.localStorage.setItem(
                  'fixaapp-attempts',
                  JSON.stringify(nextAttempts),
                );
                return nextAttempts;
              })
            }
            onFinish={() => setScreen('review')}
          />
        )}
        {screen === 'review' && (
          <Review attempts={attempts} onSolve={() => setScreen('solve')} />
        )}
        {screen === 'authoring' && (
          <Authoring
            questions={questions}
            attempts={attempts}
            onImport={updateQuestions}
            onRestore={restoreData}
          />
        )}
      </main>
    </div>
  );
}
