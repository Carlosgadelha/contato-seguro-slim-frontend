import { useCallback, useEffect, useRef, useState } from 'react';

import { mapWithConcurrency } from '@domain/@shared/map-with-concurrency';
import { hasServiceError } from '@domain/@shared/service.helper';

import { listInvolvements } from '../api/list-involvements.service';
import type { Record } from '../record.type';

/** Mesmo limite do Dashboard: a API não informa o anonimato na listagem de relatos. */
export const RECORDS_ANONYMITY_CONCURRENCY = 5;

/** `true` anônimo, `false` identificado. */
export type AnonymityState = boolean | 'loading' | 'error';

export type AnonymityByRecordId = { [recordId: number]: AnonymityState };

async function fetchAnonymity(recordId: Record.Model['id']): Promise<AnonymityState> {
    const response = await listInvolvements(recordId);

    return hasServiceError(response) ? 'error' : response.data.is_anonymous;
}

/**
 * Consulta o anonimato de cada relato (no máximo 5 requisições simultâneas).
 * Uma falha afeta apenas a célula do próprio relato, sem notificação para não poluir a tela.
 */
export function useRecordsAnonymity(records: Record.Model[]) {
    const [anonymityByRecordId, setAnonymityByRecordId] = useState<AnonymityByRecordId>({});

    // Só a carga mais recente da listagem escreve estado.
    const generationRef = useRef(0);

    useEffect(() => {
        const generation = ++generationRef.current;

        setAnonymityByRecordId(Object.fromEntries(records.map(record => [record.id, 'loading'])));

        mapWithConcurrency(records, RECORDS_ANONYMITY_CONCURRENCY, async record => {
            const state = await fetchAnonymity(record.id);

            if (generation === generationRef.current)
                setAnonymityByRecordId(current => ({ ...current, [record.id]: state }));
        });
    }, [records]);

    const refreshAnonymity = useCallback(async (recordId: Record.Model['id']) => {
        setAnonymityByRecordId(current => ({ ...current, [recordId]: 'loading' }));

        const state = await fetchAnonymity(recordId);

        setAnonymityByRecordId(current => ({ ...current, [recordId]: state }));
    }, []);

    return { anonymityByRecordId, refreshAnonymity };
}
