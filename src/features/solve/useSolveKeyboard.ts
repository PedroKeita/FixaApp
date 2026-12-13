import { useEffect, useRef } from 'react';
import {
  confidences,
  errorReasons,
  type Confidence,
  type ErrorReason,
} from '../../domain/attempt/Attempt';

export interface SolveKeyHandlers {
  answered: boolean;
  choiceCount: number;
  onSelectIndex: (index: number) => void;
  onConfidence: (confidence: Confidence) => void;
  onReason: (reason: ErrorReason) => void;
  onNext: () => void;
  onToggleSave: () => void;
}

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) &&
    !(target instanceof HTMLInputElement && target.type === 'radio')
  );
}

function handleKey(key: string, handlers: SolveKeyHandlers): boolean {
  const lower = key.toLowerCase();
  if (lower === 's') {
    handlers.onToggleSave();
    return true;
  }
  const digit = Number(key) - 1;
  if (!handlers.answered) {
    const letter = lower.charCodeAt(0) - 97;
    if (lower.length === 1 && letter >= 0 && letter < handlers.choiceCount) {
      handlers.onSelectIndex(letter);
      return true;
    }
    const confidence = confidences[digit];
    if (confidence) {
      handlers.onConfidence(confidence);
      return true;
    }
    return false;
  }
  if (key === 'Enter' || key === 'ArrowRight') {
    handlers.onNext();
    return true;
  }
  const reason = errorReasons[digit];
  if (reason) {
    handlers.onReason(reason);
    return true;
  }
  return false;
}

/** Atalhos de teclado da resolução; ignorados enquanto o aluno digita. */
export function useSolveKeyboard(handlers: SolveKeyHandlers): void {
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        isTyping(event.target)
      ) {
        return;
      }
      if (handleKey(event.key, latest.current)) {
        event.preventDefault();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
