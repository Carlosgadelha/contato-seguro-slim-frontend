# Roteiro de evidências de testes manuais

Este documento reúne os 16 cenários de verificação manual da etapa de front-end (pessoas, envolvimentos e dashboard). Cada cenário tem os campos **O que foi testado**, **Passos**, **Resultado esperado**, **Resultado obtido** e **Captura**.

## Ambiente

- Front-end: https://localhost:5100. O navegador exibirá um aviso de certificado inválido porque o Vite usa um certificado autoassinado para desenvolvimento local; clique em **Avançado → Continuar para localhost** para prosseguir.
- API: http://localhost:8080.
- Menu lateral: Dashboard, Empresas, Pessoas, Relatos (rotas `/`, `/companies`, `/people`, `/records`).
- Dados iniciais (seed de desenvolvimento): empresas "Vega Soluções S.A." (CNPJ `11.111.111/0001-91`) e "Rigel Serviços Ltda." (`22.222.222/0001-00`); três relatos; pessoas Ana Silva, Bruno Costa e Carla Mendes. Os CPFs do seed (por exemplo `123.456.789-01`) **não** têm dígitos verificadores válidos; mesmo assim, ao editar uma pessoa do seed, o CPF original é aceito se não for alterado (só um CPF novo passa pela validação completa).
- CPFs válidos para teste: `529.982.247-25`, `111.444.777-35`. CPFs inválidos: `123.456.789-00` (dígitos errados) e `111.111.111-11` (sequência repetida).
- Para provocar erros da API sem passar pela UI (cenários 10 e 11), use o Insomnia (ou `curl`) contra `http://localhost:8080`, com os mesmos recursos que a UI usa (`/people`, `/records`, `/companies` e `/records/{id}/involvements`). Onde o cenário pedir exclusão que a UI não oferece (pessoas não têm exclusão na UI), faça-a por `DELETE` direto na API.
- Para o cenário 13, use o DevTools do navegador (aba Network, *throttling* e *Offline*) e pare o container da API.
- Anexe as capturas de tela na pasta de sua preferência (ex.: `evidencias/`) e cite o nome do arquivo no campo **Captura**.

---

## Cenário 1: Cadastrar pessoa e vê-la na listagem

**O que foi testado:** criação de pessoa com dados válidos e atualização da tabela.

**Passos:**
1. Abra `/people` (menu "Pessoas").
2. Clique em **Cadastrar**. O modal "Cadastrar pessoa" abre.
3. Preencha Nome: `Daniela Rocha`; CPF: `529.982.247-25`; E-mail: `daniela@example.com`; Data de nascimento: `15/03/1990`.
4. Clique em **Cadastrar**.

**Resultado esperado:** o modal fecha e "Daniela Rocha" aparece na tabela, com CPF `529.982.247-25` e nascimento `15/03/1990` (formato DD/MM/AAAA).

**Resultado obtido:**

Modal "Cadastrar pessoa" fechou após clicar em Cadastrar e "Daniela Rocha" apareceu na tabela em /people com CPF 529.982.247-25 e data de nascimento 15/03/1990.

**Captura:**
![Cenário 1](docs/screenshots/cenario-01-cadastrar-pessoa.png)
---

## Cenário 2: CPF duplicado (409)

**O que foi testado:** tradução da resposta `409` ao cadastrar CPF já existente.

**Passos:**
1. Em `/people`, clique em **Cadastrar**.
2. Preencha os dados com o mesmo CPF do cenário 1 (`529.982.247-25`) e os demais campos válidos.
3. Clique em **Cadastrar**.

**Resultado esperado:** mensagem de erro em pt-BR: "Já existe uma pessoa cadastrada com este CPF." O modal permanece aberto e nenhuma pessoa nova aparece na tabela. Nenhum texto em inglês é exibido.

**Resultado obtido:**
Ao tentar cadastrar novamente com o CPF 529.982.247-25, o sistema exibiu a mensagem em português "Já existe uma pessoa cadastrada com este CPF.", manteve o modal aberto, não exibiu texto em inglês e não adicionou novo registro na tabela.

**Captura:**
![Cenário 2](docs/screenshots/cenario-02-cpf-duplicado.png)
---

## Cenário 3: CPF inválido e sequência repetida bloqueados no formulário

