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
exports.Blog = void 0;
const typeorm_1 = require("typeorm");
const blog_status_enum_1 = require("../../../common/enums/blog-status.enum");
const user_entity_1 = require("../../users/entities/user.entity");
const tag_entity_1 = require("../../tags/entities/tag.entity");
const comment_entity_1 = require("../../comments/entities/comment.entity");
const blog_like_entity_1 = require("./blog-like.entity");
const bookmark_entity_1 = require("./bookmark.entity");
let Blog = class Blog {
    id;
    authorId;
    author;
    title;
    slug;
    content;
    excerpt;
    status;
    publishedAt;
    viewCount;
    likeCount;
    tags;
    comments;
    likes;
    bookmarks;
    createdAt;
    updatedAt;
    deletedAt;
};
exports.Blog = Blog;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Blog.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'author_id' }),
    __metadata("design:type", String)
], Blog.prototype, "authorId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'author_id' }),
    __metadata("design:type", user_entity_1.User)
], Blog.prototype, "author", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Blog.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Blog.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], Blog.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", Object)
], Blog.prototype, "excerpt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: blog_status_enum_1.BlogStatus, default: blog_status_enum_1.BlogStatus.Draft }),
    __metadata("design:type", String)
], Blog.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'published_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Object)
], Blog.prototype, "publishedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'view_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Blog.prototype, "viewCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'like_count', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Blog.prototype, "likeCount", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => tag_entity_1.Tag, { cascade: false }),
    (0, typeorm_1.JoinTable)({
        name: 'blog_tags',
        joinColumn: { name: 'blog_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
    }),
    __metadata("design:type", Array)
], Blog.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => comment_entity_1.Comment, (c) => c.blog),
    __metadata("design:type", Array)
], Blog.prototype, "comments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => blog_like_entity_1.BlogLike, (l) => l.blog),
    __metadata("design:type", Array)
], Blog.prototype, "likes", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => bookmark_entity_1.Bookmark, (b) => b.blog),
    __metadata("design:type", Array)
], Blog.prototype, "bookmarks", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Blog.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Blog.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at' }),
    __metadata("design:type", Date)
], Blog.prototype, "deletedAt", void 0);
exports.Blog = Blog = __decorate([
    (0, typeorm_1.Entity)('blogs'),
    (0, typeorm_1.Index)('IDX_blogs_slug', ['slug'], { unique: true }),
    (0, typeorm_1.Index)('IDX_blogs_author_status', ['authorId', 'status']),
    (0, typeorm_1.Index)('IDX_blogs_created_at_id', ['createdAt', 'id'])
], Blog);
//# sourceMappingURL=blog.entity.js.map