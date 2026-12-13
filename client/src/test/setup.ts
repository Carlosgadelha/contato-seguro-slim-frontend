import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import '@testing-library/jest-dom/vitest';

// O jsdom não implementa matchMedia, usado pelo Grid e pelo Sider do antd.
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    }),
});

// O jsdom não implementa pseudo-elementos em getComputedStyle (usado pelo rc-table para medir scrollbar).
const originalGetComputedStyle = window.getComputedStyle.bind(window);
window.getComputedStyle = (element: Element) => originalGetComputedStyle(element);

afterEach(() => {
    cleanup();
    // Preferências de aparência ficam no localStorage; cada teste começa limpo.
    localStorage.clear();
});
