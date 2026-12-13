/** Altura do cabeçalho mobile; o menu aberto começa logo abaixo dele. */
export const MOBILE_HEADER_HEIGHT = 56;

/**
 * Camadas do layout no mobile: conteúdo < fundo escurecido < menu < cabeçalho.
 * Todas ficam abaixo do `zIndexPopupBase` do antd (1000), para que drawers, modais e
 * popovers cubram o layout por inteiro (inclusive o título e o botão de fechar do drawer).
 */
export const MOBILE_LAYERS = {
    mask: 98,
    sider: 99,
    header: 100,
} as const;
