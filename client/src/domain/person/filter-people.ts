import { onlyDigits } from '@domain/@shared/document';
import { normalizeSearch } from '@domain/@shared/text';

import type { Person } from './person.type';

/** Filtra pessoas por nome (sem acento/caixa) e, se o termo tiver dígitos, também por CPF. */
export const filterPeople = (people: Person.Model[], term: string): Person.Model[] => {
    const normalizedTerm = normalizeSearch(term);
    if (!normalizedTerm) return people;

    const digits = onlyDigits(term);

    return people.filter(person =>
        normalizeSearch(person.name).includes(normalizedTerm)
        || (digits !== '' && person.cpf.includes(digits))
    );
};
