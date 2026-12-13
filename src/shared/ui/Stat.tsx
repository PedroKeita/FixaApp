import type { ReactNode } from 'react';

interface StatProps {
  label: string;
  value: ReactNode;
  tone?: 'default' | 'accent' | 'warning';
}

/** Número de destaque com rótulo, usado em painéis de indicadores. */
export function Stat({ label, value, tone = 'default' }: StatProps) {
  return (
    <div className={`stat stat-${tone}`}>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
    </div>
  );
}

interface ProgressBarProps {
  value: number;
  label: string;
  tone?: 'accent' | 'success' | 'danger';
}

/** Barra de progresso acessível; `value` vai de 0 a 100. */
export function ProgressBar({
  value,
  label,
  tone = 'accent',
}: ProgressBarProps) {
  const clamped = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div
      className={`progress-track progress-${tone}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <div className="progress-value" style={{ width: `${clamped}%` }} />
    </div>
  );
}
