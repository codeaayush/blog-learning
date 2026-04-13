import {
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Blog } from './blog.entity';

@Entity('bookmarks')
@Index('IDX_bookmarks_user_id', ['userId'])
export class Bookmark {
  @PrimaryColumn({ name: 'user_id' })
  userId: string;

  @PrimaryColumn({ name: 'blog_id' })
  blogId: string;

  @ManyToOne(() => User, (u) => u.bookmarks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Blog, (b) => b.bookmarks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'blog_id' })
  blog: Blog;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
