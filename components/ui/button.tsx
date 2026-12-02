import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'tp-pressable tp-focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-body font-extrabold transition-all select-none disabled:pointer-events-none disabled:bg-disabled-bg disabled:text-disabled-text disabled:border-disabled-border disabled:shadow-none',
  {
    variants: {
      variant: {
        utama:
          'bg-primary text-surface border-2 border-secondary shadow-btn-primary text-[19px] leading-[24px]',
        sekunder:
          'bg-secondary text-bg border-2 border-secondary shadow-btn-secondary text-[18px] leading-[24px]',
        tersier:
          'bg-surface text-secondary border-2 border-secondary shadow-btn-tertiary text-[18px] leading-[24px]',
        nonaktif:
          'bg-disabled-bg text-disabled-text border-2 border-disabled-border shadow-none text-[18px] leading-[24px] cursor-not-allowed',
        ikon:
          'bg-accent-soft text-secondary border-2 border-secondary shadow-btn-tertiary p-0',
        // Alias kompatibilitas dengan shadcn lama
        default:
          'bg-primary text-surface border-2 border-secondary shadow-btn-primary text-[19px] leading-[24px]',
        outline:
          'bg-surface text-secondary border-2 border-secondary shadow-btn-tertiary text-[18px] leading-[24px]',
        ghost:
          'bg-transparent text-secondary hover:bg-accent-soft border-2 border-transparent text-[16px] leading-[24px]',
      },
      size: {
        default: 'min-h-[56px] px-6 py-3',
        ringkas: 'min-h-[48px] px-5 py-2.5',
        sm: 'min-h-[48px] px-4 py-2 text-[16px]',
        lg: 'min-h-[56px] px-7 py-3.5',
        icon: 'min-h-[48px] min-w-[48px] w-12 h-12',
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
