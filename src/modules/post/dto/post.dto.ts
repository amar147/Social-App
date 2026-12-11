import { createPostSchema } from "../post.validation";
import { z } from "zod";

export type CreatePostDto = z.infer<ReturnType<typeof createPostSchema>>;
