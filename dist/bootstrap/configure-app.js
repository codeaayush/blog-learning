"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.configureHttpApp = configureHttpApp;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const throttler_1 = require("@nestjs/throttler");
const nest_winston_1 = require("nest-winston");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
function configureHttpApp(app) {
    app.useLogger(app.get(nest_winston_1.WINSTON_MODULE_NEST_PROVIDER));
    app.setGlobalPrefix('api');
    app.enableVersioning({
        type: common_1.VersioningType.URI,
        defaultVersion: '1',
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.useGlobalGuards(app.get(throttler_1.ThrottlerGuard), app.get(jwt_auth_guard_1.JwtAuthGuard));
    const swaggerConfig = new swagger_1.DocumentBuilder()
        .setTitle('Blog API')
        .setDescription('Production-ready modular blog platform')
        .setVersion('1.0')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'access-token')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, swaggerConfig);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    const cors = process.env.CORS_ORIGIN;
    if (cors) {
        app.enableCors({ origin: cors.split(',').map((o) => o.trim()) });
    }
}
//# sourceMappingURL=configure-app.js.map