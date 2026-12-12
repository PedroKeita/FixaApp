import type { Question } from '../question/Question';
import { validateQuestion } from './validateQuestion';
import { PackageValidationError } from './ValidationError';

function parseCsvRows(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < content.length; index += 1) {
    const character = content[index] ?? '';
    if (character === '"') {
      if (quoted && content[index + 1] === '"') {
        value += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      row.push(value);
      value = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && content[index + 1] === '\n') {
        index += 1;
      }
      row.push(value);
      if (row.some((item) => item.trim() !== '')) {
        rows.push(row);
      }
      row = [];
      value = '';
    } else {
      value += character;
    }
  }

  if (quoted) {
    throw new PackageValidationError('A planilha contém aspas não fechadas.');
  }
  row.push(value);
  if (row.some((item) => item.trim() !== '')) {
    rows.push(row);
  }
  return rows;
}

/**
 * Converte uma planilha CSV para questões validadas.
 *
 * # Errors
 *
 * Retorna [`PackageValidationError`] quando cabeçalhos ou linhas são inválidos.
 */
export function parseSpreadsheet(content: string): Question[] {
  const rows = parseCsvRows(content);
  if (rows.length < 2) {
    throw new PackageValidationError(
      'A planilha precisa ter cabeçalho e linhas.',
    );
  }

  const headers = rows[0]?.map((header) => header.trim()) ?? [];
  return rows.slice(1).map((row, rowIndex) => {
    const data = Object.fromEntries(
      headers.map((header, index) => [header, row[index] ?? '']),
    );
    const year = data.year?.trim() === '' ? null : Number(data.year);
    try {
      return validateQuestion({
        id: data.id,
        statement: data.statement,
        image: data.image?.trim() === '' ? null : data.image,
        choices: [
          { id: 'a', text: data.choice_a },
          { id: 'b', text: data.choice_b },
          { id: 'c', text: data.choice_c },
          { id: 'd', text: data.choice_d },
        ].filter((choice) => choice.text?.trim()),
        correctChoiceId:
          data.correctChoiceId?.trim() === '' ? null : data.correctChoiceId,
        explanation: data.explanation,
        reference: data.reference,
        cycle: data.cycle,
        subject: data.subject,
        topic: data.topic,
        source: data.source,
        year,
        difficulty: data.difficulty,
        status: data.status,
        origin: data.origin,
      });
    } catch (error) {
      if (error instanceof PackageValidationError) {
        throw new PackageValidationError(
          `Linha ${rowIndex + 2}: ${error.issue}`,
        );
      }
      throw error;
    }
  });
}
