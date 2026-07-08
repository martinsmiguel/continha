---
title: Continha Usage Guide
type: runbook
created: 2026-03-17
author: Miguel Martins
language: pt-br
---

# Continha - Roteiro de Uso

> Este documento descreve um fluxo completo de uso do aplicativo, percorrendo todas as funcionalidades implementadas na versao atual (0.1.0).

---

## Cenario

Maria e seus 3 amigos (Joao, Ana, Pedro) querem controlar as financas compartilhadas da republica onde moram. Maria vai configurar o sistema e convidar os amigos.

---

## Passo 1: Primeiro Acesso - Criacao de Perfil

**Tela:** LauncherHome

1. Ao abrir o aplicativo pela primeira vez, Maria ve a tela LauncherHome com:
   - Titulo "Continha" no lado esquerdo
   - Botao "ABRIR" desabilitado (nenhum perfil selecionado)
   - Card de Changelog no lado direito com o historico de versoes
   - Um seletor de perfil vazio

2. Maria clica no seletor de perfil e e levada para a tela ProfileSelect.

**Tela:** ProfileSelect

3. A grade esta vazia (primeiro uso). Maria clica em "Criar Perfil".

4. Um dialog e aberto com:
   - Campo "Nome": Maria digita "Maria"
   - Grade de avatares: Maria seleciona o avatar "Aventureiro" (opcao de 8 avatares tematicos)

5. Maria clica em "Salvar". O perfil e criado via `POST /api/profiles` e armazenado no SQLite.

6. O perfil de Maria aparece na grade. Ela clica no card para seleciona-lo.

**Resultado:** Maria retorna ao LauncherHome com seu perfil ativo. O botao "ABRIR" agora esta habilitado.

7. Maria clica em "ABRIR" e vai para o MainMenu.

---

## Passo 2: Menu Principal

**Tela:** MainMenu

Maria ve 4 opcoes:
- "Meus Quadros" (SinglePlayer)
- "Quadros Compartilhados" (MultiPlayer)
- "Configuracoes"
- "Sair"

No cabecalho, Maria ve:
- Seu avatar e nome (Maria)
- Sino de notificacoes (vazio por enquanto)
- Alternador de tema

Maria clica em "Meus Quadros".

---

## Passo 3: Criar um Quadro Financeiro

**Tela:** SinglePlayer

1. A lista de quadros esta vazia. Maria ve a mensagem de estado vazio.

2. Maria clica no botao "Criar Quadro".

3. Um dialog e aberto com:
   - Campo "Nome": Maria digita "Republica"
   - Campo "Descricao": Maria digita "Controle de gastos da republica"
   - Seletor de icone: Maria escolhe o icone "Home" (8 opcoes disponiveis)

4. Maria clica em "Salvar". O quadro e criado via `POST /api/quadros` com:
   - `ownerId`: ID do perfil de Maria
   - `name`: "Republica"
   - `description`: "Controle de gastos da republica"
   - `icon`: "home"
   - `shareCode`: gerado automaticamente (ex.: "XYZ789")

5. O card do quadro "Republica" aparece na grade, exibindo:
   - Nome e descricao
   - Icone "Home"
   - Contagem de membros: 1 (apenas Maria)
   - Contagem de transacoes: 0

6. Maria clica no card "Republica" e entra no FinancialDashboard.

---

## Passo 4: Convidar Membros para o Quadro

**Tela:** FinancialDashboard (aba Overview)

1. Maria ve o dashboard do quadro "Republica". A aba "Overview" esta ativa, mas tudo esta zerado (sem transacoes ainda).

2. No cabecalho do dashboard, Maria clica no icone de compartilhar (ou navega ate a aba "Configuracoes").

3. Maria encontra o codigo de convite do quadro: "XYZ789".

4. Maria envia o codigo para Joao, Ana e Pedro por um canal externo (WhatsApp, por exemplo).

**Simulando a entrada de Joao:**

