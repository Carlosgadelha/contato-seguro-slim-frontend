import type { Dayjs } from 'dayjs';

import { fromApiDate, toApiDate } from '@domain/@shared/date';
import { formatCpf, onlyDigits } from '@domain/@shared/document';

import type { Person } from './person.type';

export type PersonFormValues = {
    name: string;
    cpf: string;
    email: string;
    birth_date: Dayjs;
};

/** Converte os valores do formulário no corpo enviado à API (CPF só com dígitos, data YYYY-MM-DD). */
export const toPersonBody = (values: PersonFormValues): Person.Body => ({
    name: values.name.trim(),
    cpf: onlyDigits(values.cpf),
    email: values.email.trim(),
    birth_date: toApiDate(values.birth_date),
});

/** Converte uma pessoa da API nos valores iniciais do formulário (CPF mascarado, data como Dayjs). */
export const toPersonFormValues = (person: Person.Model): PersonFormValues => ({
    name: person.name,
    cpf: formatCpf(person.cpf),
    email: person.email,
    birth_date: fromApiDate(person.birth_date),
});
