import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';

import { formatDate, fromApiDate, isFutureDate, toApiDate } from './date';

describe('date', () => {
    it('formata data da API para exibição', () => {
        expect(formatDate('1990-03-15')).toBe('15/03/1990');
    });

    it('devolve travessão para valor vazio ou inválido', () => {
        expect(formatDate(null)).toBe('—');
        expect(formatDate(undefined)).toBe('—');
        expect(formatDate('nada')).toBe('—');
    });

    it('converte ida e volta sem deslocamento de fuso', () => {
        expect(toApiDate(fromApiDate('1990-03-15'))).toBe('1990-03-15');
    });

    it('detecta datas futuras', () => {
        expect(isFutureDate(dayjs().add(1, 'day'))).toBe(true);
        expect(isFutureDate(dayjs())).toBe(false);
    });
});
