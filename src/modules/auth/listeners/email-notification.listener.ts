import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { UserRegisteredEvent } from '../events/user-registered.event';
import { BlogCreatedEvent } from '../../blogs/events/blog-created.event';

@Injectable()
export class EmailNotificationListener {
  private readonly logger = new Logger(EmailNotificationListener.name);

  constructor(@InjectQueue('email') private readonly emailQueue: Queue) {}

  @OnEvent('user.registered')
  async handleUserRegistered(event: UserRegisteredEvent) {
    await this.emailQueue.add(
      'welcome',
      {
        userId: event.userId,
        email: event.email,
        template: 'welcome',
      },
      { removeOnComplete: true },
    );
    this.logger.debug(`Queued welcome email for ${event.email}`);
  }

  @OnEvent('blog.created')
  async handleBlogCreated(event: BlogCreatedEvent) {
    await this.emailQueue.add(
      'blog-published',
      {
        blogId: event.blogId,
        authorId: event.authorId,
        title: event.title,
      },
      { removeOnComplete: true },
    );
    this.logger.debug(`Queued notification for blog ${event.blogId}`);
  }
}
