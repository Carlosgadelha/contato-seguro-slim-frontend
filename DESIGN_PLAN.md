# Plano de Design: Pessoas, Envolvimentos e Dashboard

## Resumo

Hoje o sistema cobre o cadastro de empresas e relatos, mas ainda não permite identificar quem está envolvido em cada caso.

Este plano define como será implementada no front-end (`client/`) a gestão de **Pessoas** (Épico 1), o vínculo de **Envolvidos** nos relatos (Épico 2) e um **Dashboard** gerencial (melhoria operacional) para apoiar o trabalho diário do **membro de comitê**.

## Objetivo da solução

Estruturar telas simples, rápidas e seguras para cadastrar e consultar pessoas, vincular envolvidos aos relatos com seus respectivos papéis e deixar evidente se cada denúncia é anônima ou identificada, sem alterar nenhuma linha do back-end (`server/`).

## Fora de escopo nesta etapa

Nesta entrega, não entram:

- Alterações no back-end (`server/`).
- **Exclusão de pessoas pela interface** (ver decisão D1).
- Fluxo completo de investigação (tarefas, prazos ou responsáveis pelo caso).
- Tela de login, autenticação ou controle de acesso.
- Envio de notificações externas (e-mail ou WhatsApp).
- Aplicativo móvel dedicado (a interface será web responsiva).

## O que foi identificado na análise técnica (API e Banco)

Antes de desenhar as telas, validei as rotas no Insomnia, li os *services*, *models* e o tratador de erros em `server/src/`, inspecionei as migrations em `server/db/migrations/` e revisei a estrutura atual de `client/src/`. Como é proibido alterar o back-end nessa etapa, o front-end precisa absorver os seguintes comportamentos da API:

1. **Soft delete com índice único no banco (erro `500`):** As tabelas `people`, `involvements` **e também `companies`** usam exclusão lógica (`deleted_at`), mas mantêm índices únicos direto no MySQL (`cpf`, `record_id + person_id` e `cnpj`). A checagem de duplicidade dos *services* ignora registros excluídos, então a inserção chega ao banco e estoura `500` (`Duplicate entry`) nestes casos:
   - revincular ao mesmo relato uma pessoa cujo vínculo foi removido;
   - cadastrar uma pessoa com o CPF de alguém excluído anteriormente;
   - cadastrar uma empresa com o CNPJ de uma empresa excluída anteriormente.
2. **O `500` expõe SQL:** O servidor roda com `addErrorMiddleware(true, …)`, então a `description` do `500` traz a mensagem bruta do banco (`SQLSTATE[23000] … Duplicate entry …`). Esse texto nunca pode chegar à interface.
3. **Excluir uma pessoa deixa vínculos "fantasmas":** O `DELETE /people/{id}` exclui logicamente apenas a pessoa; seus envolvimentos continuam ativos. Na listagem de envolvidos esses vínculos voltam com `person: null`, e o cálculo de `is_anonymous` continua contando o vínculo, de modo que um relato cujo relatante foi excluído segue "Identificado" sem ninguém visível na lista. Motivou a decisão D1.
4. **Códigos de erro diferentes por domínio:**

   | Operação | Situação | Retorno da API |
   | :--- | :--- | :--- |
   | Criar/editar pessoa | CPF duplicado (ativo) | `409` `CPF already registered` |
   | Criar/editar empresa | CNPJ duplicado (ativo) | **`422`** `CNPJ already registered` |
   | Criar envolvimento | Pessoa já vinculada (ativa) | `409` `Person already involved in this record` |
   | Criar envolvimento | Relato ou pessoa inexistente/excluída | `404` |
   | Excluir empresa | Empresa com relatos | **`400`** `Cannot delete company with records` |
   | Qualquer criação | Duplicidade com registro excluído | `500` com SQL na descrição |
   | Qualquer operação | Campo ausente ou inválido | `422` com mensagem em inglês |

