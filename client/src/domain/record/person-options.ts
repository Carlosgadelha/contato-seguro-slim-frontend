import { formatCpf } from '@domain/@shared/document';
import type { Person } from '@domain/person/person.type';

import type { Involvement } from './involvement.type';

/** Opções do Select de pessoas; quem já está vinculado ao relato fica desabilitado. */
export const buildPersonOptions = (
    people: Person.Model[],
    involvements: Involvement.Model[],
): { label: string; value: number; disabled: boolean }[] => {
    const linkedIds = new Set(involvements.map(involvement => involvement.person_id));

    return people.map(person => ({
        label: `${person.name} — ${formatCpf(person.cpf)}`,
        value: person.id,
        disabled: linkedIds.has(person.id),
    }));
};
