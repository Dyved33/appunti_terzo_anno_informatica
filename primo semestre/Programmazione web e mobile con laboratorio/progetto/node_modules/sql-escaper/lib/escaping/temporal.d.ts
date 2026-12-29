import type { SqlMode, TemporalValue, Timezone } from '../types.js';
export declare const writeTemporal: (value: TemporalValue, timezone: Timezone | undefined, modeFlags: number) => string;
export declare const temporalToString: (value: TemporalValue, timezone?: Timezone, sqlMode?: SqlMode) => string;
