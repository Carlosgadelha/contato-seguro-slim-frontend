import type { Record } from '@domain/record/record.type';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { loadAnonymityFlags } from '../dashboard.loaders';
import { AnonymityCard } from './AnonymityCard';

vi.mock('../dashboard.loaders', () => ({ loadAnonymityFlags: vi.fn() }));

const records = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }] as Record.Model[];

const renderCard = (props: Partial<Parameters<typeof AnonymityCard>[0]> = {}) => {
    const onRetryRecords = vi.fn();

    renderWithApp(
        <AnonymityCard
            records={records}
            recordsLoading={false}
            recordsError={null}
            onRetryRecords={onRetryRecords}
            {...props}
        />,
    );

    return { onRetryRecords, card: () => screen.getByTestId('anonymity-card') };
};

describe('AnonymityCard', () => {
    beforeEach(() => {
        vi.mocked(loadAnonymityFlags).mockReset();
    });

    it('mostra o percentual no anel e os contadores lado a lado', async () => {
        vi.mocked(loadAnonymityFlags).mockResolvedValue([true, false, false, false]);
        const { card } = renderCard();

        expect(await within(card()).findByText('25%')).toBeInTheDocument();
        expect(within(screen.getByTestId('anonymity-anonymous')).getByText('Anônimos')).toBeInTheDocument();
        expect(screen.getByTestId('anonymity-anonymous')).toHaveTextContent('1');
        expect(within(screen.getByTestId('anonymity-identified')).getByText('Identificados')).toBeInTheDocument();
        expect(screen.getByTestId('anonymity-identified')).toHaveTextContent('3');
    });

    it('mostra "Sem relatos" quando não há relatos', async () => {
        vi.mocked(loadAnonymityFlags).mockResolvedValue([]);
        const { card } = renderCard({ records: [] });

        expect(await within(card()).findByText('Sem relatos')).toBeInTheDocument();
        expect(card()).not.toHaveTextContent('NaN');
    });

    it('mostra o próprio Skeleton enquanto os relatos carregam', () => {
        const { card } = renderCard({ records: null, recordsLoading: true });

        expect(within(card()).getByTestId('block-skeleton')).toBeInTheDocument();
        expect(loadAnonymityFlags).not.toHaveBeenCalled();
    });

    it('isola a falha das consultas de envolvidos e permite tentar de novo', async () => {
        const user = userEvent.setup();
        vi.mocked(loadAnonymityFlags)
            .mockRejectedValueOnce(new Error('Falha ao carregar'))
            .mockResolvedValueOnce([true, true, false, false]);
        const { card } = renderCard();

        expect(await within(card()).findByText('Falha ao carregar')).toBeInTheDocument();

        await user.click(within(card()).getByRole('button', { name: 'Tentar novamente' }));

        expect(await within(card()).findByText('50%')).toBeInTheDocument();
    });

    it('com falha na lista de relatos, o botão recarrega os relatos', async () => {
        const user = userEvent.setup();
        const { card, onRetryRecords } = renderCard({ records: null, recordsError: 'Erro nos relatos' });

        await user.click(within(card()).getByRole('button', { name: 'Tentar novamente' }));

        expect(onRetryRecords).toHaveBeenCalledTimes(1);
    });
});
