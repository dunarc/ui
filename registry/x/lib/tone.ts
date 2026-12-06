/** What a colour means. Components take it as `tone`. */
export type XTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

/** Soft background with readable text. */
export const tintClass: Record<XTone, string> = {
    neutral: 'border-border bg-muted text-muted-foreground',
    primary: 'border-primary-ink/20 bg-primary-ink/10 text-primary-ink',
    success: 'border-success-ink/20 bg-success-ink/10 text-success-ink',
    warning: 'border-warning-ink/20 bg-warning-ink/10 text-warning-ink',
    danger: 'border-destructive-ink/20 bg-destructive-ink/10 text-destructive-ink',
    info: 'border-info-ink/20 bg-info-ink/10 text-info-ink',
};

export const solidClass: Record<XTone, string> = {
    neutral: 'border-transparent bg-foreground text-background',
    primary: 'border-transparent bg-primary text-primary-foreground',
    success: 'border-transparent bg-success text-success-foreground',
    warning: 'border-transparent bg-warning text-warning-foreground',
    danger: 'border-transparent bg-destructive text-destructive-foreground',
    info: 'border-transparent bg-info text-info-foreground',
};

/** Text and icons. */
export const inkClass: Record<XTone, string> = {
    neutral: 'text-muted-foreground',
    primary: 'text-primary-ink',
    success: 'text-success-ink',
    warning: 'text-warning-ink',
    danger: 'text-destructive-ink',
    info: 'text-info-ink',
};

/** Dots and bars with no text on them. */
export const fillClass: Record<XTone, string> = {
    neutral: 'bg-muted-foreground',
    primary: 'bg-primary-ink',
    success: 'bg-success-ink',
    warning: 'bg-warning',
    danger: 'bg-destructive-ink',
    info: 'bg-info-ink',
};