5. **Retorno do `POST /records/{id}/involvements`:** Retorna o vínculo criado (`id`, `record_id`, `person_id`, `type` e datas), mas **sem os dados da pessoa e sem o `is_anonymous` atualizado**. Por isso a lista sempre é recarregada após qualquer alteração.
6. **Status HTTP pouco confiável no sucesso:** O `ResponseBuilder` descarta o `withStatus`, então toda resposta de sucesso chega como HTTP `200`. Além disso, um *delete* que falha devolve `{ "statusCode": 500 }` **sem** o campo `error`, e o `hasServiceError` atual trataria isso como sucesso. O front-end deve confiar apenas no `statusCode` do corpo.
7. **Sem `is_anonymous` na listagem de relatos:** O `GET /records` traz a empresa vinculada (`company`), mas não traz o anonimato. Saber se um relato é anônimo exige um `GET /records/{id}/involvements` por relato. Esse custo afeta o Dashboard (ver decisão D2).
8. **Data de nascimento sem validação de faixa:** A API aceita qualquer valor que o `strtotime` interprete, inclusive datas futuras.
9. **Padrão do front-end existente:** O código em `client/src/domain/` já segue uma arquitetura por domínios (`company` e `record`), com utilitários compartilhados em `@shared/` (`request.ts`, `service.helper.ts`, `Table.tsx`, `Show.tsx` e o `Layout`). Pontos de atenção encontrados:
   - O tipo `Record.Model` não declara o campo `company`, embora a API o envie.
   - O ambiente de testes (`vitest.config.ts`) roda em `environment: 'node'`, e não há Testing Library, `jsdom` nem `@brazilian-utils/brazilian-utils` instalados.
10. **Bug de responsividade no layout atual:**
    - `Table.tsx` aplica a classe `table-horizontal-scroll`, que **não existe em nenhum CSS**, por isso as tabelas não rolam horizontalmente e cortam o conteúdo em telas pequenas.
    - O `Sider` tem largura fixa de 200px, sem `breakpoint`, e ocupa boa parte da tela no celular.
    - O `Content` soma 48px de *padding* lateral (`0 24px` externo + `24` interno), o que espreme o conteúdo em telas estreitas.
11. **Limitação de CNPJ:** O componente de empresas e a API aceitam apenas 14 dígitos numéricos, sem validação de dígito verificador e sem o formato alfanumérico. O cadastro de empresas mantém essa regra para não quebrar o fluxo existente nem os *seeds*. Já o cadastro de **Pessoas** nasce com máscara e validação matemática completa de CPF.

## Decisões e alternativas consideradas

### D1. Pessoas não podem ser excluídas pela interface

| Alternativa | Por que foi descartada / escolhida |
| :--- | :--- |
| **Não oferecer exclusão (escolhida)** | O PRD pede apenas **cadastrar e consultar** pessoas. Sem exclusão, eliminamos de uma vez os vínculos fantasmas (item 3) e o bloqueio permanente do CPF (item 1). A edição continua disponível. |
| Excluir e tratar as consequências na UI | Exigiria explicar ao usuário por que um relato segue "Identificado" sem relatante visível; cria confusão justamente no indicador mais sensível do produto. |
| Remover os vínculos antes de excluir a pessoa | Não existe rota de envolvimentos por pessoa: seria preciso varrer os envolvidos de todos os relatos e remover um a um, sem atomicidade (uma falha no meio deixa estado inconsistente). |

Mesmo sem exclusão na interface, o painel de envolvidos trata `person: null` de forma defensiva (exibindo "Pessoa removida"), já que registros podem ser excluídos diretamente pela API.

### D2. Proporção de anonimato no Dashboard com consultas limitadas e isoladas

| Alternativa | Por que foi descartada / escolhida |
| :--- | :--- |
| **Consultar os envolvidos de cada relato com concorrência limitada (escolhida)** | Única forma de obter o dado sem alterar o back-end. As requisições rodam em lotes de no máximo 5 simultâneas e afetam **apenas** o bloco de anonimato, que tem *skeleton* e estado de erro próprios; os demais blocos não esperam por ele. |
| Calcular só para os relatos recentes | Reduz o custo, mas apresenta um número parcial como se fosse o total, o que seria enganoso para o comitê. |
| Remover o indicador | Perde o indicador mais alinhado à história de usuário "ver claramente se um relato é anônimo". |

