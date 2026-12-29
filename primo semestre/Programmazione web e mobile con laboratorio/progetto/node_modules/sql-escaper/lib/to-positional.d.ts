import type { PositionalQuery, SqlMode } from './types.js';
/** Turns `:name` into `?` and `::name` into `??`, with the values in placeholder order and nothing escaped. A placeholder inside a string, an identifier, or a comment is left as written. */
export declare const toPositional: (sql: string, values?: object, sqlMode?: SqlMode) => PositionalQuery;
