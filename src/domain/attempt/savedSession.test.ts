import { describe, expect, it } from 'vitest';
import { parseSavedSession } from './savedSession';

const valid = {
  questionIds: ['a', 'b'],
  mode: 'study',
  index: 1,
  attemptIds: ['t1'],
};

describe('parseSavedSession', () => {
  it('aceita sessão válida', () => {
    expect(parseSavedSession(valid)).toEqual(valid);
  });

  it('descarta sessão concluída ou corrompida', () => {
    expect(parseSavedSession({ ...valid, index: 2 })).toBeNull();
    expect(parseSavedSession({ ...valid, mode: 'x' })).toBeNull();
    expect(parseSavedSession({ ...valid, questionIds: [1] })).toBeNull();
    expect(parseSavedSession(null)).toBeNull();
  });
});
