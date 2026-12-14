import { unwrapServiceResponse } from '@domain/@shared/error-messages';
import { mapWithConcurrency } from '@domain/@shared/map-with-concurrency';
import { listCompanies } from '@domain/company/api/list-companies.service';
import { listPeople } from '@domain/person/api/list-people.service';
import { listInvolvements } from '@domain/record/api/list-involvements.service';
import { listRecords } from '@domain/record/api/list-records.service';
import type { Record } from '@domain/record/record.type';

export const ANONYMITY_CONCURRENCY = 5;

export async function loadRecords(): Promise<Record.Model[]> {
    return unwrapServiceResponse(await listRecords()).records;
}

export async function loadCompaniesCount(): Promise<number> {
    return unwrapServiceResponse(await listCompanies()).companies.length;
}

export async function loadPeopleCount(): Promise<number> {
    return unwrapServiceResponse(await listPeople()).people.length;
}

/** Uma chamada por relato, no máximo `ANONYMITY_CONCURRENCY` em paralelo. */
export function loadAnonymityFlags(records: Record.Model[]): Promise<boolean[]> {
    return mapWithConcurrency(records, ANONYMITY_CONCURRENCY, async record =>
        unwrapServiceResponse(await listInvolvements(record.id)).is_anonymous,
    );
}
