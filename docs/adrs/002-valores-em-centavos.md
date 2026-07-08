---
id: ADR-002
title: Monetary Values Stored as Integer Cents
type: adr
status: accepted
created: 2026-03-18
author: Miguel Martins
language: pt-br
supersedes: []
tags: [database, finance, precision, architecture]
---

## Contexto

O sistema precisa armazenar e manipular valores monetarios no banco de dados (SQLite). O SQLite nao possui tipo decimal de precisao arbitraria embutido. Operacoes com Float causam erros de arredondamento em valores financeiros (ex.: 0.10 + 0.20 = 0.30000004). O sistema tambem precisa suportar importacao de valores de CSV e exibicao formatada em Real (R$).

## Alternativas Consideradas

- **A: Float nativo do SQLite.** Mais simples de implementar, porem erros de arredondamento se acumulam em operacoes repetidas e tornam o saldo inconsistente ao longo do tempo.

- **B: String decimal.** Preciso, mas operacoes aritmeticas exigem parsing a cada operacao e abrem margem para erros de formato.

- **C: Inteiro em centavos.** Preciso, operacoes aritmeticas diretas (soma, subtracao, comparacao), sem perda por arredondamento. A formatacao para exibicao fica a cargo do frontend.

## Decisao

Armazenar valores monetarios como inteiros (centavos) no SQLite.

## Consequencias

- Positivo: sem erros de arredondamento em operacoes financeiras.
- Positivo: operacoes de soma e comparacao sao diretas no banco.
- Positivo: compativel com qualquer moeda que use centavos (BRL, USD, EUR).
- Negativo: exige funcao de formatacao no frontend para exibir como moeda (`centsToBRL()` em `src/lib/transaction-engine.ts`).
- Negativo: importacao CSV precisa converter valores de string para centavos (ex.: "R$ 1.500,50" -> 150050).
- Negativo: valores no banco sao ilegiveis sem formatacao (150050 vs 1500.50).

## Gatilho para Reavaliacao

Se o sistema passar a suportar moedas sem subunidades (iene, won) ou com mais de 2 casas decimais, rever se centavos atendem todos os casos.

## Referencias

- ADR-001: Transaction Schema and Engine (define as tabelas que usam centavos)