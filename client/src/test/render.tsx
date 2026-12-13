import type { ReactElement } from 'react';

import { render, type RenderResult } from '@testing-library/react';
import { App } from 'antd';

/** Renderiza a interface dentro do `<App>` do antd (message, modal, notification). */
export function renderWithApp(ui: ReactElement): RenderResult {
    return render(<App>{ui}</App>);
}
