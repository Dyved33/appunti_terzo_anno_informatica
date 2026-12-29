import type { SetListReader } from '../types.js';
export declare const createSetListReader: (setEnd: number) => SetListReader;
/** Resumes where the previous call on the same list stopped: each call must pass a later placeholder. */
export declare const isInSetAssignmentList: (sql: string, list: SetListReader, placeholderPosition: number, modeFlags: number) => boolean;
export declare const findSetKeyword: (sql: string, startFrom: number, modeFlags: number) => number;
