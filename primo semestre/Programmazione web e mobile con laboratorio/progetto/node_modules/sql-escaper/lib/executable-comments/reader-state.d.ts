import type { CommentReader } from '../types.js';
/** Follows every way MySQL and MariaDB may read the executable comments and optimizer hints, whatever their version, and keeps the first point after which those readings, or format, disagree on where a comment ends. */
export declare const createCommentReader: (sql: string, modeFlags: number, firstOpener: number) => CommentReader;
export declare const recordConflict: (reader: CommentReader, at: number, kind: number) => void;
