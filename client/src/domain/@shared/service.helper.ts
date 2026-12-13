import type { useAppProps } from 'antd/es/app/context';

import { translateServiceError } from '@domain/@shared/error-messages';
import type { MakeMessage } from '@domain/@shared/error-messages';
import type { Service } from '@domain/@shared/service.type';

export type { MakeMessage };

export function hasServiceError(response: Service.DefaultResponse | Service.ExceptionResponse): response is Service.ExceptionResponse {
    if (response instanceof Error)
        return true;

    if ('error' in response)
        return true;

    return response.statusCode >= 400;
}

/** @warning Depends on React and Antd! */
export function handleServiceError({ notification }: useAppProps, response: Service.ExceptionResponse, makeMessage?: MakeMessage): void {
    console.log('%cA service error has been detected!', 'background-color: #871f1f; color: white');

    notification.error({ message: 'Algo deu errado!', description: translateServiceError(response, makeMessage) });
}
