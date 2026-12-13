import { Flex, Progress, Typography } from 'antd';

import type { Record } from '@domain/record/record.type';

import { computeStatusDistribution } from '../dashboard.stats';
import { DashboardBlock } from './DashboardBlock';

type Props = {
    records: Record.Model[] | null;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
};

export function StatusDistributionCard({ records, isLoading, error, onRetry }: Props) {
    const distribution = computeStatusDistribution(records ?? []);
    const total = records?.length ?? 0;

    return (
        <DashboardBlock title="Relatos por status" testId="status-distribution" isLoading={isLoading} error={error} onRetry={onRetry}>
            <Flex vertical gap={12}>
                {distribution.map(item => (
                    <div key={item.status}>
                        <Flex justify="space-between">
                            <Typography.Text>{item.label}</Typography.Text>
                            <Typography.Text strong>{item.count}</Typography.Text>
                        </Flex>
                        <Progress
                            percent={total === 0 ? 0 : Math.round((item.count / total) * 100)}
                            showInfo={false}
                            size="small"
                        />
                    </div>
                ))}
            </Flex>
        </DashboardBlock>
    );
}
