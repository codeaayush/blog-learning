import { Role } from '../enums/role.enum';
import { BlogStatus } from '../enums/blog-status.enum';
import { IBaseEntity, ITimestampedEntity } from './base-entity.interface';

/**
 * Database entity interfaces - Single source of truth for entity shapes
 * Dependency Inversion: Services depend on these abstractions, not concrete entities
 */

// ============================================================================
// User Types
// ============================================================================

export interface IUser extends ITimestampedEntity {
  email: string;
  passwordHash: string;
  displayName: string;
  role: Role;
  tokenVersion: number;
}

export interface IUserPublic {
  id: string;
  email: string;
  displayName: string;
  role: Role;
  createdAt: Date;
}

export interface IUserCreateInput {
  email: string;
  passwordHash: string;
  displayName: string;
  role?: Role;
}

export interface IUserUpdateInput {
  displayName?: string;
  role?: Role;
}

// ============================================================================
// Blog Types
// ============================================================================

export interface IBlog extends ITimestampedEntity {
  authorId: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: BlogStatus;
  publishedAt: Date | null;
  viewCount: number;
  likeCount: number;
  author?: IUserPublic;
  tags?: ITag[];
}

export interface IBlogCreateInput {
  authorId: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string | null;
  status?: BlogStatus;
  publishedAt?: Date | null;
  tagIds?: string[];
}

export interface IBlogUpdateInput {
  title?: string;
  slug?: string;
  content?: string;
  excerpt?: string | null;
  status?: BlogStatus;
  publishedAt?: Date | null;
  tagIds?: string[];
}

export interface IBlogListResponse {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  status: BlogStatus;
  author?: { id: string; displayName: string };
  tags?: { id: string; name: string; slug: string }[];
  likeCount: number;
  viewCount: number;
  publishedAt: Date | null;
  createdAt: Date;
}

export interface IBlogDetailResponse extends IBlogListResponse {
  content: string;
}

// ============================================================================
// Tag Types
// ============================================================================

export interface ITag extends IBaseEntity {
  name: string;
  slug: string;
}

export interface ITagCreateInput {
  name: string;
  slug: string;
}

export interface ITagUpdateInput {
  name?: string;
  slug?: string;
}

export interface ITagResponse {
  id: string;
  name: string;
  slug: string;
}

// ============================================================================
// Comment Types
// ============================================================================

export interface IComment extends ITimestampedEntity {
  blogId: string;
  userId: string;
  parentId: string | null;
  content: string;
  user?: IUserPublic;
}

export interface ICommentCreateInput {
  blogId: string;
  userId: string;
  parentId?: string | null;
  content: string;
}

export interface ICommentResponse {
  id: string;
  content: string;
  parentId: string | null;
  createdAt: Date;
  user?: { id: string; displayName: string };
}

// ============================================================================
// Refresh Token Types
// ============================================================================

export interface IRefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface IRefreshTokenCreateInput {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

// ============================================================================
// Engagement Types
// ============================================================================

export interface IBlogLike {
  userId: string;
  blogId: string;
  createdAt: Date;
}

export interface IBookmark {
  userId: string;
  blogId: string;
  createdAt: Date;
}

export interface IEngagementState {
  liked: boolean;
  bookmarked: boolean;
}
