import type { MakeMessage } from '@domain/@shared/error-messages';

/** Mensagens específicas ao vincular uma pessoa a um relato. */
export const makeCreateInvolvementMessage: MakeMessage = response => {
    if (response.statusCode === 409)
        return 'Esta pessoa já está vinculada a este relato.';

    if (response.statusCode === 500)
        return 'Não foi possível vincular. Se esta pessoa já foi vinculada e removida deste relato, ela não pode ser vinculada novamente.';

    return null;
};
