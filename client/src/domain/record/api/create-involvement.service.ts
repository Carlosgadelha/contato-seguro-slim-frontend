import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { Involvement } from '../involvement.type';
import type { Record } from '../record.type';

type Data = { involvement: Involvement.Model };

type Response =
    | Service.DefaultResponse<Data>
    | Service.ExceptionResponse;

/**
 * @service
 * @route /records/:id/involvements
 * @http POST
 */
export const createInvolvement = (
    recordId: Record.Model['id'],
    body: Involvement.Body,
): Promise<Response> => Request.post(`/records/${recordId}/involvements`, body);
