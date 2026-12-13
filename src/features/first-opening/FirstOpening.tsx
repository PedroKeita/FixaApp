import { useState, type FormEvent } from 'react';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';

interface FirstOpeningProps {
  /** `tryNow` abre direto uma sessão curta com questões de exemplo. */
  onStart: (name: string, tryNow: boolean) => void;
}

export function FirstOpening({ onStart }: FirstOpeningProps) {
  const t = messages.opening;
  const [name, setName] = useState('');
  const finalName = name.trim() || 'Estudante';

  function submit(event: FormEvent) {
    event.preventDefault();
    onStart(finalName, true);
  }

  return (
    <main className="opening">
      <form className="opening-panel" onSubmit={submit}>
        <p className="brand">
          Fixa<span>App</span>
        </p>
        <h1>{t.title}</h1>
        <p className="opening-subtitle">{t.subtitle}</p>
        <label htmlFor="student-name">{t.nameLabel}</label>
        <input
          id="student-name"
          value={name}
          autoComplete="given-name"
          placeholder={t.namePlaceholder}
          onChange={(event) => setName(event.target.value)}
        />
        <Button type="submit">{t.tryNow}</Button>
        <Button variant="text" onClick={() => onStart(finalName, false)}>
          {t.skip}
        </Button>
        <aside className="iphone-tip">
          <strong>{t.iphoneTitle}</strong>
          <p>{t.iphoneText}</p>
        </aside>
      </form>
    </main>
  );
}
