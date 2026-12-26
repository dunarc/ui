import { computed, ref, toValue, watch, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue';
import { toolNameOf, type XChatToolPart } from '@/components/x/chat-tool';
import type { XArtifact } from './types';

/** What the tool is given. While it is being written, any of it can still be missing. */
interface Input {
    id?: string;
    title?: string;
    kind?: string;
    lang?: string;
    filename?: string;
    content?: string;
}

interface Card {
    artifact: XArtifact;
    version: number;
    streaming: boolean;
    active: boolean;
}

export interface XChatArtifacts {
    /** Everything made in the chat, for XChatArtifact. */
    artifacts: ComputedRef<XArtifact[]>;
    /** The id of the open one, or null. */
    open: Ref<string | null>;
    /** The version that shows. Undefined follows the newest. */
    version: Ref<number | undefined>;
    /** The newest version of the open one is still being written. */
    streaming: ComputedRef<boolean>;
    /** The props of the card for a tool part, or undefined until it has a title. */
    card: (part: XChatToolPart) => Card | undefined;
    /** Opens the version a tool part made, or closes it when it is already open. */
    toggle: (part: XChatToolPart) => void;
}

const isPart = (part: { type: string }, tool: string): part is XChatToolPart =>
    (part.type === 'dynamic-tool' || part.type.startsWith('tool-')) && toolNameOf(part as XChatToolPart) === tool;

/**
 * Collects what the assistant made with a tool, such as `writePage`, from the messages of a chat.
 * The tool's input is `{ title, kind, content }`. The same `id`, or the same title without one, makes the next version.
 */
export function useChatArtifacts(messages: MaybeRefOrGetter<{ parts: { type: string }[] }[]>, tool: string, options: { /** Opens the panel as soon as something is being made. */ follow?: boolean } = {}): XChatArtifacts {
    const open = ref<string | null>(null);
    const version = ref<number>();

    const made = computed(() => {
        const artifacts = new Map<string, XArtifact>();
        const places = new Map<string, { id: string; version: number; streaming: boolean }>();

        for (const part of toValue(messages).flatMap((message) => message.parts)) {
            const input = isPart(part, tool) ? ((part.input ?? {}) as Input) : {};
            const id = input.id ?? input.title;

            // A title that is still arriving would make one for every letter, so it waits for what comes after it.
            if (!id || !isPart(part, tool) || part.state === 'output-error' || (part.state === 'input-streaming' && input.content === undefined)) {
                continue;
            }

            const before = artifacts.get(id);
            const next: XArtifact = {
                id,
                title: input.title ?? before?.title ?? id,
                kind: input.kind ?? before?.kind ?? 'markdown',
                lang: input.lang ?? before?.lang,
                filename: input.filename ?? before?.filename,
                versions: [...(before?.versions ?? []), input.content ?? ''],
            };

            artifacts.set(id, next);
            places.set(part.toolCallId, { id, version: next.versions.length, streaming: part.state === 'input-streaming' });
        }

        return { artifacts: [...artifacts.values()], places };
    });

    const artifacts = computed(() => made.value.artifacts);
    const find = (id: string | null) => artifacts.value.find((artifact) => artifact.id === id);
    const writing = computed(() => [...made.value.places.values()].find((place) => place.streaming));
    const streaming = computed(() => writing.value !== undefined && writing.value.id === open.value);

    if (options.follow ?? true) {
        watch(() => writing.value && `${writing.value.id} ${writing.value.version}`, (started) => {
            if (started) {
                open.value = writing.value!.id;
                version.value = undefined;
            }
        });
    }

    const isOpen = (place: { id: string; version: number }) => open.value === place.id && (version.value ?? find(place.id)!.versions.length) === place.version;

    function card(part: XChatToolPart): Card | undefined {
        const place = made.value.places.get(part.toolCallId);

        return place && { artifact: find(place.id)!, version: place.version, streaming: place.streaming, active: isOpen(place) };
    }

    function toggle(part: XChatToolPart): void {
        const place = made.value.places.get(part.toolCallId);

        if (!place) {
            return;
        }

        const close = isOpen(place);

        open.value = close ? null : place.id;
        version.value = close || place.version === find(place.id)!.versions.length ? undefined : place.version;
    }

    return { artifacts, open, version, streaming, card, toggle };
}
