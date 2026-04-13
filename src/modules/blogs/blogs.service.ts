import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type { Cache } from 'cache-manager';
import { BlogStatus } from '../../common/enums/blog-status.enum';
import { Role } from '../../common/enums/role.enum';
import { createCursorFromEntity } from '../../utils/cursor-pagination.util';
import { slugify } from '../../utils/slug.util';
import { BlogCreatedEvent } from './events/blog-created.event';
import { BlogsRepository } from './blogs.repository';
import { Blog } from './entities/blog.entity';

const POPULAR_TTL_MS = 120_000;

@Injectable()
export class BlogsService {
  constructor(
    private readonly blogsRepository: BlogsRepository,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    private readonly events: EventEmitter2,
  ) {}

  async listPublic(dto: {
    cursor?: string;
    limit: number;
    status?: BlogStatus;
    authorId?: string;
    tag?: string;
    q?: string;
  }) {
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
    const next =
      hasMore && slice.length
        ? createCursorFromEntity(slice[slice.length - 1])
        : null;
    return {
      data: slice.map((b) => this.mapBlog(b)),
      nextCursor: next,
      hasMore,
    };
  }

  async listMine(
    userId: string,
    dto: {
      cursor?: string;
      limit: number;
      status?: BlogStatus;
      tag?: string;
      q?: string;
    },
  ) {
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
    const next =
      hasMore && slice.length
        ? createCursorFromEntity(slice[slice.length - 1])
        : null;
    return {
      data: slice.map((b) => this.mapBlog(b)),
      nextCursor: next,
      hasMore,
    };
  }

  async popular(limit: number) {
    const key = `blogs:popular:${limit}`;
    const hit =
      await this.cache.get<ReturnType<BlogsService['mapBlog']>[]>(key);
    if (hit) return hit;
    const rows = await this.blogsRepository.findPopular(limit);
    const mapped = rows.map((b) => this.mapBlog(b));
    await this.cache.set(key, mapped, POPULAR_TTL_MS);
    return mapped;
  }

  async getBySlug(slug: string, user?: { sub: string; role: Role }) {
    const blog = await this.blogsRepository.findBySlug(slug);
    if (!blog) throw new NotFoundException('Blog not found');
    if (blog.status !== BlogStatus.Published) {
      const allowed =
        user && (user.role === Role.Admin || blog.authorId === user.sub);
      if (!allowed) throw new NotFoundException('Blog not found');
    }
    await this.blogsRepository.incrementViewCount(blog.id);
    return this.mapBlog(blog, true);
  }

  async getById(id: string, user?: { sub: string; role: Role }) {
    const blog = await this.blogsRepository.findById(id);
    if (!blog) throw new NotFoundException('Blog not found');
    if (blog.status !== BlogStatus.Published) {
      const allowed =
        user && (user.role === Role.Admin || blog.authorId === user.sub);
      if (!allowed) throw new NotFoundException('Blog not found');
    }
    return this.mapBlog(blog, true);
  }

  async create(
    authorId: string,
    dto: {
      title: string;
      content: string;
      excerpt?: string;
      status?: BlogStatus;
      tagIds?: string[];
    },
  ) {
    const slug = await this.ensureUniqueSlug(slugify(dto.title));
    const status = dto.status ?? BlogStatus.Draft;
    const publishedAt = status === BlogStatus.Published ? new Date() : null;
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
    this.events.emit(
      'blog.created',
      new BlogCreatedEvent(blog.id, authorId, blog.title),
    );
    await this.invalidatePopularCache();
    return this.mapBlog((await this.blogsRepository.findById(blog.id))!, true);
  }

  async update(
    id: string,
    user: { sub: string; role: Role },
    dto: {
      title?: string;
      content?: string;
      excerpt?: string;
      status?: BlogStatus;
      tagIds?: string[];
    },
  ) {
    const blog = await this.blogsRepository.findById(id);
    if (!blog) throw new NotFoundException('Blog not found');
    this.assertCanEdit(user, blog);
    let slug = blog.slug;
    if (dto.title && dto.title !== blog.title) {
      slug = await this.ensureUniqueSlug(slugify(dto.title), id);
    }
    let publishedAt = blog.publishedAt;
    if (
      dto.status === BlogStatus.Published &&
      blog.status !== BlogStatus.Published
    ) {
      publishedAt = new Date();
    }
    await this.blogsRepository.update(id, {
      ...dto,
      slug,
      publishedAt: publishedAt ?? blog.publishedAt,
    });
    await this.invalidatePopularCache();
    return this.mapBlog((await this.blogsRepository.findById(id))!, true);
  }

  async remove(id: string, user: { sub: string; role: Role }) {
    const blog = await this.blogsRepository.findById(id);
    if (!blog) throw new NotFoundException('Blog not found');
    this.assertCanEdit(user, blog);
    await this.blogsRepository.softDelete(id);
    await this.invalidatePopularCache();
    return { ok: true };
  }

  async setLike(userId: string, blogId: string, like: boolean) {
    const blog = await this.blogsRepository.findById(blogId);
    if (!blog || blog.status !== BlogStatus.Published) {
      throw new NotFoundException('Blog not found');
    }
    await this.blogsRepository.setLike(userId, blogId, like);
    await this.invalidatePopularCache();
    return { liked: like };
  }

  async setBookmark(userId: string, blogId: string, bookmark: boolean) {
    const blog = await this.blogsRepository.findById(blogId);
    if (!blog || blog.status !== BlogStatus.Published) {
      throw new NotFoundException('Blog not found');
    }
    await this.blogsRepository.setBookmark(userId, blogId, bookmark);
    return { bookmarked: bookmark };
  }

  async getEngagement(userId: string, blogId: string) {
    const [liked, bookmarked] = await Promise.all([
      this.blogsRepository.hasLiked(userId, blogId),
      this.blogsRepository.hasBookmarked(userId, blogId),
    ]);
    return { liked, bookmarked };
  }

  private assertCanEdit(user: { sub: string; role: Role }, blog: Blog) {
    if (user.role === Role.Admin) return;
    if (user.role === Role.Author && blog.authorId === user.sub) return;
    throw new ForbiddenException('Cannot modify this blog');
  }

  private async ensureUniqueSlug(
    base: string,
    excludeId?: string,
  ): Promise<string> {
    const slug = base || 'post';
    let n = 0;
    while (true) {
      const candidate = n === 0 ? slug : `${slug}-${n}`;
      const existing = await this.blogsRepository.findBySlug(candidate);
      if (!existing || existing.id === excludeId) return candidate;
      n += 1;
    }
  }

  private async invalidatePopularCache() {
    await this.cache.del('blogs:popular:10');
    await this.cache.del('blogs:popular:20');
  }

  private mapBlog(b: Blog, detail = false) {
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
}
