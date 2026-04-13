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
var EmailNotificationListener_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailNotificationListener = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const bullmq_1 = require("@nestjs/bullmq");
const bullmq_2 = require("bullmq");
const user_registered_event_1 = require("../events/user-registered.event");
const blog_created_event_1 = require("../../blogs/events/blog-created.event");
let EmailNotificationListener = EmailNotificationListener_1 = class EmailNotificationListener {
    emailQueue;
    logger = new common_1.Logger(EmailNotificationListener_1.name);
    constructor(emailQueue) {
        this.emailQueue = emailQueue;
    }
    async handleUserRegistered(event) {
        await this.emailQueue.add('welcome', {
            userId: event.userId,
            email: event.email,
            template: 'welcome',
        }, { removeOnComplete: true });
        this.logger.debug(`Queued welcome email for ${event.email}`);
    }
    async handleBlogCreated(event) {
        await this.emailQueue.add('blog-published', {
            blogId: event.blogId,
            authorId: event.authorId,
            title: event.title,
        }, { removeOnComplete: true });
        this.logger.debug(`Queued notification for blog ${event.blogId}`);
    }
};
exports.EmailNotificationListener = EmailNotificationListener;
__decorate([
    (0, event_emitter_1.OnEvent)('user.registered'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [user_registered_event_1.UserRegisteredEvent]),
    __metadata("design:returntype", Promise)
], EmailNotificationListener.prototype, "handleUserRegistered", null);
__decorate([
    (0, event_emitter_1.OnEvent)('blog.created'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [blog_created_event_1.BlogCreatedEvent]),
    __metadata("design:returntype", Promise)
], EmailNotificationListener.prototype, "handleBlogCreated", null);
exports.EmailNotificationListener = EmailNotificationListener = EmailNotificationListener_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, bullmq_1.InjectQueue)('email')),
    __metadata("design:paramtypes", [bullmq_2.Queue])
], EmailNotificationListener);
//# sourceMappingURL=email-notification.listener.js.map