import { describe, expect, it } from 'vitest';

import { makeCreateInvolvementMessage } from './involvement.messages';

const ex = (statusCode: number, description = '') => ({
    statusCode,
    error: { type: 'T', description },
});

describe('makeCreateInvolvementMessage', () => {
    it('traduz vínculo já existente (409)', () => {
        expect(makeCreateInvolvementMessage(ex(409)))
            .toBe('Esta pessoa já está vinculada a este relato.');
    });

    it('trata erro 500 como vínculo removido', () => {
        expect(makeCreateInvolvementMessage(ex(500)))
            .toBe('Não foi possível vincular. Se esta pessoa já foi vinculada e removida deste relato, ela não pode ser vinculada novamente.');
    });

    it('retorna null para outros erros', () => {
        expect(makeCreateInvolvementMessage(ex(404))).toBeNull();
    });
});
