# Plano de Design: Pessoas, Envolvimentos e Dashboard

## Resumo

Hoje o sistema cobre o cadastro de empresas e relatos, mas ainda não permite identificar quem está envolvido em cada caso.

Este plano define como será implementada no front-end (`client/`) a gestão de **Pessoas** (Épico 1), o vínculo de **Envolvidos** nos relatos (Épico 2) e um **Dashboard** gerencial (melhoria operacional) para apoiar o trabalho diário do **membro de comitê**.

## Objetivo da solução

Estruturar telas simples, rápidas e seguras para cadastrar pessoas, vincular envolvidos aos relatos com seus respectivos papéis e deixar evidente se cada denúncia é anônima ou identificada, sem alterar nenhuma linha do back-end (`server/`).

## Fora de escopo nesta etapa

Nesta entrega, não entram:

- Alterações no back-end (`server/`).
- Fluxo completo de investigação (tarefas, prazos ou responsáveis pelo caso).
- Tela de login, autenticação ou controle de acesso.
- Envio de notificações externas (e-mail ou WhatsApp).
- Aplicativo móvel dedicado (a interface será web responsiva).

## O que foi identificado na análise técnica (API e Banco)

Antes de desenhar as telas, validei as rotas no Insomnia, inspecionei as migrations em `server/db/migrations/` e revisei a estrutura atual de `client/src/`. Como é proibido alterar o back-end nessa etapa, o front-end precisa absorver alguns comportamentos importantes da API:

1. **Soft delete com índice único no banco (Erro `500`):** As tabelas `involvements` e `people` usam exclusão lógica (`deleted_at`), mas mantêm índices únicos direto no MySQL (`record_id + person_id` e `cpf`). Na prática, se uma pessoa for vinculada a um relato e depois removida, tentar adicioná-la novamente no mesmo relato estoura um erro `500` (`Duplicate entry`). O mesmo acontece ao tentar cadastrar um CPF de alguém excluído anteriormente.
2. **Retorno curto ao criar envolvimento:** O `POST /records/{id}/involvements` retorna apenas os IDs criados, sem os dados completos da pessoa e sem o status atualizado de `is_anonymous`.
3. **Duplicidades ativas (Erro `409`) e múltiplos cliques:** Vincular a mesma pessoa duas vezes no mesmo relato retorna `409 Conflict`. Além disso, formulários de criação precisam travar o botão durante o envio para evitar cadastros duplicados por cliques seguidos.
4. **Padrão do front-end existente:** O código em `client/src/domain/` já possui uma arquitetura limpa baseada em domínios (`company` e `record`) e utilitários compartilhados em `@shared/` (`request.ts`, `service.helper.ts`, `Table.tsx`, `Show.tsx` e o layout base).
5. **Responsividade e ajuste visual no layout existente:**
   - Correção do bug de responsividade identificado na interface atual (garantindo que o menu lateral, tabelas e modais/drawers se adaptem corretamente em telas menores sem quebra de layout ou corte de conteúdo).
   - Todas as novas telas (`People`, `RecordInvolvementsDrawer` e `Dashboard`) seguirão o grid responsivo do Ant Design com rolagem horizontal segura nas tabelas (`scroll={{ x: 'max-content' }}`).
6. **Limitação no componente e contrato de CNPJ:** Tanto o componente atual de empresas no front-end quanto a API (`server/`) aceitam apenas 14 dígitos numéricos, sem validação de dígito verificador e sem suporte ao novo formato de CNPJ alfanumérico. Como é proibido alterar o back-end nessa etapa, o cadastro de empresas será mantido como está para não quebrar o fluxo existente nem os dados de exemplo (*seeds*), enquanto o novo cadastro de **Pessoas** já nasce com máscara e validação matemática completa de CPF.

## Arquitetura da solução (`client/`)

Toda a implementação seguirá exatamente a organização já usada em `company` e `record`:

- **Domínio Pessoas (`domain/person/`):** Tipagens (`person.type.ts`), contexto (`People.context.tsx`), serviços separados por operação (`list`, `find`, `create`, `update`, `delete`) e componentes reutilizáveis (`PersonFields`, `CreatePersonModal`, `EditPersonModal`, `PeopleActionsCell`) na página `People.page.tsx`.
- **Domínio Envolvimentos (`domain/involvement/` e `domain/record/`):** Serviços para listar, criar e remover vínculos, integrados à tabela de relatos através de um painel lateral (`RecordInvolvementsDrawer`) para consultar e gerenciar os envolvidos sem perder o contexto da listagem.
- **Dashboard (`Dashboard.page.tsx`):** Tela inicial com indicadores gerais do canal de denúncias usando apenas as rotas já disponíveis na API.

