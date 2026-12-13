import { listCompanies } from '@domain/company/api/list-companies.service';
import { listPeople } from '@domain/person/api/list-people.service';
import { listInvolvements } from '@domain/record/api/list-involvements.service';
import { listRecords } from '@domain/record/api/list-records.service';
import { Dashboard } from '@pages/Dashboard.page';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithApp } from '../test/render';

vi.mock('@domain/record/api/list-records.service', () => ({ listRecords: vi.fn() }));
vi.mock('@domain/company/api/list-companies.service', () => ({ listCompanies: vi.fn() }));
vi.mock('@domain/person/api/list-people.service', () => ({ listPeople: vi.fn() }));
vi.mock('@domain/record/api/list-involvements.service', () => ({ listInvolvements: vi.fn() }));

const makeRecord = (id: number, status: string) => ({
    id,
    title: `Relato ${id}`,
    description: '',
    status,
    company_id: 1,
    created_at: `2025-01-0${id}T00:00:00.000Z`,
    updated_at: null,
    deleted_at: null,
    company: null,
});

const ok = (data: unknown) => ({ statusCode: 200, data });

const twoRecords = () => ok({ records: [makeRecord(1, 'resolved'), makeRecord(2, 'archived')] });
const threePeople = () => ok({ people: [{ id: 1 }, { id: 2 }, { id: 3 }] });
const oneCompany = () => ok({ companies: [{ id: 1 }] });

describe('Dashboard', () => {
    beforeEach(() => {
        vi.mocked(listRecords).mockReset();
        vi.mocked(listCompanies).mockReset();
        vi.mocked(listPeople).mockReset();
        vi.mocked(listInvolvements).mockReset();
        vi.mocked(listInvolvements).mockResolvedValue(ok({ involvements: [], is_anonymous: true }) as never);
    });

    it('cada bloco carrega de forma independente', async () => {
        vi.mocked(listCompanies).mockReturnValue(new Promise(() => {}));
        vi.mocked(listPeople).mockResolvedValue(threePeople() as never);
        vi.mocked(listRecords).mockResolvedValue(twoRecords() as never);

        renderWithApp(<Dashboard />);

        await waitFor(() => expect(screen.getByTestId('kpi-people')).toHaveTextContent('3'));
        expect(within(screen.getByTestId('kpi-companies')).getByTestId('block-skeleton')).toBeInTheDocument();
        await waitFor(() => expect(screen.getByTestId('kpi-records')).toHaveTextContent('2'));
    });

    it('falha em um bloco não derruba os outros e permite tentar de novo', async () => {
        const user = userEvent.setup();
        vi.mocked(listCompanies).mockResolvedValue(oneCompany() as never);
        vi.mocked(listRecords).mockResolvedValue(twoRecords() as never);
        vi.mocked(listPeople)
            .mockResolvedValueOnce({ statusCode: 500 } as never)
            .mockResolvedValueOnce(threePeople() as never);

        renderWithApp(<Dashboard />);

        expect(await within(await screen.findByTestId('kpi-people')).findByText('Ocorreu um erro interno. Tente novamente mais tarde.')).toBeInTheDocument();
        await waitFor(() => expect(screen.getByTestId('kpi-records')).toHaveTextContent('2'));

        await user.click(within(screen.getByTestId('kpi-people')).getByRole('button', { name: 'Tentar novamente' }));

        await waitFor(() => expect(screen.getByTestId('kpi-people')).toHaveTextContent('3'));
        expect(listPeople).toHaveBeenCalledTimes(2);
    });

    it('mostra "Sem relatos" no anonimato quando não há relatos', async () => {
        vi.mocked(listCompanies).mockResolvedValue(oneCompany() as never);
        vi.mocked(listPeople).mockResolvedValue(threePeople() as never);
        vi.mocked(listRecords).mockResolvedValue(ok({ records: [] }) as never);

        renderWithApp(<Dashboard />);

        expect(await within(await screen.findByTestId('anonymity-card')).findByText('Sem relatos')).toBeInTheDocument();
        expect(screen.getByTestId('anonymity-card')).not.toHaveTextContent('NaN');
    });

    it('mostra proporção de anonimato, distribuição e relatos recentes', async () => {
        vi.mocked(listCompanies).mockResolvedValue(oneCompany() as never);
        vi.mocked(listPeople).mockResolvedValue(threePeople() as never);
        vi.mocked(listRecords).mockResolvedValue(twoRecords() as never);

        renderWithApp(<Dashboard />);

        expect(await within(await screen.findByTestId('anonymity-card')).findByText('100%')).toBeInTheDocument();
        expect(within(screen.getByTestId('status-distribution')).getByText('Resolvido')).toBeInTheDocument();
        expect(await within(screen.getByTestId('recent-records')).findByText('Relato 2')).toBeInTheDocument();
        expect(within(screen.getByTestId('recent-records')).getByText('02/01/2025')).toBeInTheDocument();
    });
});
