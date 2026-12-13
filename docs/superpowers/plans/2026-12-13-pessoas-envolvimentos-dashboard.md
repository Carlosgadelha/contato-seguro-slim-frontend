# Pessoas, Envolvimentos e Dashboard: Plano de Implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: use superpowers:subagent-driven-development (recomendado) ou superpowers:executing-plans para implementar este plano tarefa por tarefa. Os passos usam checkbox (`- [ ]`) para acompanhamento.

**Objetivo:** Implementar no `client/` o cadastro e a consulta de Pessoas, o vínculo de Envolvidos nos relatos com selo de anonimato, o Dashboard gerencial, a tradução de erros da API para pt-BR e as correções de máscara e responsividade nas telas existentes.

**Arquitetura:** Cada domínio (`person`, `record`, `company`, `dashboard`) segue o padrão já existente: serviços finos sobre `Request`, contexto com *render-prop*, componentes de modal e célula de ações. A regra de negócio que pode ser testada isoladamente fica em funções puras (formatadores, *mappers*, filtros, estatísticas), cobertas por testes unitários. As telas recebem poucos testes de interface focados nos comportamentos críticos. A tradução de erros é centralizada em `@shared/error-messages.ts` e cada operação contribui com seu `makeMessage`.

**Stack:** React 19, TypeScript 5.8, Vite 6, Ant Design 5, dayjs, React Router 7, Vitest 4, Testing Library, jsdom e `@brazilian-utils/brazilian-utils`.

**Spec:** [`DESIGN_PLAN.md`](../../../DESIGN_PLAN.md) (commit `23ef482`). Leia junto com este plano.

## Pré-requisitos do ambiente (antes da Tarefa 1)

- **Node 22:** o Node padrão da máquina é v16, que não roda Vite 6 nem Vitest 4. Rode `source ~/.nvm/nvm.sh && nvm use 22` em cada shell (o `client/Dockerfile` usa `node:22.15.0`).
- **pnpm via corepack:** use `corepack pnpm …` para instalar dependências e manter o `pnpm-lock.yaml` coerente. Os scripts continuam rodando com `npm test` e `npm run build`.
- **`client/node_modules` pertence ao `root`** porque foi criado pelo container. Hoje o Vitest falha com `EACCES` em `node_modules/.vite-temp`. O usuário precisa rodar uma vez `sudo chown -R "$USER" client/node_modules`. Não contorne isso apagando a pasta nem rodando como root.
- Base: `npm test` (1 arquivo, 7 testes) deve passar antes de começar.

## Restrições globais

- Nenhum arquivo em `server/` pode ser criado, editado ou removido. Rode `git status --short server/` antes de cada commit; a saída deve ser vazia.
- Todo texto visível ao usuário, comentário e documentação fica em **pt-BR**. Nenhum texto em inglês nem SQL vindo da API ou do navegador pode chegar à interface.
- Mensagens de commit em **inglês**, no padrão Conventional Commits.
- Exibição: CPF `000.000.000-00`, CNPJ `00.000.000/0000-00`, datas `DD/MM/YYYY`. Envio à API: CPF com 11 dígitos, CNPJ com 14 dígitos, datas `YYYY-MM-DD`.
- CPF de pessoas: validar os dígitos verificadores e bloquear sequências repetidas. CNPJ de empresas: só máscara, sem validação de dígito verificador e sem formato alfanumérico.
- Sem exclusão de pessoas na UI (D1). Não crie `delete-person.service.ts`.
- A busca de pessoas fica só em estado local, nunca na URL.
- Código novo não usa o `sleep(1000)` artificial dos componentes legados (os existentes ficam como estão).
- Toda tabela usa o `Table` de `@domain/@shared/Table`. Todo erro de serviço passa por `handleServiceError` ou por `translateServiceError`.
- Ao fim de cada tarefa: `npm test` e `npm run build` passam dentro de `client/`.

## Foco de revisão

Casos que a spec implica mas que nenhum teste "óbvio" pegaria, em ordem de probabilidade:

1. **CPF colado com espaços, pontos ou traço** deve ser normalizado para 11 dígitos antes do envio. Teste em `person.mapper.test.ts` (Tarefa 5).
2. **Editar uma pessoa mantendo o mesmo CPF** não pode ser bloqueado. A data `1990-03-15` deve ir e voltar sem deslocamento de fuso. Teste de ida e volta em `person.mapper.test.ts` (Tarefa 5).
3. **Relato cuja empresa foi excluída** chega com `company: null`. A coluna Empresa mostra `—` sem quebrar. Teste em `record.columns.test.ts` (Tarefa 8).
4. **Trocar de relato rápido no painel de envolvidos**: uma resposta atrasada do relato anterior não pode sobrescrever a lista atual. Teste em `useRecordInvolvements.test.tsx` (Tarefa 8).
5. **Dashboard sem nenhum relato**: a proporção de anonimato não pode mostrar `NaN%`. Teste em `dashboard.stats.test.ts` (Tarefa 9).

---

### Tarefa 1: Formatadores e validadores compartilhados

**Arquivos:**
- Criar: `client/src/domain/@shared/document.ts`, `client/src/domain/@shared/date.ts`, `client/src/domain/@shared/text.ts`
- Testes: `client/src/domain/@shared/document.test.ts`, `date.test.ts`, `text.test.ts`
- Modificar: `client/package.json` e `client/pnpm-lock.yaml` (dependência)

**Interfaces:**
- Produz:
  - `onlyDigits(value: string): string`
  - `formatCpf(value: string): string`: aceita entrada parcial (máscara progressiva, para usar em `normalize` de `Form.Item`)
  - `formatCnpj(value: string): string`: idem
  - `isValidCpf(value: string): boolean`
  - `DATE_DISPLAY_FORMAT = 'DD/MM/YYYY'` e `API_DATE_FORMAT = 'YYYY-MM-DD'`
  - `formatDate(value?: string | null): string`: devolve `'—'` para valor vazio ou inválido
  - `toApiDate(value: Dayjs): string`, `fromApiDate(value: string): Dayjs`, `isFutureDate(value: Dayjs): boolean`
  - `normalizeSearch(value: string): string`: remove espaços das pontas, passa para minúsculas e tira acentos

