import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import {
  ITag,
  ITagCreateInput,
  ITagsRepository,
  ITagUpdateInput,
} from '../../common/interfaces';
import { Tag } from './entities/tag.entity';

@Injectable()
export class TagsRepository implements ITagsRepository {
  constructor(
    @InjectRepository(Tag)
    private readonly repo: Repository<Tag>,
  ) { }

  async findAll(): Promise<ITag[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async findById(id: string): Promise<ITag | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findBySlug(slug: string): Promise<ITag | null> {
    return this.repo.findOne({ where: { slug } });
  }

  async create(data: ITagCreateInput): Promise<ITag> {
    const tag = this.repo.create(data);
    return this.repo.save(tag);
  }

  async update(
    id: string,
    data: ITagUpdateInput,
  ): Promise<ITag | null> {
    await this.repo.update({ id }, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  async search(q: string): Promise<ITag[]> {
    return this.repo.find({
      where: { name: ILike(`%${q}%`) },
      take: 20,
    });
  }
}
