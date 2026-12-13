import { type ReactNode, useState } from 'react';

import { Layout as AntdLayout, type SiderProps as AntdSiderProps } from 'antd';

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

    // Ao atingir o breakpoint, o menu é recolhido automaticamente.
    const handleBreakpoint = (broken: boolean) => {
        setIsMobile(broken);

        if (broken)
            setCollapsed(true);
    };

    // No mobile, o menu é recolhido após escolher um item.
    const handleNavigate = () => {
        if (isMobile)
            setCollapsed(true);
    };

    return (
        <AntdLayout style={{ minHeight: '100vh' }} hasSider>
            {sider({
                collapsed,
                onCollapse: value => setCollapsed(value),
                isMobile,
                onBreakpoint: handleBreakpoint,
                onNavigate: handleNavigate,
            })}

            {content()}
        </AntdLayout>
    );
}
