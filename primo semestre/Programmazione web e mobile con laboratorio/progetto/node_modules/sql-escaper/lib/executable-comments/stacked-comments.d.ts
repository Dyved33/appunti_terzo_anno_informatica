import type { CommentReader } from '../types.js';
export declare const enterStackedComment: (reader: CommentReader, opener: number) => void;
export declare const leaveStackedComment: (reader: CommentReader, end: number) => void;
export declare const stackedSkipperNests: (reader: CommentReader) => boolean;
