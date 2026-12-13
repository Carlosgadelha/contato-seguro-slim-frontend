import { useState } from 'react';

import { Alert, App, Button, Drawer, Grid, Popconfirm, Skeleton, Space, type TableColumnsType, Tag, Typography } from 'antd';

import { formatCpf } from '@domain/@shared/document';
import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { Table } from '@domain/@shared/Table';

import { deleteInvolvement } from '../api/delete-involvement.service';
import { useRecordInvolvements } from '../hooks/useRecordInvolvements';
import { INVOLVEMENT_TYPE_LABELS } from '../involvement.labels';
import type { Involvement } from '../involvement.type';
import type { Record } from '../record.type';
import { AddInvolvementForm } from './AddInvolvementForm';

type Props = {
    record: Record.Model;
    onClose: () => void;
    /** Chamado após vincular ou remover um envolvido com sucesso. */
    onChange?: () => void;
};

export function RecordInvolvementsDrawer({ record, onClose, onChange }: Props) {
    const [removingId, setRemovingId] = useState<Involvement.Model['id'] | null>(null);

    const { data, isLoading, hasError, refetch } = useRecordInvolvements(record.id);

    const screens = Grid.useBreakpoint();
    const app = App.useApp();

    const involvements = data?.involvements ?? [];

    const handleRemove = async (involvement: Involvement.Model) => {
        setRemovingId(involvement.id);

        const response = await deleteInvolvement(record.id, involvement.id);

        setRemovingId(null);

        if (hasServiceError(response))
            return handleServiceError(app, response);

        onChange?.();
        await refetch();
    };

    const handleCreated = async () => {
        onChange?.();
        await refetch();
    };

    const columns: TableColumnsType<Involvement.Model> = [
        {
            title: 'Pessoa',
            render: (_, involvement) => involvement.person?.name ?? 'Pessoa removida',
        },
        {
            title: 'CPF',
            render: (_, involvement) =>
                involvement.person ? formatCpf(involvement.person.cpf) : '—',
        },
        {
            title: 'Tipo',
            dataIndex: 'type',
            render: (value: Involvement.Type) => INVOLVEMENT_TYPE_LABELS[value] ?? value,
        },
        {
            render: (_, involvement) => (
                <Popconfirm
                    title="Remover envolvido"
                    description="Essa pessoa não poderá ser vinculada novamente a este relato."
                    cancelText="Não"
                    okText="Sim"
                    okType="danger"
                    onConfirm={() => handleRemove(involvement)}
                >
                    <Button type="link" danger loading={removingId === involvement.id}>
                        Remover
                    </Button>
                </Popconfirm>
            ),
        },
    ];

    return (
        <Drawer
            open
            title={`Envolvidos — ${record.title}`}
            width={screens.md ? 640 : '100%'}
            onClose={onClose}
        >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                {hasError && (
                    <Alert
                        type="error"
                        showIcon
                        message="Não foi possível carregar os envolvidos deste relato."
                        action={<Button size="small" onClick={refetch}>Tentar novamente</Button>}
                    />
                )}

                {!data && isLoading && !hasError && <Skeleton active />}

                {data && !hasError && (
                    <>
                        <Space>
                            <Tag color={data.is_anonymous ? 'gold' : 'blue'}>
                                {data.is_anonymous ? 'Anônimo' : 'Identificado'}
                            </Tag>
                            <Typography.Text type="secondary">
                                {data.is_anonymous ? 'Nenhum relatante vinculado.' : 'Há relatante vinculado.'}
                            </Typography.Text>
                        </Space>

                        <AddInvolvementForm
                            recordId={record.id}
                            involvements={involvements}
                            onCreated={handleCreated}
                        />

                        <Table
                            columns={columns}
                            dataSource={involvements}
                            loading={isLoading}
                        />
                    </>
                )}
            </Space>
        </Drawer>
    );
}
