import { Skeleton, Tag, Tooltip } from 'antd';

import type { AnonymityState } from '../hooks/useRecordsAnonymity';
import type { Record } from '../record.type';
import { useRecordsContext } from '../Records.context';

type StatusProps = { state: AnonymityState | undefined };

/** Selo Anônimo/Identificado com estados de carregamento e falha. */
export function AnonymityStatus({ state }: StatusProps) {
    if (state === undefined || state === 'loading')
        return (
            <span role="status" aria-label="Verificando anonimato">
                <Skeleton.Button active size="small" />
            </span>
        );

    if (state === 'error')
        return (
            <Tooltip title="Não foi possível verificar. Abra os envolvidos do relato.">
                <span>—</span>
            </Tooltip>
        );

    return (
        <Tag color={state ? 'gold' : 'blue'}>
            {state ? 'Anônimo' : 'Identificado'}
        </Tag>
    );
}

type Props = { recordId: Record.Model['id'] };

export function RecordAnonymityCell({ recordId }: Props) {
    const { anonymityByRecordId } = useRecordsContext();

    return <AnonymityStatus state={anonymityByRecordId[recordId]} />;
}
