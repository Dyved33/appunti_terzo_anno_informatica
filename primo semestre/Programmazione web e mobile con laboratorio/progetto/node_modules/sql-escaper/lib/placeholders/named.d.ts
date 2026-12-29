import type { AmbiguousQuoteChecks } from '../types.js';
export declare const mayHoldPlaceholder: (sql: string) => boolean;
export declare const findNextNamedOrPositional: (sql: string, start: number, modeFlags: number) => number;
export declare const readNameEnd: (sql: string, start: number) => number;
export declare const endsWithBareColon: (sql: string, start: number, modeFlags: number) => boolean;
export declare const createAmbiguousQuoteChecks: (sql: string, modeFlags: number) => AmbiguousQuoteChecks;
export declare const findNextConvertiblePastAmbiguousQuotes: (checks: AmbiguousQuoteChecks, start: number, stop: number) => number;
