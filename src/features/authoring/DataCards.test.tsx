import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AppData } from '../../domain/package/backup';
import type { Question } from '../../domain/question/Question';
import { sampleQuestions } from '../../app/sampleQuestions';
import { DataCards } from './DataCards';

const EMPTY: AppData = {
  questions: [],
  attempts: [],
  savedQuestionIds: [],
  notes: {},
  dailyGoal: 20,
};

function jsonFile(name: string, questions: readonly Question[]): File {
  return new File([JSON.stringify(questions)], name, {
    type: 'application/json',
  });
}

function renderCards() {
  const onReplace = vi.fn();
  render(
    <DataCards data={EMPTY} onReplace={onReplace} onBackupDone={vi.fn()} />,
  );
  const input = screen.getByLabelText('Importar planilha ou pacote', {
    selector: 'input',
  });
  return { onReplace, input };
}

describe('DataCards', () => {
  it('importa vários arquivos JSON de uma vez', async () => {
    const { onReplace, input } = renderCards();
    fireEvent.change(input, {
      target: {
        files: [
          jsonFile('cap1.json', sampleQuestions.slice(0, 1)),
          jsonFile('cap2.json', sampleQuestions.slice(1, 3)),
        ],
      },
    });
    expect(
      await screen.findByText('3 questões importadas de 2 arquivos.'),
    ).toBeVisible();
    expect(onReplace.mock.calls[0]?.[0].questions).toHaveLength(3);
  });

  it('não importa nada e aponta o arquivo quando um deles é inválido', async () => {
    const { onReplace, input } = renderCards();
    fireEvent.change(input, {
      target: {
        files: [
          jsonFile('ok.json', sampleQuestions.slice(0, 1)),
          new File(['{quebrado'], 'ruim.json'),
        ],
      },
    });
    expect(await screen.findByText(/^ruim\.json:/)).toBeVisible();
    expect(onReplace).not.toHaveBeenCalled();
  });

  it('recusa ids repetidos entre arquivos', async () => {
    const { onReplace, input } = renderCards();
    const question = sampleQuestions.slice(0, 1);
    fireEvent.change(input, {
      target: {
        files: [jsonFile('a.json', question), jsonFile('b.json', question)],
      },
    });
    expect(await screen.findByText(/Importação cancelada/)).toBeVisible();
    expect(onReplace).not.toHaveBeenCalled();
  });
});
