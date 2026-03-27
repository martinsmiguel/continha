/**
 * Design Tokens - Liquid Glass Design System
 * 
 * Centralized design tokens for the Continha application.
 * All visual values should reference these tokens.
 * 
 * @see docs/adrs/005-liquid-glass-ui-design-system.md
 */

// =============================================================================
// COLORS
// =============================================================================

export const colors = {
  // Primary brand colors
  primary: {
    violet: '#7C3AED',
    violetLight: '#8B5CF6',
    violetDark: '#6D28D9',
    violetGlow: 'rgba(124, 58, 237, 0.3)',
  },

  // Secondary accent colors
  secondary: {
    teal: '#14B8A6',
    tealLight: '#2DD4BF',
    tealDark: '#0D9488',
    tealGlow: 'rgba(20, 184, 166, 0.3)',
  },

  // Semantic colors
  semantic: {
    success: '#14B8A6',
    danger: '#F87171',
    warning: '#FBBF24',
    info: '#60A5FA',
    dangerGlow: 'rgba(248, 113, 113, 0.3)',
  },

  // Surface colors (glassmorphism) - Material System
  surface: {
    background: '#0A0A0F',
    backgroundGradient: 'linear-gradient(135deg, rgba(124, 58, 237, 0.08) 0%, rgba(20, 184, 166, 0.08) 100%)',
    // Material system (5 depth levels)
    ultraThin: 'rgba(255, 255, 255, 0.03)',
    thin: 'rgba(255, 255, 255, 0.05)',
    regular: 'rgba(255, 255, 255, 0.08)',
    thick: 'rgba(255, 255, 255, 0.12)',
    ultraThick: 'rgba(255, 255, 255, 0.18)',
    // Legacy aliases
    glass: 'rgba(255, 255, 255, 0.05)',
    glassElevated: 'rgba(255, 255, 255, 0.08)',
    glassHighlight: 'rgba(255, 255, 255, 0.12)',
    glassPressed: 'rgba(255, 255, 255, 0.03)',
  },

  // Border colors
  border: {
    glass: 'rgba(255, 255, 255, 0.1)',
    glassHover: 'rgba(255, 255, 255, 0.2)',
    glassFocus: 'rgba(124, 58, 237, 0.5)',
    glassError: 'rgba(248, 113, 113, 0.5)',
  },

  // Text colors
  text: {
    primary: 'rgba(255, 255, 255, 0.95)',
    secondary: 'rgba(255, 255, 255, 0.6)',
    tertiary: 'rgba(255, 255, 255, 0.4)',
    disabled: 'rgba(255, 255, 255, 0.25)',
  },

  // Shadows
  shadow: {
    sm: '0 2px 8px rgba(0, 0, 0, 0.2)',
    md: '0 4px 24px rgba(0, 0, 0, 0.3)',
    lg: '0 8px 40px rgba(0, 0, 0, 0.4)',
    glow: '0 0 20px rgba(124, 58, 237, 0.3)',
    glowTeal: '0 0 20px rgba(20, 184, 166, 0.3)',
  },
};

// =============================================================================
// TYPOGRAPHY
// =============================================================================

export const typography = {
  fontFamily: {
    body: "Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "JetBrains Mono, 'Fira Code', 'Source Code Pro', monospace",
  },

  sizes: {
    display: '32px',
    h1: '24px',
    h2: '20px',
    h3: '16px',
    body: '14px',
    small: '12px',
    xs: '10px',
  },

  weights: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  letterSpacing: {
    tight: '-0.02em',
    normal: '0',
    wide: '0.02em',
  },
};

// =============================================================================
// SPACING
// =============================================================================

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  '3xl': '48px',
  '4xl': '64px',
};

// =============================================================================
// EFFECTS
// =============================================================================

export const effects = {
  blur: {
    sm: 'blur(8px)',
    md: 'blur(20px)',
    lg: 'blur(40px)',
  },

  transition: {
    default: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    fast: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
    slow: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
  },

  borderRadius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    '2xl': '32px',
    full: '9999px',
  },

  shadow: {
    depth1: '0 2px 8px rgba(0, 0, 0, 0.2)',
    depth2: '0 4px 16px rgba(0, 0, 0, 0.3)',
    depth3: '0 8px 32px rgba(0, 0, 0, 0.4)',
  },
};

// =============================================================================
// Z-INDEX SCALE
// =============================================================================

export const zIndex = {
  dropdown: 100,
  modal: 200,
  tooltip: 300,
  toast: 400,
};

// =============================================================================
// COMPONENT-SPECIFIC TOKENS
// =============================================================================

export const components = {
  card: {
    padding: spacing.lg,
    borderRadius: effects.borderRadius.lg,
    background: colors.surface.glass,
    border: `1px solid ${colors.border.glass}`,
    backdropBlur: effects.blur.md,
  },

  button: {
    padding: `${spacing.md} ${spacing.lg}`,
    borderRadius: effects.borderRadius.md,
    fontWeight: typography.weights.semibold,
  },

  input: {
    padding: `${spacing.md} ${spacing.lg}`,
    borderRadius: effects.borderRadius.md,
    background: colors.surface.glass,
    border: `1px solid ${colors.border.glass}`,
  },

  avatar: {
    sm: '32px',
    md: '48px',
    lg: '64px',
    xl: '96px', // Para tela de seleção
  },
};

// =============================================================================
// BREAKPOINTS
// =============================================================================

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
};

// =============================================================================
// EXPORT ALL TOKENS
// =============================================================================

export const tokens = {
  colors,
  typography,
  spacing,
  effects,
  zIndex,
  components,
  breakpoints,
};

export default tokens;
