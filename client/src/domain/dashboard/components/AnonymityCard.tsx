import { Flex, Progress, Statistic, theme, Typography } from 'antd';

import type { Record } from '@domain/record/record.type';

import { loadAnonymityFlags } from '../dashboard.loaders';
import { computeAnonymityStats } from '../dashboard.stats';
import { useAsyncBlock } from '../hooks/useAsyncBlock';
import { DashboardBlock } from './DashboardBlock';

type Props = {
    records: Record.Model[] | null;
    recordsLoading: boolean;
    recordsError: string | null;
    onRetryRecords: () => void;
};

export function AnonymityCard({ records, recordsLoading, recordsError, onRetryRecords }: Props) {
    const flags = useAsyncBlock(() => loadAnonymityFlags(records!), [records], { enabled: records !== null });

    const stats = computeAnonymityStats(flags.data ?? []);

    // Mesmas cores das tags do painel de envolvidos: dourado = anônimo, azul = identificado.
    const { token } = theme.useToken();

    return (
        <DashboardBlock
            title="Anonimato"
            testId="anonymity-card"
            isLoading={recordsError === null && (recordsLoading || flags.isLoading)}
            error={recordsError ?? flags.error}
            onRetry={recordsError !== null ? onRetryRecords : flags.reload}
        >
            {stats.anonymousPercent === null ? (
                <Typography.Text type="secondary">Sem relatos</Typography.Text>
            ) : (
                <Flex align="center" justify="center" gap={32} wrap>
                    <Progress
                        type="circle"
                        size={96}
                        percent={stats.anonymousPercent}
                        status="normal"
                        strokeColor={token.colorWarning}
                        trailColor={token.colorPrimary}
                        format={percent => `${percent}%`}
                    />

                    <Flex gap={32}>
                        <div data-testid="anonymity-anonymous">
                            <Statistic
                                title="Anônimos"
                                value={stats.anonymous}
                                valueStyle={{ color: token.colorWarning }}
                            />
                        </div>
                        <div data-testid="anonymity-identified">
                            <Statistic
                                title="Identificados"
                                value={stats.identified}
                                valueStyle={{ color: token.colorPrimary }}
                            />
                        </div>
                    </Flex>
                </Flex>
            )}
        </DashboardBlock>
    );
}
