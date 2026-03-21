<script lang="ts">
  /**
   * Root Layout
   * 
   * Applies Liquid Glass Dark Theme globally.
   * Includes global CSS and fonts.
   */
  
  import '../app.css';
</script>

<div class="app-container">
  <slot />
</div>

<style>
  .app-container {
    min-height: 100vh;
    background: linear-gradient(135deg, #0A0A0F 0%, #0F0F1A 50%, #0A0A0F 100%);
    background-attachment: fixed;
    color: rgba(255, 255, 255, 0.95);
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }
  
  /* Ambient glow effects */
  .app-container::before {
    content: '';
    position: fixed;
    top: -50%;
    left: -20%;
    width: 80%;
    height: 100%;
    background: radial-gradient(ellipse, rgba(124, 58, 237, 0.08) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }
  
  .app-container::after {
    content: '';
    position: fixed;
    bottom: -50%;
    right: -20%;
    width: 80%;
    height: 100%;
    background: radial-gradient(ellipse, rgba(20, 184, 166, 0.08) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }
</style>
