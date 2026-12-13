import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';

import { formatDate, formatTimestamp, fromApiDate, isFutureDate, toApiDate } from './date';

describe('date', () => {
    it('formata data da API para exibição', () => {
        expect(formatDate('1990-03-15')).toBe('15/03/1990');
    });

    it('devolve travessão para valor vazio ou inválido', () => {
        expect(formatDate(null)).toBe('—');
        expect(formatDate(undefined)).toBe('—');
        expect(formatDate('nada')).toBe('—');
    });

    it('formata timestamp ISO no fuso local', () => {
        expect(formatTimestamp('2026-06-11T01:00:00.000000Z')).toBe('10/06/2026');
    });

    it('formatTimestamp devolve travessão para vazio ou inválido', () => {
        expect(formatTimestamp(null)).toBe('—');
        expect(formatTimestamp(undefined)).toBe('—');
        expect(formatTimestamp('nada')).toBe('—');
    });

    it('converte ida e volta sem deslocamento de fuso', () => {
        expect(toApiDate(fromApiDate('1990-03-15'))).toBe('1990-03-15');
    });

    it('detecta datas futuras', () => {
        expect(isFutureDate(dayjs().add(1, 'day'))).toBe(true);
        expect(isFutureDate(dayjs())).toBe(false);
    });
});
