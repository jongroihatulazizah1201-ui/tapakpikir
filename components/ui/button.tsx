import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-900 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        utama: 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800',
        sekunder: 'bg-neutral-100 text-neutral-900 border-neutral-300 hover:bg-neutral-200',
        tersier: 'bg-white text-neutral-900 border-neutral-300 hover:bg-neutral-50',
        nonaktif: 'bg-neutral-100 text-neutral-400 border-neutral-200 cursor-not-allowed',
        ikon: 'bg-white text-neutral-900 border-neutral-300 p-0',
        default: 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800',
        outline: 'bg-white text-neutral-900 border-neutral-300 hover:bg-neutral-50',
        ghost: 'bg-transparent text-neutral-900 border-transparent hover:bg-neutral-100',
      },
      size: {
        default: 'min-h-[44px] px-4 py-2',
        ringkas: 'min-h-[40px] px-3 py-1.5',
        sm: 'min-h-[36px] px-3 py-1.5 text-sm',
        lg: 'min-h-[48px] px-5 py-2.5',
        icon: 'min-h-[40px] min-w-[40px] w-10 h-10',
      },
    },
    defaultVariants: {
      variant: 'utama',
      size: 'default',
    },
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
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
