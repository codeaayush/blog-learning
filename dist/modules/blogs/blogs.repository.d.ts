import { Repository } from 'typeorm';
import { BlogStatus } from '../../common/enums/blog-status.enum';
import { Tag } from '../tags/entities/tag.entity';
import { Blog } from './entities/blog.entity';
import { BlogLike } from './entities/blog-like.entity';
import { Bookmark } from './entities/bookmark.entity';
export interface BlogCursorParams {
    cursor?: string;
    limit: number;
    status?: BlogStatus;
    authorId?: string;
    authorOwnList?: boolean;
    tagSlug?: string;
    search?: string;
}
export declare class BlogsRepository {
    private readonly repo;
    private readonly likesRepo;
    private readonly bookmarksRepo;
    private readonly tagsRepo;
    constructor(repo: Repository<Blog>, likesRepo: Repository<BlogLike>, bookmarksRepo: Repository<Bookmark>, tagsRepo: Repository<Tag>);
    findById(id: string): Promise<Blog | null>;
    findBySlug(slug: string): Promise<Blog | null>;
    create(data: Partial<Blog> & {
        tagIds?: string[];
    }): Promise<Blog>;
    update(id: string, data: Partial<Blog> & {
        tagIds?: string[];
    }): Promise<Blog | null>;
    softDelete(id: string): Promise<void>;
    incrementViewCount(id: string): Promise<void>;
    findWithCursor(params: BlogCursorParams): Promise<Blog[]>;
    findPopular(limit: number): Promise<Blog[]>;
    setLike(userId: string, blogId: string, like: boolean): Promise<void>;
    hasLiked(userId: string, blogId: string): Promise<boolean>;
    setBookmark(userId: string, blogId: string, bookmark: boolean): Promise<void>;
    hasBookmarked(userId: string, blogId: string): Promise<boolean>;
}
