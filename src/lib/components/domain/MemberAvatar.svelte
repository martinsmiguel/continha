<script lang="ts">
  /**
   * MemberAvatar Component
   * 
   * Circular avatar with initials or image.
   * Features: size variants, status badge, glass effect.
   * 
   * @see docs/adrs/005-liquid-glass-ui-design-system.md
   */
  
  import { tokens } from '$lib/design/tokens';
  import type { Member } from '$lib/types';
  
  interface Props {
    member?: Member;
    name?: string;
    imageUrl?: string | null;
    size?: 'sm' | 'md' | 'lg';
    showStatus?: boolean;
    isOnline?: boolean;
    class?: string;
  }
  
  let { 
    member,
    name: nameProp,
    imageUrl: imageUrlProp,
    size = 'md',
    showStatus = false,
    isOnline = false,
    class: className = ''
  }: Props = $props();
  
  // Use member data if provided, otherwise use props
  const displayName = $derived(member?.name ?? nameProp ?? '?');
  const imageUrl = $derived(member ? null : imageUrlProp);
  
  // Size configurations
  const sizeConfig = {
    sm: { size: '32px', fontSize: '12px', badgeSize: '10px', badgeOffset: '2px' },
    md: { size: '48px', fontSize: '16px', badgeSize: '14px', badgeOffset: '3px' },
    lg: { size: '64px', fontSize: '24px', badgeSize: '18px', badgeOffset: '4px' },
  };
  
  const config = $derived(sizeConfig[size]);
  
  // Generate initials from name
  function getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
  
  // Generate color from name for consistent avatars
  function getColorFromName(name: string): string {
    const colors = [
      tokens.colors.primary.violet,
      tokens.colors.secondary.teal,
      tokens.colors.semantic.danger,
      tokens.colors.semantic.warning,
      tokens.colors.semantic.info,
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }
</script>

<div 
  class="member-avatar member-avatar--{size} {className}"
  style="
    width: {config.size}; 
    height: {config.size};
  "
>
  {#if imageUrl}
    <img 
      src={imageUrl} 
      alt={displayName}
      class="member-avatar__image"
    />
  {:else}
    <div 
      class="member-avatar__fallback"
      style="
        background: {getColorFromName(displayName)};
        font-size: {config.fontSize};
      "
    >
      {getInitials(displayName)}
    </div>
  {/if}
  
  {#if showStatus}
    <div 
      class="member-avatar__status"
      class:member-avatar__status--online={isOnline}
      class:member-avatar__status--offline={!isOnline}
      style="
        width: {config.badgeSize};
        height: {config.badgeSize};
        right: {config.badgeOffset};
        bottom: {config.badgeOffset};
      "
    />
  {/if}
</div>

<style>
  .member-avatar {
    position: relative;
    display: inline-block;
    flex-shrink: 0;
  }
  
  .member-avatar__image,
  .member-avatar__fallback {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.95);
  }
  
  .member-avatar__image {
    object-fit: cover;
  }
  
  .member-avatar__fallback {
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  }
  
  /* Glass effect overlay */
  .member-avatar::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.1);
    pointer-events: none;
  }
  
  /* Status badge */
  .member-avatar__status {
    position: absolute;
    border-radius: 50%;
    border: 2px solid #0A0A0F;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
  
  .member-avatar__status--online {
    background: #14B8A6;
    box-shadow: 0 0 4px rgba(20, 184, 166, 0.5);
  }
  
  .member-avatar__status--offline {
    background: rgba(255, 255, 255, 0.3);
  }
  
  /* Hover effect */
  .member-avatar:hover .member-avatar__fallback,
  .member-avatar:hover .member-avatar__image {
    transform: scale(1.05);
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
</style>
