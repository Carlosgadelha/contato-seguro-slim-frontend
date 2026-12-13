import type { Involvement } from './involvement.type';

export const INVOLVEMENT_TYPE_LABELS: Record<Involvement.Type, string> = {
    whistleblower: 'Relatante',
    witness: 'Testemunha',
    victim: 'Vítima',
    denounced: 'Denunciado',
};

export const INVOLVEMENT_TYPE_OPTIONS: { label: string; value: Involvement.Type }[] =
    (Object.keys(INVOLVEMENT_TYPE_LABELS) as Involvement.Type[]).map(value => ({
        label: INVOLVEMENT_TYPE_LABELS[value],
        value,
    }));
