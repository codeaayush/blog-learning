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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefreshTokensRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const refresh_token_entity_1 = require("./entities/refresh-token.entity");
let RefreshTokensRepository = class RefreshTokensRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async create(data) {
        const row = this.repo.create(data);
        return this.repo.save(row);
    }
    async findById(id) {
        return this.repo.findOne({ where: { id } });
    }
    async deleteByUserId(userId) {
        await this.repo.delete({ userId });
    }
    async deleteById(id) {
        await this.repo.delete({ id });
    }
    async deleteExpired() {
        await this.repo.delete({ expiresAt: (0, typeorm_2.LessThan)(new Date()) });
    }
    async findValidByUserAndHash(userId, tokenHash) {
        return this.repo.findOne({
            where: { userId, tokenHash },
        });
    }
    async findByTokenHash(tokenHash) {
        return this.repo.findOne({ where: { tokenHash } });
    }
};
exports.RefreshTokensRepository = RefreshTokensRepository;
exports.RefreshTokensRepository = RefreshTokensRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], RefreshTokensRepository);
//# sourceMappingURL=refresh-tokens.repository.js.map