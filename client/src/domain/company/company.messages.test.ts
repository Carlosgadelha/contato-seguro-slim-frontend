import { describe, expect, it } from 'vitest';

import { makeCompanyDeleteMessage, makeCompanySaveMessage } from './company.messages';

const ex = (statusCode: number, description = '') => ({
    statusCode,
    error: { type: 'T', description },
});

describe('makeCompanySaveMessage', () => {
    it('traduz CNPJ já cadastrado', () => {
        expect(makeCompanySaveMessage(ex(422, 'CNPJ already registered')))
            .toBe('Já existe uma empresa cadastrada com este CNPJ.');
    });

    it('trata erro 500 como CNPJ de empresa removida', () => {
        expect(makeCompanySaveMessage(ex(500, 'SQLSTATE...')))
            .toBe('Não foi possível salvar. Se este CNPJ pertenceu a uma empresa removida, ele não pode ser reutilizado.');
    });

    it('retorna null para outros erros (dicionário genérico)', () => {
        expect(makeCompanySaveMessage(ex(422, 'Invalid email format'))).toBeNull();
    });
});

describe('makeCompanyDeleteMessage', () => {
    it('traduz exclusão de empresa com relatos', () => {
        expect(makeCompanyDeleteMessage(ex(400, 'Cannot delete company with records')))
            .toBe('Não é possível excluir uma empresa que possui relatos vinculados.');
    });

    it('decide só pelo status 400, sem depender da descrição em inglês', () => {
        expect(makeCompanyDeleteMessage(ex(400, 'qualquer texto')))
            .toBe('Não é possível excluir uma empresa que possui relatos vinculados.');
    });

    it('retorna null para 404', () => {
        expect(makeCompanyDeleteMessage(ex(404))).toBeNull();
    });
});
