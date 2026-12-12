import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'text';
}

/**
 * Renderiza o botão reutilizável da interface.
 */
export function Button({
  children,
  variant = 'primary',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`button button-${variant}${className ? ` ${className}` : ''}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}
