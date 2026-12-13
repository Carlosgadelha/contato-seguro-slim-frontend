import { Menu as AntdMenu, type MenuProps, theme } from 'antd';
import AntdSider from 'antd/es/layout/Sider';

import type { RenderSiderProps } from './Root';

type SiderProps = RenderSiderProps & Pick<MenuProps, 'items' | 'defaultSelectedKeys'>;

export function Sider({ collapsed, onCollapse, isMobile, onBreakpoint, onNavigate, items, defaultSelectedKeys }: SiderProps) {
    const { token } = theme.useToken();

    return (
        <AntdSider
            width={200}
            collapsible
            breakpoint="md"
            collapsedWidth={isMobile ? 0 : 80}
            onBreakpoint={onBreakpoint}
            collapsed={collapsed}
            onCollapse={onCollapse}
            // No mobile, o menu aberto sobrepõe o conteúdo em vez de empurrá-lo.
            style={{
                background: token.colorBgContainer,
                ...(isMobile && { position: 'fixed', insetBlock: 0, insetInlineStart: 0, zIndex: 1000 }),
            }}
        >
            <AntdMenu
                mode="inline"
                theme="dark"
                items={items}
                defaultSelectedKeys={defaultSelectedKeys}
                onClick={onNavigate}
                style={{ height: '100%', borderRight: 0 }}
            />
        </AntdSider>
    );
}
