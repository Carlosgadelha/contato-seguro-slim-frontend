import { type DependencyList,useCallback, useEffect, useRef, useState } from 'react';

type Options = { enabled?: boolean };

/**
 * Carrega um bloco de forma independente. Resultados de execuções
 * substituídas (recarga ou troca de deps) ou após o desmonte são ignorados.
 */
export function useAsyncBlock<T>(loader: () => Promise<T>, deps: DependencyList, options: Options = {}) {
    const { enabled = true } = options;

    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [reloadToken, setReloadToken] = useState(0);

    const requestCounterRef = useRef(0);
    const loaderRef = useRef(loader);
    loaderRef.current = loader;

    useEffect(() => {
        const counter = requestCounterRef;
        const requestNumber = ++counter.current;

        setData(null);
        setError(null);
        setIsLoading(true);

        if (!enabled) return;

        loaderRef.current().then(
            result => {
                if (requestNumber !== requestCounterRef.current) return;
                setData(result);
                setIsLoading(false);
            },
            (reason: unknown) => {
                if (requestNumber !== requestCounterRef.current) return;
                setError(reason instanceof Error ? reason.message : 'Ocorreu um erro interno. Tente novamente mais tarde.');
                setIsLoading(false);
            },
        );

        return () => {
            // Invalida a execução em andamento (deps mudaram ou componente desmontou).
            counter.current++;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, enabled, reloadToken]);

    const reload = useCallback(() => setReloadToken(token => token + 1), []);

    return { data, error, isLoading, reload };
}
