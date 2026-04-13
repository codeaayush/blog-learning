import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ITagCreateParams,
  ITagResponse,
  ITagsService,
  ITagUpdateParams,
} from '../../common/interfaces';
import { slugify } from '../../utils/slug.util';
import { TagsRepository } from './tags.repository';

@Injectable()
export class TagsService implements ITagsService {
  constructor(private readonly tagsRepository: TagsRepository) { }

  async findAll(): Promise<ITagResponse[]> {
    return this.tagsRepository.findAll();
  }

  async search(q: string): Promise<ITagResponse[]> {
    return this.tagsRepository.search(q);
  }

  async create(dto: ITagCreateParams): Promise<ITagResponse> {
    const slug = dto.slug ? slugify(dto.slug) : slugify(dto.name);
    const existing = await this.tagsRepository.findBySlug(slug);
    if (existing) {
      throw new ConflictException('Tag slug already exists');
    }
    return this.tagsRepository.create({ name: dto.name.trim(), slug });
  }

  async update(id: string, dto: ITagUpdateParams): Promise<ITagResponse> {
    const tag = await this.tagsRepository.findById(id);
    if (!tag) throw new NotFoundException('Tag not found');
    const name = dto.name?.trim() ?? tag.name;
    const slug = dto.slug ? slugify(dto.slug) : tag.slug;
    if (slug !== tag.slug) {
      const clash = await this.tagsRepository.findBySlug(slug);
      if (clash && clash.id !== id) {
        throw new ConflictException('Tag slug already exists');
      }
    }
    return this.tagsRepository.update(id, { name, slug });
  }

  async remove(id: string): Promise<{ ok: boolean }> {
    const tag = await this.tagsRepository.findById(id);
    if (!tag) throw new NotFoundException('Tag not found');
    await this.tagsRepository.delete(id);
    return { ok: true };
  }
}
