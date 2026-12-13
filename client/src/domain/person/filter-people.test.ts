import { describe, expect, it } from 'vitest';

import { filterPeople, matchesPersonSearch } from './filter-people';
import type { Person } from './person.type';

const make = (id: number, name: string, cpf: string): Person.Model => ({
    id,
    name,
    cpf,
    email: `${id}@x.com`,
    birth_date: '1990-01-01',
    created_at: '',
    updated_at: null,
    deleted_at: null,
});

const joao = make(1, 'João Silva', '52998224725');
const maria = make(2, 'Maria', '11144477735');
const people = [joao, maria];

describe('filterPeople', () => {
    it('retorna todos com termo vazio', () => {
        expect(filterPeople(people, '')).toHaveLength(2);
    });

    it('ignora acentos e caixa', () => {
        expect(filterPeople(people, 'joao')).toEqual([joao]);
        expect(filterPeople(people, 'SILVA')).toEqual([joao]);
    });

    it('busca por CPF parcial mascarado ou completo', () => {
        expect(filterPeople(people, '529.982')).toEqual([joao]);
        expect(filterPeople(people, '11144477735')).toEqual([maria]);
    });

    it('busca por CPF só com dígitos e atravessando a pontuação', () => {
        expect(filterPeople(people, '52998224725')).toEqual([joao]);
        expect(filterPeople(people, '529.982.247-25')).toEqual([joao]);
        expect(filterPeople(people, '529982')).toEqual([joao]);
    });

    it('termo misto como "ana 1" casa só por nome, não por CPF', () => {
        const ana = make(3, 'Ana', '11144477735');
        expect(matchesPersonSearch(ana, 'ana 1')).toBe(false);
        expect(matchesPersonSearch(ana, 'ana')).toBe(true);
    });

    it('termo só com espaços retorna todos', () => {
        expect(filterPeople(people, '   ')).toHaveLength(2);
        expect(matchesPersonSearch(joao, '   ')).toBe(true);
    });

    it('retorna vazio quando nada corresponde', () => {
        expect(filterPeople(people, 'zzz')).toEqual([]);
    });
});
