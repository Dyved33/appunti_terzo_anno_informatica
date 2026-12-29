import type { SqlMode, Timezone } from '../types.js';
export declare const writeDate: (date: Date, timezone: Timezone, modeFlags: number) => string;
export declare const dateToString: (date: Date, timezone: Timezone, sqlMode?: SqlMode) => string;
