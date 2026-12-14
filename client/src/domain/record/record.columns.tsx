import type { TableColumnsType } from 'antd';

import type { Company } from '@domain/company/company.type';

import { RecordAnonymityCell } from './components/RecordAnonymityCell';
import { RecordsActionsCell } from './components/RecordsActionsCell';
import { RECORD_STATUS_LABELS } from './record.labels';
import type { Record } from './record.type';

/** Relatos cuja empresa foi excluída chegam com `company: null`. */
export const renderCompanyName = (company: Company.Model | null): string =>
    company?.name ?? '—';

export const RECORD_COLUMNS: TableColumnsType<Record.Model> = [
    {
        title: 'ID',
        dataIndex: 'id',
        render: value => `#${value}`,
    },
    {
        title: 'Título',
        dataIndex: 'title',
    },
    {
        title: 'Empresa',
        dataIndex: 'company',
        render: (company: Company.Model | null) => renderCompanyName(company),
    },
    {
        title: 'Status',
        dataIndex: 'status',
        render: value => RECORD_STATUS_LABELS[value as Record.Status] ?? value,
    },
    {
        title: 'Anonimato',
        render: (_, record) => <RecordAnonymityCell recordId={record.id} />,
    },
    {
        render: (_, record) => <RecordsActionsCell record={record} />,
    },
];