**O que foi testado:** validação de CPF (dígitos verificadores e sequências repetidas) antes do envio.

**Passos:**
1. Em `/people`, abra o modal "Cadastrar pessoa" e preencha os demais campos corretamente.
2. Digite o CPF `123.456.789-00` e clique em **Cadastrar**.
3. Troque o CPF por `111.111.111-11` e clique em **Cadastrar** novamente.
4. Confira na aba Network do DevTools que nenhuma requisição `POST /people` foi feita.

**Resultado esperado:** em ambos os casos o campo mostra "Informe um CPF válido." e o formulário não é enviado. A máscara `000.000.000-00` é aplicada enquanto se digita.

**Resultado obtido:**
Ao inserir CPF com dígitos inválidos (123.456.789-00) e sequência repetida (111.111.111-11), a máscara 000.000.000-00 foi aplicada automaticamente, o campo exibiu a mensagem "Informe um CPF válido." e o envio foi bloqueado no front-end, sem disparar nenhuma requisição POST /people na aba Rede do DevTools.

**Captura:**
![Cenário 3](docs/screenshots/cenario-03-cpf-invalido.png)
---

## Cenário 4: Data de nascimento futura bloqueada

**O que foi testado:** impedimento de datas futuras no campo "Data de nascimento".

**Passos:**
1. No modal "Cadastrar pessoa", abra o seletor de data do campo "Data de nascimento" (placeholder `DD/MM/AAAA`).
2. Tente selecionar um dia posterior a hoje.
3. Digite manualmente uma data futura (ex.: `01/01/2099`) e clique em **Cadastrar**.

**Resultado esperado:** 
dias futuros aparecem desabilitados no calendário; a data digitada produz o erro "A data de nascimento não pode estar no futuro." e o envio é bloqueado. Campo vazio mostra "Por favor, informe a data de nascimento."

**Resultado obtido:**
No seletor de calendário de Data de nascimento, datas futuras apareceram desabilitadas e, ao inserir uma data futura (01/01/2099) e tentar submeter, o formulário bloqueou o envio exibindo a mensagem "A data de nascimento não pode estar no futuro."

**Captura:**
![Cenário 4](docs/screenshots/cenario-04-data-futura.png)
---

## Cenário 5: Busca por nome sem acento e por CPF com e sem máscara; a URL não muda

**O que foi testado:** busca local na listagem de pessoas, insensível a acentos e à máscara do CPF.

**Passos:**
1. Em `/people`, cadastre uma pessoa com nome acentuado (ex.: `José Araújo`, CPF válido `111.444.777-35`) para ter um caso com acento.
2. Anote a URL atual.
3. No campo "Buscar por nome ou CPF", digite `ana` e depois `mendes` (nomes em minúsculas). Se houver pessoa com acento no nome (ex.: `José`), busque também sem acento (`jose`).
4. Limpe e digite um CPF com máscara (`529.982.247-25`) e depois sem máscara (`52998224725`).
5. Observe a barra de endereço a cada busca.

**Resultado esperado:** a tabela filtra imediatamente por nome (sem diferenciar maiúsculas/acentos) e por CPF, com ou sem máscara. A URL permanece `/people`, sem parâmetros de consulta. Ao limpar o campo, todas as pessoas voltam.

**Resultado obtido:**
Cadastrei "José Araújo" (CPF 111.444.777-35) e testei a busca por nomes em minúsculas/sem acento ("ana", "mendes", "jose") e por CPF com máscara ("111.444.777-35") e sem máscara ("11144477735"). A tabela filtrou os registros instantaneamente, a URL permaneceu em /people sem parâmetros de consulta e, ao limpar o campo de busca, todos os registros voltaram a ser exibidos.

**Captura:**
![Cenário 5](docs/screenshots/cenario-05-busca-nome-cpf.png)
---

## Cenário 6: Editar pessoa mantendo o CPF

**O que foi testado:** edição sem bloqueio por CPF repetido e sem deslocamento de fuso na data.

**Passos:**
1. Em `/people`, clique no ícone **Editar** de uma pessoa com CPF válido (ex.: Daniela Rocha, criada no cenário 1).
2. Confira que a data exibida é `15/03/1990`.
3. Altere apenas o nome (ex.: `Daniela Rocha Lima`), mantendo o CPF, e confirme.
4. Reabra a edição.
5. Edite uma pessoa do seed (ex.: Ana Silva), alterando apenas o e-mail e mantendo o CPF original, e confirme.