1. Joao abre o aplicativo e cria seu perfil (Passo 1).
2. Joao vai ao MainMenu e clica em "Quadros Compartilhados".
3. Na tela MultiPlayer, a lista esta vazia. Joao clica em "Entrar com Codigo".
4. Um dialog e aberto com campo de codigo. Joao digita "XYZ789".
5. Joao clica em "Entrar". A requisicao `POST /api/quadros/join` e feita com o codigo.
6. O quadro "Republica" aparece agora na lista de Joao, na tela MultiPlayer.
7. Uma notificacao e gerada para Maria informando que Joao entrou no quadro.
8. Joao clica no card e entra no dashboard.

**Maria agora ve:**
- Contagem de membros: 2 (Maria e Joao)
- Uma notificacao no sino: "Joao entrou no quadro Republica"

**Ana e Pedro repetem o mesmo processo.** Agora o quadro tem 4 membros.

---

## Passo 5: Gerenciar Membros

**Tela:** FinancialDashboard (aba Configuracoes)

1. Maria navega ate a aba "Configuracoes" do quadro.
2. Ela ve a lista de membros com seus nomes, avatares e cargos.
3. Maria pode:
   - Ver quem e proprietario (Maria)
   - Alterar cargo de um membro (ex.: promover Joao para "admin")
   - Remover um membro (caso necessario)

4. Maria decide transferir a propriedade para Joao. Ela clica em "Transferir Propriedade" e confirma no dialog.
5. Joao agora e o proprietario do quadro. Maria continua como membro.

---

## Passo 6: Registrar Transacoes

**Tela:** FinancialDashboard (aba Transacoes)

**Maria registra o pagamento do aluguel:**

1. Maria clica no botao "Nova Transacao" (ou usa `Cmd+K` e seleciona "Nova Transacao").
2. O TransactionSheet (painel lateral deslizante) e aberto.

**Preenchendo o formulario:**

3. **Tipo:** Maria seleciona "Despesa" (toggle horizontal com opcoes: Receita, Despesa, Transferencia).
4. **Valor:** Maria digita "150000" (que representa R$ 1.500,00 - o campo exibe "R$ 1.500,00").
5. **Descricao:** "Aluguel - mes de maio".
6. **Categoria:** "Moradia".
7. **Data:** 05/05/2026.
8. **Metodo de pagamento:** "Pix".
9. **Status:** "Efetivada".
10. **Secao avancada:**
    - **Responsavel:** Maria (selecionado da lista de membros).
    - **Data de vencimento:** 10/05/2026.
    - **Observacoes:** "Pago ao proprietario."

11. Maria clica em "Salvar". A transacao e criada via `POST /api/quadros/[id]/transactions`.

**Joao registra a conta de luz:**

1. Joao abre o mesmo quadro e clica em "Nova Transacao".
2. **Tipo:** "Despesa".
3. **Valor:** "28990" (R$ 289,90).
4. **Descricao:** "Conta de luz - maio".
5. **Categoria:** "Utilidades".
6. **Status:** "Pendente" (ainda nao foi paga).

**Ana registra uma receita (salario):**

1. Ana cria uma transacao tipo "Receita".
2. **Valor:** "500000" (R$ 5.000,00).
3. **Descricao:** "Salario maio".
4. **Categoria:** "Salario".
5. **Status:** "Efetivada".

**Maria registra uma transferencia para Pedro:**

1. Maria cria uma transacao tipo "Transferencia".
2. **Valor:** "5000" (R$ 50,00).
3. **Descricao:** "Reembolso mercado".
4. **Pagador:** Maria.
5. **Recebedor:** Pedro.

**Resultado:** O quadro agora tem 4 transacoes (2 despesas, 1 receita, 1 transferencia).

---

## Passo 7: Visualizar Dashboard

**Tela:** FinancialDashboard (aba Overview)

Com as transacoes registradas, Maria volta para a aba "Overview" e ve:

**KPIs (cards coloridos):**
- **Saldo:** R$ 3.160,10 (receitas - despesas)
- **Receitas:** R$ 5.000,00 (salario da Ana)
- **Despesas:** R$ 1.789,90 (aluguel + luz)
- **Pendentes:** 1 (conta de luz)

**Grafico de Fluxo de Caixa (Area Chart):**
- Linha azul representando receitas ao longo do mes
- Linha vermelha representando despesas
- Area preenchida entre as linhas

