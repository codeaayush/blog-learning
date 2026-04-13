import { Queue } from 'bullmq';
import { UserRegisteredEvent } from '../events/user-registered.event';
import { BlogCreatedEvent } from '../../blogs/events/blog-created.event';
export declare class EmailNotificationListener {
    private readonly emailQueue;
    private readonly logger;
    constructor(emailQueue: Queue);
    handleUserRegistered(event: UserRegisteredEvent): Promise<void>;
    handleBlogCreated(event: BlogCreatedEvent): Promise<void>;
}
