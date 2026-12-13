import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithApp } from '../../test/render';
import { Table } from './Table';

const columns = [{ title: 'Nome', dataIndex: 'name' }];

describe('Table', () => {
    it('rola horizontalmente por padrão', () => {
        const { container } = renderWithApp(<Table columns={columns} dataSource={[{ id: 1, name: 'A' }]} />);

        expect(container.querySelector('.ant-table-content')).toHaveStyle({ overflowX: 'auto' });
    });

    it('permite sobrescrever o scroll recebido via props', () => {
        const { container } = renderWithApp(
            <Table columns={columns} dataSource={[{ id: 1, name: 'A' }]} scroll={{ x: 300 }} />,
        );

        expect(container.querySelector('table')).toHaveStyle({ width: '300px', minWidth: '100%' });
    });

    it('mostra "Não há dados" quando vazio', () => {
        renderWithApp(<Table columns={columns} dataSource={[]} />);

        expect(screen.getByText('Não há dados')).toBeInTheDocument();
    });
});
