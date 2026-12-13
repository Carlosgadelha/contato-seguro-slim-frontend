import { Alert, Col, Row, Typography } from 'antd';

import { AnonymityCard } from '@domain/dashboard/components/AnonymityCard';
import { KpiCard } from '@domain/dashboard/components/KpiCard';
import { RecentRecordsCard } from '@domain/dashboard/components/RecentRecordsCard';
import { StatusDistributionCard } from '@domain/dashboard/components/StatusDistributionCard';
import { loadCompaniesCount, loadPeopleCount, loadRecords } from '@domain/dashboard/dashboard.loaders';
import { useAsyncBlock } from '@domain/dashboard/hooks/useAsyncBlock';

export function Dashboard() {
    // Cada bloco carrega sozinho; os blocos de relatos compartilham uma única requisição.
    const records = useAsyncBlock(loadRecords, []);
    const companies = useAsyncBlock(loadCompaniesCount, []);
    const people = useAsyncBlock(loadPeopleCount, []);

    const recordsProps = {
        records: records.data,
        isLoading: records.isLoading,
        error: records.error,
        onRetry: records.reload,
    };

    return (
        <>
            <Typography.Title level={3}>Bem-vindo(a) ao Contato Seguro Slim!</Typography.Title>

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
                    <RecentRecordsCard {...recordsProps} />
                </Col>
            </Row>
        </>
    );
}
