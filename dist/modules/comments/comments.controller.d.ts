import type { JwtPayload } from '../../common/interfaces/jwt-payload.interface';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { QueryCommentsDto } from './dto/query-comments.dto';
export declare class CommentsController {
    private readonly commentsService;
    constructor(commentsService: CommentsService);
    list(blogId: string, q: QueryCommentsDto): Promise<{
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
    create(blogId: string, user: JwtPayload, dto: CreateCommentDto): Promise<import("./entities/comment.entity").Comment | null>;
    remove(commentId: string, user: JwtPayload): Promise<{
        ok: boolean;
    }>;
}
