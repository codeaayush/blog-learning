import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BlogStatus } from '../../common/enums/blog-status.enum';
import { Role } from '../../common/enums/role.enum';
import { createCursorFromEntity } from '../../utils/cursor-pagination.util';
import { BlogsRepository } from '../blogs/blogs.repository';
import { CommentsRepository } from './comments.repository';

@Injectable()
export class CommentsService {
  constructor(
    private readonly commentsRepository: CommentsRepository,
    private readonly blogsRepository: BlogsRepository,
  ) {}

  async list(blogId: string, cursor?: string, limit = 30) {
    const blog = await this.blogsRepository.findById(blogId);
    if (!blog || blog.status !== BlogStatus.Published) {
      throw new NotFoundException('Blog not found');
    }
    const rows = await this.commentsRepository.findByBlogWithCursor(
      blogId,
      cursor,
      limit,
    );
    const hasMore = rows.length > limit;
    const slice = hasMore ? rows.slice(0, limit) : rows;
    const next =
      hasMore && slice.length
        ? createCursorFromEntity(slice[slice.length - 1])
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

  async create(
    blogId: string,
    userId: string,
    dto: { content: string; parentId?: string },
  ) {
    const blog = await this.blogsRepository.findById(blogId);
    if (!blog || blog.status !== BlogStatus.Published) {
      throw new NotFoundException('Blog not found');
    }
    if (dto.parentId) {
      const parent = await this.commentsRepository.findById(dto.parentId);
      if (!parent || parent.blogId !== blogId) {
        throw new BadRequestException('Invalid parent comment');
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

  async remove(commentId: string, user: { sub: string; role: Role }) {
    const c = await this.commentsRepository.findById(commentId);
    if (!c) throw new NotFoundException('Comment not found');
    if (user.role !== Role.Admin && c.userId !== user.sub) {
      throw new ForbiddenException();
    }
    await this.commentsRepository.softDelete(commentId);
    return { ok: true };
  }
}
