import type { XChatSource } from '@/components/x/chat-sources';
import type { XChatToolPart } from '@/components/x/chat-tool';
import type { XChatFilePart, XChatPart, XChatSourcePart, XChatUIMessage } from './types';

export function isToolPart(part: XChatPart): part is XChatToolPart {
    return part.type === 'dynamic-tool' || part.type.startsWith('tool-');
}

/** All the text of a message, for copying. */
export function messageText(message: XChatUIMessage): string {
    return message.parts
        .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
        .map((part) => part.text)
        .join('\n\n');
}

export function sourcesOf(message: XChatUIMessage): XChatSource[] {
    return message.parts
        .filter((part): part is XChatSourcePart => part.type === 'source-url')
        .map((part) => ({ url: part.url, title: part.title }));
}

export function filesOf(message: XChatUIMessage): XChatFilePart[] {
    return message.parts.filter((part): part is XChatFilePart => part.type === 'file');
}

/** Turns picked files into message parts, as the AI SDK's sendMessage takes them. */
export function filesToParts(files: File[]): Promise<XChatFilePart[]> {
    return Promise.all(
        files.map(
            (file) =>
                new Promise<XChatFilePart>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve({ type: 'file', mediaType: file.type, filename: file.name, url: String(reader.result) });
                    reader.onerror = () => reject(reader.error);
                    reader.readAsDataURL(file);
                }),
        ),
    );
}
