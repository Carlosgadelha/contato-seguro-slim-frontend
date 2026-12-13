import dayjs, { type Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

dayjs.extend(customParseFormat);

export const DATE_DISPLAY_FORMAT = 'DD/MM/YYYY';
export const API_DATE_FORMAT = 'YYYY-MM-DD';

// Interpreta em horário local (strict), nunca em UTC, para evitar deslocamento de fuso.
export const fromApiDate = (value: string): Dayjs => dayjs(value, API_DATE_FORMAT, true);

export const toApiDate = (value: Dayjs): string => value.format(API_DATE_FORMAT);

export const formatDate = (value?: string | null): string => {
    if (!value) return '—';
    const parsed = fromApiDate(value);
    return parsed.isValid() ? parsed.format(DATE_DISPLAY_FORMAT) : '—';
};

// Timestamp com horário (ex.: created_at em UTC) exibido no fuso local.
export const formatTimestamp = (value?: string | null): string => {
    if (!value) return '—';
    const parsed = dayjs(value);
    return parsed.isValid() ? parsed.format(DATE_DISPLAY_FORMAT) : '—';
};

export const isFutureDate = (value: Dayjs): boolean => value.isAfter(dayjs());
