import { Button, Form } from 'antd';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { PersonFields } from './PersonFields';

function Harness() {
    return (
        <Form layout="vertical">
            <PersonFields />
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

    it('aplica máscara ao digitar o CPF', async () => {
        const user = userEvent.setup();
        renderWithApp(<Harness />);

        const input = screen.getByPlaceholderText('000.000.000-00');
        await user.type(input, '52998224725');

        expect(input).toHaveValue('529.982.247-25');
    });
});
