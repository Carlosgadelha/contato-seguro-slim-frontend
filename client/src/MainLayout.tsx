import { useLocation, useNavigate, useNavigation } from 'react-router';

import { type GetProp, type MenuProps, Spin } from 'antd';

import { AuditOutlined, BgColorsOutlined, BuildOutlined, HomeOutlined, TeamOutlined } from '@ant-design/icons';
import { useAppearanceContext } from '@domain/@shared/appearance/Appearance.context';
import { Layout } from '@domain/@shared/Layout';

type Item = NonNullable<MenuProps['items']>[number];

export function MainLayout() {
    const location = useLocation();
    const navigate = useNavigate();
    const navigation = useNavigation();
    const { openDrawer: openAppearanceDrawer } = useAppearanceContext();

    const initialKey = location.pathname.split('/').slice(0, 2).join('/');

    if (navigation.state === 'loading')
        return <Spin fullscreen />;

    const dashboardItem: Item = {
        key: '/',
        icon: <HomeOutlined />,
        label: 'Dashboard',
        onClick: () => navigate('/'),
    };

    const companiesItem: Item = {
        key: '/companies',
        icon: <BuildOutlined />,
        label: 'Empresas',
        onClick: () => navigate('/companies'),
    };

    const peopleItem: Item = {
        key: '/people',
        icon: <TeamOutlined />,
        label: 'Pessoas',
        onClick: () => navigate('/people'),
    };

    const recordsItem: Item = {
        key: '/records',
        icon: <AuditOutlined />,
        label: 'Relatos',
        onClick: () => navigate('/records'),
    };

    // Abre o painel de aparência; não é uma rota, por isso nunca fica selecionado.
    const appearanceItem: Item = {
        key: 'appearance',
        icon: <BgColorsOutlined />,
        label: 'Aparência',
        title: 'Aparência e acessibilidade',
        onClick: openAppearanceDrawer,
    };

    const items = [dashboardItem, companiesItem, peopleItem, recordsItem, appearanceItem];

    const sider: GetProp<typeof Layout.Root, 'sider'> = props => (
        <Layout.Sider {...props}
            items={items}
            selectedKeys={[initialKey]}
        />
    );

    return (
        <Layout.Root
            sider={sider}
            content={() => <Layout.Content />}
        />
    );
}
