import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { isTauri } from '@tauri-apps/api/core';
import { App } from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elemento root não encontrado.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service worker (offline) só na versão web; o desktop já serve tudo localmente.
if (import.meta.env.PROD && !isTauri()) {
  void import('virtual:pwa-register').then(({ registerSW }) =>
    registerSW({ immediate: true }),
  );
}
