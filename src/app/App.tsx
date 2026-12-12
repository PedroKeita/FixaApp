import { useState } from 'react';
import type { Attempt } from '../domain/attempt/Attempt';
import type { Question } from '../domain/question/Question';
import { errorQuestionIds } from '../domain/stats/accuracy';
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
  const [savedQuestionIds, setSavedQuestionIds] = useState<readonly string[]>(
    () => {
      const saved = window.localStorage.getItem('fixaapp-saved-questions');
      if (!saved) {
        return [];
      }
      try {
        return JSON.parse(saved) as string[];
      } catch {
        return [];
      }
    },
  );

  function saveQuestion(questionId: string) {
    setSavedQuestionIds((current) => {
      if (current.includes(questionId)) {
        return current;
      }
      const next = [...current, questionId];
      window.localStorage.setItem(
        'fixaapp-saved-questions',
        JSON.stringify(next),
      );
      return next;
    });
  }

  function openErrorNotebook() {
    const ids = errorQuestionIds(attempts);
    const errors = questions.filter((question) => ids.includes(question.id));
    setActiveQuestions(errors);
    setScreen('solve');
  }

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
    nextSavedQuestionIds: readonly string[],
  ) {
    updateQuestions(nextQuestions);
    setAttempts([...nextAttempts]);
    setSavedQuestionIds([...nextSavedQuestionIds]);
    window.localStorage.setItem(
      'fixaapp-attempts',
      JSON.stringify(nextAttempts),
    );
    window.localStorage.setItem(
      'fixaapp-saved-questions',
      JSON.stringify(nextSavedQuestionIds),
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
            savedQuestionIds={savedQuestionIds}
            onSaveQuestion={saveQuestion}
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
          <Review
            attempts={attempts}
            questions={questions}
            savedQuestionIds={savedQuestionIds}
            onSolveErrors={openErrorNotebook}
            onSolve={() => setScreen('solve')}
          />
        )}
        {screen === 'authoring' && (
          <Authoring
            questions={questions}
            attempts={attempts}
            savedQuestionIds={savedQuestionIds}
            onImport={updateQuestions}
            onRestore={restoreData}
          />
        )}
      </main>
    </div>
  );
}