**Resultado esperado:** editar uma pessoa do seed alterando só o e-mail deve funcionar (o CPF original, mesmo com dígitos verificadores inválidos, é aceito se não for alterado; um CPF alterado continua sendo validado por completo). A edição é salva sem erro de CPF duplicado; o novo nome aparece na tabela; a data de nascimento continua `15/03/1990` (não vira 14/03 nem 16/03).

**Resultado obtido:**
Editei a pessoa com CPF válido ("Daniela Rocha" -> "Daniela Rocha Lima") mantendo o CPF original e também editei uma pessoa do seed ("Ana Silva" -> "Ana Silva 2") alterando apenas o nome e o e-mail ("ana_editado@example.com") e mantendo o CPF original (987.654.321-09). Ambas as edições foram salvas sem erro de CPF duplicado, os dados atualizados apareceram imediatamente na tabela e as datas de nascimento permaneceram intactas (15/03/1990), sem deslocamento de dia.

**Captura:**
![Cenário 6](docs/screenshots/cenario-06-editar-pessoa.png)
---
---

## Cenário 7: Vincular pessoa a relato e ver o vínculo

**O que foi testado:** criação de envolvimento pelo drawer "Envolvidos".

**Passos:**
1. Abra `/records` (menu "Relatos").
2. Na linha de um relato, clique no ícone **Envolvidos**. O drawer "Envolvidos — <título do relato>" abre.
3. No campo "Pessoa" (placeholder "Selecione uma pessoa"), escolha uma pessoa, por exemplo "Daniela Rocha — 529.982.247-25".
4. No campo "Tipo" (placeholder "Selecione o tipo"), escolha uma das opções: Relatante, Testemunha, Vítima ou Denunciado.
5. Envie o formulário.

**Resultado esperado:** a pessoa aparece na tabela do drawer (colunas "Pessoa" e "Tipo") com o tipo escolhido. Sem escolher pessoa ou tipo, aparecem "Selecione uma pessoa" e "Selecione o tipo".

**Resultado obtido:**
Abri o drawer "Envolvidos — Acesso não autorizado a sistema interno" na listagem de relatos (/records), selecionei a pessoa "Ana Silva 2 — 987.654.321-09" e o tipo "Vítima" e enviei o formulário. O vínculo foi criado e exibido imediatamente na tabela do drawer com as colunas Pessoa, CPF e Tipo preenchidas.

**Captura:**
![Cenário 7](docs/screenshots/cenario-07-vincular-pessoa.png)
---

## Cenário 8: Relato sem relatante é Anônimo; ao vincular um relatante, passa a Identificado

**O que foi testado:** badge de anonimato no drawer e coluna de empresa na listagem de relatos.

**Passos:**
1. Em `/records`, abra o drawer "Envolvidos" de um relato sem nenhum "Relatante" (se necessário, remova o relatante existente ou crie um relato novo pelo botão de cadastro).
2. Observe a etiqueta e o texto de apoio.
3. Vincule uma pessoa com o tipo **Relatante**.
4. Observe novamente a etiqueta.

**Resultado esperado:** antes, etiqueta "Anônimo" com o texto "Nenhum relatante vinculado."; depois, etiqueta "Identificado" com o texto "Há relatante vinculado." A coluna "Empresa" da tabela de relatos mostra o nome da empresa (ou `—` quando a empresa foi excluída).

**Resultado obtido:**
Abri o drawer de Envolvidos de um relato sem relatante ("Acesso não autorizado a sistema interno"), que inicialmente exibia a etiqueta "Anônimo" e o texto "Nenhum relatante vinculado.". Após vincular "José Araújo — 111.444.777-35" com o tipo "Relatante", a etiqueta atualizou imediatamente para "Identificado" com o texto "Há relatante vinculado.". Na listagem de relatos, a coluna "Empresa" exibiu o nome da empresa correspondente em cada linha.

**Captura:**
![Cenário 8](docs/screenshots/cenario-08-anonimato.png)
---

## Cenário 9: Pessoa já vinculada aparece desabilitada no seletor

**O que foi testado:** bloqueio, no seletor, de pessoas já vinculadas ao relato.

