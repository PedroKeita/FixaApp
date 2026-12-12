import { useState } from 'react';
import type { Attempt } from '../domain/attempt/Attempt';
import type { Question } from '../domain/question/Question';
import { Bank } from '../features/bank/Bank';
import { FirstOpening } from '../features/first-opening/FirstOpening';
import { Home } from '../features/home/Home';
import { Review } from '../features/review/Review';
import { Solve } from '../features/solve/Solve';
import { messages } from '../shared/i18n/messages';
import { Button } from '../shared/ui/Button';
import { sampleQuestions } from './sampleQuestions';
import './styles.css';

type Screen = 'home' | 'bank' | 'solve' | 'review';

export function App() {
  const [started, setStarted] = useState(
    () => window.localStorage.getItem('fixaapp-name') !== null,
  );
  const [screen, setScreen] = useState<Screen>('home');
  const [activeQuestions, setActiveQuestions] =
    useState<readonly Question[]>(sampleQuestions);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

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
            questions={sampleQuestions}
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
              setAttempts((current) => [...current, attempt])
            }
            onFinish={() => setScreen('review')}
          />
        )}
        {screen === 'review' && (
          <Review attempts={attempts} onSolve={() => setScreen('solve')} />
        )}
      </main>
    </div>
  );
}
