import { describe, expect, it } from 'vitest';

import { mapWithConcurrency } from './map-with-concurrency';

describe('mapWithConcurrency', () => {
    it('nunca passa de 5 em paralelo e preserva a ordem', async () => {
        let inFlight = 0;
        let peak = 0;
        const items = [...Array(12).keys()];

        const result = await mapWithConcurrency(items, 5, async n => {
            inFlight++;
            peak = Math.max(peak, inFlight);
            await Promise.resolve();
            await Promise.resolve();
            inFlight--;
            return n * 2;
        });

        expect(peak).toBeLessThanOrEqual(5);
        expect(peak).toBeGreaterThan(1);
        expect(result).toEqual(items.map(n => n * 2));
    });

    it('rejeita quando um item falha', async () => {
        await expect(
            mapWithConcurrency([1, 2, 3], 2, async n => {
                if (n === 2) throw new Error('falhou');
                return n;
            }),
        ).rejects.toThrow('falhou');
    });

    it('devolve lista vazia sem chamar a função', async () => {
        expect(await mapWithConcurrency([], 5, async n => n)).toEqual([]);
    });
});
