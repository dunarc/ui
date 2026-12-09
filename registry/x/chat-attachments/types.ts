/** A file in the prompt or a message: a File the person picked, or one that is already uploaded. */
export type XChatFile = File | { filename?: string; name?: string; mediaType?: string; url?: string; size?: number };