**Risco aceito:** o custo cresce linearmente com o número de relatos. No volume desta etapa (*seeds* e testes manuais) é desprezível; em produção, o caminho correto seria uma rota agregada no back-end, o que fica registrado como recomendação.

### D3. Tradução de erros por operação, não por texto

A mensagem exibida é decidida pela combinação **operação + `statusCode`**, e não pela busca de trechos como `Duplicate entry` na descrição. Assim a tradução continua correta mesmo que o servidor desligue os detalhes de erro. A única exceção é o `422`, em que o texto em inglês é usado apenas para escolher qual mensagem em português exibir, nunca para ser mostrado.

Consequência: um `500` em uma operação com duplicidade conhecida (CPF, CNPJ ou revinculação) não prova que a causa foi a duplicidade; o banco fora do ar também devolve `500`. Por isso essas mensagens dizem o que não foi feito e apontam a causa provável de forma condicional ("Se este CPF pertenceu a um cadastro removido..."), sem afirmar algo que pode ser falso.

## Arquitetura da solução (`client/`)

A implementação segue a organização já usada em `company` e `record`, respeitando os domínios listados em `client/AGENTS.md` (`company`, `record`, `person`, `dashboard`):

- **Domínio Pessoas (`domain/person/`):** Tipagens (`person.type.ts`), contexto (`People.context.tsx`), serviços `list`, `create` e `update` (sem `delete`, conforme D1) e componentes `PersonFields`, `CreatePersonModal`, `EditPersonModal` e `PeopleActionsCell` (somente a ação de editar). Página em `pages/People.page.tsx`, rota `/people` e item "Pessoas" no menu.
- **Envolvimentos dentro do domínio de relatos (`domain/record/`):** Como envolvimento é um sub-recurso de relato na API (`/records/{id}/involvements`), seus serviços (`list-involvements`, `create-involvement`, `delete-involvement`), tipos e o componente `RecordInvolvementsDrawer` ficam em `domain/record/`, sem criar um domínio novo.
- **Dashboard (`domain/dashboard/` + `pages/Dashboard.page.tsx`):** Componentes de cada bloco e seus hooks de carregamento em `domain/dashboard/`; a página apenas os compõe.
- **Utilitários compartilhados (`domain/@shared/`):**
  - formatadores e validadores de CPF, CNPJ e datas, apoiados em `@brazilian-utils/brazilian-utils` e `dayjs`;
  - tradução de erros: mensagens genéricas por `statusCode` usadas como *fallback* quando o `makeMessage` da operação não cobrir o caso.

## Regras de interface e operação

1. **Cadastro e consulta de Pessoas (`/people`):**
   - Pessoas são globais no sistema (não pertencem a uma empresa específica).
   - Ações disponíveis: cadastrar, consultar e editar. **Não há exclusão** (D1).
   - O CPF é exibido com máscara (`000.000.000-00`), enviado apenas com os 11 dígitos para a API e validado matematicamente (dígitos verificadores e bloqueio de sequências repetidas como `111.111.111-11`).
   - A data de nascimento é exibida e digitada em `DD/MM/YYYY` e enviada em `YYYY-MM-DD`. **Datas futuras são bloqueadas** no seletor e na validação.
   - Busca instantânea por nome (sem diferenciar maiúsculas nem acentos) ou CPF (aceitando o valor com ou sem máscara), mantida apenas em estado local (nunca na URL) para preservar a privacidade dos dados.

