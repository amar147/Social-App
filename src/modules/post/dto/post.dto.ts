import { createPostSchema } from "../post.validation";
import { z } from "zod";

export type CreatePostDTO = z.infer<ReturnType<typeof createPostSchema>>["body"];
