import type { SqlMode } from './types.js';
export declare const sqlModeFlag: {
    readonly ansiQuotes: 1;
    readonly noBackslashEscapes: 2;
};
/** Not SQL modes: what a scan does at an ambiguous quote instead of throwing. `reportAmbiguousQuote` returns the bitwise NOT of its position, `reportAmbiguousCommentEnd` returns the bitwise NOT of the opener of a MariaDB comment that holds one and ends right before `*` only when that quote is read in the given mode, and `readAmbiguousQuoteInMode`, which takes precedence, reads on as a server in the given mode does. */
export declare const scanFlag: {
    readonly reportAmbiguousQuote: 4;
    readonly readAmbiguousQuoteInMode: 8;
    readonly reportAmbiguousCommentEnd: 16;
};
export declare const sqlModeByFlags: readonly (Readonly<SqlMode> | undefined)[];
export declare const toModeFlags: (sqlMode: SqlMode | undefined) => number;
