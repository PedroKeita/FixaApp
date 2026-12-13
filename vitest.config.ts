import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/app/setupTests.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/app/main.tsx',
        'src/app/setupTests.ts',
        'src/vite-env.d.ts',
        // Só roda dentro do Tauri; o contrato é testado com um banco falso.
        'src/storage/openAppStore.ts',
      ],
      // O CI falha se a cobertura cair abaixo das metas do PLANEJAMENTO.
      thresholds: {
        lines: 80,
        statements: 80,
        functions: 80,
        branches: 70,
        'src/domain/**': {
          lines: 95,
          statements: 95,
          functions: 95,
          branches: 85,
        },
      },
    },
  },
});
