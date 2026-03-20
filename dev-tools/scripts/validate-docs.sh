#!/bin/bash

# Validação de Documentação para Projeto Continha
# Retorna 0 se tudo OK, 1 se falhar

set -e

echo "=== Validando Documentação ==="

# 1. Verificar estrutura de diretórios
echo "[1/6] Verificando estrutura de diretórios..."
for dir in docs docs/adrs docs/product docs/runbooks docs/memory .dev/scripts; do
    if [ ! -d "$dir" ]; then
        echo "[FAIL] Diretório $dir não encontrado"
        exit 1
    fi
done
echo "[OK] Estrutura de diretórios válida"

# 2. Verificar frontmatter em ADRs
echo "[2/6] Verificando frontmatter em ADRs..."
if [ -d "docs/adrs" ] && [ "$(ls -A docs/adrs/*.md 2>/dev/null)" ]; then
    for file in docs/adrs/*.md; do
        if ! head -1 "$file" | grep -q "^---"; then
            echo "[FAIL] $file sem frontmatter YAML"
            exit 1
        fi
    done
    echo "[OK] Frontmatter válido em ADRs"
else
    echo "[WARN] Nenhum ADR encontrado (aceitável para setup inicial)"
fi

# 3. Verificar GUARDRAILS.md
echo "[3/6] Verificando GUARDRAILS.md..."
if [ ! -f "docs/GUARDRAILS.md" ]; then
    echo "[FAIL] docs/GUARDRAILS.md não encontrado"
    exit 1
fi
echo "[OK] GUARDRAILS.md presente"

# 4. Verificar CHANGELOG.md
echo "[4/6] Verificando CHANGELOG.md..."
if [ ! -f "CHANGELOG.md" ]; then
    echo "[FAIL] CHANGELOG.md não encontrado"
    exit 1
fi
echo "[OK] CHANGELOG.md presente"

# 5. Verificar emojis (G-STYLE-01)
echo "[5/6] Verificando emojis..."
if git grep -P '[\x{1F300}-\x{1F9FF}]' -- docs/ .dev/scripts/ 2>/dev/null | grep -v ".git/"; then
    echo "[FAIL] Emojis encontrados em docs/ ou .dev/scripts/"
    exit 1
fi
echo "[OK] Sem emojis"

# 6. Verificar arquivos muito grandes
echo "[6/6] Verificando tamanho de arquivos..."
if [ -d "docs" ]; then
    for file in $(find docs -name "*.md" -type f 2>/dev/null); do
        size=$(wc -c < "$file" 2>/dev/null || echo 0)
        if [ "$size" -gt 100000 ]; then
            echo "[WARN] $file é muito grande (${size} bytes)"
        fi
    done
fi
echo "[OK] Tamanho de arquivos aceitável"

echo ""
echo "=== Todas as validações passaram ==="
exit 0
