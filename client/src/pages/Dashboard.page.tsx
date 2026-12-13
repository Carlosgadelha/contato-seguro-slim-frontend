import { useRef, useState } from 'react';

import { Alert, Button, Col, Flex, Row, Typography } from 'antd';

import { BgColorsOutlined } from '@ant-design/icons';
import { useAppearanceContext } from '@domain/@shared/appearance/Appearance.context';
import { Show } from '@domain/@shared/Show';
import { AnonymityCard } from '@domain/dashboard/components/AnonymityCard';
import { KpiCard } from '@domain/dashboard/components/KpiCard';
import { RecentRecordsCard } from '@domain/dashboard/components/RecentRecordsCard';
import { StatusDistributionCard } from '@domain/dashboard/components/StatusDistributionCard';
import { loadCompaniesCount, loadPeopleCount, loadRecords } from '@domain/dashboard/dashboard.loaders';
import { useAsyncBlock } from '@domain/dashboard/hooks/useAsyncBlock';
import { PeopleContextProvider } from '@domain/person/People.context';
import { RecordInvolvementsDrawer } from '@domain/record/components/RecordInvolvementsDrawer';
import type { Record } from '@domain/record/record.type';

export function Dashboard() {
    // Cada bloco carrega sozinho; os blocos de relatos compartilham uma única requisição.
    const records = useAsyncBlock(loadRecords, []);
    const companies = useAsyncBlock(loadCompaniesCount, []);
    const people = useAsyncBlock(loadPeopleCount, []);

    const { openDrawer: openAppearanceDrawer } = useAppearanceContext();

    // Atalho para os envolvidos de um relato recente. Se algo mudar no painel,
    // os blocos de relatos (inclusive o anonimato) recarregam ao fechá-lo.
    const [involvementsRecord, setInvolvementsRecord] = useState<Record.Model | null>(null);
    const hasInvolvementChangesRef = useRef(false);

    const handleCloseInvolvements = () => {
        setInvolvementsRecord(null);

        if (hasInvolvementChangesRef.current) {
            hasInvolvementChangesRef.current = false;
            records.reload();
        }
    };

    const recordsProps = {
        records: records.data,
        isLoading: records.isLoading,
        error: records.error,
        onRetry: records.reload,
    };

    return (
        <>
            <Flex justify="space-between" align="center" wrap gap={8}>
                <Typography.Title level={3}>Bem-vindo(a) ao Contato Seguro Slim!</Typography.Title>

                <Button icon={<BgColorsOutlined />} onClick={openAppearanceDrawer}>
                    Aparência e acessibilidade
                </Button>
            </Flex>

            <Alert
                type="warning"
                showIcon
                message="Aviso sobre os dados de exemplo"
                description="Os dados cadastrados neste ambiente são meramente ilustrativos e foram gerados para fins de desenvolvimento e teste. Empresas, relatos e demais informações são fictícios. Qualquer semelhança com pessoas, empresas ou situações reais é mera coincidência."
            />

            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col xs={24} sm={12} lg={8}>
                    <KpiCard
                        title="Relatos"
                        testId="kpi-records"
                        value={records.data?.length ?? null}
                        isLoading={records.isLoading}
                        error={records.error}
                        onRetry={records.reload}
                    />
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <KpiCard
                        title="Empresas"
                        testId="kpi-companies"
                        value={companies.data}
                        isLoading={companies.isLoading}
                        error={companies.error}
                        onRetry={companies.reload}
                    />
                </Col>
                <Col xs={24} sm={12} lg={8}>
                    <KpiCard
                        title="Pessoas"
                        testId="kpi-people"
                        value={people.data}
                        isLoading={people.isLoading}
                        error={people.error}
                        onRetry={people.reload}
                    />
                </Col>
                <Col xs={24} lg={12}>
                    <StatusDistributionCard {...recordsProps} />
                </Col>
                <Col xs={24} lg={12}>
                    <AnonymityCard
                        records={records.data}
                        recordsLoading={records.isLoading}
                        recordsError={records.error}
                        onRetryRecords={records.reload}
                    />
                </Col>
                <Col xs={24}>
                    <RecentRecordsCard {...recordsProps} onOpenInvolvements={setInvolvementsRecord} />
                </Col>
            </Row>

            <Show when={involvementsRecord !== null}>
                {involvementsRecord && (
                    <PeopleContextProvider>
                        {() => (
                            <RecordInvolvementsDrawer
                                record={involvementsRecord}
                                onChange={() => { hasInvolvementChangesRef.current = true; }}
                                onClose={handleCloseInvolvements}
                            />
                        )}
                    </PeopleContextProvider>
                )}
            </Show>
        </>
    );
}
