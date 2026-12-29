export declare const lastCodeOf: (text: string, fallback: number) => number;
export declare const rejectJoinedComment: (placeholderPosition: number) => never;
export declare const createJoinedCommentTest: (sql: string, modeFlags: number, firstExecutableCommentOpener: number) => (placeholderPosition: number, placeholderEnd: number, text: string, secondBefore: number) => boolean;
