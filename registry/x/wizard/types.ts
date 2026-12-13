export type XWizardStep = {
    value: string;
    title: string;
    description?: string;
    /** Shows a Skip button. Skipping moves on without running before-next. */
    optional?: boolean;
    /** Marks the step in red, such as when the server finds a problem in it. */
    invalid?: boolean;
};
