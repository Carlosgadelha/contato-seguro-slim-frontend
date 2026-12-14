import type { MakeMessage } from '@domain/@shared/error-messages';

/** Mensagens específicas ao salvar (criar/editar) uma pessoa. */
export const makePersonSaveMessage: MakeMessage = response => {
    if (response.statusCode === 409)
        return 'Já existe uma pessoa cadastrada com este CPF.';

    if (response.statusCode === 500)
        return 'Não foi possível salvar. Se este CPF pertenceu a um cadastro removido, ele não pode ser reutilizado.';

    return null;
};
