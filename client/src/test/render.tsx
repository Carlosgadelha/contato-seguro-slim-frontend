import type { ReactElement } from 'react';

import { App, ConfigProvider } from 'antd';

import { ANTD_LOCALE } from '@domain/@shared/locale';
import { render, type RenderResult } from '@testing-library/react';

/** Renderiza a interface como no `App`: locale pt-BR e `<App>` do antd (message, modal, notification). */
export function renderWithApp(ui: ReactElement): RenderResult {
    return render(
        <ConfigProvider locale={ANTD_LOCALE}>
            <App>{ui}</App>
        </ConfigProvider>,
    );
}
