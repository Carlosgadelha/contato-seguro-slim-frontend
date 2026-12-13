import { Fragment } from 'react';

import { DatePicker, Form, Input } from 'antd';

import { DATE_DISPLAY_FORMAT, isFutureDate } from '@domain/@shared/date';
import { formatCpf, isValidCpf, onlyDigits } from '@domain/@shared/document';

import type { PersonFormValues } from '../person.mapper';

type Props = {
    /** CPF já salvo (só dígitos), na edição: se inalterado, exige apenas 11 dígitos (cadastros legados). */
    originalCpf?: string;
};

export function PersonFields({ originalCpf }: Props) {
    return (
        <Fragment>
            <Form.Item<PersonFormValues>
                name="name"
                label="Nome"
                rules={[{ required: true, message: 'Por favor, digite o nome completo.' }]}
            >
                <Input placeholder="Nome completo" />
            </Form.Item>

            <Form.Item<PersonFormValues>
                name="cpf"
                label="CPF"
                normalize={formatCpf}
                rules={[
                    { required: true, message: 'Por favor, digite um CPF.' },
                    {
                        validator: (_, value) => {
                            if (!value) return Promise.resolve();

                            const digits = onlyDigits(value);

                            // CPF original inalterado: valida só o tamanho (seeds/legado podem ter dígitos verificadores inválidos).
                            if (originalCpf !== undefined && digits === originalCpf)
                                return digits.length === 11
                                    ? Promise.resolve()
                                    : Promise.reject(new Error('O CPF deve conter 11 dígitos.'));

                            return isValidCpf(value)
                                ? Promise.resolve()
                                : Promise.reject(new Error('Informe um CPF válido.'));
                        },
                    },
                ]}
            >
                <Input placeholder="000.000.000-00" maxLength={14} />
            </Form.Item>

            <Form.Item<PersonFormValues>
                name="email"
                label="E-mail"
                rules={[
                    { required: true, message: 'Por favor, digite um e-mail.' },
                    { type: 'email', message: 'Por favor, digite um e-mail válido.' },
                ]}
            >
                <Input placeholder="E-mail de contato" />
            </Form.Item>

            <Form.Item<PersonFormValues>
                name="birth_date"
                label="Data de nascimento"
                rules={[
                    { required: true, message: 'Por favor, informe a data de nascimento.' },
                    {
                        validator: (_, value) =>
                            !value || !isFutureDate(value)
                                ? Promise.resolve()
                                : Promise.reject(new Error('A data de nascimento não pode estar no futuro.')),
                    },
                ]}
            >
                <DatePicker
                    format={DATE_DISPLAY_FORMAT}
                    placeholder="DD/MM/AAAA"
                    disabledDate={isFutureDate}
                    style={{ width: '100%' }}
                />
            </Form.Item>
        </Fragment>
    );
}
