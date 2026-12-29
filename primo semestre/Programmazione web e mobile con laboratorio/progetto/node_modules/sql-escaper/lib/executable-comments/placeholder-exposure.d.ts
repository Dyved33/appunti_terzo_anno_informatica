import type { CommentReader } from '../types.js';
export declare const maskOverlappingSlashes: (sql: string, modeFlags: number, firstOpener: number) => string;
export declare const rejectSwallowedPlaceholder: (maskedSql: string, start: number, modeFlags: number, commentReader: CommentReader) => void;
export declare const rejectExposedPlaceholder: (sql: string, modeFlags: number, firstOpener: number, start: number) => void;
export declare const rejectPlaceholderPastAmbiguousQuotes: (commentReader: CommentReader, firstOpener: number, start: number) => void;
export declare const maskForPositional: (sql: string, modeFlags: number) => string;
