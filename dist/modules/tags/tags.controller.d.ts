import { CreateTagDto } from './dto/create-tag.dto';
import { TagsService } from './tags.service';
export declare class TagsController {
    private readonly tagsService;
    constructor(tagsService: TagsService);
    findAll(): Promise<import("./entities/tag.entity").Tag[]>;
    search(q: string): Promise<import("./entities/tag.entity").Tag[]>;
    create(dto: CreateTagDto): Promise<import("./entities/tag.entity").Tag>;
    update(id: string, dto: Partial<CreateTagDto>): Promise<import("./entities/tag.entity").Tag | null>;
    remove(id: string): Promise<{
        ok: boolean;
    }>;
}
