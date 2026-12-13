import { List, Typography } from 'antd';

import { formatTimestamp } from '@domain/@shared/date';
import { RECORD_STATUS_LABELS } from '@domain/record/record.labels';
import type { Record } from '@domain/record/record.type';

import { pickRecentRecords } from '../dashboard.stats';
import { DashboardBlock } from './DashboardBlock';

type Props = {
    records: Record.Model[] | null;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
};

export function RecentRecordsCard({ records, isLoading, error, onRetry }: Props) {
    return (
        <DashboardBlock title="Relatos recentes" testId="recent-records" isLoading={isLoading} error={error} onRetry={onRetry}>
            <List
                locale={{ emptyText: 'Nenhum relato cadastrado' }}
                dataSource={pickRecentRecords(records ?? [])}
                renderItem={record => (
                    <List.Item key={record.id} extra={<Typography.Text type="secondary">{formatTimestamp(record.created_at)}</Typography.Text>}>
                        <List.Item.Meta title={record.title} description={RECORD_STATUS_LABELS[record.status]} />
                    </List.Item>
                )}
            />
        </DashboardBlock>
    );
}
