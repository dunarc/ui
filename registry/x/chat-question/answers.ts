import type { XChatAnswer } from './types';

/** The answers as plain text, for an assistant that takes messages and not tool results. */
export function answersToText(answers: XChatAnswer[]): string {
    return answers.map(({ question, answers: given, skipped }) => `${question}\n${skipped ? 'Skipped' : given.join(', ')}`).join('\n\n');
}
