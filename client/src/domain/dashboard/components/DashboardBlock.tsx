import type { ReactNode } from 'react';

import { Alert, Button, Card, Skeleton } from 'antd';

type Props = {
    title: string;
    testId: string;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
    children: ReactNode;
};

export function DashboardBlock({ title, testId, isLoading, error, onRetry, children }: Props) {
    return (
        <Card title={title} data-testid={testId} style={{ height: '100%' }}>
            {isLoading ? (
                <div data-testid="block-skeleton">
                    <Skeleton active />
                </div>
            ) : error !== null ? (
                <Alert
                    type="error"
                    showIcon
                    message={error}
                    action={<Button size="small" onClick={onRetry}>Tentar novamente</Button>}
                />
            ) : (
                children
            )}
        </Card>
    );
}
