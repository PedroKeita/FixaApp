import { useState } from 'react';
import type { AppData } from '../../domain/package/backup';
import type { Question } from '../../domain/question/Question';
import { messages } from '../../shared/i18n/messages';
import { DataCards } from './DataCards';
import { QuestionForm } from './QuestionForm';
import { QuestionList } from './QuestionList';

interface AuthoringProps {
  data: AppData;
  onSaveQuestion: (question: Question) => void;
  onDeleteQuestion: (questionId: string) => void;
  onReplace: (data: AppData) => void;
  onBackupDone: () => void;
}

/** Cadastro, edição e exclusão de questões, importação e backup. */
export function Authoring(props: AuthoringProps) {
  const [editing, setEditing] = useState<Question | null>(null);
  const [formKey, setFormKey] = useState(0);

  function remove(question: Question) {
    if (window.confirm(messages.authoring.confirmRemove(question.statement))) {
      props.onDeleteQuestion(question.id);
      if (editing?.id === question.id) {
        setEditing(null);
      }
    }
  }

  return (
    <div className="authoring">
      <h1 className="page-title">{messages.navigation.authoring}</h1>
      <QuestionForm
        key={editing?.id ?? `new-${formKey}`}
        initial={editing ?? undefined}
        onSave={(question) => {
          props.onSaveQuestion(question);
          if (editing) {
            setEditing(null);
            setFormKey((key) => key + 1);
          }
        }}
        onCancel={editing ? () => setEditing(null) : undefined}
      />
      <QuestionList
        questions={props.data.questions}
        onEdit={(question) => {
          setEditing(question);
          window.scrollTo?.({ top: 0, behavior: 'smooth' });
        }}
        onDelete={remove}
      />
      <div className="two-col">
        <DataCards
          data={props.data}
          onReplace={props.onReplace}
          onBackupDone={props.onBackupDone}
        />
      </div>
    </div>
  );
}
