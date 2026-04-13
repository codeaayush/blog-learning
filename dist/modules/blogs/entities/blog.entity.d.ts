import { BlogStatus } from '../../../common/enums/blog-status.enum';
import { User } from '../../users/entities/user.entity';
import { Tag } from '../../tags/entities/tag.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { BlogLike } from './blog-like.entity';
import { Bookmark } from './bookmark.entity';
export declare class Blog {
    id: string;
    authorId: string;
    author: User;
    title: string;
    slug: string;
    content: string;
    excerpt: string | null;
    status: BlogStatus;
    publishedAt: Date | null;
    viewCount: number;
    likeCount: number;
    tags: Tag[];
    comments: Comment[];
    likes: BlogLike[];
    bookmarks: Bookmark[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
