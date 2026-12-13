import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../storage/appDataRepository';
import { createMemoryStore } from '../storage/local/localKeyValue';
import type { KeyValueStore } from '../storage/ports/KeyValueStore';
import { App } from './App';
import { sampleQuestions } from './sampleQuestions';

let store: KeyValueStore;

function nav() {
  return within(
    screen.getByRole('navigation', { name: 'Navegação principal' }),
  );
}

async function open(initial: Record<string, string> = {}) {
  store = createMemoryStore(initial);
  render(
    <App
      openStore={async () => ({ store, warnings: [] })}
      startScreen="home"
      defaultQuestions={sampleQuestions}
    />,
  );
}

async function openAsAna(initial: Record<string, string> = {}) {
  await open({ [STORAGE_KEYS.name]: '"Ana"', ...initial });
  await screen.findByRole('heading', { name: 'Olá, Ana' });
}

async function stored(key: string): Promise<unknown> {
  const raw = (await store.getMany([key]))[key];
  return raw === undefined ? undefined : JSON.parse(raw);
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole('button', { name }));
}

async function startBankInOrder(mode?: 'Prova') {
  fireEvent.click(nav().getByRole('button', { name: 'Banca' }));
  if (mode) {
    fireEvent.click(screen.getByRole('radio', { name: mode }));
  }
  fireEvent.click(screen.getByRole('radio', { name: 'Original' }));
  click('Resolver questões');
}

describe('App', () => {
  beforeEach(() => vi.restoreAllMocks());

  it('primeira abertura leva direto a 3 questões de exemplo', async () => {
    await open();
    await screen.findByRole('heading', { name: 'Bem-vindo ao FixaApp' });
    fireEvent.change(screen.getByLabelText('Como você quer ser chamado?'), {
      target: { value: 'Ana' },
    });
    click('Resolver 3 questões de exemplo');
    expect(screen.getByText('Questão 1 de 3')).toBeVisible();
    await waitFor(async () =>
      expect(await stored(STORAGE_KEYS.name)).toBe('Ana'),
    );
  });

  it('mostra metas reais no início e navega até a banca', async () => {
    await openAsAna();
    expect(screen.getByText('0 de 20 questões')).toBeVisible();
    fireEvent.click(nav().getByRole('button', { name: 'Banca' }));
    expect(
      screen.getByRole('heading', { name: 'Banca de questões' }),
    ).toBeVisible();
  });

  it('responde com confiança, motivo do erro e anotação, e grava tudo', async () => {
    await openAsAna();
    await startBankInOrder();
    fireEvent.click(screen.getByRole('radio', { name: /Micróglia/ }));
    click(/Certeza/);
    expect(screen.getByText('Incorreto')).toBeVisible();
    expect(screen.getByText(/Você tinha certeza e errou/)).toBeVisible();
    click(/Confundi conceitos/);
    fireEvent.change(screen.getByLabelText('Minha anotação'), {
      target: { value: 'Astrócito forma a barreira' },
    });
    await waitFor(async () => {
      const [attempt] = (await stored(STORAGE_KEYS.attempts)) as {
        errorReason: string;
      }[];
      expect(attempt?.errorReason).toBe('confusion');
    });
    expect(await stored(STORAGE_KEYS.notes)).toEqual({
      'neuro-barreira': 'Astrócito forma a barreira',
    });
  });

  it('modo prova só mostra correção no resultado', async () => {
    await openAsAna();
    await startBankInOrder('Prova');
    fireEvent.click(screen.getByRole('radio', { name: /Astrócito/ }));
    click(/Certeza/);
    expect(screen.queryByText('Correto')).toBeNull();
    expect(screen.getByText(/Questão 2 de/)).toBeVisible();
    click(/Encerrar sessão/);
    expect(screen.getByText('1 de 1 corretas')).toBeVisible();
  });

  it('atalhos de teclado escolhem e respondem', async () => {
    await openAsAna();
    click('Começar 10 novas');
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: '2' });
    expect(screen.getByRole('status')).toBeVisible();
  });

  it('retoma a sessão interrompida de onde parou', async () => {
    await openAsAna();
    await startBankInOrder();
    fireEvent.click(screen.getByRole('radio', { name: /Astrócito/ }));
    click(/Certeza/);
    await waitFor(async () =>
      expect(await stored(STORAGE_KEYS.session)).toMatchObject({ index: 1 }),
    );
    const snapshot = await store.getMany(Object.values(STORAGE_KEYS));
    document.body.innerHTML = '';
    await open(
      Object.fromEntries(
        Object.entries(snapshot).filter((e): e is [string, string] => !!e[1]),
      ),
    );
    await screen.findByText('Sessão em andamento');
    click('Continuar de onde parei');
    expect(screen.getByText(/Questão 2 de/)).toBeVisible();
    click(/Encerrar sessão/);
    expect(screen.getByText('1 de 1 corretas')).toBeVisible();
  });

  it('lembra de fazer backup e registra quando foi feito', async () => {
    const download = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    await openAsAna({
      [STORAGE_KEYS.attempts]: JSON.stringify([
        {
          questionId: 'q',
          choiceId: 'a',
          isCorrect: true,
          struckChoiceIds: [],
          answeredAt: '2026-01-01',
        },
      ]),
    });
    expect(screen.getByText('Você ainda não fez nenhum backup.')).toBeVisible();
    click('Fazer backup agora');
    expect(download).toHaveBeenCalled();
    expect(screen.queryByText('Você ainda não fez nenhum backup.')).toBeNull();
    await waitFor(async () =>
      expect(await stored(STORAGE_KEYS.lastBackupAt)).toBeTypeOf('string'),
    );
  });

  it('cadastra, edita e exclui questão pessoal', async () => {
    await openAsAna();
    fireEvent.click(nav().getByRole('button', { name: 'Cadastro' }));
    fireEvent.change(screen.getByLabelText('Enunciado'), {
      target: { value: 'Questão pessoal' },
    });
    fireEvent.change(screen.getByLabelText('Disciplina'), {
      target: { value: 'Anatomia' },
    });
    fireEvent.change(screen.getByLabelText('Alternativa A'), {
      target: { value: 'Um' },
    });
    fireEvent.change(screen.getByLabelText('Alternativa B'), {
      target: { value: 'Dois' },
    });
    click('Salvar questão');
    expect(screen.getByText(/Questão salva como rascunho/)).toBeVisible();

    fireEvent.change(
      screen.getByPlaceholderText('Buscar por enunciado ou disciplina'),
      {
        target: { value: 'pessoal' },
      },
    );
    click('Editar');
    expect(
      screen.getByRole('heading', { name: 'Editar questão' }),
    ).toBeVisible();
    fireEvent.click(screen.getByLabelText('Marcar B como correta'));
    click('Salvar questão');
    await waitFor(async () => {
      const questions = (await stored(STORAGE_KEYS.questions)) as {
        correctChoiceId: string;
        status: string;
      }[];
      expect(questions.at(-1)).toMatchObject({
        correctChoiceId: 'b',
        status: 'published',
      });
    });

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    click('Excluir');
    expect(screen.getByText('Nenhuma questão encontrada.')).toBeVisible();
  });

  it('avisa quando dados salvos estão corrompidos', async () => {
    await openAsAna({ [STORAGE_KEYS.attempts]: '{quebrado' });
    expect(screen.getByRole('alert')).toHaveTextContent('dados ilegíveis');
  });

  it('mostra carregamento enquanto abre o armazenamento', () => {
    render(<App openStore={() => new Promise(() => undefined)} />);
    expect(screen.getByText('Carregando seus dados…')).toBeVisible();
  });
});
