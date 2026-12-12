import { useState } from 'react';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';

interface FirstOpeningProps {
  onStart: () => void;
}

export function FirstOpening({ onStart }: FirstOpeningProps) {
  const [name, setName] = useState('');
  const [imported, setImported] = useState(false);

  function start() {
    window.localStorage.setItem('fixaapp-name', name || 'Estudante');
    onStart();
  }

  return (
    <main className="opening">
      <section className="opening-panel">
        <p className="brand">FixaApp</p>
        <h1>{messages.opening.title}</h1>
        <label htmlFor="student-name">{messages.opening.nameLabel}</label>
        <input
          id="student-name"
          value={name}
          placeholder={messages.opening.namePlaceholder}
          onChange={(event) => setName(event.target.value)}
        />
        <label className="import-control">
          <input
            type="checkbox"
            checked={imported}
            onChange={(event) => setImported(event.target.checked)}
          />
          {messages.opening.importLabel}
        </label>
        {imported && <p role="status">Pacote fictício pronto para importar.</p>}
        <Button onClick={start}>{messages.opening.start}</Button>
        <aside className="iphone-tip">
          <strong>{messages.opening.iphoneTitle}</strong>
          <p>{messages.opening.iphoneText}</p>
        </aside>
      </section>
    </main>
  );
}
