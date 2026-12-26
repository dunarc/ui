/** `html` is a page to preview, `markdown` is a document, `code` is only code. Use a word of your own for anything drawn in the `preview` slot. */
export type XArtifactKind = 'html' | 'markdown' | 'code' | (string & {});

/** Something the assistant made, with every version of it. */
export interface XArtifact {
    id: string;
    title: string;
    kind: XArtifactKind;
    /** The content of each version, the newest last. */
    versions: string[];
    /** The language of the code. `html` for a page. With one, your own kinds get a code view too. */
    lang?: string;
    /** The name of the downloaded file. Made from the title without it. */
    filename?: string;
}

export type XArtifactView = 'preview' | 'code';

/** A change asked for on some words. */
export interface XArtifactAsk {
    /** What to do, in the person's words. */
    text: string;
    /** The words they picked. */
    selection: string;
    id: string;
    version: number;
}

export interface XChatArtifactLabels {
    /** Can have `{version}`. */
    version: string;
    open: string;
    /** Can have `{title}`. */
    making: string;
    /** Can have `{count}`. */
    lines: string;
    line: string;
    /** Names the menu of everything made in the chat. */
    choose: string;
    /** Names the switch between the preview and the code. */
    view: string;
    preview: string;
    code: string;
    copy: string;
    copied: string;
    download: string;
    expand: string;
    shrink: string;
    close: string;
    /** On phones, where the panel covers the chat. */
    back: string;
    writing: string;
    older: string;
    newest: string;
    restore: string;
    ask: string;
    send: string;
    broken: string;
    /** Can have `{message}` and `{line}`. */
    brokenAt: string;
    fix: string;
    seeCode: string;
}
