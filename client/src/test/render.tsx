import type { ReactElement } from 'react';

import { App } from 'antd';

import { AppearanceContextProvider } from '@domain/@shared/appearance/Appearance.context';
import { render, type RenderResult } from '@testing-library/react';

/** Renderiza a interface como no `App`: aparência (tema, fonte, locale pt-BR) e `<App>` do antd. */
export function renderWithApp(ui: ReactElement): RenderResult {
    return render(
        <AppearanceContextProvider>
            <App>{ui}</App>
        </AppearanceContextProvider>,
    );
}
