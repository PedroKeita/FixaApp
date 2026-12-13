import type { SessionMode } from '../../domain/attempt/Attempt';
import type {
  ProgressFilter,
  SessionOptions,
  SessionOrder,
} from '../../domain/question/session';
import { messages } from '../../shared/i18n/messages';
import { Segmented } from '../../shared/ui/Segmented';

const LIMITS = [10, 20, 40, 0];

interface SessionSettingsProps {
  mode: SessionMode;
  options: SessionOptions;
  onMode: (mode: SessionMode) => void;
  onOptions: (options: SessionOptions) => void;
}

/** Escolhas de como a sessão vai rodar: modo, situação, ordem e quantidade. */
export function SessionSettings({
  mode,
  options,
  onMode,
  onOptions,
}: SessionSettingsProps) {
  const t = messages.bank;
  return (
    <div className="session-settings">
      <Segmented<SessionMode>
        label={t.mode}
        name="mode"
        value={mode}
        onChange={onMode}
        options={[
          { value: 'study', label: t.modeStudy, hint: t.modeStudyHint },
          { value: 'exam', label: t.modeExam, hint: t.modeExamHint },
        ]}
      />
      <Segmented<ProgressFilter>
        label={t.progress}
        name="progress"
        value={options.progress}
        onChange={(progress) => onOptions({ ...options, progress })}
        options={[
          { value: 'all', label: t.progressAll },
          { value: 'unanswered', label: t.progressUnanswered },
          { value: 'wrong', label: t.progressWrong },
          { value: 'correct', label: t.progressCorrect },
        ]}
      />
      <Segmented<SessionOrder>
        label={t.order}
        name="order"
        value={options.order}
        onChange={(order) => onOptions({ ...options, order })}
        options={[
          { value: 'random', label: t.orderRandom },
          { value: 'original', label: t.orderOriginal },
        ]}
      />
      <Segmented<string>
        label={t.limit}
        name="limit"
        value={String(options.limit)}
        onChange={(limit) => onOptions({ ...options, limit: Number(limit) })}
        options={LIMITS.map((limit) => ({
          value: String(limit),
          label: limit === 0 ? t.limitAll : String(limit),
        }))}
      />
    </div>
  );
}
