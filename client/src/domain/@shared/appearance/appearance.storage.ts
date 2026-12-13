import { DEFAULT_APPEARANCE, isFontScale, isThemeMode } from './appearance.config';
import type { Appearance } from './appearance.type';

export const APPEARANCE_STORAGE_KEYS = {
    themeMode: 'contato-seguro-slim:theme-mode',
    fontScale: 'contato-seguro-slim:font-scale',
} as const;

// O localStorage pode lançar exceção (modo privado, cota, bloqueio do navegador).
function readItem(key: string): string | null {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

/** Lê as preferências salvas; valores ausentes ou inválidos caem no padrão. */
export function loadAppearance(): Appearance.Settings {
    const themeMode = readItem(APPEARANCE_STORAGE_KEYS.themeMode);
    const fontScale = readItem(APPEARANCE_STORAGE_KEYS.fontScale);

    return {
        themeMode: isThemeMode(themeMode) ? themeMode : DEFAULT_APPEARANCE.themeMode,
        fontScale: isFontScale(fontScale) ? fontScale : DEFAULT_APPEARANCE.fontScale,
    };
}

export function saveAppearance(settings: Appearance.Settings): void {
    try {
        window.localStorage.setItem(APPEARANCE_STORAGE_KEYS.themeMode, settings.themeMode);
        window.localStorage.setItem(APPEARANCE_STORAGE_KEYS.fontScale, settings.fontScale);
    } catch {
        // Sem armazenamento disponível, a preferência vale só para a sessão atual.
    }
}
