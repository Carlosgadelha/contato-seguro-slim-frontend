import type { Company } from '@domain/company/company.type';
import { describe, expect, it } from 'vitest';

import { renderCompanyName } from './record.columns';

const company: Company.Model = {
    id: 1,
    name: 'Acme',
    cnpj: '11222333000181',
    email: 'contato@acme.com',
    created_at: '2025-01-01T00:00:00.000Z',
    updated_at: '2025-01-01T00:00:00.000Z',
    deleted_at: null,
};

describe('renderCompanyName', () => {
    it('mostra traço quando a empresa foi excluída (company null)', () => {
        expect(renderCompanyName(null)).toBe('—');
    });

    it('mostra o nome da empresa', () => {
        expect(renderCompanyName(company)).toBe('Acme');
    });
});
