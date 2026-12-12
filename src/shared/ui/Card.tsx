import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
}

/**
 * Agrupa conteúdo relacionado em um cartão reutilizável.
 */
export function Card({ children, title }: CardProps) {
  return (
    <section className="card">
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
