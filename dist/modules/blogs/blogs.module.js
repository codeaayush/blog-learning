"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlogsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const optional_jwt_auth_guard_1 = require("../../common/guards/optional-jwt-auth.guard");
const users_module_1 = require("../users/users.module");
const blog_entity_1 = require("./entities/blog.entity");
const blog_like_entity_1 = require("./entities/blog-like.entity");
const bookmark_entity_1 = require("./entities/bookmark.entity");
const tag_entity_1 = require("../tags/entities/tag.entity");
const blogs_repository_1 = require("./blogs.repository");
const blogs_service_1 = require("./blogs.service");
const blogs_controller_1 = require("./blogs.controller");
let BlogsModule = class BlogsModule {
};
exports.BlogsModule = BlogsModule;
exports.BlogsModule = BlogsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([blog_entity_1.Blog, blog_like_entity_1.BlogLike, bookmark_entity_1.Bookmark, tag_entity_1.Tag]),
            users_module_1.UsersModule,
        ],
        controllers: [blogs_controller_1.BlogsController],
        providers: [blogs_repository_1.BlogsRepository, blogs_service_1.BlogsService, optional_jwt_auth_guard_1.OptionalJwtAuthGuard],
        exports: [blogs_repository_1.BlogsRepository, blogs_service_1.BlogsService],
    })
], BlogsModule);
//# sourceMappingURL=blogs.module.js.map