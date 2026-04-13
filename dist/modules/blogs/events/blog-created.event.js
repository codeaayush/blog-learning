"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BlogCreatedEvent = void 0;
class BlogCreatedEvent {
    blogId;
    authorId;
    title;
    constructor(blogId, authorId, title) {
        this.blogId = blogId;
        this.authorId = authorId;
        this.title = title;
    }
}
exports.BlogCreatedEvent = BlogCreatedEvent;
//# sourceMappingURL=blog-created.event.js.map