- [ ] **Passo 1: Instalar a dependência**

Run: `cd client && corepack pnpm add @brazilian-utils/brazilian-utils`
Esperado: `package.json` com `@brazilian-utils/brazilian-utils` em `dependencies`. Confira nos tipos do pacote os nomes exportados na versão instalada (2.x), porque eles mudam entre versões. Os *wrappers* abaixo isolam essa diferença do resto do app.

- [ ] **Passo 2: Escrever os testes que falham**

```ts
// document.test.ts
expect(onlyDigits(' 529.982.247-25 ')).toBe('52998224725');
expect(formatCpf('52998224725')).toBe('529.982.247-25');
expect(formatCpf('529982')).toBe('529.982');
expect(formatCnpj('11111111000191')).toBe('11.111.111/0001-91');
expect(formatCnpj('22222222000100')).toBe('22.222.222/0001-00'); // seed com DV inválido continua formatando
expect(isValidCpf('529.982.247-25')).toBe(true);
expect(isValidCpf('52998224725')).toBe(true);
expect(isValidCpf('529.982.247-26')).toBe(false);
expect(isValidCpf('111.111.111-11')).toBe(false);
expect(isValidCpf('1234567890')).toBe(false);

// date.test.ts
expect(formatDate('1990-03-15')).toBe('15/03/1990');
expect(formatDate(null)).toBe('—');
expect(formatDate('nada')).toBe('—');
expect(toApiDate(fromApiDate('1990-03-15'))).toBe('1990-03-15');
expect(isFutureDate(dayjs().add(1, 'day'))).toBe(true);
expect(isFutureDate(dayjs())).toBe(false);

// text.test.ts
expect(normalizeSearch('  João DA Silva ')).toBe('joao da silva');
```

- [ ] **Passo 3: Rodar e confirmar a falha**

Run: `npm test -- src/domain/@shared/document.test.ts src/domain/@shared/date.test.ts src/domain/@shared/text.test.ts`
Esperado: FAIL (módulos inexistentes).

- [ ] **Passo 4: Implementar os três módulos**

`isValidCpf` delega para a biblioteca, que já rejeita sequências repetidas (o teste garante). `fromApiDate` usa `dayjs(value, API_DATE_FORMAT)` em horário local, nunca UTC. `normalizeSearch` usa `normalize('NFD').replace(/[̀-ͯ]/g, '')`.

- [ ] **Passo 5: Rodar e confirmar que passa**

Run: o mesmo comando do Passo 3. Esperado: PASS.

- [ ] **Passo 6: Commit**

```bash
git add client/package.json client/pnpm-lock.yaml client/src/domain/@shared/{document,date,text}*.ts
git commit -m "feat(shared): add CPF/CNPJ/date formatters and CPF validator"
```

---

### Tarefa 2: Tradução de erros e detecção de falha pelo corpo da resposta

**Arquivos:**
- Criar: `client/src/domain/@shared/error-messages.ts`, `client/src/domain/@shared/error-messages.test.ts`
- Modificar: `client/src/domain/@shared/service.helper.ts`, `client/src/domain/@shared/service.type.ts`, `client/src/domain/@shared/service.helper.test.ts`

**Interfaces:**
- Produz:
  - `type MakeMessage = (response: Service.ServerException) => string | null`: passa a ser definido em `error-messages.ts` e reexportado por `service.helper.ts`, para preservar os imports existentes
  - `NETWORK_ERROR_MESSAGE`, `GENERIC_ERROR_MESSAGES: Record<400 | 404 | 409 | 422 | 500, string>`
  - `translateValidationMessage(description?: string): string`
  - `translateServiceError(response: Service.ExceptionResponse, makeMessage?: MakeMessage): string`
  - `unwrapServiceResponse<D>(response: Service.DefaultResponse<D> | Service.ExceptionResponse): D`: lança `Error(translateServiceError(response))` em caso de erro (usado pelo Dashboard)
  - `Service.ServerException.error` passa a ser opcional (`error?: {...}`), para representar o corpo `{ statusCode: 500 }` sem `error`
- Comportamento de `hasServiceError`: `true` para `Error`, para resposta com `error` **ou** para resposta com `statusCode >= 400`.

Textos fixos, copiados da spec:

| Constante | Texto |
| :--- | :--- |
| `NETWORK_ERROR_MESSAGE` | `Não foi possível conectar ao servidor.` |
| `400` | `Não foi possível concluir a operação. Verifique os dados e tente novamente.` |
| `404` | `O registro não foi encontrado. Ele pode ter sido removido.` |
| `409` | `Este registro conflita com um cadastro existente.` |
| `422` (*fallback*) | `Verifique os dados informados.` |
| `500` e demais | `Ocorreu um erro interno. Tente novamente mais tarde.` |

Dicionário do `translateValidationMessage` (descrições exatas da API → pt-BR):
- `Name is required` → `O nome é obrigatório.`
- `CPF is required` → `O CPF é obrigatório.`
- `Invalid CPF format. Must be 11 digits` → `O CPF deve conter 11 dígitos.`
- `Email is required` → `O e-mail é obrigatório.`
- `Invalid email format` → `E-mail inválido.`
- `Birth date is required` → `A data de nascimento é obrigatória.`
- `Invalid birth date format` → `Data de nascimento inválida.`
- `CNPJ is required` → `O CNPJ é obrigatório.`
- `Invalid CNPJ format. Must be 14 digits` → `O CNPJ deve conter 14 dígitos.`
- `CNPJ already registered` → `Já existe uma empresa cadastrada com este CNPJ.`
- `Title is required` → `O título é obrigatório.`
- `Description is required` → `A descrição é obrigatória.`
- `Status is required` → `O status é obrigatório.`
- `Company ID is required` → `A empresa é obrigatória.`
- `Person ID is required` → `A pessoa é obrigatória.`
- `Type is required` → `O tipo de envolvimento é obrigatório.`
- descrições começando com `Invalid status` → `Status inválido.`
- descrições começando com `Invalid type` → `Tipo de envolvimento inválido.`
- qualquer outra → `Verifique os dados informados.`

