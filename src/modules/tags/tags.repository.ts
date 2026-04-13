import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Tag } from './entities/tag.entity';

@Injectable()
export class TagsRepository {
  constructor(
    @InjectRepository(Tag)
    private readonly repo: Repository<Tag>,
  ) {}

  async findAll(): Promise<Tag[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async findById(id: string): Promise<Tag | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findBySlug(slug: string): Promise<Tag | null> {
    return this.repo.findOne({ where: { slug } });
  }

  async create(data: { name: string; slug: string }): Promise<Tag> {
    const tag = this.repo.create(data);
    return this.repo.save(tag);
  }

  async update(
    id: string,
    data: Partial<Pick<Tag, 'name' | 'slug'>>,
  ): Promise<Tag | null> {
    await this.repo.update({ id }, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete({ id });
  }

  async search(q: string): Promise<Tag[]> {
    return this.repo.find({
      where: { name: ILike(`%${q}%`) },
      take: 20,
    });
  }
}
