---
id: ADR-000
title: Define Documentation as Code Strategy
status: accepted
created: 2026-03-17
author: Miguel Martins
language: pt
supersedes: []
tags: [documentation, process, tauri, svelte]
---

## Contexto

O projeto Continha e um sistema financeiro offline para grupos pequenos (2-8 pessoas). Como e um projeto de longo prazo com arquitetura complexa (Tauri 2.0 + Rust + SQLite + SvelteKit), precisamos de uma estrategia de documentacao que:

1. **Nao fique desatualizada** - Documentacao tradicional separada do codigo rapidamente perde sincronia
2. **Facilite onboarding** - Novos desenvolvedores precisam entender decisoes arquiteturais rapidamente
3. **Preserve historico** - Decisoes importantes devem ser rastreaveis no Git
4. **Seja validavel** - Documentacao nao verificada tende a conter erros

## Decisao

Nos decidimos adotar **Documentation as Code** com a seguinte estrutura:

1. **Documentacao vive no mesmo repositorio** que o codigo (pasta `docs/`)
2. **Markdown como formato unico** para todos os documentos
3. **Git como fonte de verdade** - versionamento automatico
4. **Scripts de validacao automatica** - `./dev-tools/scripts/validate-*.sh`
5. **Templates padronizados** para cada tipo de documento

## Consequencias

### Positivas

- Documentacao versionada junto com codigo
- Historico de decisoes preservado no Git
- Facil de auditar mudancas (git blame, git log)
- Links e exemplos podem ser testados no CI
- Onboarding acelerado com estrutura clara
- Validacao automatica garante qualidade

### Negativas / Trade-offs

- Curva de aprendizado para nao-desenvolvedores
- Requer disciplina para manter atualizado
- Menos flexivel que wikis para rascunhos rapidos
- Necessita configuracao inicial de scripts e templates

## Alternativas Consideradas

### Wiki (Confluence, Notion)

- **Descricao:** Plataforma externa de documentacao colaborativa
- **Por que rejeitada:** Separacao do codigo, historico desconexo, dificil versionar, nao validavel automaticamente

### Apenas README.md

- **Descricao:** Documentacao monolitica em unico arquivo
- **Por que rejeitada:** Nao escala, mistura tipos de informacao, dificil navegacao, nao suporta ADRs

### Google Docs / Word

- **Descricao:** Documentos em formatos proprietarios
- **Por que rejeitada:** Sem versionamento claro, dificil de revisar, nao testavel, dependencia de plataforma

### GitBook / ReadMe

- **Descricao:** Plataformas de documentacao tecnica
- **Por que rejeitada:** Requer sincronizacao manual, custo adicional, dependencia de servico externo

## Implementacao

### Estrutura Criada

```
docs/
├── README.md              # Indice da documentacao
├── GUARDRAILS.md          # Regras nao negociaveis
├── adrs/
│ └── 000-define-documentation-strategy.md (este arquivo)
├── product/
│   └── OVERVIEW.md        # Especificacao do produto
├── runbooks/              # Procedimentos operacionais
└── memory/                # Licoes aprendidas
```

### Scripts de Validacao

- `dev-tools/scripts/validate-docs.sh` - Valida estrutura e formato
- `dev-tools/scripts/validate-guardrails.sh` - Valida conformidade com regras

## Referencias

- [GUARDRAILS.md](../GUARDRAILS.md)
- [README.md](../README.md)

---

**Status:** Accepted
**Data:** 2026-03-17
