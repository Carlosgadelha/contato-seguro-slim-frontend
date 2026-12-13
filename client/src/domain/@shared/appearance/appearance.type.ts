export namespace Appearance {
    export type ThemeMode = 'light' | 'dark';
    export type FontScale = 'normal' | 'large' | 'xlarge';

    export type Settings = {
        themeMode: ThemeMode;
        fontScale: FontScale;
    };
}
