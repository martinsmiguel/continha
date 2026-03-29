import * as React from "react"
import { Card, CardProps } from "../ui/card"

export interface GlassCardProps extends CardProps {
  variant?: "default" | "hover"
  padding?: "sm" | "md" | "lg" | "xl"
}

const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = "default", padding = "md", ...props }, ref) => {
    const paddingClasses = {
      sm: "p-4",
      md: "p-6",
      lg: "p-8",
      xl: "p-10",
    }

    const variantClasses = {
      default: "",
      hover: "hover:bg-[var(--glass-bg-hover)] transition-all",
    }

    return (
      <Card
        ref={ref}
        className={`${paddingClasses[padding]} ${variantClasses[variant]} ${className || ''}`}
        {...props}
      />
    )
  }
)
GlassCard.displayName = "GlassCard"

export { GlassCard }
