# AGENTS.md

Este diretório contém a aplicação React + TypeScript + Vite + Ant Design.

## Arquitetura e organização

- Siga a estrutura orientada a domínios em `client/src/domain/` (`company`, `record`, `person`, `dashboard`).
- Reutilize obrigatoriamente os utilitários e componentes base de `client/src/domain/@shared/` (`request.ts`, `service.helper.ts`, `Table.tsx`, `Show.tsx` e `MainLayout`).
- Mantenha a responsabilidade separada: serviços (`*.service.ts`), tipagens (`*.types.ts`), hooks/estado, componentes de UI e testes unitários próximos ao domínio.

## Contratos, formatação e tratamento de erros

- **Tradução e proteção de erros:** A API retorna descrições em inglês e erros técnicos (`500` em duplicidades após *soft delete*).Intercepte e traduza todas as mensagens para português via `makeMessage` e `service.helper.ts` (`409`, `422`, `404` e `500`), sem expor textos em inglês ou detalhes SQL na interface.
- **Utilitários compartilhados (`@shared/`):** Utilize bibliotecas consolidadas (como `@brazilian-utils/brazilian-utils` e `dayjs`) para criar formatadores e validadores reutilizáveis.
- **Formatação vs. Validação:**
  - Exiba **CPF** (`000.000.000-00`), **CNPJ** (`00.000.000/0000-00`) e **datas** (`DD/MM/YYYY`) sempre formatados nas tabelas e formulários (incluindo a tabela existente de empresas), enviando valores limpos para a API (11 dígitos para CPF, 14 dígitos para CNPJ e `YYYY-MM-DD` para datas).
  - Em **Pessoas**, valide os dígitos verificadores do CPF e bloqueie sequências repetidas (`111.111.111-11`).
  - Em **Empresas**, aplique apenas a máscara visual de CNPJ sem trava matemática de dígito verificador e sem formato alfanumérico, preservando compatibilidade com os *seeds* e testes existentes.
- **Responsividade e UX:** Garanta adaptação fluida em telas menores (menu, tabelas e painéis) e estados de carregamento (`Skeleton`) independentes por bloco no Dashboard.

## Qualidade e testes

- Escreva testes automatizados com **Vitest + Testing Library** cobrindo formatadores, validadores de CPF, tradução de erros nos serviços (`makeMessage`) e fluxos principais de UI.