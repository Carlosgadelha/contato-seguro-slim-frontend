import { People } from '@pages/People.page';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithApp } from '../test/render';

vi.mock('@domain/person/api/list-people.service', () => ({
    listPeople: vi.fn().mockResolvedValue({
        statusCode: 200,
        data: {
            people: [
                {
                    id: 1,
                    name: 'Ana',
                    cpf: '52998224725',
                    email: 'ana@example.com',
                    birth_date: '1990-03-15',
                    created_at: '2025-01-01T00:00:00.000Z',
                    updated_at: null,
                    deleted_at: null,
                },
                {
                    id: 2,
                    name: 'Bruno',
                    cpf: '11144477735',
                    email: 'bruno@example.com',
                    birth_date: '1985-07-20',
                    created_at: '2025-01-01T00:00:00.000Z',
                    updated_at: null,
                    deleted_at: null,
                },
            ],
        },
    }),
}));

describe('People', () => {
    it('lista pessoas com CPF e data formatados', async () => {
        renderWithApp(<People />);

        expect(await screen.findByText('529.982.247-25')).toBeInTheDocument();
        expect(screen.getByText('15/03/1990')).toBeInTheDocument();
    });

    it('filtra pela busca sem alterar a URL', async () => {
        const user = userEvent.setup();
        renderWithApp(<People />);

        await user.type(await screen.findByPlaceholderText('Buscar por nome ou CPF'), 'bruno');

        expect(screen.queryByText('Ana')).not.toBeInTheDocument();
        expect(screen.getByText('Bruno')).toBeInTheDocument();
        expect(window.location.search).toBe('');
    });

    it('não oferece ação de excluir', async () => {
        renderWithApp(<People />);

        await screen.findByText('Ana');

        expect(screen.queryByTitle('Excluir')).not.toBeInTheDocument();
        expect(screen.getAllByTitle('Editar')).toHaveLength(2);
    });
});
