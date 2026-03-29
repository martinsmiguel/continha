import * as React from "react"
import { Button, ButtonProps } from "../ui/button"

export interface GlassButtonProps extends ButtonProps {}

const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ className, variant = "secondary", ...props }, ref) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        className={`glass-button ${className || ''}`}
        {...props}
      />
    )
  }
)
GlassButton.displayName = "GlassButton"

export { GlassButton }
