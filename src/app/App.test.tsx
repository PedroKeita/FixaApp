import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renderiza a primeira abertura', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: 'Bem-vindo ao FixaApp' }),
    ).toBeVisible();
  });

  it('permite iniciar e navegar até a banca', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Como você quer ser chamado?'), {
      target: { value: 'Ana' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Começar a estudar' }));
    const navigation = screen.getByRole('navigation', {
      name: 'Navegação principal',
    });
    fireEvent.click(within(navigation).getByRole('button', { name: 'Banca' }));
    expect(
      screen.getByRole('heading', { name: 'Banca de questões' }),
    ).toBeVisible();
  });

  it('permite responder uma questão', () => {
    window.localStorage.setItem('fixaapp-name', 'Ana');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    const choice = screen.getByText('Astrócito').closest('[role="button"]');
    expect(choice).not.toBeNull();
    fireEvent.click(choice as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: 'Responder' }));
    expect(screen.getByText('Correto')).toBeVisible();
  });

  it('permite cadastrar uma questão pessoal como rascunho', () => {
    window.localStorage.setItem('fixaapp-name', 'Ana');
    render(<App />);
    const navigation = screen.getByRole('navigation', {
      name: 'Navegação principal',
    });
    fireEvent.click(
      within(navigation).getByRole('button', { name: 'Cadastro' }),
    );
    fireEvent.change(screen.getByLabelText('Enunciado'), {
      target: { value: 'Questão pessoal' },
    });
    fireEvent.change(screen.getByLabelText('Disciplina'), {
      target: { value: 'Anatomia' },
    });
    fireEvent.change(screen.getByLabelText('Alternativa A'), {
      target: { value: 'A' },
    });
    fireEvent.change(screen.getByLabelText('Alternativa B'), {
      target: { value: 'B' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar rascunho' }));
    expect(
      screen.getByText('Questão pessoal salva como rascunho.'),
    ).toBeVisible();
  });
});