**Grafico de Categorias (Pizza/Donut):**
- Fatias mostrando distribuicao das despesas: Moradia (83,8%) e Utilidades (16,2%)

**Transacoes Recentes:**
- Lista das ultimas 5 transacoes com icone (cor verde para receita, vermelha para despesa, azul para transferencia), descricao, valor e badge de status

**Balanco por Membro:**
- Maria: R$ 1.500,00 (pagamentos feitos)
- Joao: R$ 289,90 (pagamentos pendentes)
- Ana: R$ 5.000,00 (contribuicoes recebidas)
- Pedro: R$ 50,00 (recebimentos)

**Alertas Inteligentes:**
- Alerta amarelo: "1 transacao pendente - Conta de luz (R$ 289,90)"
- Alerta azul: "Data de vencimento se aproxima: Aluguel (10/05/2026)"

---

## Passo 8: Filtrar Transacoes

**Tela:** FinancialDashboard (aba Transacoes)

1. Maria navega ate a aba "Transacoes".

2. Ela ve a tabela completa com todas as 4 transacoes, exibindo colunas de tipo, descricao, valor, categoria, data, status e acoes.

3. Maria usa os filtros disponiveis:
   - **Filtro por tipo:** seleciona "Despesa" para ver apenas aluguel e luz.
   - **Filtro por status:** seleciona "Pendente" para ver apenas a conta de luz.
   - **Filtro por categoria:** seleciona "Moradia" para ver apenas o aluguel.
   - **Busca textual:** digita "aluguel" para encontrar a transacao.

4. Maria pode editar uma transacao clicando no icone de edicao (lapis) - o TransactionSheet abre pre-preenchido.

5. Maria pode excluir uma transacao clicando no icone de exclusao (lixeira) - um dialog de confirmacao e exibido.

---

## Passo 9: Importar CSV

**Tela:** FinancialDashboard (aba Transacoes)

1. Pedro tem um arquivo CSV com despesas do mes anterior que ele quer importar.

2. Pedro clica em "Importar CSV" (ou usa `Cmd+K` e seleciona "Importar CSV").

3. Um dialog e aberto para selecao do arquivo.

4. Pedro seleciona o arquivo `despesas_abril.csv`.

5. O sistema processa o arquivo via `POST /api/quadros/import-csv` usando a biblioteca PapaParse.

6. As transacoes do CSV sao adicionadas ao quadro. Pedro ve um toast de sucesso.

---

## Passo 10: Exportar Quadro

**Tela:** FinancialDashboard (aba Configuracoes)

1. Maria quer fazer um backup do quadro antes de fazer mais alteracoes.

2. Na aba "Configuracoes" do quadro, Maria clica em "Exportar".

3. O sistema gera um arquivo JSON com todos os dados do quadro (transacoes, membros, metadados) via `GET /api/quadros/[id]/export`.

4. O navegador faz o download do arquivo `Republica-export-2026-05-11.json`.

---

## Passo 11: Notificacoes

**Tela:** Qualquer tela (cabecalho)

1. Maria ve o sino de notificacoes no cabecalho com um badge numerico indicando quantas notificacoes nao lidas existem.

2. Maria clica no sino. Um dropdown e exibido com:
   - "Joao entrou no quadro Republica" (lida)
   - "Ana entrou no quadro Republica" (lida)
   - "Pedro entrou no quadro Republica" (lida)

3. Maria clica em "Marcar como lida" em cada notificacao.

4. O badge do sino desaparece.

---

## Passo 12: Usar Paleta de Comandos

**Tela:** Qualquer tela

1. Maria pressiona `Cmd+K` (ou `Ctrl+K` no Windows/Linux).

2. A paleta de comandos abre no centro da tela com um campo de busca.

3. Maria digita "nova" e ve sugestoes:
   - "Nova Transacao"
   - "Importar CSV"

4. Maria seleciona "Nova Transacao" com as setas do teclado e pressiona Enter.

5. O TransactionSheet abre para criacao de uma nova transacao.

**Outros comandos disponiveis na paleta:**
- "Ver Transacoes" - navega para a aba de transacoes
- "Dashboard" - navega para o overview
- "Alternar Tema" - alterna entre claro e escuro
- "Voltar ao Inicio" - retorna ao LauncherHome

