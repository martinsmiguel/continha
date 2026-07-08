import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculate relative luminance of a color (sRGB)
 * Based on WCAG 2.1 formula
 */
function getLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((val) => {
    const s = val / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

/**
 * Parse hex color to RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) return null
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  }
}

/**
 * Calculate contrast ratio between two colors
 * WCAG 2.1 requires minimum 4.5:1 for normal text, 3:1 for large text
 * @returns contrast ratio (1:1 to 21:1)
 */
export function getContrastRatio(color1: string, color2: string): number | null {
  const rgb1 = hexToRgb(color1)
  const rgb2 = hexToRgb(color2)
  
  if (!rgb1 || !rgb2) return null
  
  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b)
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b)
  
  const brightest = Math.max(lum1, lum2)
  const darkest = Math.min(lum1, lum2)
  
  return (brightest + 0.05) / (darkest + 0.05)
}

/**
 * Check if a color combination meets WCAG AA standards
 * @param foreground - Text color
 * @param background - Background color
 * @param isLargeText - Whether text is 18pt+ or 14pt+ bold
 */
export function meetsWCAGAA(foreground: string, background: string, isLargeText = false): boolean {
  const ratio = getContrastRatio(foreground, background)
  if (!ratio) return false
  
  const minRatio = isLargeText ? 3 : 4.5
  return ratio >= minRatio
}

/**
 * Check if a color combination meets WCAG AAA standards
 * @param foreground - Text color
 * @param background - Background color
 * @param isLargeText - Whether text is 18pt+ or 14pt+ bold
 */
export function meetsWCAGAAA(foreground: string, background: string, isLargeText = false): boolean {
  const ratio = getContrastRatio(foreground, background)
  if (!ratio) return false
  
  const minRatio = isLargeText ? 4.5 : 7
  return ratio >= minRatio
}

/**
 * Generate contrasting text color (black or white) for a background
 * Uses YIQ formula for perceptual luminance
 */
export function getContrastText(backgroundColor: string): '#000000' | '#ffffff' {
  const rgb = hexToRgb(backgroundColor)
  if (!rgb) return '#000000'
  
  // YIQ formula
  const yiq = ((rgb.r * 299) + (rgb.g * 587) + (rgb.b * 114)) / 1000
  return yiq >= 128 ? '#000000' : '#ffffff'
}

/**
 * Format contrast ratio for display
 */
export function formatContrastRatio(ratio: number): string {
  return `${ratio.toFixed(2)}:1`
}

/**
 * Get WCAG compliance level for a contrast ratio
 */
export function getWCAGLevel(ratio: number, isLargeText = false): 'fail' | 'AA' | 'AAA' {
  const minAA = isLargeText ? 3 : 4.5
  const minAAA = isLargeText ? 4.5 : 7
  
  if (ratio >= minAAA) return 'AAA'
  if (ratio >= minAA) return 'AA'
  return 'fail'
}
