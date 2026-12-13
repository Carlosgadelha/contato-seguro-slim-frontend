import { onlyDigits } from '@domain/@shared/document';
import { normalizeSearch } from '@domain/@shared/text';

import type { Person } from './person.type';

// Termo que parece um CPF: apenas dígitos, pontos, hífens e espaços.
const CPF_LIKE_TERM = /^[\d.\-\s]+$/;

/** Verifica se a pessoa casa com o termo: por nome (sem acento/caixa) ou, se o termo parece um CPF, por dígitos do CPF. */
export const matchesPersonSearch = (person: Person.Model, term: string): boolean => {
    const normalizedTerm = normalizeSearch(term);
    if (!normalizedTerm) return true;

    if (normalizeSearch(person.name).includes(normalizedTerm)) return true;

    const digits = onlyDigits(term);

    return digits !== '' && CPF_LIKE_TERM.test(term) && person.cpf.includes(digits);
};

/** Filtra pessoas por nome (sem acento/caixa) e, se o termo parecer um CPF, também por CPF. */
export const filterPeople = (people: Person.Model[], term: string): Person.Model[] =>
    people.filter(person => matchesPersonSearch(person, term));
