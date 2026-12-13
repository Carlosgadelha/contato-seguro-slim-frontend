import { useCallback, useEffect, useRef, useState } from 'react';

import { App } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';

import { listInvolvements } from '../api/list-involvements.service';
import type { Involvement } from '../involvement.type';
import type { Record } from '../record.type';

export function useRecordInvolvements(recordId: Record.Model['id'] | null) {
    const [data, setData] = useState<Involvement.ListData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);

    // Relato atual e contador monotônico: só a requisição mais recente escreve estado.
    const currentIdRef = useRef(recordId);
    currentIdRef.current = recordId;
    const requestCounterRef = useRef(0);

    const app = App.useApp();

    const refetch = useCallback(async () => {
        const requestedId = currentIdRef.current;

        if (requestedId === null) return;

        const requestNumber = ++requestCounterRef.current;

        setIsLoading(true);
        setHasError(false);

        const response = await listInvolvements(requestedId);

        if (requestNumber !== requestCounterRef.current) return;

        setIsLoading(false);

        if (hasServiceError(response)) {
            setHasError(true);
            return handleServiceError(app, response);
        }

        setData(response.data);
    }, [app]);

    useEffect(() => {
        setData(null);

        if (recordId === null) {
            requestCounterRef.current++;
            setIsLoading(false);
            setHasError(false);
            return;
        }

        refetch();
    }, [recordId, refetch]);

    return { data, isLoading, hasError, refetch };
}
