import { RECORD_STATUS_LABELS } from '@domain/record/record.labels';
import type { Record } from '@domain/record/record.type';

export type StatusDistributionItem = { status: Record.Status; label: string; count: number };

export type AnonymityStats = {
    total: number;
    anonymous: number;
    identified: number;
    anonymousPercent: number | null;
};

const STATUS_ORDER = Object.keys(RECORD_STATUS_LABELS) as Record.Status[];

/** Inclui sempre os 4 status, mesmo os sem relatos. */
export function computeStatusDistribution(records: Record.Model[]): StatusDistributionItem[] {
    return STATUS_ORDER.map(status => ({
        status,
        label: RECORD_STATUS_LABELS[status],
        count: records.filter(record => record.status === status).length,
    }));
}

/** Mais recentes primeiro, sem alterar a lista original. */
export function pickRecentRecords(records: Record.Model[], limit = 5): Record.Model[] {
    return [...records]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, limit);
}

/** `anonymousPercent` é `null` quando não há relatos (evita `NaN%`). */
export function computeAnonymityStats(flags: boolean[]): AnonymityStats {
    const total = flags.length;
    const anonymous = flags.filter(Boolean).length;

    return {
        total,
        anonymous,
        identified: total - anonymous,
        anonymousPercent: total === 0 ? null : Math.round((anonymous / total) * 100),
    };
}
