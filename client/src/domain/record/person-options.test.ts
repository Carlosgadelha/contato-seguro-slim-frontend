import type { Person } from '@domain/person/person.type';
import { describe, expect, it } from 'vitest';

import type { Involvement } from './involvement.type';
import { buildPersonOptions } from './person-options';

const base = {
    email: 'x@example.com',
    birth_date: '1990-03-15',
    created_at: '2025-01-01T00:00:00.000Z',
    updated_at: null,
    deleted_at: null,
};
const ana: Person.Model = { ...base, id: 1, name: 'Ana', cpf: '52998224725' };
const bruno: Person.Model = { ...base, id: 2, name: 'Bruno', cpf: '11144477735' };

const involvement: Involvement.Model = {
    id: 10,
    type: 'witness',
    record_id: 1,
    person_id: 1,
    created_at: '2025-01-01T00:00:00.000Z',
    updated_at: null,
    deleted_at: null,
    person: ana,
};

describe('buildPersonOptions', () => {
    it('desabilita pessoas já vinculadas e formata o CPF no rótulo', () => {
        expect(buildPersonOptions([ana, bruno], [involvement])).toEqual([
            { label: 'Ana — 529.982.247-25', value: 1, disabled: true },
            { label: 'Bruno — 111.444.777-35', value: 2, disabled: false },
        ]);
    });
});
