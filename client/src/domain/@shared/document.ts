import { isValidCpf as isValidCpfLib } from '@brazilian-utils/brazilian-utils';

export const onlyDigits = (value: string): string => value.replace(/\D/g, '');

// Máscara progressiva: aceita entrada parcial (útil em `normalize` de Form.Item).
export const formatCpf = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 11);
    return digits
        .replace(/^(\d{3})(\d)/, '$1.$2')
        .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4');
};

// Apenas máscara: não valida dígito verificador.
export const formatCnpj = (value: string): string => {
    const digits = onlyDigits(value).slice(0, 14);
    return digits
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
        .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5');
};

// A biblioteca valida os dígitos verificadores e rejeita sequências repetidas.
export const isValidCpf = (value: string): boolean => isValidCpfLib(onlyDigits(value));
