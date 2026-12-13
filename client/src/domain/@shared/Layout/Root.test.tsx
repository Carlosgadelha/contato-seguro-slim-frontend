import { theme } from 'antd';

import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithApp } from '../../../test/render';
import { Root } from './Root';

describe('Root', () => {
    it('recolhe o menu quando o Sider sinaliza breakpoint', () => {
        renderWithApp(
            <Root
                content={() => null}
                sider={props => (
                    <div>
                        <button onClick={() => props.onBreakpoint(true)}>quebrar</button>
                        <span data-testid="collapsed">{String(props.collapsed)}</span>
                        <span data-testid="mobile">{String(props.isMobile)}</span>
                    </div>
                )}
            />,
        );

        expect(screen.getByTestId('collapsed')).toHaveTextContent('false');

        fireEvent.click(screen.getByText('quebrar'));

        expect(screen.getByTestId('collapsed')).toHaveTextContent('true');
        expect(screen.getByTestId('mobile')).toHaveTextContent('true');
    });

    it('recolhe o menu ao navegar quando em modo mobile', () => {
        renderWithApp(
            <Root
                content={() => null}
                sider={props => (
                    <div>
                        <button onClick={() => props.onBreakpoint(true)}>quebrar</button>
                        <button onClick={() => props.onCollapse(false, 'clickTrigger')}>abrir</button>
                        <button onClick={() => props.onNavigate()}>navegar</button>
                        <span data-testid="collapsed">{String(props.collapsed)}</span>
                    </div>
                )}
            />,
        );

        // Desktop: navegar não recolhe.
        fireEvent.click(screen.getByText('navegar'));
        expect(screen.getByTestId('collapsed')).toHaveTextContent('false');

        fireEvent.click(screen.getByText('quebrar'));
        fireEvent.click(screen.getByText('abrir'));
        expect(screen.getByTestId('collapsed')).toHaveTextContent('false');

        fireEvent.click(screen.getByText('navegar'));
        expect(screen.getByTestId('collapsed')).toHaveTextContent('true');
    });

    it('reabre o menu ao voltar para a largura de desktop', () => {
        renderWithApp(
            <Root
                content={() => null}
                sider={props => (
                    <div>
                        <button onClick={() => props.onBreakpoint(true)}>quebrar</button>
                        <button onClick={() => props.onBreakpoint(false)}>desktop</button>
                        <span data-testid="collapsed">{String(props.collapsed)}</span>
                    </div>
                )}
            />,
        );

        fireEvent.click(screen.getByText('quebrar'));
        expect(screen.getByTestId('collapsed')).toHaveTextContent('true');

        fireEvent.click(screen.getByText('desktop'));
        expect(screen.getByTestId('collapsed')).toHaveTextContent('false');
    });

    it('no mobile, mostra o botão do menu no topo da página, que abre e fecha o menu', () => {
        renderWithApp(
            <Root
                content={() => null}
                sider={props => (
                    <div>
                        <button onClick={() => props.onBreakpoint(true)}>quebrar</button>
                        <span data-testid="collapsed">{String(props.collapsed)}</span>
                    </div>
                )}
            />,
        );

        // Desktop: sem cabeçalho.
        expect(screen.queryByRole('button', { name: 'Abrir menu' })).not.toBeInTheDocument();

        fireEvent.click(screen.getByText('quebrar'));
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        expect(screen.getByTestId('collapsed')).toHaveTextContent('false');

        fireEvent.click(screen.getByRole('button', { name: 'Fechar menu' }));
        expect(screen.getByTestId('collapsed')).toHaveTextContent('true');
    });

    it('no mobile, o cabeçalho fica fixo no topo e tocar fora do menu aberto o fecha', () => {
        const { container } = renderWithApp(
            <Root
                content={() => null}
                sider={props => (
                    <div>
                        <button onClick={() => props.onBreakpoint(true)}>quebrar</button>
                        <span data-testid="collapsed">{String(props.collapsed)}</span>
                    </div>
                )}
            />,
        );

        fireEvent.click(screen.getByText('quebrar'));

        expect(container.querySelector('header')).toHaveStyle({ position: 'sticky', top: '0px' });
        expect(screen.queryByTestId('mobile-menu-mask')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
        fireEvent.click(screen.getByTestId('mobile-menu-mask'));

        expect(screen.getByTestId('collapsed')).toHaveTextContent('true');
        expect(screen.queryByTestId('mobile-menu-mask')).not.toBeInTheDocument();
    });

    it('no mobile, cabeçalho e fundo do menu ficam abaixo de drawers e modais do antd', () => {
        const { zIndexPopupBase } = theme.getDesignToken();
        const { container } = renderWithApp(
            <Root
                content={() => null}
                sider={props => <button onClick={() => props.onBreakpoint(true)}>quebrar</button>}
            />,
        );

        fireEvent.click(screen.getByText('quebrar'));
        fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));

        const headerZ = Number(container.querySelector<HTMLElement>('header')?.style.zIndex);
        const maskZ = Number(screen.getByTestId('mobile-menu-mask').style.zIndex);

        expect(headerZ).toBeLessThan(zIndexPopupBase);
        expect(maskZ).toBeLessThan(headerZ);
    });
});
