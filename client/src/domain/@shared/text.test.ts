import { describe, expect, it } from 'vitest';

import { normalizeSearch } from './text';

describe('text', () => {
    it('apara, passa para minúsculas e remove acentos', () => {
        expect(normalizeSearch('  João DA Silva ')).toBe('joao da silva');
    });
});
