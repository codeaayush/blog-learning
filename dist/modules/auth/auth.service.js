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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const crypto_1 = require("crypto");
const event_emitter_1 = require("@nestjs/event-emitter");
const role_enum_1 = require("../../common/enums/role.enum");
const users_service_1 = require("../users/users.service");
const users_repository_1 = require("../users/users.repository");
const refresh_tokens_repository_1 = require("../users/refresh-tokens.repository");
const user_registered_event_1 = require("./events/user-registered.event");
let AuthService = class AuthService {
    usersService;
    usersRepository;
    refreshTokensRepository;
    jwtService;
    config;
    eventEmitter;
    constructor(usersService, usersRepository, refreshTokensRepository, jwtService, config, eventEmitter) {
        this.usersService = usersService;
        this.usersRepository = usersRepository;
        this.refreshTokensRepository = refreshTokensRepository;
        this.jwtService = jwtService;
        this.config = config;
        this.eventEmitter = eventEmitter;
    }
    async register(dto) {
        try {
            const user = await this.usersService.createUser({
                ...dto,
                role: role_enum_1.Role.Reader,
            });
            this.eventEmitter.emit('user.registered', new user_registered_event_1.UserRegisteredEvent(user.id, user.email));
            return this.issueTokens(user.id, user.email, role_enum_1.Role.Reader, 0);
        }
        catch (e) {
            if (e instanceof common_1.ConflictException)
                throw e;
            throw e;
        }
    }
    async login(email, password) {
        const user = await this.usersService.findEntityByEmail(email);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const ok = await this.usersService.validatePassword(password, user.passwordHash);
        if (!ok) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        return this.issueTokens(user.id, user.email, user.role, user.tokenVersion);
    }
    async refresh(refreshToken) {
        const hash = hashOpaque(refreshToken);
        const row = await this.refreshTokensRepository.findByTokenHash(hash);
        if (!row || row.expiresAt < new Date()) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = await this.usersRepository.findById(row.userId);
        if (!user)
            throw new common_1.UnauthorizedException();
        await this.refreshTokensRepository.deleteById(row.id);
        return this.issueTokens(user.id, user.email, user.role, user.tokenVersion);
    }
    async logout(userId) {
        await this.refreshTokensRepository.deleteByUserId(userId);
        await this.usersService.bumpTokenVersion(userId);
    }
    async issueTokens(userId, email, role, tokenVersion) {
        const payload = {
            sub: userId,
            email,
            role,
            tokenVersion,
        };
        const accessToken = this.jwtService.sign(payload);
        const rawRefresh = (0, crypto_1.randomBytes)(48).toString('base64url');
        const tokenHash = hashOpaque(rawRefresh);
        const refreshDays = Number(this.config.get('JWT_REFRESH_EXPIRES_DAYS')) || 7;
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + refreshDays);
        await this.refreshTokensRepository.create({
            userId,
            tokenHash,
            expiresAt,
        });
        return {
            accessToken,
            refreshToken: rawRefresh,
            expiresIn: this.config.get('JWT_ACCESS_EXPIRES_SEC') ?? 900,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        users_repository_1.UsersRepository,
        refresh_tokens_repository_1.RefreshTokensRepository,
        jwt_1.JwtService,
        config_1.ConfigService,
        event_emitter_1.EventEmitter2])
], AuthService);
function hashOpaque(token) {
    return (0, crypto_1.createHash)('sha256').update(token, 'utf8').digest('hex');
}
//# sourceMappingURL=auth.service.js.map