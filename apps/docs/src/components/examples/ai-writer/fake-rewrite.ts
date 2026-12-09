import type { XAiWriteRequest } from '@/components/x/ai-writer';

/** Stands in for an AI on the docs site. */
export function fakeRewrite({ action, text, language }: XAiWriteRequest): Promise<string> {
    const written: Record<string, string> = {
        improve: 'Phone repairs at a fair price, often ready the same day. Visit our shop.',
        spelling: text.replace(/\bi\b/g, 'I').replace(/^\w/, (letter) => letter.toUpperCase()).replace(/([^.!?])$/, '$1.'),
        shorter: 'Fast, fair phone repairs. Visit our shop.',
        friendly: 'We will get your phone working again, quickly and at a fair price. Come and say hello!',
        formal: 'We provide prompt phone repairs at competitive prices. You are welcome to visit our shop.',
        translate: language === 'French' ? 'Réparation de téléphones à prix juste, souvent le jour même. Passez à notre boutique.' : `(${language}) ${text}`,
    };

    return new Promise((resolve) => setTimeout(() => resolve(written[action] ?? text), 1200));
}
