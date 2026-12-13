import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
  /** Conteúdo à direita do título, como um botão secundário. */
  aside?: ReactNode;
  className?: string;
}

/**
 * Agrupa conteúdo relacionado em um cartão reutilizável.
 */
export function Card({ children, title, aside, className }: CardProps) {
  return (
    <section className={`card${className ? ` ${className}` : ''}`}>
      {(title || aside) && (
        <header className="card-header">
          {title && <h2>{title}</h2>}
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}
