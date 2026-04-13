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
exports.BlogsService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const event_emitter_1 = require("@nestjs/event-emitter");
const blog_status_enum_1 = require("../../common/enums/blog-status.enum");
const role_enum_1 = require("../../common/enums/role.enum");
const cursor_pagination_util_1 = require("../../utils/cursor-pagination.util");
const slug_util_1 = require("../../utils/slug.util");
const blog_created_event_1 = require("./events/blog-created.event");
const blogs_repository_1 = require("./blogs.repository");
const POPULAR_TTL_MS = 120_000;
let BlogsService = class BlogsService {
    blogsRepository;
    cache;
    events;
    constructor(blogsRepository, cache, events) {
        this.blogsRepository = blogsRepository;
        this.cache = cache;
        this.events = events;
    }
    async listPublic(dto) {
        const rows = await this.blogsRepository.findWithCursor({
            cursor: dto.cursor,
            limit: dto.limit,
            status: dto.status,
            authorId: dto.authorId,
            tagSlug: dto.tag,
            search: dto.q,
        });
        const hasMore = rows.length > dto.limit;
        const slice = hasMore ? rows.slice(0, dto.limit) : rows;
        const next = hasMore && slice.length
            ? (0, cursor_pagination_util_1.createCursorFromEntity)(slice[slice.length - 1])
            : null;
        return {
            data: slice.map((b) => this.mapBlog(b)),
            nextCursor: next,
            hasMore,
        };
    }
    async listMine(userId, dto) {
        const rows = await this.blogsRepository.findWithCursor({
            cursor: dto.cursor,
            limit: dto.limit,
            status: dto.status,
            authorId: userId,
            authorOwnList: true,
            tagSlug: dto.tag,
            search: dto.q,
        });
        const hasMore = rows.length > dto.limit;
        const slice = hasMore ? rows.slice(0, dto.limit) : rows;
        const next = hasMore && slice.length
            ? (0, cursor_pagination_util_1.createCursorFromEntity)(slice[slice.length - 1])
            : null;
        return {
            data: slice.map((b) => this.mapBlog(b)),
            nextCursor: next,
            hasMore,
        };
    }
    async popular(limit) {
        const key = `blogs:popular:${limit}`;
        const hit = await this.cache.get(key);
        if (hit)
            return hit;
        const rows = await this.blogsRepository.findPopular(limit);
        const mapped = rows.map((b) => this.mapBlog(b));
        await this.cache.set(key, mapped, POPULAR_TTL_MS);
        return mapped;
    }
    async getBySlug(slug, user) {
        const blog = await this.blogsRepository.findBySlug(slug);
        if (!blog)
            throw new common_1.NotFoundException('Blog not found');
        if (blog.status !== blog_status_enum_1.BlogStatus.Published) {
            const allowed = user && (user.role === role_enum_1.Role.Admin || blog.authorId === user.sub);
            if (!allowed)
                throw new common_1.NotFoundException('Blog not found');
        }
        await this.blogsRepository.incrementViewCount(blog.id);
        return this.mapBlog(blog, true);
    }
    async getById(id, user) {
        const blog = await this.blogsRepository.findById(id);
        if (!blog)
            throw new common_1.NotFoundException('Blog not found');
        if (blog.status !== blog_status_enum_1.BlogStatus.Published) {
            const allowed = user && (user.role === role_enum_1.Role.Admin || blog.authorId === user.sub);
            if (!allowed)
                throw new common_1.NotFoundException('Blog not found');
        }
        return this.mapBlog(blog, true);
    }
    async create(authorId, dto) {
        const slug = await this.ensureUniqueSlug((0, slug_util_1.slugify)(dto.title));
        const status = dto.status ?? blog_status_enum_1.BlogStatus.Draft;
        const publishedAt = status === blog_status_enum_1.BlogStatus.Published ? new Date() : null;
        const blog = await this.blogsRepository.create({
            authorId,
            title: dto.title,
            slug,
            content: dto.content,
            excerpt: dto.excerpt ?? null,
            status,
            publishedAt,
            tagIds: dto.tagIds,
        });
        this.events.emit('blog.created', new blog_created_event_1.BlogCreatedEvent(blog.id, authorId, blog.title));
        await this.invalidatePopularCache();
        return this.mapBlog((await this.blogsRepository.findById(blog.id)), true);
    }
    async update(id, user, dto) {
        const blog = await this.blogsRepository.findById(id);
        if (!blog)
            throw new common_1.NotFoundException('Blog not found');
        this.assertCanEdit(user, blog);
        let slug = blog.slug;
        if (dto.title && dto.title !== blog.title) {
            slug = await this.ensureUniqueSlug((0, slug_util_1.slugify)(dto.title), id);
        }
        let publishedAt = blog.publishedAt;
        if (dto.status === blog_status_enum_1.BlogStatus.Published &&
            blog.status !== blog_status_enum_1.BlogStatus.Published) {
            publishedAt = new Date();
        }
        await this.blogsRepository.update(id, {
            ...dto,
            slug,
            publishedAt: publishedAt ?? blog.publishedAt,
        });
        await this.invalidatePopularCache();
        return this.mapBlog((await this.blogsRepository.findById(id)), true);
    }
    async remove(id, user) {
        const blog = await this.blogsRepository.findById(id);
        if (!blog)
            throw new common_1.NotFoundException('Blog not found');
        this.assertCanEdit(user, blog);
        await this.blogsRepository.softDelete(id);
        await this.invalidatePopularCache();
        return { ok: true };
    }
    async setLike(userId, blogId, like) {
        const blog = await this.blogsRepository.findById(blogId);
        if (!blog || blog.status !== blog_status_enum_1.BlogStatus.Published) {
            throw new common_1.NotFoundException('Blog not found');
        }
        await this.blogsRepository.setLike(userId, blogId, like);
        await this.invalidatePopularCache();
        return { liked: like };
    }
    async setBookmark(userId, blogId, bookmark) {
        const blog = await this.blogsRepository.findById(blogId);
        if (!blog || blog.status !== blog_status_enum_1.BlogStatus.Published) {
            throw new common_1.NotFoundException('Blog not found');
        }
        await this.blogsRepository.setBookmark(userId, blogId, bookmark);
        return { bookmarked: bookmark };
    }
    async getEngagement(userId, blogId) {
        const [liked, bookmarked] = await Promise.all([
            this.blogsRepository.hasLiked(userId, blogId),
            this.blogsRepository.hasBookmarked(userId, blogId),
        ]);
        return { liked, bookmarked };
    }
    assertCanEdit(user, blog) {
        if (user.role === role_enum_1.Role.Admin)
            return;
        if (user.role === role_enum_1.Role.Author && blog.authorId === user.sub)
            return;
        throw new common_1.ForbiddenException('Cannot modify this blog');
    }
    async ensureUniqueSlug(base, excludeId) {
        const slug = base || 'post';
        let n = 0;
        while (true) {
            const candidate = n === 0 ? slug : `${slug}-${n}`;
            const existing = await this.blogsRepository.findBySlug(candidate);
            if (!existing || existing.id === excludeId)
                return candidate;
            n += 1;
        }
    }
    async invalidatePopularCache() {
        await this.cache.del('blogs:popular:10');
        await this.cache.del('blogs:popular:20');
    }
    mapBlog(b, detail = false) {
        const base = {
            id: b.id,
            title: b.title,
            slug: b.slug,
            excerpt: b.excerpt,
            status: b.status,
            author: b.author
                ? { id: b.author.id, displayName: b.author.displayName }
                : undefined,
            tags: b.tags?.map((t) => ({ id: t.id, name: t.name, slug: t.slug })),
            likeCount: b.likeCount,
            viewCount: b.viewCount,
            publishedAt: b.publishedAt,
            createdAt: b.createdAt,
        };
        if (detail) {
            return { ...base, content: b.content };
        }
        return base;
    }
};
exports.BlogsService = BlogsService;
exports.BlogsService = BlogsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [blogs_repository_1.BlogsRepository, Object, event_emitter_1.EventEmitter2])
], BlogsService);
//# sourceMappingURL=blogs.service.js.map