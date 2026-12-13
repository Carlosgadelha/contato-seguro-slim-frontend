import { Outlet } from 'react-router';

import { Grid, Layout as AntdLayout } from 'antd';

import dayjs from 'dayjs';

export function Content() {
    const screens = Grid.useBreakpoint();
    const currentYear = dayjs().year();

    return (
        <AntdLayout style={{ padding: screens.md ? '0 24px' : 0 }}>
            <AntdLayout.Content style={{ padding: screens.md ? 24 : 12, margin: 0, minHeight: 200 }}>
                <Outlet />
            </AntdLayout.Content>

            <AntdLayout.Footer style={{ textAlign: 'center' }}>
                Contato Seguro Slim @{currentYear}
            </AntdLayout.Footer>
        </AntdLayout>
    );
}
