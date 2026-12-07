export interface XCodeFile {
    filename: string;
    code: string;
    /** Without it, the file name's ending is used. */
    lang?: string;
    /** Lines to mark, such as `4` or `4-6,9`. */
    highlight?: string;
}
