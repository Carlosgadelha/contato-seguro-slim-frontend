import { Menu as AntdMenu, type MenuProps, theme } from 'antd';
import AntdSider from 'antd/es/layout/Sider';

import { MOBILE_HEADER_HEIGHT, MOBILE_LAYERS } from './layout.constants';
import type { RenderSiderProps } from './Root';

type SiderProps = RenderSiderProps & Pick<MenuProps, 'items' | 'selectedKeys'>;

export function Sider({ collapsed, onCollapse, isMobile, onBreakpoint, onNavigate, items, selectedKeys }: SiderProps) {
    const { token } = theme.useToken();

    return (
        <AntdSider
            width={200}
            collapsible
            // No mobile, o botão do cabeçalho substitui a aba flutuante do antd.
            trigger={isMobile ? null : undefined}
            breakpoint="md"
            collapsedWidth={isMobile ? 0 : 80}
            onBreakpoint={onBreakpoint}
            collapsed={collapsed}
            onCollapse={onCollapse}
            // Desktop: fixo na tela ao rolar (sticky), mas no fluxo do layout, então o conteúdo
            // acompanha a largura do menu (200px/80px) sem sobreposição.
            // Mobile: abre fixo abaixo do cabeçalho, sobre o conteúdo, sem empurrá-lo.
            style={{
                background: token.colorBgContainer,
                overflow: 'auto',
                ...(isMobile
                    ? {
                        position: 'fixed',
                        top: MOBILE_HEADER_HEIGHT,
                        bottom: 0,
                        insetInlineStart: 0,
                        zIndex: MOBILE_LAYERS.sider,
                    }
                    : {
                        position: 'sticky',
                        top: 0,
                        height: '100vh',
                    }),
            }}
        >
            <AntdMenu
                mode="inline"
                theme="dark"
                items={items}
                selectedKeys={selectedKeys}
                onClick={onNavigate}
                style={{ height: '100%', borderRight: 0 }}
            />
        </AntdSider>
    );
}
