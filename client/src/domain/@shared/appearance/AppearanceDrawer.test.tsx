import { Button, theme } from 'antd';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { useAppearanceContext } from './Appearance.context';
import { APPEARANCE_STORAGE_KEYS } from './appearance.storage';

/** Mostra os tokens efetivos do ConfigProvider e abre o painel. */
function Probe() {
    const { token } = theme.useToken();
    const { openDrawer } = useAppearanceContext();

    return (
        <>
            <span data-testid="font-size">{token.fontSize}</span>
            <span data-testid="bg">{token.colorBgContainer}</span>
            <Button onClick={openDrawer}>Abrir aparência</Button>
        </>
    );
}

const openPanel = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(screen.getByRole('button', { name: 'Abrir aparência' }));
    await screen.findByText('Aparência e acessibilidade');
};

describe('AppearanceDrawer', () => {
    it('começa no tema claro com fonte normal', async () => {
        const user = userEvent.setup();
        renderWithApp(<Probe />);

        await openPanel(user);

        expect(screen.getByRole('radio', { name: 'Claro' })).toBeChecked();
        expect(screen.getByRole('radio', { name: 'Normal' })).toBeChecked();
        expect(screen.getByTestId('font-size')).toHaveTextContent('14');
        expect(screen.getByTestId('bg')).toHaveTextContent('#ffffff');
    });

    it('troca para o tema escuro e salva no localStorage', async () => {
        const user = userEvent.setup();
        renderWithApp(<Probe />);

        await openPanel(user);
        await user.click(screen.getByText('Escuro'));

        expect(screen.getByTestId('bg')).not.toHaveTextContent('#ffffff');
        expect(localStorage.getItem(APPEARANCE_STORAGE_KEYS.themeMode)).toBe('dark');
    });

    it('aumenta a fonte e salva no localStorage', async () => {
        const user = userEvent.setup();
        renderWithApp(<Probe />);

        await openPanel(user);
        await user.click(screen.getByRole('radio', { name: 'Extra grande' }));

        expect(screen.getByTestId('font-size')).toHaveTextContent('18');
        expect(localStorage.getItem(APPEARANCE_STORAGE_KEYS.fontScale)).toBe('xlarge');
    });

    it('reaplica as preferências salvas ao abrir de novo a aplicação', () => {
        localStorage.setItem(APPEARANCE_STORAGE_KEYS.themeMode, 'dark');
        localStorage.setItem(APPEARANCE_STORAGE_KEYS.fontScale, 'large');

        renderWithApp(<Probe />);

        expect(screen.getByTestId('font-size')).toHaveTextContent('16');
        expect(screen.getByTestId('bg')).not.toHaveTextContent('#ffffff');
    });

    it('restaura o padrão', async () => {
        const user = userEvent.setup();
        localStorage.setItem(APPEARANCE_STORAGE_KEYS.themeMode, 'dark');
        localStorage.setItem(APPEARANCE_STORAGE_KEYS.fontScale, 'xlarge');
        renderWithApp(<Probe />);

        await openPanel(user);
        await user.click(screen.getByRole('button', { name: 'Restaurar padrão' }));

        expect(screen.getByRole('radio', { name: 'Claro' })).toBeChecked();
        expect(screen.getByRole('radio', { name: 'Normal' })).toBeChecked();
        expect(screen.getByTestId('font-size')).toHaveTextContent('14');
        expect(localStorage.getItem(APPEARANCE_STORAGE_KEYS.themeMode)).toBe('light');
    });
});
