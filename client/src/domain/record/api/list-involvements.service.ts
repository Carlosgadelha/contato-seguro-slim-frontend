import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { Involvement } from '../involvement.type';
import type { Record } from '../record.type';

type Response =
    | Service.DefaultResponse<Involvement.ListData>
    | Service.ExceptionResponse;

/**
 * @service
 * @route /records/:id/involvements
 * @http GET
 */
export const listInvolvements = (
    recordId: Record.Model['id'],
): Promise<Response> => Request.get(`/records/${recordId}/involvements`);
