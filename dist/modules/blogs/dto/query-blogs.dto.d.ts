import { BlogStatus } from '../../../common/enums/blog-status.enum';
export declare class QueryBlogsDto {
    cursor?: string;
    limit?: number;
    status?: BlogStatus;
    authorId?: string;
    tag?: string;
    q?: string;
}
