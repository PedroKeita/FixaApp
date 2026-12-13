import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Attempt } from '../../domain/attempt/Attempt';
import type { Question } from '../../domain/question/Question';
import { sampleQuestions } from '../../app/sampleQuestions';
import { Notebook } from './Notebook';
import { Performance } from './Performance';

const [question] = sampleQuestions as [Question, ...Question[]];
const wrong: Attempt = {
  id: 't1',
  questionId: question.id,
  choiceId: 'b',
  isCorrect: false,
  struckChoiceIds: [],
  answeredAt: '2026-12-01T10:00:00.000Z',
  confidence: 'sure',
  errorReason: 'misread',
};

function renderNotebook(
  overrides: Partial<Parameters<typeof Notebook>[0]> = {},
) {
  const props = {
    questions: sampleQuestions,
    attempts: [wrong],
    savedQuestionIds: [],
    notes: {},
    onNote: vi.fn(),
    onToggleSaved: vi.fn(),
    onSolve: vi.fn(),
    ...overrides,
  };
  render(<Notebook {...props} />);
  return props;
}

describe('Notebook', () => {
  it('lista erros com motivo e gabarito, e permite anotar', () => {
    const props = renderNotebook();
    expect(screen.getByText(question.statement)).toBeVisible();
    expect(screen.getByText('Li errado / desatenção')).toBeVisible();
    expect(screen.getByText('errou 1 vez')).toBeVisible();
    fireEvent.change(screen.getByLabelText('Minha anotação'), {
      target: { value: 'revisar' },
    });
    expect(props.onNote).toHaveBeenCalledWith(question.id, 'revisar');
    fireEvent.click(screen.getByRole('button', { name: 'Resolver todas' }));
    expect(props.onSolve).toHaveBeenCalledWith([question]);
  });

  it('exporta em PDF pela impressão do navegador', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    renderNotebook();
    fireEvent.click(screen.getByRole('button', { name: 'Exportar PDF' }));
    expect(print).toHaveBeenCalled();
  });

  it('mostra salvas e permite remover', () => {
    const props = renderNotebook({
      attempts: [],
      savedQuestionIds: [question.id],
    });
    fireEvent.click(screen.getByRole('radio', { name: 'Salvas (1)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remover' }));
    expect(props.onToggleSaved).toHaveBeenCalledWith(question.id);
  });

  it('mostra estado vazio', () => {
    renderNotebook({ attempts: [] });
    expect(screen.getByText(/Nenhum erro ainda/)).toBeVisible();
  });
});

describe('Performance', () => {
  it('mostra disciplina, motivos e calibração', () => {
    render(
      <Performance
        attempts={[wrong]}
        questions={sampleQuestions}
        dueCount={1}
      />,
    );
    expect(screen.getByText(question.subject)).toBeVisible();
    expect(screen.getAllByText('Li errado / desatenção')[0]).toBeVisible();
    expect(screen.getByText('Certeza')).toBeVisible();
  });

  it('mostra orientações sem dados', () => {
    render(<Performance attempts={[]} questions={[]} dueCount={0} />);
    expect(screen.getByText(/Informe o motivo dos erros/)).toBeVisible();
  });
});
