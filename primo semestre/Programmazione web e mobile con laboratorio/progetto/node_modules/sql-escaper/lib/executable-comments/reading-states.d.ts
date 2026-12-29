/** How one server reads the text at a point. */
export declare const readingState: {
    readonly outside: 1;
    readonly strayComment: 2;
    readonly running: 4;
    readonly commentInRunning: 8;
    readonly skippedInRunning: 16;
    readonly commentInSkippedInRunning: 32;
    readonly skipped: 64;
    readonly commentInSkipped: 128;
    readonly plain: 256;
};
export declare const OUTSIDE_STATES: number;
export declare const TOKENIZING_STATES: number;
export declare const NESTING_STATES: number;
export declare const NON_NESTING_SKIPPING_STATES: number;
export declare const COMMENT_IN_SQL_STATES: number;
export declare const SKIPPING_STATES: number;
export declare const INSIDE_STATES: number;
export declare const endSkippedComment: (state: number) => number;
export declare const nestInSkippedComment: (state: number) => number;
export declare const SKIPPED_COMMENT_ENDS: Uint16Array<ArrayBufferLike>;
export declare const COMMENT_ENDS: Uint16Array<ArrayBufferLike>;
export declare const SKIPPED_COMMENT_NESTS: Uint16Array<ArrayBufferLike>;
export declare const PLAIN_COMMENT_OPENS: Uint16Array<ArrayBufferLike>;
export declare const openingTransitionOf: (sql: string, opener: number, readsMariaDbMarker: boolean) => Uint16Array;
