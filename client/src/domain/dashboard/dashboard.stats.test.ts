import type { Record } from '@domain/record/record.type';
import { describe, expect, it } from 'vitest';

import { computeAnonymityStats, computeStatusDistribution, pickRecentRecords } from './dashboard.stats';

const makeRecord = (id: number, status: Record.Status = 'resolved', createdAt = `2025-01-0${id}T00:00:00.000Z`): Record.Model => ({
    id,
    title: `Relato ${id}`,
    description: '',
    status,
    company_id: 1,
    created_at: createdAt,
    updated_at: createdAt,
    deleted_at: null,
    company: null,
});

describe('computeAnonymityStats', () => {
    it('não devolve NaN quando não há relatos', () => {
        expect(computeAnonymityStats([])).toEqual({ total: 0, anonymous: 0, identified: 0, anonymousPercent: null });
    });

    it('arredonda o percentual para inteiro', () => {
        expect(computeAnonymityStats([true, false, true])).toEqual({ total: 3, anonymous: 2, identified: 1, anonymousPercent: 67 });
    });
});

describe('computeStatusDistribution', () => {
    it('conta relatos por status', () => {
        const result = computeStatusDistribution([makeRecord(1), makeRecord(2)]);

        expect(result.find(s => s.status === 'resolved')?.count).toBe(2);
        expect(result.find(s => s.status === 'resolved')?.label).toBe('Resolvido');
    });

    it('inclui os 4 status mesmo sem relatos', () => {
        expect(computeStatusDistribution([])).toHaveLength(4);
    });
});

describe('pickRecentRecords', () => {
    it('ordena por data decrescente e limita a 5', () => {
        const records = [1, 2, 3, 4, 5, 6].map(id => makeRecord(id));

        expect(pickRecentRecords(records).map(r => r.id)).toEqual([6, 5, 4, 3, 2]);
    });

    it('não altera a lista original', () => {
        const records = [makeRecord(1), makeRecord(2)];

        pickRecentRecords(records);

        expect(records.map(r => r.id)).toEqual([1, 2]);
    });
});
