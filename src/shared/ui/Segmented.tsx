interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

interface SegmentedProps<T extends string> {
  label: string;
  name: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
}

/**
 * Grupo de opções exclusivas exibido como botões lado a lado. Usa rádios
 * nativos para manter teclado e leitor de tela funcionando.
 */
export function Segmented<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  const hint = options.find((option) => option.value === value)?.hint;
  return (
    <fieldset className="segmented">
      <legend>{label}</legend>
      <div className="segmented-options">
        {options.map((option) => (
          <label
            key={option.value}
            className={option.value === value ? 'is-active' : undefined}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      {hint && <p className="hint">{hint}</p>}
    </fieldset>
  );
}
