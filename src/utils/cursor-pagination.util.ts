import { randomUUID } from 'node:crypto';

export interface CursorData {
  createdAt: string;
  id: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isValidUuid(id: string): boolean {
  return UUID_RE.test(id);
}

export function encodeCursor(data: CursorData): string {
  return Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
}

export function decodeCursor(cursor: string): CursorData | null {
  try {
    const raw = Buffer.from(cursor, 'base64url').toString('utf8');
    const parsed = JSON.parse(raw) as CursorData;
    if (!parsed?.createdAt || !parsed?.id || !isValidUuid(parsed.id)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createCursorFromEntity(entity: {
  createdAt: Date;
  id: string;
}): string {
  return encodeCursor({
    createdAt: entity.createdAt.toISOString(),
    id: entity.id,
  });
}

/** For tests / deterministic cursors */
export function randomId(): string {
  return randomUUID();
}
