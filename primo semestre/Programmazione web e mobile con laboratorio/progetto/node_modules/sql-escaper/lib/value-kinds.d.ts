import type { Expand, Raw, SqlValue, TemporalValue } from './types.js';
export declare const hasOwnProperty: (v: PropertyKey) => boolean;
export declare const isRecord: (value: unknown) => value is Record<string, SqlValue>;
export declare const isDate: (value: unknown) => value is Date;
export declare const isTemporal: (value: unknown) => value is TemporalValue;
export declare const hasSqlString: (value: unknown) => value is Raw;
export declare const isExpandable: (value: object) => value is Expand['value'];
export declare const isMarkable: (value: unknown) => value is Expand['value'];
export declare const isMark: (value: object) => value is Expand;
