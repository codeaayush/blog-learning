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
exports.CommentsRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const cursor_pagination_util_1 = require("../../utils/cursor-pagination.util");
const comment_entity_1 = require("./entities/comment.entity");
let CommentsRepository = class CommentsRepository {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async findById(id) {
        return this.repo.findOne({
            where: { id },
            relations: ['user'],
        });
    }
    async create(data) {
        const c = this.repo.create({
            blogId: data.blogId,
            userId: data.userId,
            parentId: data.parentId ?? null,
            content: data.content,
        });
        return this.repo.save(c);
    }
    async findByBlogWithCursor(blogId, cursor, limit = 30) {
        const qb = this.repo
            .createQueryBuilder('c')
            .leftJoinAndSelect('c.user', 'user')
            .where('c.blogId = :blogId', { blogId })
            .orderBy('c.createdAt', 'DESC')
            .addOrderBy('c.id', 'DESC')
            .take(limit + 1);
        if (cursor) {
            const dec = (0, cursor_pagination_util_1.decodeCursor)(cursor);
            if (dec) {
                const cAt = new Date(dec.createdAt);
                qb.andWhere('(c.createdAt < :cAt OR (c.createdAt = :cAt2 AND c.id < :cId))', { cAt, cAt2: cAt, cId: dec.id });
            }
        }
        return qb.getMany();
    }
    async softDelete(id) {
        await this.repo.softDelete(id);
    }
};
exports.CommentsRepository = CommentsRepository;
exports.CommentsRepository = CommentsRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(comment_entity_1.Comment)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CommentsRepository);
//# sourceMappingURL=comments.repository.js.map