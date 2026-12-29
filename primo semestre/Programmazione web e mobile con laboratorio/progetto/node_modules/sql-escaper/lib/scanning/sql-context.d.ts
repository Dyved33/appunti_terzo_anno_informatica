export declare let executableOpenersScanned: number;
export declare const skipQuotedWithoutEscapes: (sql: string, position: number, quote: number) => number;
export declare const rejectAmbiguousQuote: (position: number) => never;
export declare const skipSqlContext: (sql: string, position: number, modeFlags: number) => number;
