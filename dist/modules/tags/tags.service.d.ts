import { TagsRepository } from './tags.repository';
export declare class TagsService {
    private readonly tagsRepository;
    constructor(tagsRepository: TagsRepository);
    findAll(): Promise<import("./entities/tag.entity").Tag[]>;
    search(q: string): Promise<import("./entities/tag.entity").Tag[]>;
    create(dto: {
        name: string;
        slug?: string;
    }): Promise<import("./entities/tag.entity").Tag>;
    update(id: string, dto: {
        name?: string;
        slug?: string;
    }): Promise<import("./entities/tag.entity").Tag | null>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
