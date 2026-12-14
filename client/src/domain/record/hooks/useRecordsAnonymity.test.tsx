import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { listInvolvements } from '../api/list-involvements.service';
import type { Record } from '../record.type';
import { useRecordsAnonymity } from './useRecordsAnonymity';

vi.mock('../api/list-involvements.service', () => ({ listInvolvements: vi.fn() }));

const record = (id: number): Record.Model => ({
    id,
    title: `Relato ${id}`,
    description: 'desc',
    status: 'awaiting_investigation',
    company_id: 1,
    created_at: '',
    updated_at: '',
    deleted_at: null,
    company: null,
});

const ok = (is_anonymous: boolean) => ({
    statusCode: 200,
    data: { involvements: [], is_anonymous },
}) as never;

describe('useRecordsAnonymity', () => {
    beforeEach(() => vi.mocked(listInvolvements).mockReset());

    it('consulta o anonimato de cada relato listado', async () => {
        vi.mocked(listInvolvements).mockImplementation(async id => ok(id === 1));
        const records = [record(1), record(2)];

        const { result } = renderHook(() => useRecordsAnonymity(records));

        await waitFor(() => expect(result.current.anonymityByRecordId).toEqual({ 1: true, 2: false }));
        expect(listInvolvements).toHaveBeenCalledTimes(2);
    });

    it('marca erro apenas no relato que falhou', async () => {
        vi.mocked(listInvolvements).mockImplementation(async id =>
            id === 2 ? ({ statusCode: 500, error: { type: 'SERVER_ERROR', description: 'x' } } as never) : ok(false));
        const records = [record(1), record(2)];

        const { result } = renderHook(() => useRecordsAnonymity(records));

        await waitFor(() => expect(result.current.anonymityByRecordId).toEqual({ 1: false, 2: 'error' }));
    });

    it('atualiza só o relato informado ao recarregar', async () => {
        vi.mocked(listInvolvements).mockResolvedValue(ok(true));
        const records = [record(1), record(2)];

        const { result } = renderHook(() => useRecordsAnonymity(records));
        await waitFor(() => expect(result.current.anonymityByRecordId).toEqual({ 1: true, 2: true }));

        vi.mocked(listInvolvements).mockClear();
        vi.mocked(listInvolvements).mockResolvedValue(ok(false));

        await act(() => result.current.refreshAnonymity(1));

        expect(listInvolvements).toHaveBeenCalledOnce();
        expect(listInvolvements).toHaveBeenCalledWith(1);
        expect(result.current.anonymityByRecordId).toEqual({ 1: false, 2: true });
    });
});
