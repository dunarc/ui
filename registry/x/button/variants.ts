import { cva, type VariantProps } from 'class-variance-authority';

/** Keyboard focus is a crisp outline, because a border change is invisible on a solid button. */
export const xButtonVariants = cva(
    'x-button relative inline-flex shrink-0 items-center justify-center whitespace-nowrap border border-transparent font-medium transition-[color,background-color,border-color,scale] duration-150 active:not-aria-disabled:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:not-data-loading:opacity-50 aria-disabled:pointer-events-none aria-disabled:not-data-loading:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
    {
        variants: {
            severity: { primary: '', secondary: '', danger: '', neutral: '' },
            scheme: {
                solid: '',
                outline: 'bg-transparent',
                ghost: 'bg-transparent',
                link: 'bg-transparent underline-offset-4 hover:underline active:scale-100',
            },
            size: {
                xs: 'h-control-xs gap-1.5 px-3 text-xs',
                sm: 'h-control-sm gap-2 px-control-x text-sm',
                md: 'h-control gap-2 px-[calc(var(--control-x)*1.5)] text-sm',
                lg: 'h-control-lg gap-2.5 px-[calc(var(--control-x)*2)] text-base',
            },
            shape: { default: 'rounded-button', pill: 'rounded-pill' },
            icon: { true: 'px-0', false: '' },
            block: { true: 'w-full', false: '' },
        },
        compoundVariants: [
            { severity: 'primary', scheme: 'solid', class: 'bg-primary text-primary-foreground hover:bg-primary-hover' },
            { severity: 'primary', scheme: 'outline', class: 'border-primary-ink/50 text-primary-ink hover:bg-primary-ink/10' },
            { severity: 'primary', scheme: 'ghost', class: 'text-primary-ink hover:bg-primary-ink/10' },
            { severity: 'primary', scheme: 'link', class: 'text-primary-ink' },
            { severity: 'secondary', scheme: 'solid', class: 'border-border bg-card text-foreground hover:bg-muted' },
            { severity: 'secondary', scheme: 'outline', class: 'border-border text-foreground hover:bg-muted' },
            { severity: 'secondary', scheme: ['ghost', 'link'], class: 'text-foreground' },
            { severity: 'secondary', scheme: 'ghost', class: 'hover:bg-muted' },
            { severity: 'danger', scheme: 'solid', class: 'bg-destructive text-destructive-foreground hover:bg-destructive-hover' },
            { severity: 'danger', scheme: 'outline', class: 'border-destructive-ink/50 text-destructive-ink hover:bg-destructive-ink/10' },
            { severity: 'danger', scheme: 'ghost', class: 'text-destructive-ink hover:bg-destructive-ink/10' },
            { severity: 'danger', scheme: 'link', class: 'text-destructive-ink' },
            { severity: 'neutral', scheme: 'solid', class: 'bg-muted text-foreground hover:bg-border' },
            { severity: 'neutral', scheme: 'outline', class: 'border-border text-muted-foreground hover:bg-muted hover:text-foreground' },
            { severity: 'neutral', scheme: 'ghost', class: 'text-muted-foreground hover:bg-muted hover:text-foreground' },
            { severity: 'neutral', scheme: 'link', class: 'text-muted-foreground hover:text-foreground' },
            // The full radius would turn such a low button into a pill.
            { shape: 'default', size: 'xs', class: 'rounded-button-xs' },
            { icon: true, size: 'xs', class: 'w-control-xs' },
            { icon: true, size: 'sm', class: 'w-control-sm' },
            { icon: true, size: 'md', class: 'w-control' },
            { icon: true, size: 'lg', class: 'w-control-lg' },
        ],
        defaultVariants: { severity: 'primary', scheme: 'solid', size: 'md', shape: 'default', icon: false, block: false },
    },
);

/** The success state takes over the colours, whatever the severity. */
export const xButtonSuccess: Record<XButtonScheme, string> = {
    solid: 'border-transparent bg-success text-success-foreground hover:bg-success',
    outline: 'border-success-ink/50 text-success-ink hover:bg-success-ink/10',
    ghost: 'text-success-ink hover:bg-success-ink/10',
    link: 'text-success-ink',
};

type Variants = VariantProps<typeof xButtonVariants>;

export type XButtonSeverity = NonNullable<Variants['severity']>;
export type XButtonScheme = NonNullable<Variants['scheme']>;
export type XButtonSize = NonNullable<Variants['size']>;
export type XButtonShape = NonNullable<Variants['shape']>;