- [ ] **Passo 1: Escrever os testes que falham** (`error-messages.test.ts`)

```ts
it('traduz falha de rede', () =>
    expect(translateServiceError(new TypeError('Failed to fetch'))).toBe('Não foi possível conectar ao servidor.'));
it('usa makeMessage quando ele responde', () =>
    expect(translateServiceError({ statusCode: 409, error: { type: 'CONFLICT', description: 'x' } }, () => 'Custom')).toBe('Custom'));
it('nunca exibe SQL de um 500', () => {
    const msg = translateServiceError({ statusCode: 500, error: { type: 'SERVER_ERROR', description: 'SQLSTATE[23000]: Duplicate entry' } });
    expect(msg).toBe('Ocorreu um erro interno. Tente novamente mais tarde.');
});
it('traduz 422 conhecido e desconhecido', () => {
    expect(translateServiceError({ statusCode: 422, error: { type: 'V', description: 'Invalid email format' } })).toBe('E-mail inválido.');
    expect(translateServiceError({ statusCode: 422, error: { type: 'V', description: 'Whatever' } })).toBe('Verifique os dados informados.');
    expect(translateValidationMessage('Invalid type. Must be one of: witness')).toBe('Tipo de envolvimento inválido.');
});
it('usa genéricos para 400/404/409 e para status sem error', () => {
    expect(translateServiceError({ statusCode: 404, error: { type: 'N', description: 'Record not found' } })).toBe('O registro não foi encontrado. Ele pode ter sido removido.');
    expect(translateServiceError({ statusCode: 500 })).toBe('Ocorreu um erro interno. Tente novamente mais tarde.');
});
it('unwrapServiceResponse devolve data ou lança mensagem traduzida', () => {
    expect(unwrapServiceResponse({ statusCode: 200, data: { a: 1 } })).toEqual({ a: 1 });
    expect(() => unwrapServiceResponse({ statusCode: 404, error: { type: 'N', description: 'x' } })).toThrow('O registro não foi encontrado. Ele pode ter sido removido.');
});
```

Em `service.helper.test.ts`, adicione `hasServiceError({ statusCode: 500 })` → `true` e reescreva as três expectativas que hoje esperam texto em inglês: `Error` → `NETWORK_ERROR_MESSAGE`; 500 `'Internal server error'` → genérico de 500; 409 com `makeMessage` devolvendo `null` → genérico de 409.

- [ ] **Passo 2: Rodar e confirmar a falha**

Run: `npm test -- src/domain/@shared`
Esperado: FAIL.

- [ ] **Passo 3: Implementar `error-messages.ts` e ajustar `service.helper.ts` e `service.type.ts`**

`handleServiceError` mantém a assinatura e passa a chamar `notification.error({ message: 'Algo deu errado!', description: translateServiceError(response, makeMessage) })`. O `makeMessage` só é chamado para `ServerException`, nunca para `Error`.

- [ ] **Passo 4: Rodar e confirmar que passa**

Run: `npm test -- src/domain/@shared && npm run build`
Esperado: PASS e build sem erros.

- [ ] **Passo 5: Commit**

```bash
git add client/src/domain/@shared
git commit -m "feat(shared): translate API errors to pt-BR and detect failures by body statusCode"
```

---

### Tarefa 3: Empresas com máscara de CNPJ e mensagens por operação

**Arquivos:**
- Criar: `client/src/domain/company/company.messages.ts`, `client/src/domain/company/company.messages.test.ts`
- Modificar: `client/src/pages/Companies.page.tsx` (coluna CNPJ), `client/src/domain/company/components/CompanyFields.tsx`, `CreateCompanyModal.tsx`, `EditCompanyModal.tsx`, `CompaniesActionsCell.tsx`

**Interfaces:**
- Consome: `formatCnpj` e `onlyDigits` (Tarefa 1); `MakeMessage` (Tarefa 2)
- Produz: `makeCompanySaveMessage: MakeMessage`, `makeCompanyDeleteMessage: MakeMessage`

- [ ] **Passo 1: Escrever os testes que falham**

```ts
const ex = (statusCode: number, description = '') => ({ statusCode, error: { type: 'T', description } });
expect(makeCompanySaveMessage(ex(422, 'CNPJ already registered'))).toBe('Já existe uma empresa cadastrada com este CNPJ.');
expect(makeCompanySaveMessage(ex(500, 'SQLSTATE...'))).toBe('Este CNPJ pertence a uma empresa removida e não pode ser reutilizado.');
expect(makeCompanySaveMessage(ex(422, 'Invalid email format'))).toBeNull(); // cai no dicionário genérico
expect(makeCompanyDeleteMessage(ex(400, 'Cannot delete company with records'))).toBe('Não é possível excluir uma empresa que possui relatos vinculados.');
expect(makeCompanyDeleteMessage(ex(404))).toBeNull();
```

- [ ] **Passo 2: Rodar e confirmar a falha.** Run: `npm test -- src/domain/company`. Esperado: FAIL.

- [ ] **Passo 3: Implementar e aplicar nas telas**
  - **Coluna CNPJ da tabela:** `render: formatCnpj`.
  - **`CompanyFields`, campo CNPJ:**
    - `normalize={formatCnpj}` e `maxLength={18}`;
    - regras: `required` e um `validator` que aceita apenas `onlyDigits(value).length === 14`, com a mensagem `O CNPJ deve ter 14 dígitos.`;
    - remova as regras `len` e `pattern` atuais e use o placeholder `00.000.000/0000-00`.
  - **Create/Edit:** enviam `{ ...values, cnpj: onlyDigits(values.cnpj) }`. O `initialValues` do Edit usa `cnpj: formatCnpj(company.cnpj)`. Ambos passam `makeCompanySaveMessage` para `handleServiceError`.
  - **`CompaniesActionsCell`:** passa `makeCompanyDeleteMessage`.

