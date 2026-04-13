"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeCursor = encodeCursor;
exports.decodeCursor = decodeCursor;
exports.createCursorFromEntity = createCursorFromEntity;
exports.randomId = randomId;
const node_crypto_1 = require("node:crypto");
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function isValidUuid(id) {
    return UUID_RE.test(id);
}
function encodeCursor(data) {
    return Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
}
function decodeCursor(cursor) {
    try {
        const raw = Buffer.from(cursor, 'base64url').toString('utf8');
        const parsed = JSON.parse(raw);
        if (!parsed?.createdAt || !parsed?.id || !isValidUuid(parsed.id)) {
            return null;
        }
        return parsed;
    }
    catch {
        return null;
    }
}
function createCursorFromEntity(entity) {
    return encodeCursor({
        createdAt: entity.createdAt.toISOString(),
        id: entity.id,
    });
}
function randomId() {
    return (0, node_crypto_1.randomUUID)();
}
//# sourceMappingURL=cursor-pagination.util.js.map