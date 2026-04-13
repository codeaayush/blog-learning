import { Role } from '../../common/enums/role.enum';
import { BlogsRepository } from '../blogs/blogs.repository';
import { CommentsRepository } from './comments.repository';
export declare class CommentsService {
    private readonly commentsRepository;
    private readonly blogsRepository;
    constructor(commentsRepository: CommentsRepository, blogsRepository: BlogsRepository);
    list(blogId: string, cursor?: string, limit?: number): Promise<{
        data: {
            id: string;
            content: string;
            parentId: string | null;
            createdAt: Date;
            user: {
                id: string;
                displayName: string;
            } | undefined;
        }[];
        nextCursor: string | null;
        hasMore: boolean;
    }>;
    create(blogId: string, userId: string, dto: {
        content: string;
        parentId?: string;
    }): Promise<import("./entities/comment.entity").Comment | null>;
    remove(commentId: string, user: {
        sub: string;
        role: Role;
    }): Promise<{
        ok: boolean;
    }>;
}
