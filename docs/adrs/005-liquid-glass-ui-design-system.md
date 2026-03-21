---
id: ADR-005
title: Liquid Glass UI Design System
status: accepted
created: 2026-03-20
author: Miguel Martins
language: pt
supersedes: []
tags: [ui, design-system, frontend, glassmorphism]
---

## Contexto

A Continha precisa de uma interface visual moderna e sofisticada que:
1. Transmita confiança e transparência financeira
2. Funcione em modo escuro permanente (adequado para uso noturno)
3. Tenha identidade visual única e memorável
4. Siga tendências modernas de design (Apple Liquid Glass)
5. Combine elegância com funcionalidade em desktop

## Decisão

### 1. Design System: Liquid Glass Dark Theme

Adotamos um Design System baseado em **Glassmorphism** com tema escuro permanente, inspirado no Apple Liquid Glass.

#### 1.1 Paleta de Cores

**Cores Primárias:**
- **Violeta**: `#7C3AED` - Ações primárias, destaques, botões principais
- **Verde Água/Tiffany**: `#14B8A6` - Valores positivos, sucesso, saldo
- **Coral/Rosa**: `#F87171` - Valores negativos, despesas, alertas

**Cores de Superfície:**
- **Background**: `#0A0A0F` - Fundo principal escuro
- **Surface Glass**: `rgba(255, 255, 255, 0.05)` - Cards e containers
- **Surface Elevated**: `rgba(255, 255, 255, 0.08)` - Elementos em foco
- **Border Glass**: `rgba(255, 255, 255, 0.1)` - Bordas sutis

**Cores de Texto:**
- **Texto Primário**: `rgba(255, 255, 255, 0.95)` - Títulos, valores importantes
- **Texto Secundário**: `rgba(255, 255, 255, 0.6)` - Descrições, metadados
- **Texto Terciário**: `rgba(255, 255, 255, 0.4)` - Placeholders, desabilitados

#### 1.2 Efeitos Visuais

**Glassmorphism:**
- Backdrop blur: `blur(20px)` em containers
- Transparência variável: 5% a 12% de opacidade branca
- Bordas arredondadas: `border-radius: 16px` (cards), `12px` (botões)
- Sombras sutis: `box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3)`

**Gradientes:**
- Gradiente de fundo: `linear-gradient(135deg, rgba(124, 58, 237, 0.1), rgba(20, 184, 166, 0.1))`
- Gradiente em cards selecionados: `linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(20, 184, 166, 0.15))`

**Animações:**
- Transições padrão: `all 0.3s cubic-bezier(0.4, 0, 0.2, 1)`
- Hover em cards: Elevação + brilho sutil
- Hover em botões: Aumento de opacidade + scale(1.02)

#### 1.3 Tipografia

**Fontes:**
- **Corpo**: Inter - Família principal para textos
- **Números**: JetBrains Mono - Monospace para valores monetários

**Escala:**
- **H1**: 24px / 700 / letter-spacing: -0.02em
- **H2**: 20px / 600 / letter-spacing: -0.01em
- **H3**: 16px / 600
- **Corpo**: 14px / 400
- **Pequeno**: 12px / 400
- **Números Grandes**: 32px / 500 (JetBrains Mono)

### 2. Componentes

#### 2.1 Componentes Base (Glass)

**GlassCard:**
- Container com efeito de vidro
- Props: `variant` (default, elevated, gradient), `padding`, `hover`
- Background: `rgba(255, 255, 255, 0.05)`
- Border: `1px solid rgba(255, 255, 255, 0.1)`
- Border-radius: `16px`
- Backdrop-filter: `blur(20px)`

**GlassButton:**
- Botões com estados visuais claros
- Variantes: `primary` (violeta), `secondary` (verde), `ghost` (transparente)
- Border-radius: `12px`
- Padding: `12px 24px`
- Estados: default, hover, active, disabled

**GlassInput:**
- Inputs com aparência de vidro
- Variantes: `default`, `error`
- Focus: Border violeta + glow sutil
- Border-radius: `12px`

**GlassSelect:**
- Dropdown com estilo glass
- Animação de abertura suave
- Itens com hover highlight

#### 2.2 Componentes de Domínio

**BalanceCard:**
- Exibe saldo atual com formatação
- Cor do valor: verde (positivo) / coral (negativo)
- Fonte: JetBrains Mono para o valor
- Indicador visual de tendência (setas)

**TransactionItem:**
- Item de transação estilo Apple Wallet
- Ícone circular com cor por categoria
- Valor alinhado à direita
- Layout: Ícone | Descrição + Data | Valor
- Hover: Elevação + destaque

**MemberAvatar:**
- Avatar circular com iniciais ou imagem
- Badge de status online/offline
- Tamanhos: sm (32px), md (48px), lg (64px)

**LiquidBadge:**
- Badge flutuante com efeito líquido
- Usado para status "Líquido", "Pendente"
- Background com gradiente

### 3. Estrutura de Arquivos

