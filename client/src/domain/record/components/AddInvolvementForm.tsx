import { useState } from 'react';

import { App, Button, Form, Select } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { matchesPersonSearch } from '@domain/person/filter-people';
import { usePeopleContext } from '@domain/person/People.context';

import { createInvolvement } from '../api/create-involvement.service';
import { INVOLVEMENT_TYPE_OPTIONS } from '../involvement.labels';
import { makeCreateInvolvementMessage } from '../involvement.messages';
import type { Involvement } from '../involvement.type';
import { buildPersonOptions } from '../person-options';
import type { Record } from '../record.type';

type Props = {
    recordId: Record.Model['id'];
    involvements: Involvement.Model[];
    onCreated: () => Promise<void> | void;
};

export function AddInvolvementForm({ recordId, involvements, onCreated }: Props) {
    const [isSending, setIsSending] = useState(false);
    const [form] = Form.useForm<Involvement.Body>();

    const { people, isLoading } = usePeopleContext();

    const app = App.useApp();

    const options = buildPersonOptions(people, involvements);

    const handleFinish = async (values: Involvement.Body) => {
        setIsSending(true);

        try {
            const response = await createInvolvement(recordId, values);

            if (hasServiceError(response))
                return handleServiceError(app, response, makeCreateInvolvementMessage);

            form.resetFields();
            // Só libera o botão após recarregar a lista, para o seletor já bloquear a pessoa vinculada.
            await onCreated();
        } finally {
            setIsSending(false);
        }
    };

    return (
        <Form form={form} layout="vertical" onFinish={handleFinish}>
            <Form.Item
                name="person_id"
                label="Pessoa"
                rules={[{ required: true, message: 'Selecione uma pessoa' }]}
            >
                <Select
                    showSearch
                    loading={isLoading}
                    placeholder="Selecione uma pessoa"
                    options={options}
                    filterOption={(input, option) => {
                        const person = people.find(item => item.id === option?.value);

                        return person !== undefined && matchesPersonSearch(person, input);
                    }}
                />
            </Form.Item>

            <Form.Item
                name="type"
                label="Tipo"
                rules={[{ required: true, message: 'Selecione o tipo' }]}
            >
                <Select placeholder="Selecione o tipo" options={INVOLVEMENT_TYPE_OPTIONS} />
            </Form.Item>

            <Button type="primary" htmlType="submit" loading={isSending}>
                Vincular
            </Button>
        </Form>
    );
}
