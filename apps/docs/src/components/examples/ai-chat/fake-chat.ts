import { shallowRef } from 'vue';
import type { XChatPart, XChatStatus, XChatUIMessage } from '@/components/x/ai-chat';

/** Stands in for the AI SDK's useChat on the docs site, with answers written in advance. */

const answers: Record<string, { thoughts: string; text: string }> = {
    'Draft a reminder': {
        thoughts: 'Acme Ltd owes $1,250.00 on invoice 1042, due on 1 December. Keep it short and friendly.',
        text: 'Here is a reminder you can send:\n\n> Hi Acme team, invoice 1042 for **$1,250.00** was due on 1 December. Could you let us know when to expect payment? Thank you.',
    },
    'Who pays late most often?': {
        thoughts: 'Compare due dates with payment dates for the last six invoices of each customer.',
        text: '**Blue Harbour.** Four of its last six invoices were paid late, by nine days on average.',
    },
    'Show it by month': {
        thoughts: 'Add up unpaid invoices by the month they were due.',
        text: '| Month | Owed |\n| --- | ---: |\n| October | $900.00 |\n| November | $2,310.00 |\n| December | $1,190.00 |',
    },
};

const fallback = { thoughts: 'This is the docs site, so only the suggested questions have answers.', text: 'This is a preview without an AI behind it. Try one of the suggestions.' };

export const firstAnswer: XChatUIMessage[] = [
    { id: 'q1', role: 'user', parts: [{ type: 'text', text: 'Which customers still owe us money?' }] },
    {
        id: 'a1',
        role: 'assistant',
        parts: [
            { type: 'reasoning', text: 'Look for invoices past their due date, then add them up for each customer.', state: 'done' },
            { type: 'tool-searchInvoices', toolCallId: 't1', state: 'output-available', input: { status: 'unpaid' }, output: { found: 3 } },
            {
                type: 'text',
                text: 'Three customers owe **$4,400.00** in total. Blue Harbour owes the most. [1] [2]\n\n| Customer | Owed |\n| --- | ---: |\n| Blue Harbour | $2,310.00 |\n| Acme Ltd | $1,250.00 |\n| Northwind | $840.00 |',
            },
            { type: 'source-url', sourceId: 's1', url: 'https://example.com/reports/unpaid', title: 'Unpaid invoices' },
            { type: 'source-url', sourceId: 's2', url: 'https://example.com/reports/balances', title: 'Customer balances' },
        ],
    },
];

export const suggestions = Object.keys(answers);

export function useFakeChat(start: XChatUIMessage[] = []) {
    const messages = shallowRef<XChatUIMessage[]>(start);
    const status = shallowRef<XChatStatus>('ready');
    let timer: ReturnType<typeof setTimeout> | undefined;

    function update(id: string, parts: XChatPart[]): void {
        messages.value = messages.value.map((message) => (message.id === id ? { ...message, parts } : message));
    }

    function answer(question: string): void {
        const { thoughts, text } = answers[question] ?? fallback;
        const id = `a${Date.now()}`;
        let shown = 0;

        messages.value = [...messages.value, { id, role: 'assistant', parts: [{ type: 'reasoning', text: thoughts, state: 'streaming' }] }];
        status.value = 'submitted';

        const type = () => {
            shown += 4;
            status.value = 'streaming';
            update(id, [
                { type: 'reasoning', text: thoughts, state: 'done' },
                { type: 'text', text: text.slice(0, shown) },
            ]);
            timer = shown < text.length ? setTimeout(type, 30) : undefined;

            if (!timer) {
                status.value = 'ready';
            }
        };

        timer = setTimeout(type, 1400);
    }

    function sendMessage({ text }: { text: string }): void {
        messages.value = [...messages.value, { id: `q${Date.now()}`, role: 'user', parts: [{ type: 'text', text }] }];
        answer(text);
    }

    function stop(): void {
        clearTimeout(timer);
        status.value = 'ready';
        messages.value = messages.value.map((message, index) =>
            index === messages.value.length - 1 ? { ...message, parts: message.parts.map((part) => (part.type === 'reasoning' ? { ...part, state: 'done' } : part)) } : message,
        );
    }

    function regenerate(): void {
        const question = [...messages.value].reverse().find((message) => message.role === 'user');

        if (question?.parts[0]?.type === 'text') {
            messages.value = messages.value.slice(0, messages.value.lastIndexOf(question) + 1);
            answer((question.parts[0] as { text: string }).text);
        }
    }

    return { messages, status, sendMessage, stop, regenerate };
}
