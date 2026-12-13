import type { ReactElement } from 'react';

import { App } from 'antd';

import { render, type RenderResult } from '@testing-library/react';

/** Renderiza a interface dentro do `<App>` do antd (message, modal, notification). */
export function renderWithApp(ui: ReactElement): RenderResult {
    return render(<App>{ui}</App>);
}
