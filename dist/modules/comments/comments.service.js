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
exports.CommentsService = void 0;
const common_1 = require("@nestjs/common");
const blog_status_enum_1 = require("../../common/enums/blog-status.enum");
const role_enum_1 = require("../../common/enums/role.enum");
const cursor_pagination_util_1 = require("../../utils/cursor-pagination.util");
const blogs_repository_1 = require("../blogs/blogs.repository");
const comments_repository_1 = require("./comments.repository");
let CommentsService = class CommentsService {
    commentsRepository;
    blogsRepository;
    constructor(commentsRepository, blogsRepository) {
        this.commentsRepository = commentsRepository;
        this.blogsRepository = blogsRepository;
    }
    async list(blogId, cursor, limit = 30) {
        const blog = await this.blogsRepository.findById(blogId);
        if (!blog || blog.status !== blog_status_enum_1.BlogStatus.Published) {
            throw new common_1.NotFoundException('Blog not found');
        }
        const rows = await this.commentsRepository.findByBlogWithCursor(blogId, cursor, limit);
        const hasMore = rows.length > limit;
        const slice = hasMore ? rows.slice(0, limit) : rows;
        const next = hasMore && slice.length
            ? (0, cursor_pagination_util_1.createCursorFromEntity)(slice[slice.length - 1])
            : null;
        return {
            data: slice.map((c) => ({
                id: c.id,
                content: c.content,
                parentId: c.parentId,
                createdAt: c.createdAt,
                user: c.user
                    ? { id: c.user.id, displayName: c.user.displayName }
                    : undefined,
            })),
            nextCursor: next,
            hasMore,
        };
    }
    async create(blogId, userId, dto) {
        const blog = await this.blogsRepository.findById(blogId);
        if (!blog || blog.status !== blog_status_enum_1.BlogStatus.Published) {
            throw new common_1.NotFoundException('Blog not found');
        }
        if (dto.parentId) {
            const parent = await this.commentsRepository.findById(dto.parentId);
            if (!parent || parent.blogId !== blogId) {
                throw new common_1.BadRequestException('Invalid parent comment');
            }
        }
        const c = await this.commentsRepository.create({
            blogId,
            userId,
            parentId: dto.parentId,
            content: dto.content,
        });
        const full = await this.commentsRepository.findById(c.id);
        return full;
    }
    async remove(commentId, user) {
        const c = await this.commentsRepository.findById(commentId);
        if (!c)
            throw new common_1.NotFoundException('Comment not found');
        if (user.role !== role_enum_1.Role.Admin && c.userId !== user.sub) {
            throw new common_1.ForbiddenException();
        }
        await this.commentsRepository.softDelete(commentId);
        return { ok: true };
    }
};
exports.CommentsService = CommentsService;
exports.CommentsService = CommentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [comments_repository_1.CommentsRepository,
        blogs_repository_1.BlogsRepository])
], CommentsService);
//# sourceMappingURL=comments.service.js.map