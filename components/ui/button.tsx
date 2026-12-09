import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

// shadcn/ui-style button, styled for the poster look: square, mono, uppercase.
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-mono text-xs uppercase tracking-wide transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        solid: 'bg-ink text-paper hover:bg-cobalt',
        cobalt: 'bg-cobalt text-paper hover:bg-ink',
        // The main action. On ink backgrounds add `hover:bg-paper hover:text-ink`.
        ember: 'bg-ember text-ink hover:bg-ink hover:text-paper',
        paper: 'bg-paper text-ink hover:bg-cobalt hover:text-paper',
        outline: 'border border-current bg-transparent hover:bg-paper hover:text-ink hover:border-paper',
        outlineInk: 'border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper',
      },
      size: {
        sm: 'h-9 px-3',
        md: 'h-11 px-5',
        lg: 'h-14 px-7 text-[13px]',
      },
    },
    defaultVariants: { variant: 'solid', size: 'md' },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  }
)
Button.displayName = 'Button'

export { buttonVariants }
