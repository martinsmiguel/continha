<script lang="ts">
  /**
   * GlassCard Component
   * 
   * A card component with glassmorphism effect.
   * Features: backdrop blur, transparency, subtle border, hover effects.
   * 
   * @see docs/adrs/005-liquid-glass-ui-design-system.md
   */
  
  import { tokens } from '$lib/design/tokens';
  import type { GlassVariant } from '$lib/types';
  
interface Props {
  variant?: GlassVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  clickable?: boolean;
  class?: string;
  id?: string;
  onClick?: () => void;
  children?: import('svelte').Snippet;
}
  
  let { 
    variant = 'default',
    padding = 'md',
    hover = true,
    clickable = false,
    class: className = '',
    id = '',
    onClick,
    children
  }: Props = $props();
  
  // Padding values
  const paddingValues = {
    none: '0',
    sm: tokens.spacing.sm,
    md: tokens.spacing.lg,
    lg: tokens.spacing.xl,
    xl: tokens.spacing['2xl'],
  };
  
  // Generate inline styles based on variant
  function getStyles(): string {
    const baseStyles = [
      `border-radius: ${tokens.effects.borderRadius.lg}`,
      `padding: ${paddingValues[padding]}`,
      `border: 1px solid ${tokens.colors.border.glass}`,
      `backdrop-filter: ${tokens.effects.blur.md}`,
      '-webkit-backdrop-filter: blur(20px)',
    ];
    
    // Variant-specific background
    if (variant === 'elevated') {
      baseStyles.push(`background: ${tokens.colors.surface.glassElevated}`);
    } else if (variant === 'gradient') {
      baseStyles.push(`background: ${tokens.colors.surface.backgroundGradient}`);
    } else {
      baseStyles.push(`background: ${tokens.colors.surface.glass}`);
    }
    
    return baseStyles.join('; ');
  }
  
  function handleClick() {
    if (onClick && clickable) {
      onClick();
    }
  }
</script>

<div
  {id}
  class="glass-card glass-card--{variant} {className}"
  class:glass-card--hover={hover}
  class:glass-card--clickable={clickable}
  style={getStyles()}
  role={clickable ? 'button' : undefined}
  tabindex={clickable ? 0 : undefined}
  onclick={handleClick}
  onkeydown={(e) => clickable && e.key === 'Enter' && handleClick()}
>
  {@render children?.()}
</div>

<style>
  .glass-card {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
  }
  
  .glass-card--hover:hover,
  .glass-card--clickable:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.2);
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
  }
  
  .glass-card--clickable {
    cursor: pointer;
  }
  
  .glass-card--clickable:active {
    background: rgba(255, 255, 255, 0.03);
    transform: scale(0.98);
  }
  
  /* Gradient variant overlay */
  .glass-card--gradient::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(124, 58, 237, 0.15) 0%, rgba(20, 184, 166, 0.15) 100%);
    pointer-events: none;
    border-radius: inherit;
  }
</style>
