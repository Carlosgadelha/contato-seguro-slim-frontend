import { theme } from 'antd';

import { describe, expect, it, vi } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { MOBILE_LAYERS } from './layout.constants';
import { Sider } from './Sider';

const renderSider = (isMobile: boolean) => renderWithApp(
    <Sider
        collapsed={isMobile}
        onCollapse={vi.fn()}
        isMobile={isMobile}
        onBreakpoint={vi.fn()}
        onNavigate={vi.fn()}
        items={[{ key: '/', label: 'Dashboard' }]}
    />,
);

describe('Sider', () => {
    it('no mobile, não renderiza a aba flutuante que sobrepõe o conteúdo', () => {
        const { container } = renderSider(true);

        expect(container.querySelector('.ant-layout-sider-zero-width-trigger')).toBeNull();
    });

    it('no desktop, mantém o gatilho de recolher no rodapé do menu', () => {
        const { container } = renderSider(false);

        expect(container.querySelector('.ant-layout-sider-trigger')).not.toBeNull();
    });

    it('no desktop, fica fixo na tela ao rolar e rola por dentro se tiver muitos itens', () => {
        const { container } = renderSider(false);

        expect(container.querySelector('aside')).toHaveStyle({
            position: 'sticky',
            top: '0px',
            height: '100vh',
            overflow: 'auto',
        });
    });

    it('no mobile, abre fixo abaixo do cabeçalho', () => {
        const { container } = renderSider(true);

        expect(container.querySelector('aside')).toHaveStyle({ position: 'fixed', top: '56px', bottom: '0px' });
    });

    it('no mobile, o menu aberto fica abaixo de drawers e modais do antd e acima do fundo escurecido', () => {
        const { zIndexPopupBase } = theme.getDesignToken();
        const { container } = renderSider(true);

        const siderZ = Number(container.querySelector<HTMLElement>('aside')?.style.zIndex);

        expect(siderZ).toBeLessThan(zIndexPopupBase);
        expect(siderZ).toBeGreaterThan(MOBILE_LAYERS.mask);
        expect(siderZ).toBeLessThan(MOBILE_LAYERS.header);
    });
});
