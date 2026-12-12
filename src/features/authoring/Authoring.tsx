import { useRef, useState, type ChangeEvent } from 'react';
import type { Attempt } from '../../domain/attempt/Attempt';
import { createBackup, parseBackup } from '../../domain/package/backup';
import { parsePackage } from '../../domain/package/parsePackage';
import { parseSpreadsheet } from '../../domain/package/parseSpreadsheet';
import type { Question } from '../../domain/question/Question';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface AuthoringProps {
  questions: readonly Question[];
  attempts: readonly Attempt[];
  savedQuestionIds: readonly string[];
  onImport: (questions: readonly Question[]) => void;
  onRestore: (
    questions: readonly Question[],
    attempts: readonly Attempt[],
    savedQuestionIds: readonly string[],
  ) => void;
}

function downloadFile(content: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function Authoring({
  questions,
  attempts,
  savedQuestionIds,
  onImport,
  onRestore,
}: AuthoringProps) {
  const [status, setStatus] = useState('');
  const [statement, setStatement] = useState('');
  const [subject, setSubject] = useState('');
  const [choiceA, setChoiceA] = useState('');
  const [choiceB, setChoiceB] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function saveQuestion() {
    if (
      !statement.trim() ||
      !subject.trim() ||
      !choiceA.trim() ||
      !choiceB.trim()
    ) {
      setStatus('Preencha enunciado, disciplina e duas alternativas.');
      return;
    }
    const question: Question = {
      id: `personal-${crypto.randomUUID()}`,
      statement: statement.trim(),
      image: null,
      choices: [
        { id: 'a', text: choiceA.trim() },
        { id: 'b', text: choiceB.trim() },
      ],
      correctChoiceId: null,
      explanation: '',
      reference: '',
      cycle: '1',
      subject: subject.trim(),
      topic: '',
      source: 'Pessoal',
      year: null,
      difficulty: 'medium',
      status: 'draft',
      origin: 'personal',
    };
    onImport([...questions, question]);
    setStatement('');
    setSubject('');
    setChoiceA('');
    setChoiceB('');
    setStatus('Questão pessoal salva como rascunho.');
  }

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const content = await file.text();
      const imported = file.name.toLowerCase().endsWith('.csv')
        ? parseSpreadsheet(content)
        : parsePackage(content);
      onImport([...questions, ...imported]);
      setStatus(`${imported.length} questões importadas.`);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : 'Importação inválida.',
      );
    }
  }

  async function restoreFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const backup = parseBackup(await file.text());
      onRestore(backup.questions, backup.attempts, backup.savedQuestionIds);
      setStatus('Backup restaurado.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Backup inválido.');
    }
  }

  return (
    <div className="page-grid">
      <Card title="Cadastro de questão">
        <div className="form-grid">
          <label>
            Enunciado
            <textarea
              value={statement}
              onChange={(event) => setStatement(event.target.value)}
            />
          </label>
          <label>
            Disciplina
            <input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            />
          </label>
          <label>
            Alternativa A
            <input
              value={choiceA}
              onChange={(event) => setChoiceA(event.target.value)}
            />
          </label>
          <label>
            Alternativa B
            <input
              value={choiceB}
              onChange={(event) => setChoiceB(event.target.value)}
            />
          </label>
        </div>
        <Button onClick={saveQuestion}>Salvar rascunho</Button>
      </Card>

      <Card title="Planilha e pacote">
        <p>Importe arquivos CSV ou JSON de pacote.</p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.json,application/json,text/csv"
          onChange={importFile}
        />
      </Card>

      <Card title="Backup">
        <Button
          onClick={() =>
            downloadFile(
              createBackup(questions, attempts, savedQuestionIds),
              'fixaapp-backup.json',
            )
          }
        >
          Criar backup
        </Button>
        <label>
          Restaurar backup
          <input
            type="file"
            accept=".json,application/json"
            onChange={restoreFile}
          />
        </label>
      </Card>

      {status && <p role="status">{status}</p>}
    </div>
  );
}
