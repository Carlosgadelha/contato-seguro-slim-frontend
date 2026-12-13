import { Outlet } from 'react-router';

import { Grid, Layout as AntdLayout } from 'antd';

import dayjs from 'dayjs';

export function Content() {
    const screens = Grid.useBreakpoint();
    const currentYear = dayjs().year();

    return (
        // `minWidth: 0` deixa o conteúdo encolher ao lado do menu: tabelas largas rolam dentro do card.
        <AntdLayout style={{ padding: screens.md ? '0 24px' : 0, minWidth: 0 }}>
            <AntdLayout.Content style={{ padding: screens.md ? 24 : 12, margin: 0, minHeight: 200 }}>
                <Outlet />
            </AntdLayout.Content>

            <AntdLayout.Footer style={{ textAlign: 'center' }}>
                Contato Seguro Slim @{currentYear}
            </AntdLayout.Footer>
        </AntdLayout>
    );
}
