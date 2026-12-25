export interface User {
  id: string;
  _id?: string;
  username: string;
  email?: string;
  bio: string;
  avatar: string;
  createdAt?: string;
}

export interface UserStats {
  postsCount: number;
  followersCount: number;
  followingCount: number;
}

export interface UserProfile extends User {
  stats: UserStats;
}

export interface PostAuthor {
  _id: string;
  username: string;
  avatar: string;
}

export interface Post {
  _id: string;
  author: PostAuthor;
  caption: string;
  image: string;
  mediaPublicId?: string;
  likes: string[];
  likesCount: number;
  comments: string[];
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  post: string;
  author: PostAuthor;
  text: string;
  likes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface OffsetMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CursorMeta {
  limit: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface ApiResponse<T, M = unknown> {
  success: boolean;
  message: string;
  data: T;
  meta?: M;
}

export interface UploadResult {
  public_id: string;
  url: string;
  resource_type: 'image' | 'video' | string;
  bytes: number;
}
