"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useRedis = useRedis;
exports.useDatabase = useDatabase;
const dotenv_1 = require("dotenv");
const fs_1 = require("fs");
const path_1 = require("path");
for (const name of ['.env.local', '.env']) {
    const p = (0, path_1.resolve)(process.cwd(), name);
    if ((0, fs_1.existsSync)(p)) {
        (0, dotenv_1.config)({ path: p });
    }
}
const nodeEnv = process.env.NODE_ENV;
const useRedisByDefault = nodeEnv === 'production' || nodeEnv === 'test' || process.env.CI === 'true';
if (process.env.USE_REDIS === undefined || process.env.USE_REDIS === '') {
    process.env.USE_REDIS = useRedisByDefault ? 'true' : 'false';
}
if (process.env.USE_DATABASE === undefined || process.env.USE_DATABASE === '') {
    process.env.USE_DATABASE = 'true';
}
function useRedis() {
    return process.env.USE_REDIS !== 'false';
}
function useDatabase() {
    return process.env.USE_DATABASE !== 'false';
}
//# sourceMappingURL=load-env.js.map