import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Request } from '@domain/@shared/request';

import { createPerson } from './create-person.service';
import { listPeople } from './list-people.service';
import { updatePerson } from './update-person.service';

vi.mock('@domain/@shared/request', () => ({
    Request: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

const body = {
    name: 'Ana',
    cpf: '52998224725',
    email: 'ana@x.com',
    birth_date: '1990-03-15',
};

describe('serviços de pessoa', () => {
    beforeEach(() => vi.clearAllMocks());

    it('listPeople chama GET /people', async () => {
        await listPeople();
        expect(Request.get).toHaveBeenCalledWith('/people');
    });

    it('createPerson chama POST /people com o corpo', async () => {
        await createPerson(body);
        expect(Request.post).toHaveBeenCalledWith('/people', body);
    });

    it('updatePerson chama PUT /people/:id com o corpo', async () => {
        await updatePerson(7, body);
        expect(Request.put).toHaveBeenCalledWith('/people/7', body);
    });
});
