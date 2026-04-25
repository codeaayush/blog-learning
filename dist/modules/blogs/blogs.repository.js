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
exports.BlogsRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const blog_status_enum_1 = require("../../common/enums/blog-status.enum");
const cursor_pagination_util_1 = require("../../utils/cursor-pagination.util");
const tag_entity_1 = require("../tags/entities/tag.entity");
const blog_entity_1 = require("./entities/blog.entity");
const blog_like_entity_1 = require("./entities/blog-like.entity");
const bookmark_entity_1 = require("./entities/bookmark.entity");
let BlogsRepository = class BlogsRepository {
    repo;
    likesRepo;
    bookmarksRepo;
    tagsRepo;
    constructor(repo, likesRepo, bookmarksRepo, tagsRepo) {
        this.repo = repo;
        this.likesRepo = likesRepo;
        this.bookmarksRepo = bookmarksRepo;
        this.tagsRepo = tagsRepo;
    }
    async findById(id) {
        return this.repo.findOne({
            where: { id },
            relations: ['tags', 'author'],
        });
    }
    async findBySlug(slug) {
        return this.repo.findOne({
            where: { slug },
            relations: ['tags', 'author'],
        });
    }
    async create(data) {
        const { tagIds, ...rest } = data;
        const blog = this.repo.create(rest);
        if (tagIds?.length) {
            blog.tags = await this.tagsRepo.find({
                where: { id: (0, typeorm_2.In)(tagIds) },
            });
        }
        return this.repo.save(blog);
    }
    async update(id, data) {
        const blog = await this.findById(id);
        if (!blog)
            return null;
        const { tagIds, ...scalar } = data;
        Object.assign(blog, scalar);
        if (tagIds !== undefined) {
            blog.tags = tagIds.length
                ? await this.tagsRepo.find({ where: { id: (0, typeorm_2.In)(tagIds) } })
                : [];
        }
        return this.repo.save(blog);
    }
    async softDelete(id) {
        await this.repo.softDelete(id);
    }
    async incrementViewCount(id) {
        await this.repo.increment({ id }, 'viewCount', 1);
    }
    async findWithCursor(params) {
        const qb = this.repo
            .createQueryBuilder('blog')
            .leftJoinAndSelect('blog.author', 'author')
            .leftJoinAndSelect('blog.tags', 'tags')
            .orderBy('blog.createdAt', 'DESC')
            .addOrderBy('blog.id', 'DESC')
            .take(params.limit + 1);
        if (params.status) {
            qb.andWhere('blog.status = :status', { status: params.status });
        }
        else if (!(params.authorOwnList && params.authorId)) {
            qb.andWhere('blog.status = :pub', { pub: blog_status_enum_1.BlogStatus.Published });
        }
        if (params.authorId) {
            qb.andWhere('blog.authorId = :authorId', {
                authorId: params.authorId,
            });
        }
        if (params.tagSlug) {
            qb.andWhere('tags.slug = :tagSlug', { tagSlug: params.tagSlug });
        }
        if (params.search) {
            const query = `%${params.search.toLowerCase()}%`;
            qb.andWhere(new typeorm_2.Brackets((q) => {
                q.where('LOWER(blog.title) LIKE :q', { q: query }).orWhere('LOWER(blog.content) LIKE :q', { q: query });
            }));
        }
        if (params.cursor) {
            const c = (0, cursor_pagination_util_1.decodeCursor)(params.cursor);
            if (c) {
                const cAt = new Date(c.createdAt);
                qb.andWhere(new typeorm_2.Brackets((w) => {
                    w.where('blog.createdAt < :cAt', { cAt }).orWhere('(blog.createdAt = :cAt2 AND blog.id < :cId)', { cAt2: cAt, cId: c.id });
                }));
            }
        }
        return qb.getMany();
    }
    async findPopular(limit) {
        return this.repo.find({
            where: { status: blog_status_enum_1.BlogStatus.Published },
            order: { likeCount: 'DESC', viewCount: 'DESC' },
            take: limit,
            relations: ['author', 'tags'],
        });
    }
    async setLike(userId, blogId, like) {
        if (like) {
            const exists = await this.likesRepo.findOne({
                where: { userId, blogId },
            });
            if (!exists) {
                await this.likesRepo.save(this.likesRepo.create({ userId, blogId }));
                await this.repo.increment({ id: blogId }, 'likeCount', 1);
            }
        }
        else {
            const res = await this.likesRepo.delete({ userId, blogId });
            if (res.affected) {
                await this.repo.decrement({ id: blogId }, 'likeCount', 1);
            }
        }
    }
    async hasLiked(userId, blogId) {
        const row = await this.likesRepo.findOne({ where: { userId, blogId } });
        return !!row;
    }
    async setBookmark(userId, blogId, bookmark) {
        if (bookmark) {
            const exists = await this.bookmarksRepo.findOne({
                where: { userId, blogId },
            });
            if (!exists) {
                await this.bookmarksRepo.save(this.bookmarksRepo.create({ userId, blogId }));
            }
        }
        else {
            await this.bookmarksRepo.delete({ userId, blogId });
        }
    }
    async hasBookmarked(userId, blogId) {
        const row = await this.bookmarksRepo.findOne({
            where: { userId, blogId },
        });
        return !!row;
    }
};
exports.BlogsRepository = BlogsRepository;
exports.BlogsRepository = BlogsRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(blog_entity_1.Blog)),
    __param(1, (0, typeorm_1.InjectRepository)(blog_like_entity_1.BlogLike)),
    __param(2, (0, typeorm_1.InjectRepository)(bookmark_entity_1.Bookmark)),
    __param(3, (0, typeorm_1.InjectRepository)(tag_entity_1.Tag)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], BlogsRepository);
//# sourceMappingURL=blogs.repository.js.map