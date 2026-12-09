import { Router, Request, Response, NextFunction } from "express";
import { authentication, ResponseFormatter, Validation } from "../../middleware";
import { localFileUpload } from "../../common/utils/multer";
import userServices from "./user.services";
import { IFile } from "../../common/types";
import * as validators from './user.validation'
import { FriendRequestActionDto } from "./dto";

const router = Router({ strict: true, caseSensitive: true });

    // get profile
    router.get(
    "/",
    authentication(),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        return { data: req.user };
    }),
    );

    // update profile image
    router.patch(
    "/profile-image",
    authentication(),
    localFileUpload({ fileSize: 5 }).single("attachment"),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const account = await userServices.profileImage(
        req.file as IFile,
        req.user!,
        );
        return { data: account };
    }),
    );

    // delete profile image
    router.delete(
    "/profile-image",
    authentication(),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const account = await userServices.deleteProfileImage(req.user!);
        return { data: account };
    }),
    );

    // update cover images
    router.patch(
    "/cover-images",
    authentication(),
    localFileUpload({ fileSize: 5 }).array("attachments", 5),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const account = await userServices.coverImages(
        req.files as IFile[],
        req.user!,
        );
        return { data: account };
    }),
    );

    // delete cover images (all or specific keys)
    router.delete(
    "/cover-images",
    authentication(),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        const account = await userServices.deleteCoverImages(
        req.user!,
        req.body?.keys,
        );
        return { data: account };
    }),
    );

    // delete entire user folder from R2
    router.delete(
    "/assets",
    authentication(),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction) => {
        await userServices.deleteUserFolder(req.user!);
        return { message: "User folder deleted successfully" };
    }),
    );

    router.post('/send-friend-request',
    authentication(),
    Validation(validators.sendFriendRequestSchema),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction):Promise<any> => {
        const request = await userServices.friendRequest(req.body ,req.user!)
        return {message :'Friend Reqeust Sended Succesfully', request}
    }
    ))


    router.patch(
    '/accept-friend-request/:requestId',
    authentication(),
    Validation(validators.friendRequestActionSchema),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const request = await userServices.acceptFriendRequest(req.params as FriendRequestActionDto, req.user!)
        return { message: 'Friend Request Accepted Successfully', request }
    })
    )


    router.patch(
    '/reject-friend-request/:requestId',
    authentication(),
    Validation(validators.friendRequestActionSchema),
    ResponseFormatter(async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        const request = await userServices.rejectFriendRequest(req.params as FriendRequestActionDto, req.user!)
        return { message: 'Friend Request Rejected Successfully', request }
    })
    )




export default router;