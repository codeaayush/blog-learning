import { BlogStatus } from '../enums/blog-status.enum';
import { Role } from '../enums/role.enum';
import {
  IBlog,
  IBlogCreateInput,
  IBlogUpdateInput,
  IComment,
  ICommentCreateInput,
  IRefreshToken,
  IRefreshTokenCreateInput,
  ITag,
  ITagCreateInput,
  ITagUpdateInput,
  IUser,
  IUserCreateInput,
} from './database.types';

/**
 * Repository Interfaces - Dependency Inversion Principle
 * Services depend on these abstractions, not concrete TypeORM implementations
 * This enables easier testing and swapping implementations
 */

// ============================================================================
// Base Repository Interface
// ============================================================================

export interface IBaseRepository<T, CreateInput, UpdateInput = Partial<T>> {
  findById(id: string): Promise<T | null>;
  create(data: CreateInput): Promise<T>;
  update?(id: string, data: UpdateInput): Promise<T | null>;
  delete?(id: string): Promise<void>;
}

// ============================================================================
// User Repository Interface
// ============================================================================

export interface IUsersRepository extends IBaseRepository<IUser, IUserCreateInput> {
  findByEmail(email: string): Promise<IUser | null>;
  updateProfile(id: string, data: { displayName?: string }): Promise<void>;
  incrementTokenVersion(id: string): Promise<void>;
  setRole(id: string, role: Role): Promise<void>;
  findAllPaginated(skip: number, take: number): Promise<[IUser[], number]>;
}

// ============================================================================
// Blog Repository Interface
// ============================================================================

export interface IBlogCursorParams {
  cursor?: string;
  limit: number;
  status?: BlogStatus;
  authorId?: string;
  authorOwnList?: boolean;
  tagSlug?: string;
  search?: string;
}

export interface IBlogsRepository extends IBaseRepository<IBlog, IBlogCreateInput, IBlogUpdateInput> {
  findBySlug(slug: string): Promise<IBlog | null>;
  findWithCursor(params: IBlogCursorParams): Promise<IBlog[]>;
  findPopular(limit: number): Promise<IBlog[]>;
  softDelete(id: string): Promise<void>;
  incrementViewCount(id: string): Promise<void>;
  setLike(userId: string, blogId: string, like: boolean): Promise<void>;
  hasLiked(userId: string, blogId: string): Promise<boolean>;
  setBookmark(userId: string, blogId: string, bookmark: boolean): Promise<void>;
  hasBookmarked(userId: string, blogId: string): Promise<boolean>;
}

// ============================================================================
// Tag Repository Interface
// ============================================================================

export interface ITagsRepository extends IBaseRepository<ITag, ITagCreateInput, ITagUpdateInput> {
  findBySlug(slug: string): Promise<ITag | null>;
  findAll(): Promise<ITag[]>;
  search(query: string): Promise<ITag[]>;
}

// ============================================================================
// Comment Repository Interface
// ============================================================================

export interface ICommentsRepository extends IBaseRepository<IComment, ICommentCreateInput> {
  findByBlogWithCursor(blogId: string, cursor?: string, limit?: number): Promise<IComment[]>;
  softDelete(id: string): Promise<void>;
}

// ============================================================================
// Refresh Token Repository Interface
// ============================================================================

export interface IRefreshTokensRepository {
  findByTokenHash(hash: string): Promise<IRefreshToken | null>;
  create(data: IRefreshTokenCreateInput): Promise<IRefreshToken>;
  deleteById(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
}
