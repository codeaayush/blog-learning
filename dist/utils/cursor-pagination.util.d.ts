export interface CursorData {
    createdAt: string;
    id: string;
}
export declare function encodeCursor(data: CursorData): string;
export declare function decodeCursor(cursor: string): CursorData | null;
export declare function createCursorFromEntity(entity: {
    createdAt: Date;
    id: string;
}): string;
export declare function randomId(): string;