- [ ] **Passo 4: Rodar e confirmar que passa.** Run: `npm test && npm run build`. Esperado: PASS.

- [ ] **Passo 5: Commit**

```bash
git add client/src/domain/company client/src/pages/Companies.page.tsx
git commit -m "feat(company): mask CNPJ in table and form and translate company errors"
```

---

### Tarefa 4: Ambiente de testes de interface e layout responsivo

**Arquivos:**
- Criar: `client/src/test/setup.ts`, `client/src/test/render.tsx`, `client/src/domain/@shared/Table.test.tsx`, `client/src/domain/@shared/Layout/Root.test.tsx`
- Modificar: `client/vitest.config.ts`, `client/package.json`, `client/pnpm-lock.yaml`, `client/src/domain/@shared/Table.tsx`, `client/src/domain/@shared/Layout/Root.tsx`, `Sider.tsx`, `Content.tsx`, `client/src/pages/Companies.page.tsx`, `client/src/pages/Records.page.tsx` (cabeçalhos)

**Interfaces:**
- Produz:
  - `renderWithApp(ui: ReactElement): RenderResult` em `src/test/render.tsx`: envolve com `<App>` do antd
  - `Table` passa a aplicar `scroll={{ x: 'max-content' }}` por padrão; um `scroll` recebido via props sobrescreve o padrão
  - `Root` recolhe o menu ao atingir o *breakpoint*

- [ ] **Passo 1: Instalar e configurar**

Run: `corepack pnpm add -D @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom`

Mudanças no `vitest.config.ts`:
- `environment: 'jsdom'`;
- `setupFiles: ['src/test/setup.ts']`;
- `coverage.include: ['src/domain/**']`.

O `setup.ts` faz três coisas:
- importa `@testing-library/jest-dom/vitest`;
- define `window.matchMedia` com um *mock* (`matches: false`, `addListener`/`removeListener`/`addEventListener`/`removeEventListener` como `vi.fn()`);
- chama `cleanup()` em `afterEach`.

- [ ] **Passo 2: Escrever os testes que falham**

```tsx
// Table.test.tsx
it('rola horizontalmente por padrão', () => {
    const { container } = renderWithApp(<Table columns={[{ title: 'Nome', dataIndex: 'name' }]} dataSource={[{ id: 1, name: 'A' }]} />);
    expect(container.querySelector('.ant-table-content')).toHaveStyle({ overflowX: 'auto' });
});
it('mostra "Não há dados" quando vazio', () => { /* dataSource=[] → screen.getByText('Não há dados') */ });

// Root.test.tsx
it('recolhe o menu quando o Sider sinaliza breakpoint', () => {
    // renderize Root com um sider de teste que expõe um botão chamando props.onBreakpoint(true)
    // e escreva props.collapsed num data-testid; após o clique, espere "true"
});
```

- [ ] **Passo 3: Rodar e confirmar a falha.** Run: `npm test -- src/domain/@shared`. Esperado: FAIL nos dois arquivos novos.

- [ ] **Passo 4: Implementar**
  - **`Table.tsx`:** adicionar o `scroll` padrão e remover o `rootClassName` da classe inexistente. O tipo `Props` deixa de omitir `scroll`.
  - **`RenderSiderProps`:**
    - ganha `isMobile: boolean` e `onBreakpoint: (broken: boolean) => void`;
    - o `Root` guarda `isMobile`; ao receber `broken === true` faz `setCollapsed(true)`.
  - **`Sider`:** `breakpoint="md"`, `collapsedWidth={isMobile ? 0 : 80}` e `onBreakpoint={onBreakpoint}`. O `MainLayout` repassa as novas props.
  - **`Content`:** usa `Grid.useBreakpoint()`. O *padding* externo vira `screens.md ? '0 24px' : 0` e o interno `screens.md ? 24 : 12`.
  - **Cabeçalhos das páginas:** a `Row` de título + "Cadastrar" ganha `wrap` e `gutter={[8, 8]}`.

- [ ] **Passo 5: Rodar e confirmar que passa.** Run: `npm test && npm run build`. Esperado: PASS.

- [ ] **Passo 6: Verificação manual rápida.** Com `npm run dev` (ou o container), abra a tela no DevTools em 375px de largura. O menu deve sumir com o gatilho visível, e a tabela de empresas deve rolar sem cortar colunas.

- [ ] **Passo 7: Commit**

```bash
git add client/vitest.config.ts client/package.json client/pnpm-lock.yaml client/src/test client/src/domain/@shared client/src/MainLayout.tsx client/src/pages
git commit -m "fix(layout): make sider, content and tables responsive; add UI test setup"
```

---

### Tarefa 5: Domínio Pessoa (tipos, serviços, *mapper*, filtro e mensagens)

**Arquivos:**
- Criar em `client/src/domain/person/`:
  - `person.type.ts`
  - `api/list-people.service.ts`, `api/create-person.service.ts`, `api/update-person.service.ts`
  - `person.mapper.ts`, `filter-people.ts`, `person.messages.ts`
- Testes: `api/person.services.test.ts`, `person.mapper.test.ts`, `filter-people.test.ts`, `person.messages.test.ts`

**Interfaces:**
- Consome: Tarefas 1 e 2
- Produz:
  - `namespace Person { type Model = { id: number; name: string; cpf: string; email: string; birth_date: string; created_at: string; updated_at: string | null; deleted_at: string | null }; type Body = Pick<Model, 'name' | 'cpf' | 'email' | 'birth_date'> }`
  - serviços:
    - `listPeople(): Promise<Service.DefaultResponse<{ people: Person.Model[] }> | Service.ExceptionResponse>`, rota `GET /people`
    - `createPerson(body: Person.Body)`, rota `POST /people`, data `{ person }`
    - `updatePerson(id: Person.Model['id'], body: Person.Body)`, rota `PUT /people/:id`, data `{ person }`
  - `type PersonFormValues = { name: string; cpf: string; email: string; birth_date: Dayjs }`
  - `toPersonBody(values: PersonFormValues): Person.Body` e `toPersonFormValues(person: Person.Model): PersonFormValues`
  - `filterPeople(people: Person.Model[], term: string): Person.Model[]`
  - `makePersonSaveMessage: MakeMessage`