```
src/lib/
├── design/
│   └── tokens.ts              # Design tokens (cores, tipografia)
├── components/
│   ├── base/                  # Componentes base reutilizáveis
│   │   ├── GlassCard.svelte
│   │   ├── GlassButton.svelte
│   │   ├── GlassInput.svelte
│   │   ├── GlassSelect.svelte
│   │   └── LiquidBadge.svelte
│   └── domain/                # Componentes específicos do domínio
│       ├── BalanceCard.svelte
│       ├── TransactionItem.svelte
│       └── MemberAvatar.svelte
├── stores/
│   ├── transactions.ts        # Store de transações
│   └── members.ts            # Store de membros
├── services/
│   └── tauri.ts              # Comunicação com backend
└── types/
    └── index.ts              # Tipos TypeScript

src/routes/
├── +layout.svelte            # Layout com tema escuro
├── +page.svelte              # Home com dashboard
└── transactions/
    ├── +page.svelte          # Lista de transações
    └── new/
        └── +page.svelte      # Nova transação

static/
├── global.css                # CSS global + variáveis
└── fonts/                    # Fontes Inter e JetBrains Mono
```

### 4. Tokens de Design

```typescript
// src/lib/design/tokens.ts
export const colors = {
  primary: {
    violet: '#7C3AED',
    violetLight: '#8B5CF6',
    violetDark: '#6D28D9',
  },
  secondary: {
    teal: '#14B8A6',
    tealLight: '#2DD4BF',
    tealDark: '#0D9488',
  },
  semantic: {
    success: '#14B8A6',
    danger: '#F87171',
    warning: '#FBBF24',
    info: '#60A5FA',
  },
  surface: {
    background: '#0A0A0F',
    glass: 'rgba(255, 255, 255, 0.05)',
    glassElevated: 'rgba(255, 255, 255, 0.08)',
    glassHighlight: 'rgba(255, 255, 255, 0.12)',
  },
  border: {
    glass: 'rgba(255, 255, 255, 0.1)',
    glassFocus: 'rgba(124, 58, 237, 0.5)',
  },
  text: {
    primary: 'rgba(255, 255, 255, 0.95)',
    secondary: 'rgba(255, 255, 255, 0.6)',
    tertiary: 'rgba(255, 255, 255, 0.4)',
  },
};

export const typography = {
  fontFamily: {
    body: 'Inter, system-ui, sans-serif',
    mono: 'JetBrains Mono, monospace',
  },
  sizes: {
    h1: '24px',
    h2: '20px',
    h3: '16px',
    body: '14px',
    small: '12px',
    display: '32px',
  },
  weights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
};

export const effects = {
  blur: {
    sm: 'blur(8px)',
    md: 'blur(20px)',
    lg: 'blur(40px)',
  },
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  borderRadius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    full: '9999px',
  },
};
```

### 5. Configuração Tailwind

Extensão do tailwind.config.js com tokens customizados:

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        // Surface
        'glass-bg': 'rgba(255, 255, 255, 0.05)',
        'glass-elevated': 'rgba(255, 255, 255, 0.08)',
        'glass-highlight': 'rgba(255, 255, 255, 0.12)',
        'dark-bg': '#0A0A0F',
        
        // Brand
        violet: {
          DEFAULT: '#7C3AED',
          light: '#8B5CF6',
          dark: '#6D28D9',
        },
        teal: {
          DEFAULT: '#14B8A6',
          light: '#2DD4BF',
          dark: '#0D9488',
        },
        coral: '#F87171',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backdropBlur: {
        glass: '20px',
      },
      borderRadius: {
        'glass': '16px',
        'glass-sm': '12px',
      },
      transitionTimingFunction: {
        'glass': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
};
```

## Consequências

### Positivas
- Identidade visual única e memorável
- Tema escuro reduz fadiga visual em uso prolongado
- Glassmorphism transmite transparência (adequado para app financeiro)
- Paleta violeta + verde água é sofisticada e moderna
- Componentes reutilizáveis aceleram desenvolvimento futuro
- Animações suaves melhoram experiência do usuário

### Trade-offs
- Efeitos de blur podem impactar performance em hardware antigo
- Tema escuro permanente não oferece opção clara
- Glassmorphism pode reduzir legibilidade se mal aplicado
- Requer fontes externas (Inter, JetBrains Mono)

## Alternativas Consideradas

### Material Design 3
- **Rejeitada**: Muito genérica, não transmite sofisticação financeira

### Tailwind UI / Headless UI padrão
- **Rejeitada**: Apesar de funcional, falta identidade visual única

### Sistema de Cores Claras
- **Rejeitada**: Modo escuro é padrão moderno para apps desktop financeiros

## Referências

- [Apple Design Resources](https://developer.apple.com/design/resources/)
- [Glassmorphism CSS Generator](https://glassmorphism.com/)
- [ADR-001](001-transaction-schema-and-engine.md) - Arquitetura de componentes
- [GUARDRAILS.md](../GUARDRAILS.md) - G-STYLE-01 (sem emojis)

---

**Status:** Accepted
**Data:** 2026-03-20
