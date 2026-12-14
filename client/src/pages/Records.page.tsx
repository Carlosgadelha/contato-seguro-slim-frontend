import { Fragment } from 'react';

import { Button, Row, Typography } from 'antd';

import { Show } from '@domain/@shared/Show';
import { Table } from '@domain/@shared/Table';
import { CompaniesContextProvider } from '@domain/company/Companies.context';
import { PeopleContextProvider } from '@domain/person/People.context';
import { CreateRecordModal } from '@domain/record/components/CreateRecordModal';
import { EditRecordModal } from '@domain/record/components/EditRecordModal';
import { RecordInvolvementsDrawer } from '@domain/record/components/RecordInvolvementsDrawer';
import { RECORD_COLUMNS } from '@domain/record/record.columns';
import { RecordsContextProvider } from '@domain/record/Records.context';

export function Records() {
    return (
        <CompaniesContextProvider>
            {() => (
                <PeopleContextProvider>
                    {() => (
                        <RecordsContextProvider>
                            {({
                                isLoading,
                                records,
                                setIsCreateModalVisible,
                                isCreateModalVisible,
                                isEditModalVisible,
                                isInvolvementsDrawerVisible,
                                setIsInvolvementsDrawerVisible,
                                record,
                                setRecordId,
                                refreshAnonymity,
                            }) => (
                                <Fragment>
                                    <main>
                                        <Row justify="space-between" align="middle" wrap gutter={[8, 8]}>
                                            <Typography.Title level={3}>
                                                Relatos
                                            </Typography.Title>

                                            <Button
                                                type="primary"
                                                onClick={() => setIsCreateModalVisible(true)}
                                            >
                                                Cadastrar
                                            </Button>
                                        </Row>

                                        <Table
                                            columns={RECORD_COLUMNS}
                                            dataSource={records}
                                            loading={isLoading}
                                        />
                                    </main>

                                    <Show when={isCreateModalVisible}>
                                        <CreateRecordModal />
                                    </Show>

                                    <Show when={isEditModalVisible}>
                                        <EditRecordModal />
                                    </Show>

                                    <Show when={isInvolvementsDrawerVisible}>
                                        {record && (
                                            <RecordInvolvementsDrawer
                                                record={record}
                                                onChange={() => refreshAnonymity(record.id)}
                                                onClose={() => {
                                                    setIsInvolvementsDrawerVisible(false);
                                                    setRecordId(null);
                                                }}
                                            />
                                        )}
                                    </Show>
                                </Fragment>
                            )}
                        </RecordsContextProvider>
                    )}
                </PeopleContextProvider>
            )}
        </CompaniesContextProvider>
    );
}