- [ ] **Passo 1: Escrever os testes que falham**

```ts
// person.services.test.ts — vi.mock('@domain/@shared/request') e verifique rota e corpo
expect(Request.get).toHaveBeenCalledWith('/people');
expect(Request.post).toHaveBeenCalledWith('/people', body);
expect(Request.put).toHaveBeenCalledWith('/people/7', body);

// person.mapper.test.ts
expect(toPersonBody({ name: '  Ana  ', cpf: ' 529.982.247-25 ', email: ' ana@x.com ', birth_date: fromApiDate('1990-03-15') }))
    .toEqual({ name: 'Ana', cpf: '52998224725', email: 'ana@x.com', birth_date: '1990-03-15' });
const person = { id: 1, name: 'Ana', cpf: '52998224725', email: 'ana@x.com', birth_date: '1990-03-15', created_at: '', updated_at: null, deleted_at: null };
expect(toPersonFormValues(person).cpf).toBe('529.982.247-25');
expect(toPersonBody(toPersonFormValues(person))).toEqual({ name: 'Ana', cpf: '52998224725', email: 'ana@x.com', birth_date: '1990-03-15' });

// filter-people.test.ts (pessoas: "João Silva" 52998224725, "Maria" 11144477735)
expect(filterPeople(people, '')).toHaveLength(2);
expect(filterPeople(people, 'joao')).toEqual([joao]);       // sem acento
expect(filterPeople(people, 'SILVA')).toEqual([joao]);
expect(filterPeople(people, '529.982')).toEqual([joao]);    // CPF mascarado parcial
expect(filterPeople(people, '11144477735')).toEqual([maria]);
expect(filterPeople(people, 'zzz')).toEqual([]);

// person.messages.test.ts
expect(makePersonSaveMessage(ex(409))).toBe('Já existe uma pessoa cadastrada com este CPF.');
expect(makePersonSaveMessage(ex(500))).toBe('Este CPF pertence a um cadastro removido e não pode ser reutilizado.');
expect(makePersonSaveMessage(ex(422, 'Invalid email format'))).toBeNull();
```

- [ ] **Passo 2: Rodar e confirmar a falha.** Run: `npm test -- src/domain/person`. Esperado: FAIL.

- [ ] **Passo 3: Implementar.** Os serviços seguem o formato de `domain/company/api/*.service.ts` (com JSDoc `@service/@route/@http`). `filterPeople` compara `normalizeSearch(name)` com `normalizeSearch(term)`. Quando o termo tem dígitos, compara também `cpf.includes(onlyDigits(term))`.

- [ ] **Passo 4: Rodar e confirmar que passa.** Run: `npm test -- src/domain/person && npm run build`. Esperado: PASS.

- [ ] **Passo 5: Commit**

```bash
git add client/src/domain/person
git commit -m "feat(person): add person types, services, form mapper, search filter and error messages"
```

---

### Tarefa 6: Tela de Pessoas (`/people`)

**Arquivos:**
- Criar em `client/src/domain/person/`: `People.context.tsx`, `components/PersonFields.tsx`, `components/CreatePersonModal.tsx`, `components/EditPersonModal.tsx`, `components/PeopleActionsCell.tsx`
- Criar: `client/src/pages/People.page.tsx`
- Testes: `client/src/pages/People.page.test.tsx`, `client/src/domain/person/components/PersonFields.test.tsx`
- Modificar: `client/src/router.tsx`, `client/src/MainLayout.tsx`

**Interfaces:**
- Consome: Tarefa 5 inteira; `formatCpf`, `formatDate`, `isValidCpf`, `isFutureDate`, `DATE_DISPLAY_FORMAT` (Tarefa 1); `renderWithApp` (Tarefa 4)
- Produz:
  - `PeopleContextProvider` / `usePeopleContext()`, no mesmo formato de `CompaniesContextProvider`, mais `searchTerm`, `setSearchTerm` e `filteredPeople`
  - `PeopleContextProvider` também é usado pela Tarefa 8 para alimentar o seletor de pessoas

- [ ] **Passo 1: Escrever os testes que falham**

```tsx
// People.page.test.tsx — vi.mock('@domain/person/api/list-people.service') com Ana (52998224725, 1990-03-15) e Bruno
it('lista pessoas com CPF e data formatados', async () => {
    renderWithApp(<People />);
    expect(await screen.findByText('529.982.247-25')).toBeInTheDocument();
    expect(screen.getByText('15/03/1990')).toBeInTheDocument();
});
it('filtra pela busca sem alterar a URL', async () => {
    renderWithApp(<People />);
    await user.type(await screen.findByPlaceholderText('Buscar por nome ou CPF'), 'bruno');
    expect(screen.queryByText('Ana')).not.toBeInTheDocument();
    expect(window.location.search).toBe('');
});
it('não oferece ação de excluir', async () => {
    renderWithApp(<People />);
    await screen.findByText('Ana');
    expect(screen.queryByTitle('Excluir')).not.toBeInTheDocument();
});

// PersonFields.test.tsx — Form com PersonFields e botão submit
it('rejeita CPF com sequência repetida', async () => { /* digita 11111111111 → 'Informe um CPF válido.' */ });
it('aplica máscara ao digitar o CPF', async () => { /* digita 52998224725 → input com valor '529.982.247-25' */ });
```

- [ ] **Passo 2: Rodar e confirmar a falha.** Run: `npm test -- src/pages/People.page.test.tsx src/domain/person/components`. Esperado: FAIL.

