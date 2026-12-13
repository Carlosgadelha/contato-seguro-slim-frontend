/**
 * Executa `fn` sobre os itens com no máximo `limit` chamadas simultâneas.
 * Mantém a ordem dos resultados e rejeita na primeira falha
 * (os itens ainda não iniciados deixam de ser disparados).
 */
export async function mapWithConcurrency<T, R>(
    items: T[],
    limit: number,
    fn: (item: T) => Promise<R>,
): Promise<R[]> {
    const results: R[] = new Array(items.length);
    let nextIndex = 0;
    let failed = false;

    const worker = async () => {
        while (!failed && nextIndex < items.length) {
            const index = nextIndex++;

            try {
                results[index] = await fn(items[index]);
            } catch (error) {
                failed = true;
                throw error;
            }
        }
    };

    const workerCount = Math.max(1, Math.min(limit, items.length));

    await Promise.all(Array.from({ length: workerCount }, worker));

    return results;
}