2. **Vínculo de Envolvidos e Anonimato (`/records`):**
   - A tabela de relatos ganha a coluna **Empresa** (usando o `company` que a API já envia; o tipo `Record.Model` é ajustado) e um botão para abrir o painel de envolvidos.
   - O painel destaca no topo se o relato é **Anônimo** ou **Identificado** com base no `is_anonymous` retornado pela API.
   - A tabela de relatos ganha a coluna **Anonimato**, com o mesmo selo, para que o comitê veja a situação de todos os relatos sem abrir o painel de cada um (história de usuário 3). Como a listagem não traz `is_anonymous`, cada relato é consultado com no máximo 5 requisições simultâneas (mesma estratégia da decisão D2); uma falha afeta só a célula daquele relato, e o selo é atualizado ao vincular ou remover um envolvido.
   - Os tipos de envolvimento são exibidos em português: Relatante, Testemunha, Vítima e Denunciado.
   - O seletor de pessoas permite busca por nome ou CPF. Pessoas já vinculadas ficam desabilitadas para evitar o `409` antes mesmo da requisição. **Limitação conhecida:** vínculos removidos não aparecem na listagem da API, então a pessoa volta a ficar habilitada e a tentativa de revinculação só pode ser tratada após o `500`, com mensagem clara.
   - Após adicionar ou remover qualquer envolvido, a lista é recarregada (`GET /records/{id}/involvements`) para atualizar os dados da pessoa e o selo de anonimato imediatamente.
   - Ao remover um envolvido, o `Popconfirm` alerta claramente que aquela pessoa não poderá ser vinculada novamente ao mesmo relato.
   - Vínculos com `person: null` são exibidos como "Pessoa removida", sem quebrar a tela.

3. **Dashboard Gerencial (`/` - Bônus):**
   - Cada bloco carrega de forma independente, com seu próprio `Skeleton` e estado de erro (com opção de tentar novamente), em vez de bloquear a tela inteira com um `Promise.all`.
   - Blocos: total de relatos, total de empresas, total de pessoas, distribuição por status, relatos recentes e proporção de anonimato.
   - Os blocos derivados de relatos (total, distribuição por status e recentes) reaproveitam uma única chamada a `GET /records`.
   - A proporção de anonimato segue a decisão D2 (consultas por relato, no máximo 5 simultâneas, isoladas no próprio bloco).

4. **Tratamento defensivo de erros:**
   - Nenhum texto em inglês nem detalhe técnico/SQL vindo da API ou do navegador chega à interface.
   - Cada operação define seu `makeMessage`; o que não for coberto cai em uma mensagem genérica em português por `statusCode`. Mensagens previstas:

     | Operação | Status | Mensagem (pt-BR) |
     | :--- | :--- | :--- |
     | Criar/editar pessoa | `409` | Já existe uma pessoa cadastrada com este CPF. |
     | Criar/editar pessoa | `500` | Não foi possível salvar. Se este CPF pertenceu a um cadastro removido, ele não pode ser reutilizado. |
     | Criar/editar empresa | `422` (CNPJ já cadastrado) | Já existe uma empresa cadastrada com este CNPJ. |
     | Criar/editar empresa | `500` | Não foi possível salvar. Se este CNPJ pertenceu a uma empresa removida, ele não pode ser reutilizado. |
     | Excluir empresa | `400` | Não é possível excluir uma empresa que possui relatos vinculados. |
     | Criar envolvimento | `409` | Esta pessoa já está vinculada a este relato. |
     | Criar envolvimento | `500` | Não foi possível vincular. Se esta pessoa já foi vinculada e removida deste relato, ela não pode ser vinculada novamente. |
     | Qualquer operação | `404` | O registro não foi encontrado. Ele pode ter sido removido. |
     | Qualquer operação | `422` (outros) | Tradução do campo correspondente (ex.: "E-mail inválido."); se desconhecido, "Verifique os dados informados." |
     | Qualquer operação | `500` (outros) | Ocorreu um erro interno. Tente novamente mais tarde. |
     | Falha de rede | — | Não foi possível conectar ao servidor. |

   - O `hasServiceError` passa a considerar erro também uma resposta cujo `statusCode` no corpo seja `>= 400` mesmo sem o campo `error` (item 6).
   - Botões de envio ficam travados (`loading`) durante a requisição para evitar cadastros duplicados por cliques seguidos.

