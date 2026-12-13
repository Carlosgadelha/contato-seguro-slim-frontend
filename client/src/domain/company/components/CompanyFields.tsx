import { Fragment } from 'react';

import { Form, Input } from 'antd';

import { formatCnpj, onlyDigits } from '@domain/@shared/document';

export type Values = {
    name: string;
    cnpj: string;
    email: string;
};

export function CompanyFields() {
    return (
        <Fragment>
            <Form.Item<Values>
                name="name"
                label="Nome"
                rules={[{ required: true, message: 'Por favor, digite um nome.' }]}
            >
                <Input placeholder="Nome da empresa" />
            </Form.Item>

            <Form.Item<Values>
                name="cnpj"
                label="CNPJ"
                normalize={formatCnpj}
                rules={[
                    { required: true, message: 'Por favor, digite um CNPJ.' },
                    {
                        validator: (_, value) =>
                            !value || onlyDigits(value).length === 14
                                ? Promise.resolve()
                                : Promise.reject(new Error('O CNPJ deve ter 14 dígitos.')),
                    },
                ]}
            >
                <Input placeholder="00.000.000/0000-00" maxLength={18} />
            </Form.Item>

            <Form.Item<Values>
                name="email"
                label="E-mail"
                rules={[
                    { required: true, message: 'Por favor, digite um e-mail.' },
                    { type: 'email', message: 'Por favor, digite um e-mail válido.' },
                ]}
            >
                <Input placeholder="E-mail de contato" />
            </Form.Item>
        </Fragment>
    );
}
