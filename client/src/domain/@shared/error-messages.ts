import type { Service } from '@domain/@shared/service.type';

export type MakeMessage = (response: Service.ServerException) => string | null;

export const NETWORK_ERROR_MESSAGE = 'Não foi possível conectar ao servidor.';

export const GENERIC_ERROR_MESSAGES: Record<400 | 404 | 409 | 422 | 500, string> = {
    400: 'Não foi possível concluir a operação. Verifique os dados e tente novamente.',
    404: 'O registro não foi encontrado. Ele pode ter sido removido.',
    409: 'Este registro conflita com um cadastro existente.',
    422: 'Verifique os dados informados.',
    500: 'Ocorreu um erro interno. Tente novamente mais tarde.',
};

/** Descrições exatas da API (em inglês) e suas traduções. */
const VALIDATION_MESSAGES: Record<string, string> = {
    'Name is required': 'O nome é obrigatório.',
    'CPF is required': 'O CPF é obrigatório.',
    'Invalid CPF format. Must be 11 digits': 'O CPF deve conter 11 dígitos.',
    'Email is required': 'O e-mail é obrigatório.',
    'Invalid email format': 'E-mail inválido.',
    'Birth date is required': 'A data de nascimento é obrigatória.',
    'Invalid birth date format': 'Data de nascimento inválida.',
    'CNPJ is required': 'O CNPJ é obrigatório.',
    'Invalid CNPJ format. Must be 14 digits': 'O CNPJ deve conter 14 dígitos.',
    'CNPJ already registered': 'Já existe uma empresa cadastrada com este CNPJ.',
    'Title is required': 'O título é obrigatório.',
    'Description is required': 'A descrição é obrigatória.',
    'Status is required': 'O status é obrigatório.',
    'Company ID is required': 'A empresa é obrigatória.',
    'Person ID is required': 'A pessoa é obrigatória.',
    'Type is required': 'O tipo de envolvimento é obrigatório.',
};

export function translateValidationMessage(description?: string): string {
    if (description !== undefined) {
        if (Object.prototype.hasOwnProperty.call(VALIDATION_MESSAGES, description))
            return VALIDATION_MESSAGES[description];

        if (description.startsWith('Invalid status'))
            return 'Status inválido.';

        if (description.startsWith('Invalid type'))
            return 'Tipo de envolvimento inválido.';
    }

    return GENERIC_ERROR_MESSAGES[422];
}

/** Nunca devolve texto cru da API: apenas mensagens em pt-BR. */
export function translateServiceError(response: Service.ExceptionResponse, makeMessage?: MakeMessage): string {
    // `fetch` falhou (TypeError): sem conexão. Corpo que não é JSON (SyntaxError,
    // ex.: HTML de proxy ou fatal error do PHP) é tratado como erro interno.
    if (response instanceof Error) {
        if (!(response instanceof SyntaxError))
            return NETWORK_ERROR_MESSAGE;

        response = { statusCode: 500 };
    }

    if (makeMessage !== undefined) {
        const custom = makeMessage(response);

        if (custom !== null)
            return custom;
    }

    switch (response.statusCode) {
    case 400:
        return GENERIC_ERROR_MESSAGES[400];
    case 404:
        return GENERIC_ERROR_MESSAGES[404];
    case 409:
        return GENERIC_ERROR_MESSAGES[409];
    case 422:
        return translateValidationMessage(response.error?.description);
    default:
        return GENERIC_ERROR_MESSAGES[500];
    }
}

/** Devolve `data` ou lança um Error com a mensagem traduzida. */
export function unwrapServiceResponse<D>(response: Service.DefaultResponse<D> | Service.ExceptionResponse): D {
    if (response instanceof Error || 'error' in response || response.statusCode >= 400)
        throw new Error(translateServiceError(response as Service.ExceptionResponse));

    return (response as Service.DefaultResponse<D>).data;
}