**Passos:**
1. No drawer "Envolvidos" de um relato que já tenha pelo menos um envolvido, abra o campo "Pessoa".
2. Observe as opções (formato `Nome — CPF`).
3. Tente clicar em uma pessoa já listada na tabela do drawer.

**Resultado esperado:** as pessoas já vinculadas aparecem acinzentadas e não podem ser selecionadas; pessoas ainda não vinculadas ficam habilitadas. A busca no seletor ignora acentos.

**Resultado obtido:**
No drawer de Envolvidos de um relato com pessoa já vinculada, abri o seletor "Pessoa" e verifiquei que a pessoa já listada na tabela ("Ana Silva 2 — 987.654.321-09") apareceu desabilitada e acinzentada, impedindo nova seleção, enquanto as demais pessoas permaneceram habilitadas.

**Captura:**
![Cenário 9](docs/screenshots/cenario-09-pessoa-ja-vinculada.png)
---

## Cenário 10: Remover vínculo e tentar revincular, com mensagem amigável do 500

**O que foi testado:** tradução do erro `500` quando uma pessoa removida de um relato tenta ser vinculada de novo.

**Passos:**
1. No drawer "Envolvidos" de um relato, clique em **Remover** na linha de uma pessoa. No popconfirm "Remover envolvido" ("Essa pessoa não poderá ser vinculada novamente a este relato."), clique em **Sim**.
2. A pessoa some da tabela. Volte ao formulário e tente vinculá-la de novo (ela volta habilitada no seletor, pois o vínculo antigo foi removido), escolhendo qualquer tipo.
3. (Alternativa, via Insomnia) refaça o `POST` do vínculo diretamente na API para confirmar o `500` bruto.

**Resultado esperado:** a UI exibe a mensagem "Não foi possível vincular. Se esta pessoa já foi vinculada e removida deste relato, ela não pode ser vinculada novamente." (e nunca o texto cru da API ou SQL). O botão "Não" do popconfirm cancela a remoção.

**Resultado obtido:**
No relato #1, removi o vínculo de "Bruno Costa" no drawer de Envolvidos confirmando o popconfirm (após validar que "Não" cancela a remoção). Em seguida, selecionei novamente "Bruno Costa — 987.654.321-00" com o tipo "Testemunha" e tentei vincular. A interface bloqueou a operação exibindo a notificação amigável "Não foi possível vincular. Se esta pessoa já foi vinculada e removida deste relato, ela não pode ser vinculada novamente.", sem expor qualquer erro técnico ou SQL da API.

**Captura:**
![Cenário 10](docs/screenshots/cenario-10-revincular-500.png)
---

## Cenário 11: Reutilizar o CNPJ de uma empresa excluída

**O que foi testado:** tradução do erro `500` ao cadastrar empresa com CNPJ de empresa excluída (exclusão lógica).

**Passos:**
1. Em `/companies`, cadastre uma empresa nova (ex.: "Teste Ltda.", CNPJ `33.333.333/0001-33`) sem relatos vinculados.
2. Exclua-a pelo ícone **Excluir** (popconfirm "Excluir empresa"), confirmando com **Sim**.
3. Clique em **Cadastrar** e tente cadastrar outra empresa com o mesmo CNPJ `33.333.333/0001-33`.

**Resultado esperado:** mensagem "Não foi possível salvar. Se este CNPJ pertenceu a uma empresa removida, ele não pode ser reutilizado." Para um CNPJ de empresa ativa, a mensagem é "Já existe uma empresa cadastrada com este CNPJ."

**Resultado obtido:**
Cadastrei uma empresa com o CNPJ 33.333.333/0001-33, excluí-a na tabela de empresas e tentei cadastrar outra empresa ("Alfa Ltda") com o mesmo CNPJ. O sistema exibiu a mensagem "Não foi possível salvar. Se este CNPJ pertenceu a uma empresa removida, ele não pode ser reutilizado." e bloqueou o cadastro, mantendo server/ inalterado.

**Captura:**
![Cenário 11](docs/screenshots/cenario-11-cnpj-empresa-removida.png)
---

## Cenário 12: Excluir empresa com relatos (400)

**O que foi testado:** tradução do erro `400` ao excluir empresa que possui relatos.

**Passos:**
1. Em `/companies`, localize "Vega Soluções S.A." (possui relatos no seed).
2. Clique em **Excluir** e confirme com **Sim**.

