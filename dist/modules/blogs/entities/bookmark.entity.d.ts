import { User } from '../../users/entities/user.entity';
import { Blog } from './blog.entity';
export declare class Bookmark {
    userId: string;
    blogId: string;
    user: User;
    blog: Blog;
    createdAt: Date;
}
