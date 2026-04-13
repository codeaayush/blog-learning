"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OptionalJwtAuthGuard = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const passport_jwt_1 = require("passport-jwt");
const users_repository_1 = require("../../modules/users/users.repository");
let OptionalJwtAuthGuard = class OptionalJwtAuthGuard {
    jwtService;
    config;
    usersRepository;
    constructor(jwtService, config, usersRepository) {
        this.jwtService = jwtService;
        this.config = config;
        this.usersRepository = usersRepository;
    }
    async canActivate(context) {
        const req = context.switchToHttp().getRequest();
        const token = passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken()(req);
        if (!token) {
            return true;
        }
        try {
            const payload = await this.jwtService.verifyAsync(token, {
                secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
            });
            const user = await this.usersRepository.findById(payload.sub);
            if (user && user.tokenVersion === payload.tokenVersion) {
                req.user = {
                    sub: payload.sub,
                    email: payload.email,
                    role: payload.role,
                    tokenVersion: payload.tokenVersion,
                };
            }
        }
        catch {
        }
        return true;
    }
};
exports.OptionalJwtAuthGuard = OptionalJwtAuthGuard;
exports.OptionalJwtAuthGuard = OptionalJwtAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService,
        users_repository_1.UsersRepository])
], OptionalJwtAuthGuard);
//# sourceMappingURL=optional-jwt-auth.guard.js.map