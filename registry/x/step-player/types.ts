export interface XStepPlayerStep {
    /** Read out with the step's number, and written in a list. */
    title: string;
    /** Shown under the title while the step is open, in a list. */
    description?: string;
}

export interface XStepPlayerLabels {
    /** Names the player for screen readers. */
    player: string;
    play: string;
    pause: string;
    again: string;
    previous: string;
    next: string;
    /** `{number}` is filled in. */
    step: string;
    /** `{current}` and `{total}` are filled in. */
    count: string;
}
