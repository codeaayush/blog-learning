import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity';
export declare class CommentsRepository {
    private readonly repo;
    constructor(repo: Repository<Comment>);
    findById(id: string): Promise<Comment | null>;
    create(data: {
        blogId: string;
        userId: string;
        parentId?: string | null;
        content: string;
    }): Promise<Comment>;
    findByBlogWithCursor(blogId: string, cursor?: string, limit?: number): Promise<Comment[]>;
    softDelete(id: string): Promise<void>;
}
