import { type ReactNode, useState } from 'react';

import { Button, Layout as AntdLayout, type SiderProps as AntdSiderProps, theme, Typography } from 'antd';

import { CloseOutlined, MenuOutlined } from '@ant-design/icons';

/** Altura do cabeçalho mobile; o menu aberto começa logo abaixo dele. */
export const MOBILE_HEADER_HEIGHT = 56;

export type RenderSiderProps = {
    collapsed: NonNullable<AntdSiderProps['collapsed']>,
    onCollapse: NonNullable<AntdSiderProps['onCollapse']>,
    isMobile: boolean,
    onBreakpoint: (broken: boolean) => void,
    onNavigate: () => void,
};

type Props = {
    sider: (props: RenderSiderProps) => ReactNode,
    content: () => ReactNode,
}

export function Root({ sider, content }: Props) {    
    const [collapsed, setCollapsed] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    const { token } = theme.useToken();

    // Ao atingir o breakpoint, o menu é recolhido; ao voltar para o desktop, é reaberto.
    const handleBreakpoint = (broken: boolean) => {
        setIsMobile(broken);
        setCollapsed(broken);
    };

    // No mobile, o menu é recolhido após escolher um item.
    const handleNavigate = () => {
        if (isMobile)
            setCollapsed(true);
    };

    return (
        <AntdLayout style={{ minHeight: '100vh' }}>
            {/* No mobile, o botão do menu fica no topo, no fluxo normal e fixo ao rolar (sem aba flutuante sobre o conteúdo). */}
            {isMobile && (
                <AntdLayout.Header
                    style={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 1001,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        height: MOBILE_HEADER_HEIGHT,
                        lineHeight: `${MOBILE_HEADER_HEIGHT}px`,
                        paddingInline: 8,
                    }}
                >
                    <Button
                        type="text"
                        aria-label={collapsed ? 'Abrir menu' : 'Fechar menu'}
                        aria-expanded={!collapsed}
                        icon={collapsed ? <MenuOutlined /> : <CloseOutlined />}
                        onClick={() => setCollapsed(value => !value)}
                        style={{ color: '#fff' }}
                    />
                    <Typography.Text strong style={{ color: '#fff' }}>
                        Contato Seguro Slim
                    </Typography.Text>
                </AntdLayout.Header>
            )}

            {/* Fundo escurecido atrás do menu aberto no mobile; tocar nele fecha o menu. */}
            {isMobile && !collapsed && (
                <div
                    data-testid="mobile-menu-mask"
                    aria-hidden="true"
                    onClick={() => setCollapsed(true)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        top: MOBILE_HEADER_HEIGHT,
                        zIndex: 999,
                        background: token.colorBgMask,
                    }}
                />
            )}

            <AntdLayout hasSider>
                {sider({
                    collapsed,
                    onCollapse: value => setCollapsed(value),
                    isMobile,
                    onBreakpoint: handleBreakpoint,
                    onNavigate: handleNavigate,
                })}

                {content()}
            </AntdLayout>
        </AntdLayout>
    );
}
