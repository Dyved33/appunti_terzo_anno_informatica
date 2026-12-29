import type { Expand, SqlMode, SqlValue, Timezone } from '../types.js';
import { Buffer } from 'buffer';
/** Counts the texts returned by `toSqlString`: any other value writes text that is empty or cannot form a comment with the characters around it. */
export declare let sqlStringsWritten: number;
export declare const rejectNoColumnToSet: () => never;
export declare const writeNonEmptyAssignments: (object: Expand['value'], timezone: Timezone | undefined, modeFlags: number, omittedKey?: string) => string;
/** Turns every own key of the object into a column. For an object the code did not build, limit the columns with `escape(expand(object, columns))` instead. */
export declare const objectToValues: (object: Record<string, SqlValue> | Map<string, SqlValue>, timezone?: Timezone, sqlMode?: SqlMode) => string;
export declare const bufferToString: (buffer: Buffer) => string;
export declare const arrayToList: (array: SqlValue[], timezone?: Timezone, sqlMode?: SqlMode) => string;
export declare const escapeNonDateObject: (value: Extract<SqlValue, object>, stringifyObjects: boolean | undefined, timezone: Timezone | undefined, topLevel: boolean, modeFlags: number) => string;
export declare const escapeValue: (value: SqlValue, stringifyObjects: boolean | undefined, timezone: Timezone | undefined, topLevel: boolean, modeFlags: number) => string;
export declare const escape: (value: SqlValue, stringifyObjects?: boolean, timezone?: Timezone, sqlMode?: SqlMode) => string;
