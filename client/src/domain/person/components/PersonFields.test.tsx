import { Button, Form } from 'antd';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { PersonFields } from './PersonFields';

function Harness({ originalCpf, initialCpf }: { originalCpf?: string; initialCpf?: string }) {
    return (
        <Form layout="vertical" initialValues={initialCpf ? { cpf: initialCpf } : undefined}>
            <PersonFields originalCpf={originalCpf} />
            <Button htmlType="submit">Enviar</Button>
        </Form>
    );
}

describe('PersonFields', () => {
    it('rejeita CPF com sequência repetida', async () => {
        const user = userEvent.setup();
        renderWithApp(<Harness />);

        await user.type(screen.getByPlaceholderText('000.000.000-00'), '11111111111');
        await user.click(screen.getByRole('button', { name: 'Enviar' }));

        expect(await screen.findByText('Informe um CPF válido.')).toBeInTheDocument();
    });

    it('aceita o CPF original (legado) inalterado na edição', async () => {
        const user = userEvent.setup();
        renderWithApp(<Harness originalCpf="12345678901" initialCpf="123.456.789-01" />);

        await user.click(screen.getByRole('button', { name: 'Enviar' }));

        // Aguarda a validação terminar (os demais campos obrigatórios falham), sem erro no CPF.
        expect(await screen.findByText('Por favor, digite o nome completo.')).toBeInTheDocument();
        expect(screen.queryByText('Informe um CPF válido.')).not.toBeInTheDocument();
    });

    it('valida por completo um CPF alterado na edição', async () => {
        const user = userEvent.setup();
        renderWithApp(<Harness originalCpf="12345678901" initialCpf="123.456.789-01" />);

        const input = screen.getByPlaceholderText('000.000.000-00');
        await user.clear(input);
        await user.type(input, '12345678900');
        await user.click(screen.getByRole('button', { name: 'Enviar' }));

        expect(await screen.findByText('Informe um CPF válido.')).toBeInTheDocument();
    });

    it('aplica máscara ao digitar o CPF', async () => {
        const user = userEvent.setup();
        renderWithApp(<Harness />);

        const input = screen.getByPlaceholderText('000.000.000-00');
        await user.type(input, '52998224725');

        expect(input).toHaveValue('529.982.247-25');
    });

    it('não perde dígitos ao colar CPF com espaços', async () => {
        const user = userEvent.setup();
        renderWithApp(<Harness />);

        const input = screen.getByPlaceholderText('000.000.000-00');
        await user.click(input);
        await user.paste(' 529.982.247-25 ');

        expect(input).toHaveValue('529.982.247-25');
    });

    it('abre o calendário da data de nascimento em português', async () => {
        const user = userEvent.setup();
        renderWithApp(<Harness />);

        await user.click(screen.getByPlaceholderText('DD/MM/AAAA'));

        expect(await screen.findByText('Hoje')).toBeInTheDocument();
    });
});
