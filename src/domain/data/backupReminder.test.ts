import { describe, expect, it } from 'vitest';
import { backupStatus } from './backupReminder';

const now = new Date('2026-12-12T12:00:00.000Z');

describe('backupStatus', () => {
  it('não lembra sem progresso', () => {
    expect(backupStatus(null, 0, now)).toEqual({
      daysSince: null,
      isDue: false,
    });
  });

  it('lembra quando nunca houve backup', () => {
    expect(backupStatus(null, 3, now).isDue).toBe(true);
  });

  it('conta os dias e lembra a partir de uma semana', () => {
    expect(backupStatus('2026-12-10T12:00:00.000Z', 3, now)).toEqual({
      daysSince: 2,
      isDue: false,
    });
    expect(backupStatus('2026-12-05T12:00:00.000Z', 3, now).isDue).toBe(true);
  });

  it('trata data inválida como nunca feito', () => {
    expect(backupStatus('x', 1, now).daysSince).toBeNull();
  });
});
