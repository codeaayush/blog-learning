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
exports.TagsRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const tag_entity_1 = require("./entities/tag.entity");
let TagsRepository = class TagsRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async findAll() {
        return this.repo.find({ order: { name: 'ASC' } });
    }
    async findById(id) {
        return this.repo.findOne({ where: { id } });
    }
    async findBySlug(slug) {
        return this.repo.findOne({ where: { slug } });
    }
    async create(data) {
        const tag = this.repo.create(data);
        return this.repo.save(tag);
    }
    async update(id, data) {
        await this.repo.update({ id }, data);
        return this.findById(id);
    }
    async delete(id) {
        await this.repo.delete({ id });
    }
    async search(q) {
        return this.repo.find({
            where: { name: (0, typeorm_2.ILike)(`%${q}%`) },
            take: 20,
        });
    }
};
exports.TagsRepository = TagsRepository;
exports.TagsRepository = TagsRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(tag_entity_1.Tag)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TagsRepository);
//# sourceMappingURL=tags.repository.js.map