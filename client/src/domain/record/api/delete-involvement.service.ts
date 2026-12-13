import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { Involvement } from '../involvement.type';
import type { Record } from '../record.type';

type Response =
    | Service.DefaultResponse
    | Service.ExceptionResponse;

/**
 * @service
 * @route /records/:id/involvements/:involvementId
 * @http DELETE
 */
export const deleteInvolvement = (
    recordId: Record.Model['id'],
    involvementId: Involvement.Model['id'],
): Promise<Response> =>
    Request.delete(`/records/${recordId}/involvements/${involvementId}`);
