"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("./load-env");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const configure_app_1 = require("./bootstrap/configure-app");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, { bufferLogs: true });
    (0, configure_app_1.configureHttpApp)(app);
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
}
void bootstrap();
//# sourceMappingURL=main.js.map