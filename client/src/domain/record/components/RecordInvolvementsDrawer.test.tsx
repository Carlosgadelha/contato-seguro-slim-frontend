import { PeopleContextProvider } from '@domain/person/People.context';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { createInvolvement } from '../api/create-involvement.service';
import { listInvolvements } from '../api/list-involvements.service';
import type { Involvement } from '../involvement.type';
import type { Record } from '../record.type';
import { RecordInvolvementsDrawer } from './RecordInvolvementsDrawer';

vi.mock('../api/list-involvements.service', () => ({ listInvolvements: vi.fn() }));
vi.mock('../api/create-involvement.service', () => ({ createInvolvement: vi.fn() }));
vi.mock('../api/delete-involvement.service', () => ({ deleteInvolvement: vi.fn() }));
vi.mock('@domain/person/api/list-people.service', () => ({
    listPeople: vi.fn().mockResolvedValue({
        statusCode: 200,
        data: {
            people: [
                { id: 1, name: 'Ana', cpf: '52998224725', email: 'a@x.com', birth_date: '1990-03-15', created_at: '', updated_at: null, deleted_at: null },
                { id: 2, name: 'Bruno', cpf: '11144477735', email: 'b@x.com', birth_date: '1985-07-20', created_at: '', updated_at: null, deleted_at: null },
            ],
        },
    }),
}));

const record: Record.Model = {
    id: 5,
    title: 'Assédio',
    description: 'desc',
    status: 'awaiting_investigation',
    company_id: 1,
    created_at: '',
    updated_at: '',
    deleted_at: null,
    company: null,
};

const involvement = (overrides: Partial<Involvement.Model> = {}): Involvement.Model => ({
    id: 10,
    type: 'witness',
    record_id: 5,
    person_id: 1,
    created_at: '',
    updated_at: null,
    deleted_at: null,
    person: {
        id: 1, name: 'Ana', cpf: '52998224725', email: 'a@x.com', birth_date: '1990-03-15',
        created_at: '', updated_at: null, deleted_at: null,
    },
    ...overrides,
});

const mockList = (involvements: Involvement.Model[], is_anonymous: boolean) =>
    vi.mocked(listInvolvements).mockResolvedValue({
        statusCode: 200,
        data: { involvements, is_anonymous },
    } as never);

const renderDrawer = () =>
    renderWithApp(
        <PeopleContextProvider>
            {() => <RecordInvolvementsDrawer record={record} onClose={vi.fn()} />}
        </PeopleContextProvider>,
    );

describe('RecordInvolvementsDrawer', () => {
    beforeEach(() => {
        vi.mocked(listInvolvements).mockReset();
        vi.mocked(createInvolvement).mockReset();
    });

    it('mostra "Anônimo" quando is_anonymous = true', async () => {
        mockList([], true);
        renderDrawer();

        expect(await screen.findByText('Anônimo')).toBeInTheDocument();
        expect(screen.getByText('Nenhum relatante vinculado.')).toBeInTheDocument();
    });

    it('mostra "Identificado" quando is_anonymous = false', async () => {
        mockList([involvement({ type: 'whistleblower' })], false);
        renderDrawer();

        expect(await screen.findByText('Identificado')).toBeInTheDocument();
        expect(screen.getByText('Há relatante vinculado.')).toBeInTheDocument();
        expect(await screen.findByText('529.982.247-25')).toBeInTheDocument();
    });

    it('exibe "Pessoa removida" para vínculo com person null', async () => {
        mockList([involvement({ person: null })], true);
        renderDrawer();

        expect(await screen.findByText('Pessoa removida')).toBeInTheDocument();
    });

    it('recarrega a lista após vincular', async () => {
        const user = userEvent.setup();
        mockList([], true);
        vi.mocked(createInvolvement).mockResolvedValue({ statusCode: 201, data: { involvement: involvement() } } as never);
        renderDrawer();

        await screen.findByText('Anônimo');
        const [personSelect, typeSelect] = screen.getAllByRole('combobox');

        await user.click(personSelect);
        await user.click(await screen.findByText('Ana — 529.982.247-25'));
        await user.click(typeSelect);
        await user.click(await screen.findByText('Testemunha'));
        await user.click(screen.getByRole('button', { name: /Vincular/ }));

        await waitFor(() => expect(createInvolvement).toHaveBeenCalledWith(5, { person_id: 1, type: 'witness' }));
        await waitFor(() => expect(listInvolvements).toHaveBeenCalledTimes(2));
    });

    it('mantém "Vincular" em carregamento até a lista recarregar', async () => {
        const user = userEvent.setup();
        mockList([], true);
        vi.mocked(createInvolvement).mockResolvedValue({ statusCode: 201, data: { involvement: involvement() } } as never);
        renderDrawer();

        await screen.findByText('Anônimo');
        vi.mocked(listInvolvements).mockReturnValue(new Promise(() => {}) as never);
        const [personSelect, typeSelect] = screen.getAllByRole('combobox');

        await user.click(personSelect);
        await user.click(await screen.findByText('Ana — 529.982.247-25'));
        await user.click(typeSelect);
        await user.click(await screen.findByText('Testemunha'));
        await user.click(screen.getByRole('button', { name: /Vincular/ }));

        await waitFor(() => expect(listInvolvements).toHaveBeenCalledTimes(2));
        expect(screen.getByRole('button', { name: /Vincular/ })).toHaveClass('ant-btn-loading');
    });

    it('filtra o seletor de pessoa por CPF só com dígitos', async () => {
        const user = userEvent.setup();
        mockList([], true);
        renderDrawer();

        await screen.findByText('Anônimo');
        const [personSelect] = screen.getAllByRole('combobox');

        await user.click(personSelect);
        await user.type(personSelect, '11144477735');

        expect(await screen.findByText('Bruno — 111.444.777-35')).toBeInTheDocument();
        expect(screen.queryByText('Ana — 529.982.247-25')).not.toBeInTheDocument();
    });

    it('mostra Skeleton enquanto carrega os envolvidos', async () => {
        vi.mocked(listInvolvements).mockReturnValue(new Promise(() => {}) as never);
        const { container } = renderDrawer();

        await waitFor(() => expect(container.ownerDocument.querySelector('.ant-skeleton')).not.toBeNull());
    });

    it('o Popconfirm de remoção avisa que não poderá vincular de novo', async () => {
        const user = userEvent.setup();
        mockList([involvement()], true);
        renderDrawer();

        await user.click(await screen.findByRole('button', { name: /Remover/ }));

        expect(await screen.findByText(/não poderá ser vinculada novamente a este relato/)).toBeInTheDocument();
    });

    it('mostra erro com nova tentativa e sem formulário quando a lista falha', async () => {
        const user = userEvent.setup();
        vi.mocked(listInvolvements).mockResolvedValue({ statusCode: 500 } as never);
        renderDrawer();

        expect(await screen.findByText('Não foi possível carregar os envolvidos deste relato.')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /Vincular/ })).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /Tentar novamente/ }));

        await waitFor(() => expect(listInvolvements).toHaveBeenCalledTimes(2));
    });
});
