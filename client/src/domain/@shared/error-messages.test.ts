import { describe, expect, it } from 'vitest';

import { translateServiceError, translateValidationMessage, unwrapServiceResponse } from './error-messages';

describe('error-messages', () => {
    it('traduz falha de rede', () =>
        expect(translateServiceError(new TypeError('Failed to fetch'))).toBe('Não foi possível conectar ao servidor.'));

    it('resposta que não é JSON (SyntaxError) é tratada como erro interno, não como falha de rede', () => {
        expect(translateServiceError(new SyntaxError('Unexpected token <'))).toBe('Ocorreu um erro interno. Tente novamente mais tarde.');
        expect(translateServiceError(new SyntaxError('Unexpected token <'), ({ statusCode }) => statusCode === 500 ? 'Falha ao salvar' : null)).toBe('Falha ao salvar');
    });

    it('usa makeMessage quando ele responde', () =>
        expect(translateServiceError({ statusCode: 409, error: { type: 'CONFLICT', description: 'x' } }, () => 'Custom')).toBe('Custom'));

    it('nunca exibe SQL de um 500', () => {
        const msg = translateServiceError({ statusCode: 500, error: { type: 'SERVER_ERROR', description: 'SQLSTATE[23000]: Duplicate entry' } });
        expect(msg).toBe('Ocorreu um erro interno. Tente novamente mais tarde.');
    });

    it('traduz 422 conhecido e desconhecido', () => {
        expect(translateServiceError({ statusCode: 422, error: { type: 'V', description: 'Invalid email format' } })).toBe('E-mail inválido.');
        expect(translateServiceError({ statusCode: 422, error: { type: 'V', description: 'Whatever' } })).toBe('Verifique os dados informados.');
        expect(translateValidationMessage('Invalid type. Must be one of: witness')).toBe('Tipo de envolvimento inválido.');
        expect(translateValidationMessage('Invalid status value')).toBe('Status inválido.');
        expect(translateValidationMessage(undefined)).toBe('Verifique os dados informados.');
    });

    it('não confunde chaves de protótipo com descrições conhecidas', () => {
        expect(translateValidationMessage('constructor')).toBe('Verifique os dados informados.');
    });

    it('usa genéricos para 400/404/409 e para status sem error', () => {
        expect(translateServiceError({ statusCode: 404, error: { type: 'N', description: 'Record not found' } })).toBe('O registro não foi encontrado. Ele pode ter sido removido.');
        expect(translateServiceError({ statusCode: 500 })).toBe('Ocorreu um erro interno. Tente novamente mais tarde.');
    });

    it('unwrapServiceResponse devolve data ou lança mensagem traduzida', () => {
        expect(unwrapServiceResponse({ statusCode: 200, data: { a: 1 } })).toEqual({ a: 1 });
        expect(() => unwrapServiceResponse({ statusCode: 404, error: { type: 'N', description: 'x' } })).toThrow('O registro não foi encontrado. Ele pode ter sido removido.');
    });
});
