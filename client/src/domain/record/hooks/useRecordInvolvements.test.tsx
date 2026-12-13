import type { ReactNode } from 'react';

import { App } from 'antd';

import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { listInvolvements } from '../api/list-involvements.service';
import { useRecordInvolvements } from './useRecordInvolvements';

vi.mock('../api/list-involvements.service', () => ({ listInvolvements: vi.fn() }));

const wrapper = ({ children }: { children: ReactNode }) => <App>{children}</App>;

const deferred = () => {
    let resolve!: (value: unknown) => void;
    const promise = new Promise(r => { resolve = r; });
    return { promise, resolve };
};

const ok = (is_anonymous: boolean) => ({
    statusCode: 200,
    data: { involvements: [], is_anonymous },
});

describe('useRecordInvolvements', () => {
    beforeEach(() => {
        vi.mocked(listInvolvements).mockReset();
    });

    it('não busca quando recordId é nulo', () => {
        const { result } = renderHook(() => useRecordInvolvements(null), { wrapper });

        expect(listInvolvements).not.toHaveBeenCalled();
        expect(result.current.data).toBeNull();
    });

    it('ignora resposta atrasada de um relato anterior', async () => {
        const first = deferred();
        const second = deferred();
        vi.mocked(listInvolvements)
            .mockReturnValueOnce(first.promise as never)
            .mockReturnValueOnce(second.promise as never);

        const { result, rerender } = renderHook(
            ({ id }) => useRecordInvolvements(id),
            { wrapper, initialProps: { id: 1 } },
        );

        rerender({ id: 2 });

        second.resolve(ok(false));
        await waitFor(() => expect(result.current.data?.is_anonymous).toBe(false));

        first.resolve(ok(true));
        await new Promise(r => setTimeout(r, 20));

        expect(result.current.data?.is_anonymous).toBe(false);
        expect(result.current.isLoading).toBe(false);
    });

    it('só a requisição mais recente do mesmo relato escreve estado', async () => {
        const initial = deferred();
        const first = deferred();
        const second = deferred();
        vi.mocked(listInvolvements)
            .mockReturnValueOnce(initial.promise as never)
            .mockReturnValueOnce(first.promise as never)
            .mockReturnValueOnce(second.promise as never);

        const { result } = renderHook(() => useRecordInvolvements(1), { wrapper });

        act(() => { result.current.refetch(); });
        act(() => { result.current.refetch(); });

        second.resolve(ok(false));
        await waitFor(() => expect(result.current.data?.is_anonymous).toBe(false));

        first.resolve(ok(true));
        initial.resolve(ok(true));
        await new Promise(r => setTimeout(r, 20));

        expect(result.current.data?.is_anonymous).toBe(false);
    });

    it('não fica carregando quando o recordId volta a ser nulo', async () => {
        const pending = deferred();
        vi.mocked(listInvolvements).mockReturnValueOnce(pending.promise as never);

        const { result, rerender } = renderHook(
            ({ id }: { id: number | null }) => useRecordInvolvements(id),
            { wrapper, initialProps: { id: 1 as number | null } },
        );

        expect(result.current.isLoading).toBe(true);

        rerender({ id: null });
        pending.resolve(ok(true));
        await new Promise(r => setTimeout(r, 20));

        expect(result.current.isLoading).toBe(false);
        expect(result.current.data).toBeNull();
    });
});
