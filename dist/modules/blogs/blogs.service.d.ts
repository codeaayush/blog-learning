import { EventEmitter2 } from '@nestjs/event-emitter';
import type { Cache } from 'cache-manager';
import { BlogStatus } from '../../common/enums/blog-status.enum';
import { Role } from '../../common/enums/role.enum';
import { BlogsRepository } from './blogs.repository';
export declare class BlogsService {
    private readonly blogsRepository;
    private readonly cache;
    private readonly events;
    constructor(blogsRepository: BlogsRepository, cache: Cache, events: EventEmitter2);
    listPublic(dto: {
        cursor?: string;
        limit: number;
        status?: BlogStatus;
        authorId?: string;
        tag?: string;
        q?: string;
    }): Promise<{
        data: ({
            id: string;
            title: string;
            slug: string;
            excerpt: string | null;
            status: BlogStatus;
            author: {
                id: string;
                displayName: string;
            } | undefined;
            tags: {
                id: string;
                name: string;
                slug: string;
            }[];
            likeCount: number;
            viewCount: number;
            publishedAt: Date | null;
            createdAt: Date;
        } | {
            content: string;
            id: string;
            title: string;
            slug: string;
            excerpt: string | null;
            status: BlogStatus;
            author: {
                id: string;
                displayName: string;
            } | undefined;
            tags: {
                id: string;
                name: string;
                slug: string;
            }[];
            likeCount: number;
            viewCount: number;
            publishedAt: Date | null;
            createdAt: Date;
        })[];
        nextCursor: string | null;
        hasMore: boolean;
    }>;
    listMine(userId: string, dto: {
        cursor?: string;
        limit: number;
        status?: BlogStatus;
        tag?: string;
        q?: string;
    }): Promise<{
        data: ({
            id: string;
            title: string;
            slug: string;
            excerpt: string | null;
            status: BlogStatus;
            author: {
                id: string;
                displayName: string;
            } | undefined;
            tags: {
                id: string;
                name: string;
                slug: string;
            }[];
            likeCount: number;
            viewCount: number;
            publishedAt: Date | null;
            createdAt: Date;
        } | {
            content: string;
            id: string;
            title: string;
            slug: string;
            excerpt: string | null;
            status: BlogStatus;
            author: {
                id: string;
                displayName: string;
            } | undefined;
            tags: {
                id: string;
                name: string;
                slug: string;
            }[];
            likeCount: number;
            viewCount: number;
            publishedAt: Date | null;
            createdAt: Date;
        })[];
        nextCursor: string | null;
        hasMore: boolean;
    }>;
    popular(limit: number): Promise<({
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    } | {
        content: string;
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    })[]>;
    getBySlug(slug: string, user?: {
        sub: string;
        role: Role;
    }): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    } | {
        content: string;
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    }>;
    getById(id: string, user?: {
        sub: string;
        role: Role;
    }): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    } | {
        content: string;
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    }>;
    create(authorId: string, dto: {
        title: string;
        content: string;
        excerpt?: string;
        status?: BlogStatus;
        tagIds?: string[];
    }): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    } | {
        content: string;
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    }>;
    update(id: string, user: {
        sub: string;
        role: Role;
    }, dto: {
        title?: string;
        content?: string;
        excerpt?: string;
        status?: BlogStatus;
        tagIds?: string[];
    }): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    } | {
        content: string;
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: BlogStatus;
        author: {
            id: string;
            displayName: string;
        } | undefined;
        tags: {
            id: string;
            name: string;
            slug: string;
        }[];
        likeCount: number;
        viewCount: number;
        publishedAt: Date | null;
        createdAt: Date;
    }>;
    remove(id: string, user: {
        sub: string;
        role: Role;
    }): Promise<{
        ok: boolean;
    }>;
    setLike(userId: string, blogId: string, like: boolean): Promise<{
        liked: boolean;
    }>;
    setBookmark(userId: string, blogId: string, bookmark: boolean): Promise<{
        bookmarked: boolean;
    }>;
    getEngagement(userId: string, blogId: string): Promise<{
        liked: boolean;
        bookmarked: boolean;
    }>;
    private assertCanEdit;
    private ensureUniqueSlug;
    private invalidatePopularCache;
    private mapBlog;
}
