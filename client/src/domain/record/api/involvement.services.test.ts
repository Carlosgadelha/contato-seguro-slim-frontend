import { Request } from '@domain/@shared/request';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createInvolvement } from './create-involvement.service';
import { deleteInvolvement } from './delete-involvement.service';
import { listInvolvements } from './list-involvements.service';

vi.mock('@domain/@shared/request', () => ({
    Request: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));

describe('serviços de envolvimento', () => {
    beforeEach(() => vi.clearAllMocks());

    it('listInvolvements chama GET /records/:id/involvements', async () => {
        await listInvolvements(3);
        expect(Request.get).toHaveBeenCalledWith('/records/3/involvements');
    });

    it('createInvolvement chama POST /records/:id/involvements com o corpo', async () => {
        await createInvolvement(3, { person_id: 1, type: 'witness' });
        expect(Request.post).toHaveBeenCalledWith('/records/3/involvements', { person_id: 1, type: 'witness' });
    });

    it('deleteInvolvement chama DELETE /records/:id/involvements/:involvementId', async () => {
        await deleteInvolvement(3, 9);
        expect(Request.delete).toHaveBeenCalledWith('/records/3/involvements/9');
    });
});
