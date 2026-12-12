import { describe, expect, it } from 'vitest';
import { parseSpreadsheet } from './parseSpreadsheet';

describe('parseSpreadsheet', () => {
  it('importa uma planilha CSV válida', () => {
    const csv = [
      'id,statement,choice_a,choice_b,correctChoiceId,explanation,reference,cycle,subject,topic,source,year,difficulty,status,origin',
      'q1,"Qual é A?",A,B,a,Explicação,Referência,1,Anatomia,Cabeça,Fonte,,easy,published,personal',
    ].join('\n');
    expect(parseSpreadsheet(csv)).toHaveLength(1);
  });

  it('rejeita planilha sem linhas', () => {
    expect(() => parseSpreadsheet('id,statement')).toThrow(
      'cabeçalho e linhas',
    );
  });
});
