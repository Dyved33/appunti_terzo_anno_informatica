export declare const followsLetterOrComma: (sql: string, chunkIndex: number, placeholderPosition: number) => boolean;
/** An ambiguous quote that the search for the next keyword meets after the placeholder throws when the placeholder is in an assignment list, and with `rejectsQuoteAheadOutsideList` wherever it is. */
export declare const createSetAssignmentTest: (sql: string, modeFlags: number) => (chunkIndex: number, placeholderPosition: number, rejectsQuoteAheadOutsideList: boolean) => boolean;
