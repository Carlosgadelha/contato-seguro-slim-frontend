import { Fragment } from 'react';

import { Button, Input, Row, type TableColumnsType, Typography } from 'antd';

import { formatDate } from '@domain/@shared/date';
import { formatCpf } from '@domain/@shared/document';
import { Show } from '@domain/@shared/Show';
import { Table } from '@domain/@shared/Table';
import { CreatePersonModal } from '@domain/person/components/CreatePersonModal';
import { EditPersonModal } from '@domain/person/components/EditPersonModal';
import { PeopleActionsCell } from '@domain/person/components/PeopleActionsCell';
import { PeopleContextProvider } from '@domain/person/People.context';
import type { Person } from '@domain/person/person.type';

const COLUMNS: TableColumnsType<Person.Model> = [
    {
        title: 'ID',
        dataIndex: 'id',
        render: value => `#${value}`,
    },
    {
        title: 'Nome',
        dataIndex: 'name',
    },
    {
        title: 'CPF',
        dataIndex: 'cpf',
        render: formatCpf,
    },
    {
        title: 'E-mail',
        dataIndex: 'email',
    },
    {
        title: 'Nascimento',
        dataIndex: 'birth_date',
        render: formatDate,
    },
    {
        render: (_, record) => <PeopleActionsCell person={record} />,
    },
];

export function People() {
    return (
        <PeopleContextProvider>
            {({
                isLoading,
                filteredPeople,
                searchTerm,
                setSearchTerm,
                setIsCreateModalVisible,
                isCreateModalVisible,
                isEditModalVisible,
            }) => (
                <Fragment>
                    <main>
                        <Row justify="space-between" align="middle" wrap gutter={[8, 8]}>
                            <Typography.Title level={3}>
                                Pessoas
                            </Typography.Title>

                            <Button
                                type="primary"
                                onClick={() => setIsCreateModalVisible(true)}
                            >
                                Cadastrar
                            </Button>
                        </Row>

                        <Input.Search
                            allowClear
                            placeholder="Buscar por nome ou CPF"
                            value={searchTerm}
                            onChange={event => setSearchTerm(event.target.value)}
                            style={{ marginBottom: 16, maxWidth: 400 }}
                        />

                        <Table
                            columns={COLUMNS}
                            dataSource={filteredPeople}
                            loading={isLoading}
                        />
                    </main>

                    <Show when={isCreateModalVisible}>
                        <CreatePersonModal />
                    </Show>

                    <Show when={isEditModalVisible}>
                        <EditPersonModal />
                    </Show>
                </Fragment>
            )}
        </PeopleContextProvider>
    );
}
