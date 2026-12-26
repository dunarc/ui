import { onBeforeUnmount, shallowRef } from 'vue';
import type { XChatStatus, XChatUIMessage } from '@/components/x/ai-chat';

/** Stands in for the AI SDK's useChat on the docs site, with answers written in advance. */

const answers = {
    first: 'Say it before they find out at the till. Give the date, the new price and one honest reason.\n\nFrom 1 February, delivery inside Lagos will cost **₦2,500** instead of ₦2,000. Fuel costs us more than it did, and we would rather tell you than cut corners.',
    again: 'Tell people two weeks ahead, in the place where they order.\n\nFrom 1 February, delivery inside Lagos will cost **₦2,500** instead of ₦2,000. Orders you have already placed stay at the old price.',
    shorter: 'From 1 February, delivery inside Lagos costs **₦2,500**. Orders you have already placed keep the old price.',
    longer: 'Tell people two weeks ahead, in the place where they order.\n\nFrom 1 February, delivery inside Lagos will cost **₦2,500** instead of ₦2,000. Fuel has gone up twice this year, and our riders should not pay for that.\n\nNothing changes for orders you have already placed. Orders over ₦40,000 still go out for free, and you can always collect from the shop in Yaba at no cost.',
    edited: 'Call the ten who order most, and write to the rest a day later. People who have been with you for years should not hear it from a price list.',
};

const message = (id: string, role: 'user' | 'assistant', text: string): XChatUIMessage => ({ id, role, parts: [{ type: 'text', text }] });

export function useFakeChat() {
    const messages = shallowRef<XChatUIMessage[]>([message('q1', 'user', 'How do I tell customers that delivery costs more now?'), message('a1', 'assistant', answers.first)]);
    const status = shallowRef<XChatStatus>('ready');
    let timer: ReturnType<typeof setTimeout> | undefined;

    function answer(before: XChatUIMessage[], text: string): void {
        const id = `a${Date.now()}`;
        let shown = 0;

        messages.value = [...before, { id, role: 'assistant', parts: [] }];
        status.value = 'submitted';

        const type = () => {
            shown += 4;
            messages.value = messages.value.map((item) => (item.id === id ? message(id, 'assistant', text.slice(0, shown)) : item));
            status.value = shown < text.length ? 'streaming' : 'ready';
            timer = shown < text.length ? setTimeout(type, 30) : undefined;
        };

        clearTimeout(timer);
        timer = setTimeout(type, 900);
    }

    const regenerate = (index: number, how?: string) => answer(messages.value.slice(0, index), answers[(how ?? 'again') as keyof typeof answers]);
    const edit = (index: number, text: string) => answer([...messages.value.slice(0, index), message(`q${Date.now()}`, 'user', text)], answers.edited);

    onBeforeUnmount(() => clearTimeout(timer));

    return { messages, status, regenerate, edit };
}
