import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, In, Repository } from 'typeorm';
import { BlogStatus } from '../../common/enums/blog-status.enum';
import {
  IBlog,
  IBlogCreateInput,
  IBlogCursorParams,
  IBlogUpdateInput,
  IBlogsRepository,
} from '../../common/interfaces';
import { decodeCursor } from '../../utils/cursor-pagination.util';
import { Tag } from '../tags/entities/tag.entity';
import { Blog } from './entities/blog.entity';
import { BlogLike } from './entities/blog-like.entity';
import { Bookmark } from './entities/bookmark.entity';

@Injectable()
export class BlogsRepository implements IBlogsRepository {
  constructor(
    @InjectRepository(Blog)
    private readonly repo: Repository<Blog>,
    @InjectRepository(BlogLike)
    private readonly likesRepo: Repository<BlogLike>,
    @InjectRepository(Bookmark)
    private readonly bookmarksRepo: Repository<Bookmark>,
    @InjectRepository(Tag)
    private readonly tagsRepo: Repository<Tag>,
  ) { }

  async findById(id: string): Promise<IBlog | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['tags', 'author'],
    });
  }

  async findBySlug(slug: string): Promise<IBlog | null> {
    return this.repo.findOne({
      where: { slug },
      relations: ['tags', 'author'],
    });
  }

  async create(data: IBlogCreateInput): Promise<IBlog> {
    const { tagIds, ...rest } = data;
    const blog = this.repo.create(rest);
    if (tagIds?.length) {
      blog.tags = await this.tagsRepo.find({
        where: { id: In(tagIds) },
      });
    }
    return this.repo.save(blog);
  }

  async update(
    id: string,
    data: IBlogUpdateInput,
  ): Promise<IBlog | null> {
    const blog = await this.findById(id);
    if (!blog) return null;
    const { tagIds, ...scalar } = data;
    Object.assign(blog, scalar);
    if (tagIds !== undefined) {
      blog.tags = tagIds.length
        ? await this.tagsRepo.find({ where: { id: In(tagIds) } })
        : [];
    }
    return this.repo.save(blog);
  }

  async softDelete(id: string): Promise<void> {
    await this.repo.softDelete(id);
  }

  async incrementViewCount(id: string): Promise<void> {
    await this.repo.increment({ id }, 'viewCount', 1);
  }

  async findWithCursor(params: IBlogCursorParams): Promise<IBlog[]> {
    const qb = this.repo
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.author', 'author')
      .leftJoinAndSelect('blog.tags', 'tags')
      .orderBy('blog.createdAt', 'DESC')
      .addOrderBy('blog.id', 'DESC')
      .take(params.limit + 1);

    if (params.status) {
      qb.andWhere('blog.status = :status', { status: params.status });
    } else if (!(params.authorOwnList && params.authorId)) {
      qb.andWhere('blog.status = :pub', { pub: BlogStatus.Published });
    }

    if (params.authorId) {
      qb.andWhere('blog.authorId = :authorId', {
        authorId: params.authorId,
      });
    }

    if (params.tagSlug) {
      qb.andWhere('tags.slug = :tagSlug', { tagSlug: params.tagSlug });
    }

    // TODO: [CODE REVIEW] Escape special LIKE characters (%, _, \) in search input to prevent pattern injection
    if (params.search) {
      const query = `%${params.search.toLowerCase()}%`;
      qb.andWhere(
        new Brackets((q) => {
          q.where('LOWER(blog.title) LIKE :q', { q: query }).orWhere(
            'LOWER(blog.content) LIKE :q',
            { q: query },
          );
        }),
      );
    }

    if (params.cursor) {
      const c = decodeCursor(params.cursor);
      if (c) {
        const cAt = new Date(c.createdAt);
        qb.andWhere(
          new Brackets((w) => {
            w.where('blog.createdAt < :cAt', { cAt }).orWhere(
              '(blog.createdAt = :cAt2 AND blog.id < :cId)',
              { cAt2: cAt, cId: c.id },
            );
          }),
        );
      }
    }

    return qb.getMany();
  }

  async findPopular(limit: number): Promise<IBlog[]> {
    return this.repo.find({
      where: { status: BlogStatus.Published },
      order: { likeCount: 'DESC', viewCount: 'DESC' },
      take: limit,
      relations: ['author', 'tags'],
    });
  }

  async setLike(userId: string, blogId: string, like: boolean): Promise<void> {
    if (like) {
      const exists = await this.likesRepo.findOne({
        where: { userId, blogId },
      });
      if (!exists) {
        await this.likesRepo.save(this.likesRepo.create({ userId, blogId }));
        await this.repo.increment({ id: blogId }, 'likeCount', 1);
      }
    } else {
      const res = await this.likesRepo.delete({ userId, blogId });
      if (res.affected) {
        await this.repo.decrement({ id: blogId }, 'likeCount', 1);
      }
    }
  }

  async hasLiked(userId: string, blogId: string): Promise<boolean> {
    const row = await this.likesRepo.findOne({ where: { userId, blogId } });
    return !!row;
  }

  async setBookmark(
    userId: string,
    blogId: string,
    bookmark: boolean,
  ): Promise<void> {
    if (bookmark) {
      const exists = await this.bookmarksRepo.findOne({
        where: { userId, blogId },
      });
      if (!exists) {
        await this.bookmarksRepo.save(
          this.bookmarksRepo.create({ userId, blogId }),
        );
      }
    } else {
      await this.bookmarksRepo.delete({ userId, blogId });
    }
  }

  async hasBookmarked(userId: string, blogId: string): Promise<boolean> {
    const row = await this.bookmarksRepo.findOne({
      where: { userId, blogId },
    });
    return !!row;
  }
}
