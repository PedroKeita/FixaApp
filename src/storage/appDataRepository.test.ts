import { describe, expect, it } from 'vitest';
import {
  loadState,
  migrateOnce,
  saveData,
  saveLastBackup,
  saveName,
  saveSession,
  STORAGE_KEYS,
} from './appDataRepository';
import { createMemoryStore } from './local/localKeyValue';

describe('appDataRepository', () => {
  it('usa questões de exemplo quando não há nada salvo', async () => {
    const { state, problems } = await loadState(createMemoryStore(), []);
    expect(state.name).toBeNull();
    expect(state.data.dailyGoal).toBe(20);
    expect(state.session).toBeNull();
    expect(problems).toEqual([]);
  });

  it('descarta itens inválidos e avisa', async () => {
    const store = createMemoryStore({
      [STORAGE_KEYS.questions]: '[{"id":1}]',
      [STORAGE_KEYS.attempts]: '{quebrado',
    });
    const { state, problems } = await loadState(store, []);
    expect(state.data.questions).toEqual([]);
    expect(state.data.attempts).toEqual([]);
    expect(problems).toHaveLength(2);
  });

  it('lê nome antigo gravado sem JSON', async () => {
    const store = createMemoryStore({ [STORAGE_KEYS.name]: 'Ana' });
    expect((await loadState(store, [])).state.name).toBe('Ana');
  });

  it('grava e relê dados, nome, sessão e backup', async () => {
    const store = createMemoryStore();
    await saveData(store, { notes: { q1: 'nota' }, dailyGoal: 30 });
    await saveName(store, 'Bia');
    const session = {
      questionIds: ['a', 'b'],
      mode: 'exam',
      index: 1,
      attemptIds: ['t'],
    } as const;
    await saveSession(store, {
      ...session,
      questionIds: [...session.questionIds],
      attemptIds: ['t'],
    });
    await saveLastBackup(store, '2026-12-01T00:00:00.000Z');
    const { state } = await loadState(store, []);
    expect(state.data.notes).toEqual({ q1: 'nota' });
    expect(state.data.dailyGoal).toBe(30);
    expect(state.name).toBe('Bia');
    expect(state.session?.index).toBe(1);
    expect(state.lastBackupAt).toBe('2026-12-01T00:00:00.000Z');
    await saveSession(store, null);
    expect((await loadState(store, [])).state.session).toBeNull();
  });

  it('migra do localStorage uma única vez sem apagar a origem', async () => {
    const source = createMemoryStore({
      [STORAGE_KEYS.name]: 'Ana',
      [STORAGE_KEYS.dailyGoal]: '50',
    });
    const target = createMemoryStore();
    expect(await migrateOnce(target, source)).toBe(true);
    expect((await loadState(target, [])).state.data.dailyGoal).toBe(50);
    await source.setMany({ [STORAGE_KEYS.dailyGoal]: '10' });
    expect(await migrateOnce(target, source)).toBe(false);
    expect((await loadState(target, [])).state.data.dailyGoal).toBe(50);
    expect((await source.getMany([STORAGE_KEYS.name]))[STORAGE_KEYS.name]).toBe(
      'Ana',
    );
  });
});
