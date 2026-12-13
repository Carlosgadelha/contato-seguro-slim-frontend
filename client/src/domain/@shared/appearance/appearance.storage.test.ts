import { afterEach, describe, expect, it, vi } from 'vitest';

import { APPEARANCE_STORAGE_KEYS, loadAppearance, saveAppearance } from './appearance.storage';

describe('appearance.storage', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('usa tema claro e fonte normal quando não há nada salvo', () => {
        expect(loadAppearance()).toEqual({ themeMode: 'light', fontScale: 'normal' });
    });

    it('salva e lê de volta as preferências', () => {
        saveAppearance({ themeMode: 'dark', fontScale: 'xlarge' });

        expect(localStorage.getItem(APPEARANCE_STORAGE_KEYS.themeMode)).toBe('dark');
        expect(localStorage.getItem(APPEARANCE_STORAGE_KEYS.fontScale)).toBe('xlarge');
        expect(loadAppearance()).toEqual({ themeMode: 'dark', fontScale: 'xlarge' });
    });

    it('ignora valores inválidos salvos', () => {
        localStorage.setItem(APPEARANCE_STORAGE_KEYS.themeMode, 'roxo');
        localStorage.setItem(APPEARANCE_STORAGE_KEYS.fontScale, '200%');

        expect(loadAppearance()).toEqual({ themeMode: 'light', fontScale: 'normal' });
    });

    it('não quebra quando o localStorage está indisponível', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado'); });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqueado'); });

        expect(() => saveAppearance({ themeMode: 'dark', fontScale: 'large' })).not.toThrow();
        expect(loadAppearance()).toEqual({ themeMode: 'light', fontScale: 'normal' });
    });
});
