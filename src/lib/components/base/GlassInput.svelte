<script lang="ts">
  /**
   * GlassInput Component
   * 
   * Input field with glassmorphism styling.
   * 
   * @see docs/adrs/005-liquid-glass-ui-design-system.md
   */
  
  import { tokens } from '$lib/design/tokens';
  import type { InputVariant } from '$lib/types';
  
  interface Props {
    value?: string;
    placeholder?: string;
    type?: 'text' | 'number' | 'email' | 'password' | 'date';
    variant?: InputVariant;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    class?: string;
    oninput?: (e: Event) => void;
    onchange?: (e: Event) => void;
    onfocus?: (e: FocusEvent) => void;
    onblur?: (e: FocusEvent) => void;
  }
  
  let { 
    value = $bindable(''),
    placeholder = '',
    type = 'text',
    variant = 'default',
    disabled = false,
    readonly = false,
    required = false,
    class: className = '',
    oninput,
    onchange,
    onfocus,
    onblur
  }: Props = $props();
  
  let focused = $state(false);
  
  function getStyles(): string {
    const baseStyles = [
      `border-radius: ${tokens.effects.borderRadius.md}`,
      `padding: ${tokens.spacing.md} ${tokens.spacing.lg}`,
      `font-size: ${tokens.typography.sizes.body}`,
      `font-family: ${tokens.typography.fontFamily.body}`,
      `color: ${tokens.colors.text.primary}`,
      `background: ${tokens.colors.surface.glass}`,
      'border: 1px solid',
      `border-color: ${variant === 'error' ? tokens.colors.border.glassError : tokens.colors.border.glass}`,
      'outline: none',
      'width: 100%',
      'box-sizing: border-box',
      `transition: ${tokens.effects.transition.default}`,
    ];
    
    if (disabled) {
      baseStyles.push('opacity: 0.5');
      baseStyles.push('cursor: not-allowed');
    }
    
    if (focused) {
      baseStyles.push(`border-color: ${tokens.colors.border.glassFocus}`);
      baseStyles.push(`box-shadow: 0 0 0 2px ${tokens.colors.primary.violetGlow}`);
    }
    
    return baseStyles.join('; ');
  }
  
  function handleInput(e: Event) {
    const target = e.target as HTMLInputElement;
    value = target.value;
    oninput?.(e);
  }
</script>

<input
  {type}
  {value}
  {placeholder}
  {disabled}
  {readonly}
  {required}
  class="glass-input {className}"
  class:glass-input--error={variant === 'error'}
  class:glass-input--focused={focused}
  style={getStyles()}
  oninput={handleInput}
  onchange={onchange}
  onfocus={(e) => { focused = true; onfocus?.(e); }}
  onblur={(e) => { focused = false; onblur?.(e); }}
/>

<style>
  .glass-input::placeholder {
    color: rgba(255, 255, 255, 0.4);
  }
  
  .glass-input:hover:not(:disabled) {
    border-color: rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.08);
  }
  
  .glass-input--error {
    border-color: rgba(248, 113, 113, 0.5) !important;
  }
  
  .glass-input--error:hover:not(:disabled) {
    border-color: rgba(248, 113, 113, 0.7) !important;
  }
  
  /* Remove default browser styles */
  .glass-input:-webkit-autofill,
  .glass-input:-webkit-autofill:hover,
  .glass-input:-webkit-autofill:focus {
    -webkit-text-fill-color: rgba(255, 255, 255, 0.95);
    -webkit-box-shadow: 0 0 0px 1000px rgba(255, 255, 255, 0.05) inset;
    transition: background-color 5000s ease-in-out 0s;
  }
</style>
