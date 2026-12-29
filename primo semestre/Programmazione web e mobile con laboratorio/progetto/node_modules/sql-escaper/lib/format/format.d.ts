import type { SqlMode, SqlValue, Timezone } from '../types.js';
export declare const format: (sql: string, values?: SqlValue | SqlValue[], stringifyObjects?: boolean, timezone?: Timezone, sqlMode?: SqlMode) => string;
