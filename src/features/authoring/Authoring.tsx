import type { AppData } from '../../domain/package/backup';
import { messages } from '../../shared/i18n/messages';
import { DataCards } from './DataCards';
import { QuestionForm } from './QuestionForm';

interface AuthoringProps {
  data: AppData;
  onReplace: (data: AppData) => void;
}

/** Cadastro de questões pessoais, importação e backup. */
export function Authoring({ data, onReplace }: AuthoringProps) {
  return (
    <div className="authoring">
      <h1 className="page-title">{messages.navigation.authoring}</h1>
      <QuestionForm
        onSave={(question) =>
          onReplace({ ...data, questions: [...data.questions, question] })
        }
      />
      <div className="two-col">
        <DataCards data={data} onReplace={onReplace} />
      </div>
    </div>
  );
}
