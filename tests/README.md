# Guia de Testes - Continha

Este documento descreve a estrutura de testes do projeto Continha.

## 📋 Visão Geral

O projeto utiliza uma abordagem de testes em camadas:

```
tests/
├── components/       # Vitest + Testing Library
│   ├── quadro-card.test.tsx
│   └── create-quadro-dialog.test.tsx
├── integration/      # Testes de Integração (API)
│   └── api-quadros.test.ts
└── unit/             # Testes Unitários
    ├── transaction-engine.test.ts
    └── utils.test.ts
```

## 🚀 Como Rodar os Testes

### Todos os testes
```bash
npm test
```

### Testes específicos
```bash
# Testes unitários
npm run test:unit

# Testes de componentes
npm run test:components

# Com coverage
npm run test:coverage

# Watch mode (desenvolvimento)
npm run test:watch
```

## 📝 Escrevendo Testes

### Componentes (Vitest)

```typescript
// tests/components/meu-componente.test.tsx
import { render, screen } from '@testing-library/react'
import { MeuComponente } from '@/components/meu-componente'

test('deve renderizar', () => {
  render(<MeuComponente />)
  expect(screen.getByText('Olá')).toBeInTheDocument()
})
```

### Unitários (Vitest)

```typescript
// tests/unit/minha-funcao.test.ts
import { minhaFuncao } from '@/lib/utils'

test('deve retornar valor correto', () => {
  expect(minhaFuncao(2)).toBe(4)
})
```

## 🎯 Boas Práticas

1. **Use data-testid** para seletores estáveis
2. **Descreva o comportamento** esperado nos testes
3. **Mantenha testes independentes** - cada teste deve ser isolado
4. **Use fixtures** para dados de teste
5. **Valide ausência de erros** após ações críticas

## 📊 Coverage

Para verificar cobertura de código:

```bash
npm run test:coverage
```

O relatório HTML será gerado em `coverage/index.html`.

## 🐛 Debugging

### Vitest
```bash
# Watch mode com UI
npm run test:ui

# Debug específico
npx vitest run --debug tests/components/meu-teste.test.tsx
```

## 🔄 CI/CD

Os testes rodam automaticamente no GitHub Actions:
- **Push/PR** → Todos os testes
- **Backend** → Rust tests
- **Frontend** → Unit + Component tests
- **E2E** → Playwright (em breve)

## 📚 Recursos Adicionais

- [Testing Library](https://testing-library.com/)
- [Vitest](https://vitest.dev/)
- [Playwright](https://playwright.dev/)