- [ ] **Passo 3: Implementar**
  - **`PersonFields`:**
    - Nome: `required`, mensagem `Por favor, digite o nome completo.`
    - CPF: `normalize={formatCpf}`, `maxLength={14}`, `required` (`Por favor, digite um CPF.`) e um `validator` com `isValidCpf`, mensagem `Informe um CPF válido.`
    - E-mail: mesmas regras de `CompanyFields`.
    - Data de nascimento: `DatePicker` com `format={DATE_DISPLAY_FORMAT}`, `disabledDate={isFutureDate}`, `style={{ width: '100%' }}` e as regras `required` (`Por favor, informe a data de nascimento.`) e `validator` contra data futura (`A data de nascimento não pode estar no futuro.`).
  - **Modais (Create/Edit):**
    - enviam `toPersonBody(values)`;
    - o Edit usa `initialValues={toPersonFormValues(person)}`;
    - ambos usam `confirmLoading` e passam `makePersonSaveMessage`;
    - títulos `Cadastrar pessoa` / `Editar pessoa`.
  - **Página:**
    - título `Pessoas` e botão `Cadastrar`;
    - `Input.Search` com `allowClear` e placeholder `Buscar por nome ou CPF`;
    - colunas `ID` (`#id`), `Nome`, `CPF` (`formatCpf`), `E-mail`, `Nascimento` (`formatDate`) e a coluna de ações só com Editar.
  - **Roteamento e menu:** rota `/people` e item de menu `Pessoas` com `TeamOutlined`, posicionado entre Empresas e Relatos.

- [ ] **Passo 4: Rodar e confirmar que passa.** Run: `npm test && npm run build`. Esperado: PASS.

- [ ] **Passo 5: Commit**

```bash
git add client/src/domain/person client/src/pages/People.page*.tsx client/src/router.tsx client/src/MainLayout.tsx
git commit -m "feat(person): add people page with create, edit and local search"
```

---

### Tarefa 7: Envolvimentos (tipos, rótulos, serviços e mensagens)

**Arquivos:**
- Criar em `client/src/domain/record/`:
  - `involvement.type.ts`, `involvement.labels.ts`, `record.labels.ts`, `involvement.messages.ts`
  - `api/list-involvements.service.ts`, `api/create-involvement.service.ts`, `api/delete-involvement.service.ts`
- Testes: `api/involvement.services.test.ts`, `involvement.messages.test.ts`
- Modificar: `client/src/domain/record/record.type.ts`; `client/src/pages/Records.page.tsx` (passa a importar `RECORD_STATUS_LABELS`)

**Interfaces:**
- Produz:
  - `namespace Involvement { type Type = 'whistleblower' | 'witness' | 'victim' | 'denounced'; type Model = { id: number; type: Type; record_id: number; person_id: number; created_at: string; updated_at: string | null; deleted_at: string | null; person: Person.Model | null }; type Body = { person_id: number; type: Type }; type ListData = { involvements: Model[]; is_anonymous: boolean } }`
  - `INVOLVEMENT_TYPE_LABELS: Record<Involvement.Type, string>` = Relatante, Testemunha, Vítima, Denunciado
  - `INVOLVEMENT_TYPE_OPTIONS`, no formato `{ label, value }[]`
  - `RECORD_STATUS_LABELS`, movido de `Records.page.tsx` sem mudar os textos
  - `Record.Model` ganha `company: Company.Model | null`
  - serviços:
    - `listInvolvements(recordId)`, rota `GET /records/:id/involvements`, data `Involvement.ListData`
    - `createInvolvement(recordId, body)`, rota `POST /records/:id/involvements`
    - `deleteInvolvement(recordId, involvementId)`, rota `DELETE /records/:id/involvements/:involvementId`
  - `makeCreateInvolvementMessage: MakeMessage`

- [ ] **Passo 1: Escrever os testes que falham**

```ts
expect(Request.get).toHaveBeenCalledWith('/records/3/involvements');
expect(Request.post).toHaveBeenCalledWith('/records/3/involvements', { person_id: 1, type: 'witness' });
expect(Request.delete).toHaveBeenCalledWith('/records/3/involvements/9');
expect(makeCreateInvolvementMessage(ex(409))).toBe('Esta pessoa já está vinculada a este relato.');
expect(makeCreateInvolvementMessage(ex(500))).toBe('Esta pessoa já foi vinculada e removida deste relato e não pode ser vinculada novamente.');
expect(makeCreateInvolvementMessage(ex(404))).toBeNull();
```

- [ ] **Passo 2: Rodar e confirmar a falha.** Run: `npm test -- src/domain/record`. Esperado: FAIL.
- [ ] **Passo 3: Implementar** no formato dos serviços existentes.
- [ ] **Passo 4: Rodar e confirmar que passa.** Run: `npm test && npm run build`. Esperado: PASS.
- [ ] **Passo 5: Commit**

```bash
git add client/src/domain/record client/src/pages/Records.page.tsx
git commit -m "feat(record): add involvement types, services and error messages"
```

---

### Tarefa 8: Coluna Empresa e painel de envolvidos

**Arquivos:**
- Criar em `client/src/domain/record/`:
  - `record.columns.tsx` (definição das colunas, extraída de `Records.page.tsx`)
  - `person-options.ts`
  - `hooks/useRecordInvolvements.ts`
  - `components/RecordInvolvementsDrawer.tsx`, `components/AddInvolvementForm.tsx`
- Testes: `record.columns.test.ts`, `person-options.test.ts`, `hooks/useRecordInvolvements.test.tsx`, `components/RecordInvolvementsDrawer.test.tsx`
- Modificar: `client/src/domain/record/Records.context.tsx`, `components/RecordsActionsCell.tsx`, `client/src/pages/Records.page.tsx`

**Interfaces:**
- Consome: Tarefa 7; `PeopleContextProvider`/`usePeopleContext` (Tarefa 6); `formatCpf` (Tarefa 1); `renderWithApp` (Tarefa 4)
- Produz:
  - `RECORD_COLUMNS: TableColumnsType<Record.Model>` e `renderCompanyName(company: Company.Model | null): string`, que devolve `'—'` quando nulo
  - `buildPersonOptions(people: Person.Model[], involvements: Involvement.Model[]): { label: string; value: number; disabled: boolean }[]`, com label `` `${name} — ${formatCpf(cpf)}` ``
  - `useRecordInvolvements(recordId: number | null): { data: Involvement.ListData | null; isLoading: boolean; refetch: () => Promise<void> }`
  - `RecordsContext` ganha `isInvolvementsDrawerVisible` e `setIsInvolvementsDrawerVisible` (reaproveita `recordId`)

