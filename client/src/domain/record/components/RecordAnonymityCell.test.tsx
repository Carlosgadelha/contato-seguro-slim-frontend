import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { AnonymityStatus } from './RecordAnonymityCell';

describe('AnonymityStatus', () => {
    it('mostra Anônimo quando não há relatante', () => {
        renderWithApp(<AnonymityStatus state={true} />);

        expect(screen.getByText('Anônimo')).toBeInTheDocument();
    });

    it('mostra Identificado quando há relatante', () => {
        renderWithApp(<AnonymityStatus state={false} />);

        expect(screen.getByText('Identificado')).toBeInTheDocument();
    });

    it('mostra carregamento enquanto consulta', () => {
        renderWithApp(<AnonymityStatus state="loading" />);

        expect(screen.getByLabelText('Verificando anonimato')).toBeInTheDocument();
        expect(screen.queryByText('Anônimo')).not.toBeInTheDocument();
    });

    it('mostra traço quando a consulta falha', () => {
        renderWithApp(<AnonymityStatus state="error" />);

        expect(screen.getByText('—')).toBeInTheDocument();
    });
});
