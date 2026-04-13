import { BlogStatus } from '../enums/blog-status.enum';
import { Role } from '../enums/role.enum';
import {
  IBlogDetailResponse,
  IBlogListResponse,
  ICommentResponse,
  IEngagementState,
  ITagResponse,
  IUserPublic,
} from './database.types';

/**
 * Service Interfaces - Interface Segregation & Dependency Inversion
 * Controllers depend on these abstractions, not concrete service implementations
 */

// ============================================================================
// Pagination Types
// ============================================================================

export interface IPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IPaginatedResponse<T> {
  data: T[];
  meta: IPaginationMeta;
}

export interface ICursorPaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

// ============================================================================
// Auth Service Interface
// ============================================================================

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface IRegisterInput {
  email: string;
  password: string;
  displayName: string;
}

export interface IAuthService {
  register(dto: IRegisterInput): Promise<IAuthTokens>;
  login(email: string, password: string): Promise<IAuthTokens>;
  refresh(refreshToken: string): Promise<IAuthTokens>;
  logout(userId: string): Promise<void>;
}

// ============================================================================
// Users Service Interface
// ============================================================================

export interface IUsersService {
  findById(id: string): Promise<IUserPublic>;
  createUser(data: IRegisterInput & { role?: Role }): Promise<IUserPublic>;
  updateProfile(userId: string, displayName?: string): Promise<IUserPublic>;
  listUsers(page: number, limit: number): Promise<IPaginatedResponse<IUserPublic>>;
  setRole(userId: string, role: Role): Promise<IUserPublic>;
  validatePassword(plain: string, hash: string): Promise<boolean>;
  bumpTokenVersion(userId: string): Promise<void>;
}

// ============================================================================
// Blogs Service Interface
// ============================================================================

export interface IBlogQueryParams {
  cursor?: string;
  limit: number;
  status?: BlogStatus;
  authorId?: string;
  tag?: string;
  q?: string;
}

export interface IBlogCreateParams {
  title: string;
  content: string;
  excerpt?: string;
  status?: BlogStatus;
  tagIds?: string[];
}

export interface IBlogUpdateParams {
  title?: string;
  content?: string;
  excerpt?: string;
  status?: BlogStatus;
  tagIds?: string[];
}

export interface IUserContext {
  sub: string;
  role: Role;
}

export interface IBlogsService {
  listPublic(dto: IBlogQueryParams): Promise<ICursorPaginatedResponse<IBlogListResponse>>;
  listMine(userId: string, dto: IBlogQueryParams): Promise<ICursorPaginatedResponse<IBlogListResponse>>;
  popular(limit: number): Promise<IBlogListResponse[]>;
  getBySlug(slug: string, user?: IUserContext): Promise<IBlogDetailResponse>;
  getById(id: string, user?: IUserContext): Promise<IBlogDetailResponse>;
  create(authorId: string, dto: IBlogCreateParams): Promise<IBlogDetailResponse>;
  update(id: string, user: IUserContext, dto: IBlogUpdateParams): Promise<IBlogDetailResponse>;
  remove(id: string, user: IUserContext): Promise<{ ok: boolean }>;
  setLike(userId: string, blogId: string, like: boolean): Promise<{ liked: boolean }>;
  setBookmark(userId: string, blogId: string, bookmark: boolean): Promise<{ bookmarked: boolean }>;
  getEngagement(userId: string, blogId: string): Promise<IEngagementState>;
}

// ============================================================================
// Tags Service Interface
// ============================================================================

export interface ITagCreateParams {
  name: string;
  slug?: string;
}

export interface ITagUpdateParams {
  name?: string;
  slug?: string;
}

export interface ITagsService {
  findAll(): Promise<ITagResponse[]>;
  search(q: string): Promise<ITagResponse[]>;
  create(dto: ITagCreateParams): Promise<ITagResponse>;
  update(id: string, dto: ITagUpdateParams): Promise<ITagResponse>;
  remove(id: string): Promise<{ ok: boolean }>;
}

// ============================================================================
// Comments Service Interface
// ============================================================================

export interface ICommentCreateParams {
  content: string;
  parentId?: string;
}

export interface ICommentsService {
  list(blogId: string, cursor?: string, limit?: number): Promise<ICursorPaginatedResponse<ICommentResponse>>;
  create(blogId: string, userId: string, dto: ICommentCreateParams): Promise<ICommentResponse>;
  remove(commentId: string, user: IUserContext): Promise<{ ok: boolean }>;
}
