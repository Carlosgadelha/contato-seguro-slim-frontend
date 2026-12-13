import { describe, expect, it } from 'vitest';

import { fromApiDate } from '@domain/@shared/date';

import type { Person } from './person.type';
import { toPersonBody, toPersonFormValues } from './person.mapper';

const person: Person.Model = {
    id: 1,
    name: 'Ana',
    cpf: '52998224725',
    email: 'ana@x.com',
    birth_date: '1990-03-15',
    created_at: '',
    updated_at: null,
    deleted_at: null,
};

const body = {
    name: 'Ana',
    cpf: '52998224725',
    email: 'ana@x.com',
    birth_date: '1990-03-15',
};

describe('person.mapper', () => {
    it('normaliza espaços e CPF colado com máscara', () => {
        expect(toPersonBody({
            name: '  Ana  ',
            cpf: ' 529.982.247-25 ',
            email: ' ana@x.com ',
            birth_date: fromApiDate('1990-03-15'),
        })).toEqual(body);
    });

    it('formata o CPF para o formulário', () => {
        expect(toPersonFormValues(person).cpf).toBe('529.982.247-25');
    });

    it('faz ida e volta sem deslocar a data', () => {
        expect(toPersonBody(toPersonFormValues(person))).toEqual(body);
    });
});
