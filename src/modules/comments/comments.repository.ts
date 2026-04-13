import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  IComment,
  ICommentCreateInput,
  ICommentsRepository,
} from '../../common/interfaces';
import { decodeCursor } from '../../utils/cursor-pagination.util';
import { Comment } from './entities/comment.entity';

@Injectable()
export class CommentsRepository implements ICommentsRepository {
  constructor(
    @InjectRepository(Comment)
    private readonly repo: Repository<Comment>,
  ) { }

  async findById(id: string): Promise<IComment | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async create(data: ICommentCreateInput): Promise<IComment> {
    const c = this.repo.create({
      blogId: data.blogId,
      userId: data.userId,
      parentId: data.parentId ?? null,
      content: data.content,
    });
    return this.repo.save(c);
  }

  async findByBlogWithCursor(
    blogId: string,
    cursor?: string,
    limit = 30,
  ): Promise<IComment[]> {
    const qb = this.repo
      .createQueryBuilder('c')
      .leftJoinAndSelect('c.user', 'user')
      .where('c.blogId = :blogId', { blogId })
      .orderBy('c.createdAt', 'DESC')
      .addOrderBy('c.id', 'DESC')
      .take(limit + 1);

    if (cursor) {
      const dec = decodeCursor(cursor);
      if (dec) {
        const cAt = new Date(dec.createdAt);
        qb.andWhere(
          '(c.createdAt < :cAt OR (c.createdAt = :cAt2 AND c.id < :cId))',
          { cAt, cAt2: cAt, cId: dec.id },
        );
      }
    }

    return qb.getMany();
  }

  async softDelete(id: string): Promise<void> {
    await this.repo.softDelete(id);
  }
}
