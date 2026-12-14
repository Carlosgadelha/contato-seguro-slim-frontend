import { describe, expect, it } from 'vitest';

import { makePersonSaveMessage } from './person.messages';

const ex = (statusCode: number, description = '') => ({
    statusCode,
    error: { type: 'T', description },
});

describe('makePersonSaveMessage', () => {
    it('traduz CPF já cadastrado (409)', () => {
        expect(makePersonSaveMessage(ex(409)))
            .toBe('Já existe uma pessoa cadastrada com este CPF.');
    });

    it('trata erro 500 como CPF de cadastro removido', () => {
        expect(makePersonSaveMessage(ex(500)))
            .toBe('Não foi possível salvar. Se este CPF pertenceu a um cadastro removido, ele não pode ser reutilizado.');
    });

    it('retorna null para outros erros (dicionário genérico)', () => {
        expect(makePersonSaveMessage(ex(422, 'Invalid email format'))).toBeNull();
    });
});
