import {NextFunction, Request, Response, Router} from 'express';
import { authentication, localMulterMiddleware, ResponseFormatter, Validation } from '../../middleware';
import { IPost, IUser } from '../../common/interface';
import { postService } from './post.service';
import {  localFileUpload } from '../../common/utils/multer';
import * as validators from './post.validation'
const router = Router({caseSensitive: true, strict: true});

router.post('/create-post' ,
    authentication(),

    localFileUpload({ fileSize: 5 }).array("attachments", 10),
    Validation(validators.createPostSchema),
    ResponseFormatter(
        async (req: Request , res: Response , next: NextFunction):Promise<Response<IPost>>=>{
            const data = await postService.createPost(req.user! , req.body , req.files as any);
            return res.status(201).json({message:'post created successfully' , data})
        }) )









export default router;