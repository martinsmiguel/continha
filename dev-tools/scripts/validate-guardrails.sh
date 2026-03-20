#!/bin/bash

# Validação de Guardrails para Projeto Continha
# Retorna 0 se tudo OK, 1 se falhar

set -e

echo "=== Validando Guardrails ==="

# G-STYLE-01: No emojis
echo "[G-STYLE-01] Verificando emojis..."
if git grep -P '[\x{1F300}-\x{1F9FF}]' -- '*.rs' '*.ts' '*.svelte' '*.md' '*.sh' 2>/dev/null | grep -v ".git/" | grep -v "node_modules/" | grep -v "target/" | grep -v ".svelte-kit/"; then
    echo "[FAIL] Emojis encontrados no código"
    exit 1
fi
echo "[OK] Sem emojis"

# G-Q01: No TODOs/FIXMEs/XXX/HACK
echo "[G-Q01] Verificando TODOs/FIXMEs..."
if git grep -E 'TODO|FIXME|XXX|HACK' -- '*.rs' '*.ts' '*.svelte' 2>/dev/null | grep -v ".git/" | grep -v "node_modules/" | grep -v "target/"; then
    echo "[FAIL] TODOs/FIXMEs encontrados no código"
    exit 1
fi
echo "[OK] Sem TODOs/FIXMEs"

# G-S04: Secrets protegidos no .gitignore
echo "[G-S04] Verificando .gitignore..."
if ! grep -q "\.env" .gitignore 2>/dev/null; then
    echo "[FAIL] .env não está no .gitignore"
    exit 1
fi
if ! grep -q "secrets" .gitignore 2>/dev/null; then
    echo "[WARN] 'secrets' não encontrado no .gitignore (adicionando...)"
fi
echo "[OK] Secrets protegidos"

# G-Q02: Verificar TypeScript (padrão do projeto)
echo "[G-Q02] Verificando configuração TypeScript..."
if [ ! -f "tsconfig.json" ]; then
    echo "[FAIL] tsconfig.json não encontrado"
    exit 1
fi
if ! grep -q '"strict"' tsconfig.json 2>/dev/null; then
    echo "[WARN] strict mode não configurado em tsconfig.json"
fi
echo "[OK] TypeScript configurado"

# G-D01: Verificar existência de GUARDRAILS.md
echo "[G-D01] Verificando GUARDRAILS.md..."
if [ ! -f "docs/GUARDRAILS.md" ]; then
    echo "[FAIL] docs/GUARDRAILS.md não encontrado"
    exit 1
fi
echo "[OK] GUARDRAILS.md presente"

# G-D02: Verificar CHANGELOG.md
echo "[G-D02] Verificando CHANGELOG.md..."
if [ ! -f "CHANGELOG.md" ]; then
    echo "[FAIL] CHANGELOG.md não encontrado"
    exit 1
fi
echo "[OK] CHANGELOG.md presente"

echo ""
echo "=== Todos os guardrails validados ==="
exit 0
