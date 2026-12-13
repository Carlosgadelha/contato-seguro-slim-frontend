import { Button, Drawer, Flex, Grid, Radio, Space, Typography } from 'antd';

import { FONT_SCALE_OPTIONS, THEME_MODE_OPTIONS } from './appearance.config';
import { useAppearanceContext } from './Appearance.context';

export function AppearanceDrawer() {
    const { settings, setThemeMode, setFontScale, resetAppearance, isDrawerOpen, closeDrawer } = useAppearanceContext();

    const screens = Grid.useBreakpoint();

    return (
        <Drawer
            open={isDrawerOpen}
            title="Aparência e acessibilidade"
            width={screens.md ? 380 : '100%'}
            onClose={closeDrawer}
        >
            <Flex vertical gap="large">
                <div role="radiogroup" aria-labelledby="appearance-theme-label">
                    <Typography.Title level={5} id="appearance-theme-label">Tema</Typography.Title>
                    <Radio.Group
                        name="appearance-theme"
                        optionType="button"
                        buttonStyle="solid"
                        options={THEME_MODE_OPTIONS}
                        value={settings.themeMode}
                        onChange={event => setThemeMode(event.target.value)}
                    />
                </div>

                <div role="radiogroup" aria-labelledby="appearance-font-label">
                    <Typography.Title level={5} id="appearance-font-label">Tamanho da fonte</Typography.Title>
                    <Radio.Group name="appearance-font-scale" value={settings.fontScale} onChange={event => setFontScale(event.target.value)}>
                        <Space direction="vertical">
                            {FONT_SCALE_OPTIONS.map(option => (
                                <Radio key={option.value} value={option.value}>{option.label}</Radio>
                            ))}
                        </Space>
                    </Radio.Group>
                </div>

                <Typography.Text type="secondary">
                    As preferências ficam salvas neste navegador.
                </Typography.Text>

                <div>
                    <Button onClick={resetAppearance}>Restaurar padrão</Button>
                </div>
            </Flex>
        </Drawer>
    );
}
