import type { useAppProps } from 'antd/es/app/context';

import { describe, expect, it, vi } from 'vitest';

import { GENERIC_ERROR_MESSAGES, NETWORK_ERROR_MESSAGE } from './error-messages';
import { handleServiceError, hasServiceError } from './service.helper';
import type { Service } from './service.type';

describe('hasServiceError', () => {
    it('returns true when response is an Error instance', () => {
        const response = new Error('network failure');

        expect(hasServiceError(response)).toBe(true);
    });

    it('returns true when response has an "error" property (ServerException)', () => {
        const response: Service.ServerException = {
            statusCode: 422,
            error: { type: 'VALIDATION_ERROR', description: 'Invalid input' },
        };

        expect(hasServiceError(response)).toBe(true);
    });

    it('returns true when body has statusCode >= 400 without error', () => {
        expect(hasServiceError({ statusCode: 500 })).toBe(true);
    });

    it('returns false when response is a valid DefaultResponse', () => {
        const response: Service.DefaultResponse<{ companies: [] }> = {
            statusCode: 200,
            data: { companies: [] },
        };

        expect(hasServiceError(response)).toBe(false);
    });
});

describe('handleServiceError', () => {
    const makeApp = () => {
        const spies = {
            notification: { error: vi.fn() },
            message: { error: vi.fn() },
            modal: { error: vi.fn() },
        };

        return { ...spies, props: spies as unknown as useAppProps };
    };

    it('calls notification.error with the network message when response is an Error', () => {
        const app = makeApp();
        const response = new Error('something broke');

        handleServiceError(app.props, response);

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: NETWORK_ERROR_MESSAGE,
        });
    });

    it('calls notification.error with ServerException description by default', () => {
        const app = makeApp();
        const response: Service.ServerException = {
            statusCode: 500,
            error: { type: 'INTERNAL_ERROR', description: 'Internal server error' },
        };

        handleServiceError(app.props, response);

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: GENERIC_ERROR_MESSAGES[500],
        });
    });

    it('calls notification.error with makeMessage result when provided', () => {
        const app = makeApp();
        const response: Service.ServerException = {
            statusCode: 409,
            error: { type: 'CONFLICT', description: 'CNPJ already exists' },
        };
        const makeMessage = vi.fn().mockReturnValue('Este CNPJ já está cadastrado.');

        handleServiceError(app.props, response, makeMessage);

        expect(makeMessage).toHaveBeenCalledWith(response);
        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: 'Este CNPJ já está cadastrado.',
        });
    });

    it('falls back to the generic message when makeMessage returns null', () => {
        const app = makeApp();
        const response: Service.ServerException = {
            statusCode: 409,
            error: { type: 'CONFLICT', description: 'Some raw API message' },
        };
        const makeMessage = vi.fn().mockReturnValue(null);

        handleServiceError(app.props, response, makeMessage);

        expect(app.notification.error).toHaveBeenCalledWith({
            message: 'Algo deu errado!',
            description: GENERIC_ERROR_MESSAGES[409],
        });
    });
});
