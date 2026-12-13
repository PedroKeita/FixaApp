import { messages } from '../shared/i18n/messages';
import { Icon, type IconName } from '../shared/ui/Icon';

export type Screen = 'home' | 'bank' | 'notebook' | 'performance' | 'authoring';

const ITEMS: readonly { screen: Screen; icon: IconName }[] = [
  // Desativadas temporariamente: foco em questões, importação e erros.
  // { screen: 'home', icon: 'home' },
  { screen: 'bank', icon: 'bank' },
  { screen: 'notebook', icon: 'notebook' },
  // { screen: 'performance', icon: 'chart' },
  { screen: 'authoring', icon: 'plus' },
];

interface NavigationProps {
  current: Screen;
  dueCount: number;
  onNavigate: (screen: Screen) => void;
}

/** Barra lateral no desktop e barra inferior no celular. */
export function Navigation({ current, dueCount, onNavigate }: NavigationProps) {
  return (
    <aside className="sidebar no-print">
      <p className="brand">
        Fixa<span>App</span>
      </p>
      <nav aria-label={messages.navigation.label}>
        {ITEMS.map((item) => (
          <button
            key={item.screen}
            type="button"
            className="nav-item"
            aria-current={current === item.screen ? 'page' : undefined}
            onClick={() => onNavigate(item.screen)}
          >
            <Icon name={item.icon} />
            <span>{messages.navigation[item.screen]}</span>
            {item.screen === 'notebook' && dueCount > 0 && (
              <span
                className="nav-badge"
                aria-label={`${dueCount} para revisar`}
              >
                {dueCount}
              </span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
}
