export declare const commentConflict: {
    readonly hiddenDelimiter: 0;
    readonly overlappingEnd: 1;
    readonly overlappingStart: 2;
    readonly divergentEnd: 3;
};
export declare const rejectCommentDelimiter: (sql: string, placeholderPosition: number, placeholderEnd: number, text: string) => void;
export declare const rejectPlaceholderInVersion: (position: number) => never;
export declare const rejectCommentConflict: (sql: string, conflict: number, position: number) => never;
