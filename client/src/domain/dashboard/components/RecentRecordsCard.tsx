import { List, Typography } from 'antd';

import { formatDate } from '@domain/@shared/date';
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

// `created_at` pode vir com horário; formatDate espera só YYYY-MM-DD (sem deslocamento de fuso).
export function RecentRecordsCard({ records, isLoading, error, onRetry }: Props) {
    return (
        <DashboardBlock title="Relatos recentes" testId="recent-records" isLoading={isLoading} error={error} onRetry={onRetry}>
            <List
                locale={{ emptyText: 'Nenhum relato cadastrado' }}
                dataSource={pickRecentRecords(records ?? [])}
                renderItem={record => (
                    <List.Item key={record.id} extra={<Typography.Text type="secondary">{formatDate(record.created_at.slice(0, 10))}</Typography.Text>}>
                        <List.Item.Meta title={record.title} description={RECORD_STATUS_LABELS[record.status]} />
                    </List.Item>
                )}
            />
        </DashboardBlock>
    );
}
