/** Every word the tour shows. Pass some or all of them to `labels`, such as for another language. */
export const xTourLabels = {
    next: 'Next',
    back: 'Back',
    skip: 'Skip',
    done: 'Done',
    close: 'End the tour',
    progress: (step: number, total: number) => `${step} of ${total}`,
    /** Read out by screen readers as each step opens. */
    announce: (step: number, total: number, title: string) => `Step ${step} of ${total}: ${title}`,
    play: 'Play the clip',
    pause: 'Pause the clip',
    gotIt: 'Got it',
    /** The name of a hint's dot for screen readers. */
    hint: (title: string) => `Hint: ${title}`,
};
