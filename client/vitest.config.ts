// Fuso fixo para tornar determinísticos os testes de data.
process.env.TZ = 'America/Sao_Paulo';

import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [tsconfigPaths()],
    test: {
        environment: 'jsdom',
        include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
        passWithNoTests: true,
        setupFiles: ['src/test/setup.ts'],
        coverage: {
            provider: 'v8',
            include: ['src/domain/**'],
        },
    },
});
