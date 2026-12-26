import type { XChatChoiceLabels, XChatVersionsLabels } from './types';

export const chatVersionsLabels: XChatVersionsLabels = {
    group: 'Versions',
    previous: 'Previous version',
    next: 'Next version',
    progress: '{current} of {total}',
};

export const chatChoiceLabels: XChatChoiceLabels = {
    group: 'Which answer is better?',
    answer: 'Answer {letter}',
    choose: 'Choose {letter}',
    chosen: 'Chosen',
};
