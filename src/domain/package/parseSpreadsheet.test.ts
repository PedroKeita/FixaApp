import { describe, expect, it } from 'vitest';
import { decodeText } from './decodeText';
import { detectDelimiter, parseSpreadsheet } from './parseSpreadsheet';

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

describe('planilhas do Excel em português', () => {
  const header =
    'id;statement;choice_a;choice_b;choice_e;correctChoiceId;explanation;reference;cycle;subject;topic;source;year;difficulty;status;origin';

  it('aceita ponto e vírgula, BOM e alternativa E', () => {
    const csv = `\uFEFF${header}\r\nq1;"Dose, em mg?";1;2;5;e;;;1;Farmaco;;Fonte; 2026 ;easy;published;personal`;
    const [question] = parseSpreadsheet(csv);
    expect(question?.statement).toBe('Dose, em mg?');
    expect(question?.choices.map((c) => c.id)).toEqual(['a', 'b', 'e']);
    expect(question?.year).toBe(2026);
  });

  it('detecta o separador pelo cabeçalho', () => {
    expect(detectDelimiter('a;b;c')).toBe(';');
    expect(detectDelimiter('a,b;c,d')).toBe(',');
    expect(detectDelimiter('"x;y",b')).toBe(',');
  });
});

describe('decodeText', () => {
  it('lê UTF-8 e cai para Windows-1252', () => {
    expect(decodeText(new TextEncoder().encode('Fisiologia ção'))).toBe(
      'Fisiologia ção',
    );
    expect(decodeText(new Uint8Array([0xe7, 0xe3, 0x6f]))).toBe('ção');
  });
});

describe('erros de planilha', () => {
  it('informa a linha com problema', () => {
    const csv =
      'id,statement,choice_a,correctChoiceId,cycle,subject,source,difficulty,status,origin\nq1,Q,A,,1,S,F,easy,published,personal';
    expect(() => parseSpreadsheet(csv)).toThrow('Linha 2');
  });

  it('rejeita aspas não fechadas', () => {
    expect(() => parseSpreadsheet('id,statement\n"q1,abc')).toThrow('aspas');
  });
});
