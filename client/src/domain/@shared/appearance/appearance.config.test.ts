import { theme } from 'antd';

import { describe, expect, it } from 'vitest';

import { buildThemeConfig } from './appearance.config';

describe('buildThemeConfig', () => {
    it('usa o algoritmo padrão e fonte 14 no tema claro normal', () => {
        expect(buildThemeConfig({ themeMode: 'light', fontScale: 'normal' })).toEqual({
            algorithm: theme.defaultAlgorithm,
            token: { fontSize: 14 },
        });
    });

    it('usa o darkAlgorithm e aumenta a fonte nas escalas maiores', () => {
        expect(buildThemeConfig({ themeMode: 'dark', fontScale: 'large' })).toEqual({
            algorithm: theme.darkAlgorithm,
            token: { fontSize: 16 },
        });
        expect(buildThemeConfig({ themeMode: 'dark', fontScale: 'xlarge' }).token).toEqual({ fontSize: 18 });
    });
});
