import type { CommentReader } from '../types.js';
export declare const executableCommentLocation: {
    readonly outside: 0;
    readonly inside: 1;
    readonly noneAhead: 2;
    readonly afterEnd: 3;
};
export declare const advanceReader: (reader: CommentReader, limit: number, stopsAtConflict: boolean) => void;
export declare const locateInComments: (reader: CommentReader, placeholderPosition: number) => number;
