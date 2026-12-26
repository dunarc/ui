import { onBeforeUnmount, shallowRef } from 'vue';
import type { XChatStatus, XChatUIMessage } from '@/components/x/ai-chat';

/** Stands in for the AI SDK's useChat on the docs site, with an assistant that makes a page. */

const rooms = `
        <div class="rooms">
            <img src="/images/homes/living-room.webp" alt="Living room">
            <img src="/images/homes/kitchen.webp" alt="Kitchen">
            <img src="/images/homes/bedroom.webp" alt="Bedroom">
        </div>`;

const page = ({ photo = false, inside = false, parking = '', button = '#171717' }) => `<!doctype html>
<style>
    body { margin: 0; padding: 20px; background: #f4f4f4; color: #171717; font: 16px/1.5 system-ui, sans-serif; }
    main { max-width: 600px; margin: auto; overflow: hidden; border-radius: 16px; background: #fff; }
    section { display: grid; gap: 16px; padding: 28px; }
    h1 { margin: 0; font-size: 32px; line-height: 1.1; letter-spacing: -0.03em; }
    p { margin: 0; color: #5f5f5f; }
    img { display: block; width: 100%; object-fit: cover; }
    .front { height: 230px; }
    .rooms { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .rooms img { aspect-ratio: 4 / 3; border-radius: 10px; }
    a { justify-self: start; padding: 11px 18px; border-radius: 12px; background: ${button}; color: #fff; text-decoration: none; }
</style>
<main>${photo ? '\n    <img class="front" src="/images/homes/front.webp" alt="The house from the street">' : ''}
    <section>
        <h1>Open house on Saturday</h1>
        <p>12 Palm Close, Lekki. Come between 10:00 and 14:00.</p>${inside ? rooms : ''}${parking}
        <a href="#book">Book a visit</a>
    </section>
</main>`;

const green = { photo: true, inside: true, button: '#157f3c' };

const turn = (id: string, question: string, answer: string, content: string): XChatUIMessage[] => [
    { id: `q${id}`, role: 'user', parts: [{ type: 'text', text: question }] },
    {
        id: `a${id}`,
        role: 'assistant',
        parts: [
            { type: 'text', text: answer },
            { type: 'tool-writePage', toolCallId: `page-${id}`, state: 'output-available', input: { title: 'Open house page', kind: 'html', content }, output: 'Saved' },
        ],
    },
];

const start = [
    ...turn('1', 'Make a page for our open house on Saturday.', 'Here it is, with the address, the time and a way to book.', page({})),
    ...turn('2', 'Add a photo of the front.', 'Done. The photo goes across the top.', page({ photo: true })),
    ...turn('3', 'Show a few rooms too, and make the button green.', 'Three rooms now sit above the button, and the button is green.', page(green)),
];

export function useFakeWriter() {
    const messages = shallowRef<XChatUIMessage[]>(start);
    const status = shallowRef<XChatStatus>('ready');
    let timer: ReturnType<typeof setInterval> | undefined;

    function write(question: string, answer: string, content: string): void {
        const id = String(messages.value.length);
        const [asked, answered] = turn(id, question, answer, content) as [XChatUIMessage, XChatUIMessage];
        const before = [...messages.value, asked];
        let shown = 0;

        status.value = 'streaming';
        clearInterval(timer);
        timer = setInterval(() => {
            shown += 24;

            const done = shown >= content.length;
            const input = { title: 'Open house page', kind: 'html', content: content.slice(0, shown) };

            messages.value = [...before, done ? answered : { ...answered, parts: [answered.parts[0]!, { type: 'tool-writePage', toolCallId: `page-${id}`, state: 'input-streaming', input }] }];

            if (done) {
                clearInterval(timer);
                status.value = 'ready';
            }
        }, 40);
    }

    /** Whatever is asked, this assistant says where to park. */
    const ask = (question: string) =>
        write(question, 'The page now says where visitors can park.', page({ ...green, parking: '\n        <p>Park along the park side of the street, so the neighbours’ gates stay clear.</p>' }));

    /** Makes an older version the newest one. */
    const restore = (version: number) => write(`Go on from version ${version}.`, 'That version is the newest one now.', page([{}, { photo: true }, green][version - 1] ?? green));

    function stop(): void {
        clearInterval(timer);
        status.value = 'ready';
    }

    onBeforeUnmount(() => clearInterval(timer));

    return { messages, status, ask, restore, stop };
}
