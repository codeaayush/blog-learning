import { BlogStatus } from '../../../common/enums/blog-status.enum';
export declare class CreateBlogDto {
    title: string;
    content: string;
    excerpt?: string;
    status?: BlogStatus;
    tagIds?: string[];
}
