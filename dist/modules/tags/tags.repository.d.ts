import { Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';
export declare class TagsRepository {
    private readonly repo;
    constructor(repo: Repository<Tag>);
    findAll(): Promise<Tag[]>;
    findById(id: string): Promise<Tag | null>;
    findBySlug(slug: string): Promise<Tag | null>;
    create(data: {
        name: string;
        slug: string;
    }): Promise<Tag>;
    update(id: string, data: Partial<Pick<Tag, 'name' | 'slug'>>): Promise<Tag | null>;
    delete(id: string): Promise<void>;
    search(q: string): Promise<Tag[]>;
}
