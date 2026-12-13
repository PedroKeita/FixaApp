import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

function nav() {
  return within(
    screen.getByRole('navigation', { name: 'Navegação principal' }),
  );
}

function startAsAna() {
  window.localStorage.setItem('fixaapp-name', 'Ana');
  render(<App />);
}

function answerAstrocyte(confidence: string) {
  fireEvent.click(screen.getByRole('radio', { name: /Astrócito/ }));
  fireEvent.click(screen.getByRole('button', { name: new RegExp(confidence) }));
}

describe('App', () => {
  beforeEach(() => window.localStorage.clear());

  it('primeira abertura leva direto a 3 questões de exemplo', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: 'Bem-vindo ao FixaApp' }),
    ).toBeVisible();
    fireEvent.change(screen.getByLabelText('Como você quer ser chamado?'), {
      target: { value: 'Ana' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Resolver 3 questões de exemplo' }),
    );
    expect(screen.getByText('Questão 1 de 3')).toBeVisible();
    expect(window.localStorage.getItem('fixaapp-name')).toBe('Ana');
  });

  it('mostra metas reais no início e navega até a banca', () => {
    startAsAna();
    expect(screen.getByRole('heading', { name: 'Olá, Ana' })).toBeVisible();
    expect(screen.getByText('0 de 20 questões')).toBeVisible();
    fireEvent.click(nav().getByRole('button', { name: 'Banca' }));
    expect(
      screen.getByRole('heading', { name: 'Banca de questões' }),
    ).toBeVisible();
  });

  it('responde com confiança, registra motivo do erro e salva anotação', () => {
    startAsAna();
    fireEvent.click(nav().getByRole('button', { name: 'Banca' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Original' }));
    fireEvent.click(screen.getByRole('button', { name: 'Resolver questões' }));
    fireEvent.click(screen.getByRole('radio', { name: /Micróglia/ }));
    fireEvent.click(screen.getByRole('button', { name: /Certeza/ }));
    expect(screen.getByText('Incorreto')).toBeVisible();
    expect(screen.getByText(/Você tinha certeza e errou/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Confundi conceitos/ }));
    fireEvent.change(screen.getByLabelText('Minha anotação'), {
      target: { value: 'Astrócito forma a barreira' },
    });
    const [attempt] = JSON.parse(
      window.localStorage.getItem('fixaapp-attempts') ?? '[]',
    );
    expect(attempt.confidence).toBe('sure');
    expect(attempt.errorReason).toBe('confusion');
    expect(window.localStorage.getItem('fixaapp-notes')).toContain(
      'Astrócito forma',
    );
  });

  it('modo prova só mostra correção no resultado', () => {
    startAsAna();
    fireEvent.click(nav().getByRole('button', { name: 'Banca' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Prova' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Original' }));
    fireEvent.click(screen.getByRole('button', { name: 'Resolver questões' }));
    answerAstrocyte('Certeza');
    expect(screen.queryByText('Correto')).toBeNull();
    expect(screen.getByText(/Questão 2 de/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Encerrar sessão/ }));
    expect(screen.getByText('1 de 1 corretas')).toBeVisible();
  });

  it('atalhos de teclado escolhem e respondem', () => {
    startAsAna();
    fireEvent.click(screen.getByRole('button', { name: 'Começar 10 novas' }));
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: '2' });
    expect(screen.getByRole('status')).toBeVisible();
  });

  it('erros aparecem no caderno e na revisão espaçada', () => {
    startAsAna();
    fireEvent.click(screen.getByRole('button', { name: 'Começar 10 novas' }));
    const first = screen.getAllByRole('radio')[0] as HTMLElement;
    fireEvent.click(first);
    fireEvent.click(screen.getByRole('button', { name: /Chute/ }));
    fireEvent.click(screen.getByRole('button', { name: /Encerrar sessão/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));
    fireEvent.click(nav().getByRole('button', { name: /Desempenho/ }));
    expect(screen.getByText('Confiança × acerto')).toBeVisible();
  });

  it('cadastra questão pessoal com gabarito', () => {
    startAsAna();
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
    fireEvent.click(screen.getByLabelText('Marcar B como correta'));
    fireEvent.click(screen.getByRole('button', { name: 'Salvar questão' }));
    expect(
      screen.getByText('Questão salva e pronta para resolver.'),
    ).toBeVisible();
    const saved = JSON.parse(
      window.localStorage.getItem('fixaapp-questions') ?? '[]',
    );
    expect(saved.at(-1).correctChoiceId).toBe('b');
  });

  it('avisa quando dados salvos estão corrompidos', () => {
    window.localStorage.setItem('fixaapp-attempts', '{quebrado');
    startAsAna();
    expect(screen.getByRole('alert')).toHaveTextContent('corrompidos');
  });
});
