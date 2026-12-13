import { createMemoryRouter, RouterProvider } from 'react-router';

import { describe, expect, it } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { Content } from './Content';

describe('Content', () => {
    it('pode encolher ao lado do menu, para tabelas largas rolarem dentro do card sem cortar a página', () => {
        const router = createMemoryRouter([
            { path: '/', element: <Content />, children: [{ index: true, element: <p>Página</p> }] },
        ]);

        const { container } = renderWithApp(<RouterProvider router={router} />);

        // O jsdom mantém `min-width: 0` sem unidade.
        expect(container.querySelector<HTMLElement>('.ant-layout')?.style.minWidth).toBe('0');
    });
});
