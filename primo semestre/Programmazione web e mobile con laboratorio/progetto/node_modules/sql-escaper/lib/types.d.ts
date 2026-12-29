import type { EXPAND_SYMBOL } from './expand-symbol.js';
export type Raw = {
    /** Receives the SQL mode of the call writing this value, for any escaping nested inside it. */
    toSqlString(sqlMode?: Readonly<SqlMode>): string;
};
export type Expand = {
    readonly [EXPAND_SYMBOL]: true;
    readonly value: Record<string, SqlValue> | Map<string, SqlValue>;
};
/** Matches any `Temporal` value without requiring TypeScript's `ESNext.Temporal` lib. */
export type TemporalValue = {
    readonly [Symbol.toStringTag]: `Temporal.${string}`;
    readonly epochMilliseconds?: number;
    toString(): string;
};
export type SqlValue = string | number | bigint | boolean | Date | TemporalValue | Buffer | Uint8Array | Raw | Expand | Record<string, unknown> | SqlValue[] | Set<SqlValue> | Map<string, SqlValue> | null | undefined;
export type Timezone = 'local' | 'Z' | (string & NonNullable<unknown>);
export type PositionalQuery = {
    sql: string;
    values: SqlValue[];
};
export type SqlMode = {
    /** The server runs with the `ANSI_QUOTES` SQL mode: double quotes delimit identifiers, not strings. */
    ansiQuotes?: boolean;
    /** The server runs with the `NO_BACKSLASH_ESCAPES` SQL mode: a backslash in a string is an ordinary character, and a quote is escaped by doubling it. */
    noBackslashEscapes?: boolean;
};
/** How far one SET or ON DUPLICATE KEY UPDATE clause has been read, from the end of its keyword up to `position`. */
export type SetListReader = {
    readonly setEnd: number;
    position: number;
    depth: number;
    sawContent: boolean;
    lastWasComma: boolean;
};
/** How MySQL and MariaDB may read the executable comments and optimizer hints of one query, up to `position`. */
export type CommentReader = {
    readonly sql: string;
    readonly modeFlags: number;
    readonly overlappingSlashes: number[];
    readonly stackedVersioned: boolean[];
    position: number;
    mySqlStates: number;
    mariaDbStates: number;
    conflictPosition: number;
    conflict: number;
    versionEnd: number;
    agreedEnd: number;
    strayCommentStart: number;
    nextOpener: number;
    stackedDepth: number;
    stackedSkippableDepth: number;
    stackedHintDepth: number;
    stackedMariaDbDepth: number;
    stacksWithMariaDbComment: boolean;
    stackedVersionEnd: number;
    stackedEnd: number;
    exposedPlaceholder: number;
};
/** What the checks for the ambiguous quotes of one query read as SQL, one array per reading they follow: from each position marked 1, that reading reaches the end of the query without a placeholder. */
export type AmbiguousQuoteChecks = {
    readonly sql: string;
    readonly modeFlags: number;
    readonly readWithCommentsAsSql: Uint8Array;
    readonly readWithBackslashEscapes: Uint8Array;
};
