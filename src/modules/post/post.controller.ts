    import { NextFunction, Request, Response, Router } from "express";
    import {
    authentication,
    ResponseFormatter,
    Validation,
    } from "../../middleware";
    import { IPost } from "../../common/interface";
    import { postService } from "./post.service";
    import { localFileUpload } from "../../common/utils/multer";
    import * as validators from "./post.validation";
    import { IFile } from "../../common/types";

    const router = Router({ caseSensitive: true, strict: true });

    router.post(
    "/create-post",
    authentication(),
    localFileUpload({ fileSize: 5 }).array("attachments", 10),
    Validation(validators.createPostSchema),
    ResponseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<Response<IPost>> => {
        const data = await postService.createPost(
            req.user!,
            req.body,
            req.files as IFile[]
        );
        return data;
        })
    );

    router.patch(
    "/update-post/:postId",
    authentication(),
    localFileUpload({ fileSize: 5 }).array("attachments", 10),
    Validation(validators.updatePostSchema),
    ResponseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<Response<IPost>> => {
        const data = await postService.updatePost(
            req.user!,
            req.params.postId as string  ,
            req.body,
            req.files as IFile[]
        );
        return data;
        })
    );

    router.get(
    "/list-posts",
    authentication(),
    Validation(validators.listPostsSchema),
    ResponseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<Response<any>> => {
        const data = await postService.listPosts(req.user!, req.query as any);
        return data;
        })
    );

    export default router;