---

## Passo 13: Alterar Tema

**Tela:** Configuracoes

1. No MainMenu, Maria clica em "Configuracoes".

2. Na aba "Aparencia", Maria ve tres opcoes: "Claro", "Escuro", "Sistema".

3. Maria seleciona "Escuro". O tema e aplicado instantaneamente via `next-themes`.

4. Maria ve um preview do tema selecionado com as cores atualizadas.

5. Maria tambem pode selecionar entre temas built-in (GitHub, Monokai, Dracula) que alteram a paleta de cores mantendo o modo claro/escuro.

6. Na aba "Perfil", Maria ve seus dados (nome, avatar, data de criacao) e a opcao de excluir o perfil (com confirmacao em AlertDialog).

---

## Passo 14: Gerenciar Quadros Compartilhados

**Tela:** MultiPlayer

1. Joao abre o aplicativo e vai para "Quadros Compartilhados".

2. Ele ve o quadro "Republica" (do qual e proprietario apos Maria ter transferido).

3. Joao pode:
   - Clicar no card para abrir o dashboard
   - Ver o codigo de convite para convidar mais pessoas
   - Excluir o quadro (com confirmacao, remocao em cascata)

---

## Passo 15: Importar Quadro de Backup

**Tela:** SinglePlayer

1. Maria quer restaurar um backup que fez anteriormente.

2. Na tela SinglePlayer, Maria clica no botao "Importar".

3. Um dialog de selecao de arquivo e aberto. Maria seleciona o arquivo `Republica-export-2026-05-11.json`.

4. O sistema processa o arquivo via `POST /api/quadros/import` e recria o quadro com todas as transacoes e dados.

5. O card do quadro importado aparece na grade.

---

## Fluxo Alternativo: Excluir Perfil

**Tela:** Configuracoes

1. Maria decide que nao quer mais usar o aplicativo.

2. Em "Configuracoes" > aba "Perfil", Maria clica em "Excluir Perfil".

3. Um AlertDialog de confirmacao e exibido: "Tem certeza? Esta acao nao pode ser desfeita."

4. Maria confirma. O perfil e removido via `DELETE /api/profiles?id=`.

5. Maria e redirecionada para a tela ProfileSelect.

---

## Fluxo Alternativo: Primeiro Uso com Seed Automatico

Se o banco de dados estiver vazio e o usuario chamar a rota de seed:

1. O sistema cria automaticamente perfis demo (Maria, Joao, etc.) via `POST /api/seed`.
2. Um quadro demo "Republica" e criado com transacoes de exemplo.
3. O usuario e levado diretamente para a selecao de perfil com dados pre-preenchidos.

---

## Resumo do Fluxo Completo

| Ordem | Acao | Funcionalidades Cobertas |
|-------|------|--------------------------|
| 1 | Criar perfil | RF-001, RF-002, RF-003 |
| 2 | Selecionar perfil | RF-004 |
| 3 | Navegar no menu | Navegacao entre telas |
| 4 | Criar quadro | RF-010, RF-011 |
| 5 | Convidar membros | RF-013, RF-014, RF-020 |
| 6 | Entrar com codigo | RF-014, RF-015 |
| 7 | Gerenciar membros | RF-021, RF-022, RF-023 |
| 8 | Registrar transacoes | RF-030, RF-033, RF-034, RF-035, RF-036, RF-039 |
| 9 | Visualizar dashboard | RF-040, RF-041, RF-042, RF-043, RF-044, RF-045, RF-046 |
| 10 | Filtrar transacoes | RF-038 |
| 11 | Importar CSV | RF-037 |
| 12 | Exportar quadro | RF-016 |
| 13 | Ver notificacoes | RF-050, RF-051, RF-052 |
| 14 | Usar paleta de comandos | RF-060, RF-061, RF-062 |
| 15 | Alterar tema | RF-070, RF-071 |
| 16 | Exportar/Importar backup | RF-016, RF-017 |
| 17 | Excluir perfil | RF-005 |
| 18 | Seed automatico | RF-006 |
| 19 | Excluir quadro | RF-012 |
