import type { XChatFile } from './types';

export function fileNameOf(file: XChatFile): string {
    return file instanceof File ? file.name : (file.filename ?? file.name ?? 'File');
}

export function fileTypeOf(file: XChatFile): string {
    return file instanceof File ? file.type : (file.mediaType ?? '');
}
