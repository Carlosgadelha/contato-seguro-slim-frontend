import { createMemoryRouter, RouterProvider } from 'react-router';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { MainLayout } from './MainLayout';
import { renderWithApp } from './test/render';

const renderLayout = () => {
    const router = createMemoryRouter([
        { path: '/', element: <MainLayout />, children: [{ index: true, element: <p>Início</p> }] },
    ]);

    return renderWithApp(<RouterProvider router={router} />);
};

describe('MainLayout', () => {
    it('abre o painel de Aparência e acessibilidade pelo menu, sem trocar a página selecionada', async () => {
        const user = userEvent.setup();
        renderLayout();

        await user.click(await screen.findByRole('menuitem', { name: /Aparência/ }));

        expect(await screen.findByText('Tamanho da fonte')).toBeInTheDocument();
        expect(screen.getByText('Início')).toBeInTheDocument();
        expect(screen.getByRole('menuitem', { name: /Dashboard/ })).toHaveClass('ant-menu-item-selected');
        expect(screen.getByRole('menuitem', { name: /Aparência/ })).not.toHaveClass('ant-menu-item-selected');
    });
});