5. **Padronização visual e responsividade nas telas existentes:**
   - Formatadores compartilhados exibem **CPF** (`000.000.000-00`), **CNPJ** (`00.000.000/0000-00`) e **datas** (`DD/MM/YYYY`) mascarados nas tabelas e formulários, incluindo a listagem e o formulário de empresas, que hoje mostram o CNPJ cru. O envio para a API continua limpo e o CNPJ legado não ganha bloqueio matemático.
   - Correções de responsividade:
     - `Table.tsx` passa a aplicar `scroll={{ x: 'max-content' }}` por padrão em todas as tabelas, substituindo a classe CSS inexistente;
     - o `Sider` ganha `breakpoint` e recolhe completamente (`collapsedWidth={0}`) em telas pequenas;
     - o *padding* do `Content` é reduzido em telas estreitas;
     - o `RecordInvolvementsDrawer` ocupa a largura total no celular;
     - os cabeçalhos das páginas (título + botão "Cadastrar") quebram linha sem sobrepor.

## Riscos e mitigações

| Risco | Impacto | Mitigação |
| :--- | :--- | :--- |
| Revincular pessoa removida de um relato gerar `500` no banco | Falha na operação e exposição de SQL | Aviso no `Popconfirm` antes de remover + tradução por operação (D3) |
| Reutilizar CPF ou CNPJ de registro excluído gerar `500` | Falha no cadastro e exposição de SQL | Sem exclusão de pessoas na UI (D1) + tradução por operação para pessoas e empresas |
| Vínculos "fantasmas" após exclusão de pessoa | Selo de anonimato contradiz a lista de envolvidos | Exclusão de pessoas fora da UI (D1) + exibição defensiva de "Pessoa removida" |
| Vincular a mesma pessoa duas vezes no mesmo relato (`409`) | Erro evitável durante o uso pelo comitê | Desabilitar pessoas já vinculadas no seletor + *fallback* no `makeMessage` |
| *Delete* que falha ser tratado como sucesso | Usuário acredita ter excluído algo que permanece | `hasServiceError` verifica o `statusCode` do corpo |
| Custo do cálculo de anonimato crescer com o volume de relatos | Bloco de anonimato lento | Concorrência limitada e bloco isolado (D2); recomendação de rota agregada no back-end |
| Dados pessoais (CPF) ficarem registrados no histórico de navegação | Risco de privacidade em canal de denúncias | Filtros mantidos exclusivamente em estado local da tela |
| Alteração acidental em arquivos de `server/` | Quebra da restrição do desafio | Regra explícita no `AGENTS.md` e checagem com `git status server/` antes de cada commit |

## Estratégia de validação

1. **Testes automatizados (Vitest + Testing Library):**
   - Preparação do ambiente: instalação de `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom` e `@brazilian-utils/brazilian-utils`, com os testes de componentes rodando em `jsdom` e um arquivo de *setup* com o *mock* de `matchMedia` exigido pelo Ant Design. O gerenciador de pacotes usado é o do projeto (`pnpm`, conforme `packageManager` e `pnpm-lock.yaml`); os scripts continuam executáveis com `npm test` e `npm run build`.
   - Cobertura:
     - formatadores e validadores de CPF/CNPJ/datas;
     - serviços de pessoas e envolvimentos;
     - tradução de erros por operação (`400`, `404`, `409`, `422`, `500` e falha de rede);
     - `hasServiceError` com `statusCode >= 400` sem `error`;
     - comportamentos críticos da interface: selo Anônimo/Identificado, pessoas já vinculadas desabilitadas no seletor e *skeletons* independentes no Dashboard.
   - Os testes existentes de `service.helper.test.ts` serão atualizados onde o *fallback* deixar de exibir a descrição em inglês da API.
2. **Testes manuais (`TEST_EVIDENCES.md`):** Validar todos os cenários do PRD e os casos de exceção no navegador (incluindo os erros `500` de revinculação e CPF/CNPJ reutilizado, provocados via Insomnia quando necessário), documentando passos, resultados esperados/obtidos e capturas de tela.