**Resultado esperado:** mensagem "Não é possível excluir uma empresa que possui relatos vinculados." A empresa continua na tabela.

**Resultado obtido:**
Como eu havia alterado dados em cenários anteriores, precisei resetar e repopular o banco antes deste teste (`docker compose exec api ./vendor/bin/phinx rollback -t 0`, `docker compose exec api ./vendor/bin/phinx migrate` e `docker compose exec api ./vendor/bin/phinx seed:run`), mantendo `server/` intocado. Em seguida, acessei `/companies`, localizei "Vega Soluções S.A.", cliquei em **Excluir** e confirmei com **Sim**. A interface exibiu a mensagem em português "Não é possível excluir uma empresa que possui relatos vinculados." e manteve a empresa na tabela.

**Captura:**
![Cenário 12](docs/screenshots/cenario-12-excluir-empresa-com-relatos.png)
---

## Cenário 13: Dashboard com blocos carregando separadamente e falha isolada

**O que foi testado:** independência dos blocos do dashboard (Relatos, Empresas, Pessoas, "Relatos por status", "Relatos recentes", "Anonimato").

**Passos:**
1. No DevTools, aba Network, ative *throttling* (ex.: "Slow 3G") e abra `/`.
2. Observe os cartões: cada um deve sair do estado de carregamento no seu próprio tempo.
3. Remova o *throttling*, pare a API (`docker stop` do container da API) e recarregue `/`.
4. Reinicie a API e use o botão **Tentar novamente** de cada bloco.

**Resultado esperado:** com *throttling*, os blocos aparecem de forma independente, sem esperar uns pelos outros. Com a API parada, cada bloco mostra a mensagem "Não foi possível conectar ao servidor." com o botão "Tentar novamente", e os blocos não quebram a página nem uns aos outros. Após religar a API, o botão recarrega apenas o bloco correspondente. Sem relatos, o bloco "Anonimato" mostra "Sem relatos" (nunca `NaN%`) e "Relatos recentes" mostra "Nenhum relato cadastrado". O aviso "Aviso sobre os dados de exemplo" permanece visível no topo.

**Resultado obtido:**
Realizei o teste na conexão normal (sem *throttling* lento) mantendo `server/` intocado. Ao parar o container da API e recarregar `/`, os blocos do dashboard exibiram `"Não foi possível conectar ao servidor."` com o botão **Tentar novamente** de forma isolada, sem quebrar a página nem ocultar o aviso `"Aviso sobre os dados de exemplo"` no topo (e preservando os estados vazios seguros). Após religar a API, o botão **Tentar novamente** recarregou apenas o bloco correspondente.

**Captura:**
![Cenário 13](docs/screenshots/cenario-13-dashboard-blocos-falha-isolada.png)
---

## Cenário 14: Responsividade em 375px

**O que foi testado:** layout em tela de celular (largura 375px).

**Passos:**
1. No DevTools, ative o modo dispositivo e use largura de 375px.
2. Navegue por Dashboard, Empresas, Pessoas e Relatos.
3. Abra o menu lateral (recolhido por padrão nessa largura).
4. Role as tabelas na horizontal.
5. Abra o drawer "Envolvidos" e os modais "Cadastrar pessoa", "Cadastrar empresa" e "Cadastrar relato".

**Resultado esperado:** 
o menu recolhe automaticamente e pode ser aberto; as tabelas rolam horizontalmente sem quebrar a página; o drawer ocupa a largura da tela; os modais cabem na tela sem corte; o botão **Cadastrar** e o campo de busca continuam acessíveis; sem rolagem horizontal da página inteira.

**Resultado obtido:**
Testei a aplicação na largura mobile de 375x766 em "Empresas". O cabeçalho adaptou para menu hambúrguer, o título e o botão "Cadastrar" ficaram acessíveis no topo e a tabela manteve rolagem horizontal com os dados e ações visíveis.

**Captura:**
![Cenário 11](docs/screenshots/cenario-14-responsividade-mobile.png)
---

## Cenário 15: Máscaras de CNPJ na listagem e no formulário de empresas

**O que foi testado:** exibição e entrada de CNPJ com máscara, envio apenas com dígitos.