- [ ] **Passo 1: Escrever os testes que falham**

```ts
// record.columns.test.ts
expect(renderCompanyName(null)).toBe('—');
expect(renderCompanyName({ ...company, name: 'Acme' })).toBe('Acme');

// person-options.test.ts
expect(buildPersonOptions([ana, bruno], [{ ...inv, person_id: ana.id }]))
    .toEqual([{ label: 'Ana — 529.982.247-25', value: ana.id, disabled: true }, { label: expect.any(String), value: bruno.id, disabled: false }]);

// useRecordInvolvements.test.tsx — renderHook; listInvolvements mockado com promessas controláveis
it('ignora resposta atrasada de um relato anterior', async () => {
    // rerender(1) → rerender(2); resolva a 2 com is_anonymous=false; depois a 1 com is_anonymous=true
    // espere result.current.data?.is_anonymous === false
});

// RecordInvolvementsDrawer.test.tsx — services mockados
it('mostra "Anônimo" quando is_anonymous = true', ...);
it('mostra "Identificado" quando is_anonymous = false', ...);
it('exibe "Pessoa removida" para vínculo com person null', ...);
it('recarrega a lista após vincular', async () => { /* createInvolvement resolve OK → listInvolvements chamado 2x */ });
it('o Popconfirm de remoção avisa que não poderá vincular de novo', async () => {
    // clique em Remover → screen.getByText(/não poderá ser vinculada novamente a este relato/)
});
```

- [ ] **Passo 2: Rodar e confirmar a falha.** Run: `npm test -- src/domain/record`. Esperado: FAIL.

- [ ] **Passo 3: Implementar**
  - **`useRecordInvolvements`:** guarda em uma `ref` o `recordId` da requisição em andamento e descarta respostas que não correspondem mais ao `recordId` atual. Erros vão para `handleServiceError`.
  - **Drawer:**
    - título `Envolvidos — {record.title}` e `width={screens.md ? 640 : '100%'}`;
    - no topo, `Tag` `Anônimo` (`color="gold"`) ou `Identificado` (`color="blue"`), seguida de um texto de apoio: `Nenhum relatante vinculado.` / `Há relatante vinculado.`;
    - depois, `AddInvolvementForm`:
      - `Select` de pessoa com `showSearch` (filtrando por `normalizeSearch` no label) e opções vindas de `buildPersonOptions`;
      - `Select` de tipo com `INVOLVEMENT_TYPE_OPTIONS`;
      - botão `Vincular` com `loading`;
      - erro com `makeCreateInvolvementMessage`;
      - no sucesso, `refetch()` e reset do formulário;
    - por fim, a `Table` com as colunas `Pessoa` (nome ou `Pessoa removida`), `CPF` (`formatCpf` ou `—`), `Tipo` (rótulo) e a ação `Remover`. O `Popconfirm` dessa ação tem a descrição `Essa pessoa não poderá ser vinculada novamente a este relato.`, e a remoção chama `refetch()` no sucesso.
  - **`RecordsActionsCell`:** ganha o botão `TeamOutlined` com `title="Envolvidos"`.
  - **`Records.page`:** envolve com `PeopleContextProvider`, usa `RECORD_COLUMNS` com a nova coluna `Empresa` (após Título) e renderiza o Drawer com `Show when={isInvolvementsDrawerVisible}`. Ao fechar, limpa o `recordId`.

- [ ] **Passo 4: Rodar e confirmar que passa.** Run: `npm test && npm run build`. Esperado: PASS.

- [ ] **Passo 5: Commit**

```bash
git add client/src/domain/record client/src/pages/Records.page.tsx
git commit -m "feat(record): add company column and involvements drawer with anonymity badge"
```

---

### Tarefa 9: Dashboard com blocos independentes

**Arquivos:**
- Criar em `client/src/domain/dashboard/`:
  - `map-with-concurrency.ts`, `dashboard.stats.ts`, `dashboard.loaders.ts`
  - `hooks/useAsyncBlock.ts`
  - `components/DashboardBlock.tsx`, `components/KpiCard.tsx`, `components/StatusDistributionCard.tsx`, `components/RecentRecordsCard.tsx`, `components/AnonymityCard.tsx`
- Testes: `map-with-concurrency.test.ts`, `dashboard.stats.test.ts`, `client/src/pages/Dashboard.page.test.tsx`
- Modificar: `client/src/pages/Dashboard.page.tsx`

**Interfaces:**
- Consome: `listRecords`, `listCompanies`, `listPeople`, `listInvolvements`, `RECORD_STATUS_LABELS`, `unwrapServiceResponse`, `formatDate`
- Produz:
  - `mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]>`: mantém a ordem dos resultados e rejeita na primeira falha
  - `computeStatusDistribution(records: Record.Model[]): { status: Record.Status; label: string; count: number }[]`: inclui os 4 status, mesmo os com zero
  - `pickRecentRecords(records: Record.Model[], limit = 5): Record.Model[]`: ordena por `created_at` decrescente
  - `computeAnonymityStats(flags: boolean[]): { total: number; anonymous: number; identified: number; anonymousPercent: number | null }`: devolve `null` quando `total === 0` e arredonda o percentual para inteiro
  - `ANONYMITY_CONCURRENCY = 5`
  - *loaders*:
    - `loadRecords(): Promise<Record.Model[]>`
    - `loadCompaniesCount(): Promise<number>`
    - `loadPeopleCount(): Promise<number>`
    - `loadAnonymityFlags(records: Record.Model[]): Promise<boolean[]>`
  - `useAsyncBlock<T>(loader: () => Promise<T>, deps: DependencyList, options?: { enabled?: boolean }): { data: T | null; error: string | null; isLoading: boolean; reload: () => void }`: com `enabled: false`, fica em `isLoading: true` sem chamar o *loader*

