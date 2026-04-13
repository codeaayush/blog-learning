import { User } from '../../users/entities/user.entity';
import { Blog } from '../../blogs/entities/blog.entity';
export declare class Comment {
    id: string;
    blogId: string;
    blog: Blog;
    userId: string;
    user: User;
    parentId: string | null;
    parent: Comment | null;
    replies: Comment[];
    content: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
