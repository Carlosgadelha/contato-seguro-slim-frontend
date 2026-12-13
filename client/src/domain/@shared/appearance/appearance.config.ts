import { theme, type ThemeConfig } from 'antd';

import type { Appearance } from './appearance.type';

export const DEFAULT_APPEARANCE: Appearance.Settings = {
    themeMode: 'light',
    fontScale: 'normal',
};

/**
 * Tamanho base da fonte (token `fontSize` do antd). Títulos e textos derivam dele,
 * mas a altura de botões e campos vem de `controlHeight`, então os controles não estouram.
 */
export const FONT_SIZE_BY_SCALE: { [K in Appearance.FontScale]: number } = {
    normal: 14,
    large: 16,
    xlarge: 18,
};

export const THEME_MODE_OPTIONS: { label: string; value: Appearance.ThemeMode }[] = [
    { label: 'Claro', value: 'light' },
    { label: 'Escuro', value: 'dark' },
];

export const FONT_SCALE_OPTIONS: { label: string; value: Appearance.FontScale }[] = [
    { label: 'Normal', value: 'normal' },
    { label: 'Ampliada', value: 'large' },
    { label: 'Extra grande', value: 'xlarge' },
];

export const isThemeMode = (value: unknown): value is Appearance.ThemeMode =>
    THEME_MODE_OPTIONS.some(option => option.value === value);

export const isFontScale = (value: unknown): value is Appearance.FontScale =>
    FONT_SCALE_OPTIONS.some(option => option.value === value);

/** Converte as preferências no `theme` do ConfigProvider. */
export function buildThemeConfig(settings: Appearance.Settings): ThemeConfig {
    return {
        algorithm: settings.themeMode === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: { fontSize: FONT_SIZE_BY_SCALE[settings.fontScale] },
    };
}
