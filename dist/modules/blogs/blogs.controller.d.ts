import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { QueryBlogsDto } from './dto/query-blogs.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
export declare class BlogsController {
    private readonly blogsService;
    constructor(blogsService: BlogsService);
    list(q: QueryBlogsDto): Promise<{
        data: ({
            id: string;
            title: string;
            slug: string;
            excerpt: string | null;
            status: import("../../common/enums/blog-status.enum").BlogStatus;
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
            status: import("../../common/enums/blog-status.enum").BlogStatus;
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
    popular(limit?: string): Promise<({
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
    mine(user: JwtPayload, q: QueryBlogsDto): Promise<{
        data: ({
            id: string;
            title: string;
            slug: string;
            excerpt: string | null;
            status: import("../../common/enums/blog-status.enum").BlogStatus;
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
            status: import("../../common/enums/blog-status.enum").BlogStatus;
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
    bySlug(slug: string, user?: JwtPayload): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
    byId(id: string, user?: JwtPayload): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
    create(user: JwtPayload, dto: CreateBlogDto): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
    update(id: string, user: JwtPayload, dto: UpdateBlogDto): Promise<{
        id: string;
        title: string;
        slug: string;
        excerpt: string | null;
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
        status: import("../../common/enums/blog-status.enum").BlogStatus;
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
    remove(id: string, user: JwtPayload): Promise<{
        ok: boolean;
    }>;
    like(id: string, user: JwtPayload, like: boolean): Promise<{
        liked: boolean;
    }>;
    bookmark(id: string, user: JwtPayload, bookmark: boolean): Promise<{
        bookmarked: boolean;
    }>;
    engagement(id: string, user: JwtPayload): Promise<{
        liked: boolean;
        bookmarked: boolean;
    }>;
}
