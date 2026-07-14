import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-[11px] font-bold uppercase tracking-wider transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 active:scale-95',
  {
    variants: {
      variant: {
        /* Primary action — filled green */
        default:  'bg-primary text-on-primary hover:opacity-90 rounded',
        /* Danger — filled red */
        danger:   'bg-error text-on-error hover:opacity-90 rounded',
        /* Outlined green */
        outline:  'border border-primary-container text-on-primary-container bg-primary-container hover:opacity-80 rounded',
        /* Ghost / secondary */
        ghost:    'border border-outline-variant text-on-surface-variant bg-transparent hover:bg-surface-container rounded',
        /* Subtle — for table actions */
        subtle:   'text-on-surface-variant hover:bg-surface-container rounded',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm:      'h-7 px-3 text-[10px]',
        lg:      'h-11 px-6',
        icon:    'h-9 w-9',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
