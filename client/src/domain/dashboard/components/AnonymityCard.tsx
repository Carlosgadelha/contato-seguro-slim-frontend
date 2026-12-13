import { Flex, Progress, Typography } from 'antd';

import type { Record } from '@domain/record/record.type';

import { loadAnonymityFlags } from '../dashboard.loaders';
import { computeAnonymityStats } from '../dashboard.stats';
import { useAsyncBlock } from '../hooks/useAsyncBlock';
import { DashboardBlock } from './DashboardBlock';

type Props = {
    records: Record.Model[] | null;
    recordsLoading: boolean;
    recordsError: string | null;
    onRetryRecords: () => void;
};

export function AnonymityCard({ records, recordsLoading, recordsError, onRetryRecords }: Props) {
    const flags = useAsyncBlock(() => loadAnonymityFlags(records!), [records], { enabled: records !== null });

    const stats = computeAnonymityStats(flags.data ?? []);

    return (
        <DashboardBlock
            title="Anonimato"
            testId="anonymity-card"
            isLoading={recordsError === null && (recordsLoading || flags.isLoading)}
            error={recordsError ?? flags.error}
            onRetry={recordsError !== null ? onRetryRecords : flags.reload}
        >
            {stats.anonymousPercent === null ? (
                <Typography.Text type="secondary">Sem relatos</Typography.Text>
            ) : (
                <Flex vertical gap={8}>
                    <Progress type="circle" percent={stats.anonymousPercent} format={percent => `${percent}%`} />
                    <Typography.Text>Anônimos: {stats.anonymous}</Typography.Text>
                    <Typography.Text>Identificados: {stats.identified}</Typography.Text>
                </Flex>
            )}
        </DashboardBlock>
    );
}
