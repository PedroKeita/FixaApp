import type { ChoiceId, Question } from '../../domain/question/Question';
import { choiceLetter, messages } from '../../shared/i18n/messages';

interface ChoiceListProps {
  question: Question;
  selected: ChoiceId | null;
  struck: readonly ChoiceId[];
  /** Depois de corrigida, a lista fica travada e mostra certo/errado. */
  revealed: boolean;
  onSelect: (choiceId: ChoiceId) => void;
  onToggleStrike: (choiceId: ChoiceId) => void;
}

function choiceState(
  question: Question,
  choiceId: ChoiceId,
  selected: ChoiceId | null,
  revealed: boolean,
): string {
  if (!revealed) {
    return selected === choiceId ? ' is-selected' : '';
  }
  if (choiceId === question.correctChoiceId) {
    return ' is-correct';
  }
  return selected === choiceId ? ' is-wrong' : ' is-muted';
}

/** Alternativas como rádios grandes, com botão de riscar ao lado. */
export function ChoiceList({
  question,
  selected,
  struck,
  revealed,
  onSelect,
  onToggleStrike,
}: ChoiceListProps) {
  return (
    <fieldset className="choices" disabled={revealed}>
      <legend className="visually-hidden">Alternativas</legend>
      {question.choices.map((choice, index) => {
        const isStruck = struck.includes(choice.id);
        const state = choiceState(question, choice.id, selected, revealed);
        return (
          <div
            key={choice.id}
            className={`choice${state}${isStruck ? ' is-struck' : ''}`}
          >
            <label className="choice-main">
              <input
                type="radio"
                name={`choice-${question.id}`}
                value={choice.id}
                checked={selected === choice.id}
                onChange={() => onSelect(choice.id)}
              />
              <span className="choice-letter" aria-hidden="true">
                {choiceLetter(index)}
              </span>
              <span className="choice-text">{choice.text}</span>
            </label>
            {!revealed && (
              <button
                className="strike-button"
                type="button"
                aria-pressed={isStruck}
                aria-label={
                  isStruck
                    ? messages.solve.unstrike(choice.text)
                    : messages.solve.strike(choice.text)
                }
                onClick={() => onToggleStrike(choice.id)}
              >
                <s aria-hidden="true">abc</s>
              </button>
            )}
          </div>
        );
      })}
    </fieldset>
  );
}
