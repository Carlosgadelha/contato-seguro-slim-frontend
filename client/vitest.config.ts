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
        // Testes de interface com Ant Design no jsdom levam alguns segundos e,
        // rodando em paralelo, estouram o limite padrão de 5s.
        testTimeout: 30000,
        coverage: {
            provider: 'v8',
            include: ['src/domain/**'],
        },
    },
});
