import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ConfigProvider } from 'antd';

import { ANTD_LOCALE } from '@domain/@shared/locale';
import { UnknownContextError } from '@domain/@shared/unknown-context-error';

import { buildThemeConfig, DEFAULT_APPEARANCE } from './appearance.config';
import { loadAppearance, saveAppearance } from './appearance.storage';
import type { Appearance } from './appearance.type';
import { AppearanceDrawer } from './AppearanceDrawer';

type Value = {
    settings: Appearance.Settings;
    setThemeMode: (themeMode: Appearance.ThemeMode) => void;
    setFontScale: (fontScale: Appearance.FontScale) => void;
    resetAppearance: () => void;
    isDrawerOpen: boolean;
    openDrawer: () => void;
    closeDrawer: () => void;
};

// Contexto global (envolve toda a aplicação), por isso recebe `children` comuns.
type Props = { children: ReactNode };

// eslint-disable-next-line react-refresh/only-export-components
export const AppearanceContext = createContext<Value | null>(null);

/** Aplica tema, tamanho de fonte e locale pt-BR via ConfigProvider e oferece o painel de aparência. */
export function AppearanceContextProvider({ children }: Props) {
    const [settings, setSettings] = useState<Appearance.Settings>(loadAppearance);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    useEffect(() => {
        saveAppearance(settings);
        // Barras de rolagem e controles nativos acompanham o tema.
        document.documentElement.style.colorScheme = settings.themeMode;
    }, [settings]);

    const setThemeMode = useCallback((themeMode: Appearance.ThemeMode) =>
        setSettings(current => ({ ...current, themeMode })), []);

    const setFontScale = useCallback((fontScale: Appearance.FontScale) =>
        setSettings(current => ({ ...current, fontScale })), []);

    const resetAppearance = useCallback(() => setSettings(DEFAULT_APPEARANCE), []);
    const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
    const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

    const themeConfig = useMemo(() => buildThemeConfig(settings), [settings]);

    const value: Value = {
        settings,
        setThemeMode,
        setFontScale,
        resetAppearance,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
    };

    return (
        <AppearanceContext.Provider value={value}>
            <ConfigProvider locale={ANTD_LOCALE} theme={themeConfig}>
                {children}
                <AppearanceDrawer />
            </ConfigProvider>
        </AppearanceContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppearanceContext() {
    const context = useContext(AppearanceContext);

    if (!context)
        throw new UnknownContextError();

    return context;
}
