import { RouterProvider } from 'react-router';

import { App as AntdAppProvider } from 'antd';

import { AppearanceContextProvider } from '@domain/@shared/appearance/Appearance.context';

import { router } from './router';

/** @see https://ant.design/components/overview/ */
export function App() {
    return (
        <AppearanceContextProvider>
            <AntdAppProvider>
                <RouterProvider router={router} />
            </AntdAppProvider>
        </AppearanceContextProvider>
    );
}