## Regras de interface e operação

1. **Cadastro e consulta de Pessoas (`/people`):**
   - Pessoas são globais no sistema (não pertencem a uma empresa específica).
   - O CPF é exibido com máscara (`000.000.000-00`), enviado apenas com os 11 dígitos numéricos para a API e validado matematicamente (dígitos verificadores e bloqueio de sequências repetidas como `111.111.111-11`). Já no cadastro legado de **Empresas**, optei por manter a validação atual (14 dígitos numéricos) sem bloqueio matemático de CNPJ para preservar compatibilidade com os dados de *seed* e evitar que testes manuais com CNPJs fictícios sejam bloqueados.
   - A data de nascimento é exibida em `DD/MM/YYYY` e enviada em `YYYY-MM-DD`.
   - Busca instantânea por nome ou CPF mantida apenas em estado local (nunca na URL) para preservar a privacidade dos dados.

2. **Vínculo de Envolvidos e Anonimato (`/records`):**
   - Na tabela de relatos, exibição da empresa vinculada e botão para abrir o painel de envolvidos.
   - O painel destaca no topo se o relato é **Anônimo** ou **Identificado** com base no `is_anonymous` retornado pela API.
   - Pessoas já vinculadas ao relato ficam desabilitadas no seletor para evitar conflito `409` antes mesmo da requisição.
   - Após adicionar ou remover qualquer envolvido, a lista é recarregada (`GET /records/{id}/involvements`) para atualizar os dados da pessoa e o selo de anonimato imediatamente.
   - Ao remover um envolvido, o `Popconfirm` alerta claramente que aquela pessoa não poderá ser vinculada novamente ao mesmo relato.

3. **Dashboard Gerencial (`/dashboard` - Bônus):**
   - Em vez de bloquear a tela inteira esperando todas as requisições juntas (`Promise.all`), cada bloco carrega de forma independente com seu próprio `Skeleton` (KPIs de relatos, empresas, pessoas, proporção de anonimato, distribuição por status e relatos recentes). Assim a tela responde progressivamente e isola eventuais falhas por consulta.

4. **Tratamento defensivo de erros:**
   - Todos os erros HTTP (`409`, `422` e `500` de chave duplicada) são interceptados via `makeMessage` no `service.helper.ts`, exibindo mensagens claras em português sem vazar detalhes técnicos ou SQL para o usuário.
5. **Padronização visual e responsividade nas telas existentes:**
   - Criação de formatadores compartilhados em `domain/@shared/` para exibir **CPF** (`000.000.000-00`), **CNPJ** (`00.000.000/0000-00`) e **datas** (`DD/MM/YYYY`) devidamente mascarados nas tabelas e formulários do sistema (incluindo a listagem de empresas que hoje exibe o CNPJ cru), mantendo o envio limpo para a API e sem adicionar bloqueio matemático no CNPJ legado.
   - Correção do bug de responsividade no layout atual para garantir adaptação adequada de menu, tabelas e painéis em telas menores.

## Riscos e mitigações

| Risco | Impacto | Mitigação |
| :--- | :--- | :--- |
| Revincular pessoa excluída ou reutilizar CPF removido gerar erro `500` no banco | Falha na operação e exposição de erro técnico | Aviso claro antes de excluir + tradução amigável no `makeMessage` |
| Vincular a mesma pessoa duas vezes no mesmo relato (`409`) | Erro evitável durante o uso pelo comitê | Desabilitar pessoas já vinculadas no seletor + fallback no `makeMessage` |
| Dados pessoais (CPF) ficarem registrados no histórico de navegação | Risco de privacidade em canal de denúncias | Filtros mantidos exclusivamente em estado local da tela |
| Alteração acidental em arquivos de `server/` | Quebra da restrição do desafio | Regra explícita no `CLAUDE.md` e checagem com `git status server/` antes de cada commit |

## Estratégia de validação

1. **Testes automatizados (Vitest + Testing Library):** Cobrir serviços (`person` e `involvement`), formatação/validação de CPF, tratamento de erros (`409`, `422`, `500`) e comportamentos críticos da interface (alternância de anonimato e skeletons independentes).
2. **Testes manuais (`TEST_EVIDENCES.md`):** Validar todos os cenários do PRD e os casos de exceção no navegador, documentando passos, resultados esperados/obtidos e capturas de tela.