import type { Expand, SqlValue } from './types.js';
export declare const expand: (value: Record<string, unknown> | Map<string, SqlValue>, columns?: readonly string[]) => Expand;
/** Tells whether `format` and `escape` write the value as a mark of `expand()`, including one made by another installed copy. */
export declare const isExpand: (value: unknown) => value is Expand;
