import { createPostSchema, listPostsSchema, updatePostSchema } from "../post.validation";
import {z} from 'zod'

export type CreatePostDto = z.infer<ReturnType<typeof createPostSchema>>;
export type UpdatePostDto = z.infer<ReturnType<typeof updatePostSchema>>;
export type ListPostsDto = z.infer<ReturnType<typeof listPostsSchema>>;