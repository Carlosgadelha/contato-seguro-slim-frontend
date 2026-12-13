import { RouterProvider } from 'react-router';

import { App as AntdAppProvider, ConfigProvider } from 'antd';

import { ANTD_LOCALE } from '@domain/@shared/locale';

import { router } from './router';

/** @see https://ant.design/components/overview/ */
export function App() {
    return (
        <ConfigProvider locale={ANTD_LOCALE}>
            <AntdAppProvider>
                <RouterProvider router={router} />
            </AntdAppProvider>
        </ConfigProvider>
    );
}
