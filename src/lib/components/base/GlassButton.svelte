<script lang="ts">
  /**
   * GlassButton Component
   * 
   * Button with glassmorphism effect and multiple variants.
   * 
   * @see docs/adrs/005-liquid-glass-ui-design-system.md
   */
  
  import { tokens } from '$lib/design/tokens';
  import type { ButtonVariant } from '$lib/types';
  
  interface Props {
    variant?: ButtonVariant;
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    class?: string;
    onclick?: (e: MouseEvent) => void;
    children?: import('svelte').Snippet;
  }
  
  let { 
    variant = 'primary',
    size = 'md',
    disabled = false,
    type = 'button',
    class: className = '',
    onclick,
    children
  }: Props = $props();
  
  // Size configurations
  const sizeConfig = {
    sm: { padding: `${tokens.spacing.sm} ${tokens.spacing.md}`, fontSize: tokens.typography.sizes.small },
    md: { padding: `${tokens.spacing.md} ${tokens.spacing.lg}`, fontSize: tokens.typography.sizes.body },
    lg: { padding: `${tokens.spacing.lg} ${tokens.spacing.xl}`, fontSize: tokens.typography.sizes.h3 },
  };
  
  // Variant configurations
  function getVariantStyles(): string {
    const sizeStyles = sizeConfig[size];
    const baseStyles = [
      `border-radius: ${tokens.effects.borderRadius.md}`,
      `padding: ${sizeStyles.padding}`,
      `font-size: ${sizeStyles.fontSize}`,
      `font-weight: ${tokens.typography.weights.semibold}`,
      `font-family: ${tokens.typography.fontFamily.body}`,
      'cursor: pointer',
      'border: none',
      'outline: none',
      'display: inline-flex',
      'align-items: center',
      'justify-content: center',
      'gap: 8px',
      'transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    ];
    
    switch (variant) {
      case 'primary':
        baseStyles.push(`background: ${tokens.colors.primary.violet}`);
        baseStyles.push(`color: ${tokens.colors.text.primary}`);
        break;
      case 'secondary':
        baseStyles.push(`background: ${tokens.colors.secondary.teal}`);
        baseStyles.push(`color: ${tokens.colors.text.primary}`);
        break;
      case 'ghost':
        baseStyles.push(`background: ${tokens.colors.surface.glass}`);
        baseStyles.push(`color: ${tokens.colors.text.primary}`);
        baseStyles.push(`border: 1px solid ${tokens.colors.border.glass}`);
        break;
      case 'danger':
        baseStyles.push(`background: ${tokens.colors.semantic.danger}`);
        baseStyles.push(`color: ${tokens.colors.text.primary}`);
        break;
    }
    
    if (disabled) {
      baseStyles.push('opacity: 0.5');
      baseStyles.push('cursor: not-allowed');
    }
    
    return baseStyles.join('; ');
  }
  
  function handleClick(e: MouseEvent) {
    if (!disabled && onclick) {
      onclick(e);
    }
  }
</script>

<button
  {type}
  class="glass-button glass-button--{variant} glass-button--{size} {className}"
  class:glass-button--disabled={disabled}
  style={getVariantStyles()}
  onclick={handleClick}
  disabled={disabled}
>
  {@render children?.()}
</button>

<style>
  .glass-button {
    position: relative;
    overflow: hidden;
  }
  
  .glass-button::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.1) 0%, transparent 100%);
    pointer-events: none;
  }
  
  /* Hover effects */
  .glass-button--primary:not(:disabled):hover {
    background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
    box-shadow: 0 0 20px rgba(124, 58, 237, 0.4);
    transform: scale(1.02);
  }
  
  .glass-button--secondary:not(:disabled):hover {
    background: linear-gradient(135deg, #2DD4BF 0%, #14B8A6 100%);
    box-shadow: 0 0 20px rgba(20, 184, 166, 0.4);
    transform: scale(1.02);
  }
  
  .glass-button--ghost:not(:disabled):hover {
    background: rgba(255, 255, 255, 0.1);
    border-color: rgba(255, 255, 255, 0.3);
    transform: scale(1.02);
  }
  
  .glass-button--danger:not(:disabled):hover {
    background: linear-gradient(135deg, #FCA5A5 0%, #F87171 100%);
    box-shadow: 0 0 20px rgba(248, 113, 113, 0.4);
    transform: scale(1.02);
  }
  
  /* Active state */
  .glass-button:not(:disabled):active {
    transform: scale(0.98);
  }
  
  /* Focus state */
  .glass-button:focus-visible {
    outline: 2px solid rgba(124, 58, 237, 0.5);
    outline-offset: 2px;
  }
</style>
