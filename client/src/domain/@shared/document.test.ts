import { describe, expect, it } from 'vitest';

import { formatCnpj, formatCpf, isValidCpf, onlyDigits } from './document';

describe('document', () => {
    it('remove tudo que não é dígito', () => {
        expect(onlyDigits(' 529.982.247-25 ')).toBe('52998224725');
    });

    it('formata CPF completo e parcial', () => {
        expect(formatCpf('52998224725')).toBe('529.982.247-25');
        expect(formatCpf('529982')).toBe('529.982');
        expect(formatCpf('')).toBe('');
    });

    it('formata CNPJ, inclusive com dígito verificador inválido', () => {
        expect(formatCnpj('11111111000191')).toBe('11.111.111/0001-91');
        expect(formatCnpj('22222222000100')).toBe('22.222.222/0001-00');
        expect(formatCnpj('112')).toBe('11.2');
    });

    it('valida CPF', () => {
        expect(isValidCpf('529.982.247-25')).toBe(true);
        expect(isValidCpf('52998224725')).toBe(true);
        expect(isValidCpf('529.982.247-26')).toBe(false);
        expect(isValidCpf('111.111.111-11')).toBe(false);
        expect(isValidCpf('1234567890')).toBe(false);
    });
});
