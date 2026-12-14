import type { MakeMessage } from '@domain/@shared/error-messages';

/** Mensagens específicas ao salvar (criar/editar) uma empresa. */
export const makeCompanySaveMessage: MakeMessage = response => {
    const description = response.error?.description;

    if (response.statusCode === 422 && description === 'CNPJ already registered')
        return 'Já existe uma empresa cadastrada com este CNPJ.';

    if (response.statusCode === 500)
        return 'Não foi possível salvar. Se este CNPJ pertenceu a uma empresa removida, ele não pode ser reutilizado.';

    return null;
};

/** Mensagens específicas ao excluir uma empresa. */
export const makeCompanyDeleteMessage: MakeMessage = response => {
    // Decide só pelo status: a descrição da API é em inglês e não deve ser comparada.
    if (response.statusCode === 400)
        return 'Não é possível excluir uma empresa que possui relatos vinculados.';

    return null;
};
