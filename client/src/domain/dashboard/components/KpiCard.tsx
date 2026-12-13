import { Statistic } from 'antd';

import { DashboardBlock } from './DashboardBlock';

type Props = {
    title: string;
    testId: string;
    value: number | null;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
};

export function KpiCard({ title, testId, value, isLoading, error, onRetry }: Props) {
    return (
        <DashboardBlock title={title} testId={testId} isLoading={isLoading} error={error} onRetry={onRetry}>
            <Statistic value={value ?? 0} />
        </DashboardBlock>
    );
}
