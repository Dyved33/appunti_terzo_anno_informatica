import type { CommentReader } from '../types.js';
export declare const readCommentEnd: (reader: CommentReader, end: number) => number;
export declare const readOpener: (reader: CommentReader, opener: number) => void;
export declare const readBlockComment: (reader: CommentReader, start: number, end: number) => void;
