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
exports.UsersRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const role_enum_1 = require("../../common/enums/role.enum");
const user_entity_1 = require("./entities/user.entity");
let UsersRepository = class UsersRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async findById(id) {
        return this.repo.findOne({ where: { id } });
    }
    async findByEmail(email) {
        return this.repo.findOne({ where: { email: email.toLowerCase() } });
    }
    async create(data) {
        const user = this.repo.create({
            email: data.email.toLowerCase(),
            passwordHash: data.passwordHash,
            displayName: data.displayName,
            role: data.role ?? role_enum_1.Role.Reader,
        });
        return this.repo.save(user);
    }
    async updateProfile(id, data) {
        await this.repo.update({ id }, data);
    }
    async incrementTokenVersion(id) {
        await this.repo.increment({ id }, 'tokenVersion', 1);
    }
    async setRole(id, role) {
        await this.repo.update({ id }, { role });
    }
    async findAllPaginated(skip, take) {
        return this.repo.findAndCount({
            order: { createdAt: 'DESC' },
            skip,
            take,
        });
    }
};
exports.UsersRepository = UsersRepository;
exports.UsersRepository = UsersRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersRepository);
//# sourceMappingURL=users.repository.js.map