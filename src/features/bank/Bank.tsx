import { useState } from 'react';
import { messages } from '../../shared/i18n/messages';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';

interface BankProps {
  onStart: () => void;
}

export function Bank({ onStart }: BankProps) {
  const [cycle, setCycle] = useState('');
  const [subject, setSubject] = useState('');

  return (
    <div className="bank-layout">
      <Card title={messages.bank.title}>
        <div className="filter-grid">
          <label>
            {messages.bank.cycle}
            <select
              value={cycle}
              onChange={(event) => setCycle(event.target.value)}
            >
              <option value="">Todos</option>
              <option value="1">Ciclo 1</option>
              <option value="2">Ciclo 2</option>
            </select>
          </label>
          <label>
            {messages.bank.subject}
            <select
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
            >
              <option value="">Todos</option>
              <option>Anatomia</option>
              <option>Fisiologia</option>
            </select>
          </label>
          {['topic', 'source', 'difficulty', 'status'].map((field) => (
            <label key={field}>
              {
                messages.bank[
                  field as 'topic' | 'source' | 'difficulty' | 'status'
                ]
              }
              <select>
                <option>{messages.bank.all}</option>
              </select>
            </label>
          ))}
        </div>
      </Card>
      <Card>
        <p aria-live="polite">{messages.bank.result}</p>
        <Button onClick={onStart}>{messages.bank.start}</Button>
      </Card>
    </div>
  );
}