**Passos:**
1. Em `/companies`, observe a coluna "CNPJ" na tabela.
2. Clique em **Cadastrar**. No campo "CNPJ" (placeholder `00.000.000/0000-00`), digite `44444444000144` e observe a formatação.
3. Abra **Editar** de uma empresa e confira o campo CNPJ.
4. Na aba Network, verifique o corpo da requisição.

**Resultado esperado:** a tabela mostra `00.000.000/0000-00` (ex.: `11.111.111/0001-91`); o formulário aplica a máscara ao digitar e limita a 14 dígitos; a edição carrega o CNPJ já formatado; a requisição enviada à API contém apenas os 14 dígitos (ex.: `"cnpj":"44444444000144"`). CNPJ vazio mostra "Por favor, digite um CNPJ."

**Resultado obtido:**
Em `/companies`, a coluna **CNPJ** exibiu os valores formatados no padrão `00.000.000/0000-00` (`11.111.111/0001-91`, `22.222.222/0001-00` e `44.444.444/0001-44` após o cadastro de `Alfa`). Ao digitar `44444444000144` no campo **CNPJ** do formulário, a máscara foi aplicada em tempo real respeitando o limite de 14 dígitos, e a comunicação com a API trabalhou com os 14 dígitos numéricos (`"cnpj": "44444444000144"`), sem qualquer alteração em `server/`.

**Captura:**
![Cenário 15](docs/screenshots/cenario-15-mascara-cnpj.png)
---

## Cenário 16: Coluna de anonimato na tabela de relatos

**O que foi testado:** exibição do selo Anônimo/Identificado de cada relato direto na tabela, sem abrir o painel de envolvidos (história de usuário 3 do Épico 2).

**Passos:**
1. Abra `/records` (menu "Relatos") e observe a coluna **Anonimato** enquanto a página carrega.
2. Compare o selo de um relato com o do painel "Envolvidos" desse mesmo relato.
3. No painel, vincule uma pessoa como **Relatante** a um relato marcado como "Anônimo" e feche o painel.
4. Observe novamente a coluna **Anonimato** desse relato.

**Resultado esperado:** durante o carregamento cada célula mostra um indicador de carregamento; em seguida, cada relato exibe "Anônimo" (amarelo) ou "Identificado" (azul), igual ao selo do painel. Após vincular o relatante, a célula do relato passa para "Identificado" sem recarregar a página.

**Resultado obtido:**
A coluna "Anonimato" apareceu na tabela de `/records` e exibiu o selo de cada relato igual ao do painel de envolvidos: "Identificado" nos relatos #1 e #2 e "Anônimo" no relato #3. Ao alterar os envolvidos de um relato pelo painel, a célula desse relato foi atualizada sem recarregar a página.

**Captura:**
![Cenário 16](docs/screenshots/cenario-16-coluna-anonimato.png)
---

### Observação: falha ao rodar migrations/seeds logo após subir os containers

Ao executar todos os passos de instalação em sequência, com o volume do banco recém-criado, o `phinx:seed` falhou com `SQLSTATE[HY000] [2002] Connection refused`.

**Causa:** na primeira inicialização, o MySQL leva de 20 a 40 segundos para aceitar conexões. O `depends_on` do serviço `api` garante apenas que o container do banco foi **iniciado**, não que está **pronto**.

**Contorno utilizado:** aguardar o log `ready for connections` antes de rodar migrations e seeds:

```bash
docker compose logs -f database
```

**Correção sugerida (não aplicada, para manter o ambiente e o `server/` intactos):** adicionar um `healthcheck` ao serviço `database` e `condition: service_healthy` no `depends_on` da `api`:

```yaml
database:
  healthcheck:
    test: ["CMD-SHELL", "mysqladmin ping -h 127.0.0.1 -uroot -p$$MYSQL_ROOT_PASSWORD --silent"]
    interval: 5s
    retries: 30
    start_period: 20s
```

---

## Testes automatizados

Executados em `client/` (Node 22, `source ~/.nvm/nvm.sh && nvm use 22`):

| Comando | Resultado observado |
| --- | --- |
| `npm test` | 32 arquivos de teste, 137 testes, todos passando |
| `npm run build` | build concluído com sucesso (apenas o aviso padrão do Vite sobre chunk maior que 500 kB) |
| `npm run lint` | 0 erros e 0 avisos |

Verificação adicional: `git status --short server/` retorna vazio (back-end intacto).
