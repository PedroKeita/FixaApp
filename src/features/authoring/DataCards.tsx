import { useState, type ChangeEvent } from 'react';
import {
  createBackup,
  parseBackup,
  type AppData,
} from '../../domain/package/backup';
import { duplicateIds, mergeData } from '../../domain/data/mergeData';
import { parsePackage } from '../../domain/package/parsePackage';
import { parseSpreadsheet } from '../../domain/package/parseSpreadsheet';
import { localDayKey } from '../../domain/goals/dailyGoal';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { downloadText } from '../../shared/download';
import { decodeText } from '../../domain/package/decodeText';
import type { Question } from '../../domain/question/Question';

interface DataCardsProps {
  data: AppData;
  onReplace: (data: AppData) => void;
  onBackupDone: () => void;
}

async function readFile(
  event: ChangeEvent<HTMLInputElement>,
): Promise<File | null> {
  const file = event.target.files?.[0] ?? null;
  event.target.value = '';
  return file;
}

/** Lê um CSV ou JSON; o erro diz qual arquivo falhou. */
async function parseImportFile(file: File): Promise<Question[]> {
  try {
    const content = decodeText(await file.arrayBuffer());
    return file.name.toLowerCase().endsWith('.csv')
      ? parseSpreadsheet(content)
      : parsePackage(content);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'inválido';
    throw new Error(`${file.name}: ${reason}`, { cause: error });
  }
}

/** Importação de pacotes e backup (baixar, juntar ou substituir). */
export function DataCards({ data, onReplace, onBackupDone }: DataCardsProps) {
  const t = messages.authoring;
  const [status, setStatus] = useState('');

  async function run(
    event: ChangeEvent<HTMLInputElement>,
    action: (file: File) => Promise<string>,
  ) {
    const file = await readFile(event);
    if (!file) {
      return;
    }
    try {
      setStatus(await action(file));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Arquivo inválido.');
    }
  }

  async function importPackages(
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    if (files.length === 0) {
      return;
    }
    try {
      const batches = await Promise.all(files.map(parseImportFile));
      const imported = batches.flat();
      const duplicates = duplicateIds(data.questions, imported);
      if (duplicates.length) {
        setStatus(t.duplicates(duplicates.slice(0, 5).join(', ')));
        return;
      }
      onReplace({ ...data, questions: [...data.questions, ...imported] });
      setStatus(t.imported(imported.length, files.length));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Arquivo inválido.');
    }
  }

  async function merge(file: File): Promise<string> {
    const result = mergeData(data, parseBackup(await file.text()));
    onReplace(result.data);
    return t.merged(
      result.addedQuestions,
      result.addedAttempts,
      result.conflicts,
    );
  }

  async function replace(file: File): Promise<string> {
    const backup = parseBackup(await file.text());
    if (
      !window.confirm(
        t.confirmReplace(backup.questions.length, backup.attempts.length),
      )
    ) {
      return '';
    }
    onReplace({
      questions: backup.questions,
      attempts: backup.attempts,
      savedQuestionIds: backup.savedQuestionIds,
      notes: backup.notes,
      dailyGoal: backup.dailyGoal,
    });
    return t.restored;
  }

  return (
    <>
      <Card title={t.importTitle}>
        <p>{t.importText}</p>
        <label className="file-button">
          {t.importTitle}
          <input
            type="file"
            accept=".csv,.json,application/json,text/csv"
            multiple
            onChange={(e) => void importPackages(e)}
          />
        </label>
      </Card>
      <Card title={t.backupTitle}>
        <p>{t.backupText}</p>
        <div className="actions">
          <Button
            onClick={() => {
              downloadText(
                createBackup(data),
                `fixaapp-backup-${localDayKey(new Date())}.json`,
              );
              onBackupDone();
            }}
          >
            {t.createBackup}
          </Button>
          <label className="file-button is-secondary">
            {t.mergeBackup}
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => run(e, merge)}
            />
          </label>
          <label className="file-button is-text">
            {t.replaceBackup}
            <input
              type="file"
              accept=".json,application/json"
              onChange={(e) => run(e, replace)}
            />
          </label>
        </div>
      </Card>
      {status && (
        <p className="status-line" role="status">
          {status}
        </p>
      )}
    </>
  );
}
