export interface NullString { String: string; Valid: boolean; }
export interface NullInt { Int64: number; Valid: boolean; }
export interface NullTime { Time: string; Valid: boolean; }
export interface NullUUID { UUID: string; Valid: boolean; }

export const nullStr = (n?: NullString | null, fallback = ''): string => n?.Valid ? n.String : fallback;
export const nullInt = (n?: NullInt | null, fallback = 0): number => n?.Valid ? n.Int64 : fallback;
export const nullTime = (n?: NullTime | null): Date | null => n?.Valid ? new Date(n.Time) : null;
export const nullUUID = (n?: NullUUID | null): string | null => n?.Valid ? n.UUID : null;