- [ ] **Passo 1: Escrever os testes que falham**

```ts
// map-with-concurrency.test.ts
it('nunca passa de 5 em paralelo e preserva a ordem', async () => {
    let inFlight = 0, peak = 0;
    const result = await mapWithConcurrency([...Array(12).keys()], 5, async n => {
        inFlight++; peak = Math.max(peak, inFlight); await Promise.resolve(); inFlight--; return n * 2;
    });
    expect(peak).toBeLessThanOrEqual(5);
    expect(result).toEqual([...Array(12).keys()].map(n => n * 2));
});
it('rejeita quando um item falha', ...);

// dashboard.stats.test.ts
expect(computeAnonymityStats([])).toEqual({ total: 0, anonymous: 0, identified: 0, anonymousPercent: null });
expect(computeAnonymityStats([true, false, true])).toEqual({ total: 3, anonymous: 2, identified: 1, anonymousPercent: 67 });
expect(computeStatusDistribution([r('resolved'), r('resolved')]).find(s => s.status === 'resolved')?.count).toBe(2);
expect(computeStatusDistribution([])).toHaveLength(4);
expect(pickRecentRecords(sixRecords).map(r => r.id)).toEqual([6, 5, 4, 3, 2]);

// Dashboard.page.test.tsx — services mockados
it('cada bloco carrega de forma independente', async () => {
    // listCompanies nunca resolve; listPeople resolve com 3 pessoas; listRecords resolve com 2 relatos
    renderWithApp(<Dashboard />);
    expect(await screen.findByTestId('kpi-people')).toHaveTextContent('3');
    expect(within(screen.getByTestId('kpi-companies')).getByTestId('block-skeleton')).toBeInTheDocument();
});
it('falha em um bloco não derruba os outros e permite tentar de novo', async () => {
    // listPeople → 500; espere 'Ocorreu um erro interno. Tente novamente mais tarde.' dentro de kpi-people
    // e o número de relatos em kpi-records; botão 'Tentar novamente' chama listPeople de novo
});
it('mostra "Sem relatos" no anonimato quando não há relatos', ...);
```

- [ ] **Passo 2: Rodar e confirmar a falha.** Run: `npm test -- src/domain/dashboard src/pages/Dashboard.page.test.tsx`. Esperado: FAIL.

- [ ] **Passo 3: Implementar**
  - **`DashboardBlock`:**
    - `Card` com `title` e `data-testid` recebido via props;
    - durante o carregamento, `Skeleton active` com `data-testid="block-skeleton"`;
    - em caso de erro, `Alert type="error"` com a mensagem e o botão `Tentar novamente`;
    - fora isso, os `children`.
  - **Página:**
    - mantém o título e o `Alert` de dados de exemplo atuais;
    - grade `Row gutter={[16,16]}`;
    - KPIs (`kpi-records` "Relatos", `kpi-companies` "Empresas", `kpi-people` "Pessoas") em `Col xs={24} sm={12} lg={8}`;
    - `StatusDistributionCard` (um `Progress` por status com contagem) e `AnonymityCard` em `Col xs={24} lg={12}`;
    - `RecentRecordsCard` (lista com título, rótulo de status e `formatDate(created_at)`) em `Col xs={24}`;
    - os blocos de relatos compartilham um único `useAsyncBlock(loadRecords, [])`.
  - **`AnonymityCard`:**
    - usa `useAsyncBlock(() => loadAnonymityFlags(records!), [records], { enabled: records !== null })`;
    - se o bloco de relatos tiver erro, exibe esse erro;
    - mostra `anonymousPercent%` de anônimos e as contagens `Anônimos`/`Identificados`, ou `Sem relatos` quando o percentual for `null`.

- [ ] **Passo 4: Rodar e confirmar que passa.** Run: `npm test && npm run build`. Esperado: PASS.

- [ ] **Passo 5: Commit**

```bash
git add client/src/domain/dashboard client/src/pages/Dashboard.page*.tsx
git commit -m "feat(dashboard): add independent KPI, status, recent records and anonymity blocks"
```

---

### Tarefa 10: Verificação final e roteiro de evidências manuais

**Arquivos:**
- Criar: `TEST_EVIDENCES.md` (na raiz do repositório)

- [ ] **Passo 1: Rodar a verificação completa**

Run: `cd client && npm test && npm run build && npm run lint && git status --short ../server/`
Esperado: testes e build passando, lint sem erros e a última saída vazia.

- [ ] **Passo 2: Criar o roteiro em `TEST_EVIDENCES.md`**

Cada cenário tem os campos *O que foi testado / Passos / Resultado esperado / Resultado obtido / Captura*. Os campos "obtido" e "captura" ficam em branco para o usuário preencher no navegador. Cenários:
1. Cadastrar pessoa e vê-la na listagem.
2. CPF duplicado (`409`).
3. CPF inválido e sequência repetida, bloqueados no formulário.
4. Data de nascimento futura bloqueada.
5. Busca por nome sem acento e por CPF com e sem máscara; a URL não muda.
6. Editar pessoa mantendo o CPF.
7. Vincular pessoa a relato e ver o vínculo.
8. Relato sem relatante aparece como Anônimo; ao vincular um relatante, passa a Identificado.
9. Pessoa já vinculada aparece desabilitada no seletor.
10. Remover vínculo e tentar revincular: mensagem amigável do `500`.
11. Reutilizar o CNPJ de uma empresa excluída: mensagem amigável.
12. Excluir empresa com relatos (`400`).
13. Dashboard: blocos carregando separadamente (*throttling* no DevTools) e falha isolada (API parada).
14. Responsividade em 375px: menu, tabelas, drawer e modais.
15. Máscaras de CNPJ na listagem e no formulário de empresas.

- [ ] **Passo 3: Commit**

```bash
git add TEST_EVIDENCES.md
git commit -m "docs: add manual test evidence checklist"
```
