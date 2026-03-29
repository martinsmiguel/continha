import * as React from "react"
import { Input, InputProps } from "../ui/input"

export interface GlassInputProps extends InputProps {}

const GlassInput = React.forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <Input
        ref={ref}
        className={`glass-input ${className || ''}`}
        {...props}
      />
    )
  }
)
GlassInput.displayName = "GlassInput"

export { GlassInput }
