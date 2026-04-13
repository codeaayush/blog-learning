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
exports.TagsService = void 0;
const common_1 = require("@nestjs/common");
const slug_util_1 = require("../../utils/slug.util");
const tags_repository_1 = require("./tags.repository");
let TagsService = class TagsService {
    tagsRepository;
    constructor(tagsRepository) {
        this.tagsRepository = tagsRepository;
    }
    findAll() {
        return this.tagsRepository.findAll();
    }
    search(q) {
        return this.tagsRepository.search(q);
    }
    async create(dto) {
        const slug = dto.slug ? (0, slug_util_1.slugify)(dto.slug) : (0, slug_util_1.slugify)(dto.name);
        const existing = await this.tagsRepository.findBySlug(slug);
        if (existing) {
            throw new common_1.ConflictException('Tag slug already exists');
        }
        return this.tagsRepository.create({ name: dto.name.trim(), slug });
    }
    async update(id, dto) {
        const tag = await this.tagsRepository.findById(id);
        if (!tag)
            throw new common_1.NotFoundException('Tag not found');
        const name = dto.name?.trim() ?? tag.name;
        const slug = dto.slug ? (0, slug_util_1.slugify)(dto.slug) : tag.slug;
        if (slug !== tag.slug) {
            const clash = await this.tagsRepository.findBySlug(slug);
            if (clash && clash.id !== id) {
                throw new common_1.ConflictException('Tag slug already exists');
            }
        }
        return this.tagsRepository.update(id, { name, slug });
    }
    async remove(id) {
        const tag = await this.tagsRepository.findById(id);
        if (!tag)
            throw new common_1.NotFoundException('Tag not found');
        await this.tagsRepository.delete(id);
        return { ok: true };
    }
};
exports.TagsService = TagsService;
exports.TagsService = TagsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tags_repository_1.TagsRepository])
], TagsService);
//# sourceMappingURL=tags.service.js.map