import {
  cloudService,
  CloudService,
} from "../../common/services";
import { HUser } from "../../DB/model";
import { IFile } from "../../common/types";
import { BadRequestException, ConflictException, NotFoundException } from "../../common/exceptions";
import { fileValidation, validateArrayBuffers } from "../../common/utils/multer";
import { FriendRequestActionDto, FriendRequestDto } from "./dto";
import { IFriendRequest } from "../../common/interface";
import { UserRepository } from './../../common/repository/user.repository';
import { FriendRequestRepository } from "../../common/repository";
import { FriendRequestStatusEnum } from "../../common/enum";

export class UserService {
    private readonly cloudService: CloudService;
    private readonly userRepository: UserRepository;
    private readonly friendRequestReposetory: FriendRequestRepository;


    constructor() {
        this.cloudService = cloudService;
        this.friendRequestReposetory= new FriendRequestRepository()
        this.userRepository=new UserRepository()
    }


    async profileImage(file: IFile, user: HUser) {
        if (!file) {
        throw new BadRequestException("Profile image file is required");
        }
        
        const oldImagePath= user.image;
        const newImagePath = await this.cloudService.uploadAsset({
        file,
        path: `User/${user._id.toString()}/profile`,
        });

        user.image = newImagePath;
        await user.save();

        if(oldImagePath?.length){
            await this.cloudService.deleteAsset({Key:oldImagePath})
        }
        return user.toJSON();
    }
    async coverImages(files: IFile[], user: HUser) {
        if (!files?.length) {
        throw new BadRequestException("Cover image files are required");
        }

        await validateArrayBuffers({
            files,
            validation: fileValidation.image,
        });

        const oldCoverImages = user.coverImage ? [...user.coverImage] : [];

        const keys = await this.cloudService.uploadAssets({
            files,
            path: `User/${user._id.toString()}/cover`,
        });

        user.coverImage = keys;
        await user.save();

        if (oldCoverImages.length) {
            await this.cloudService.deleteAssets({ Keys: oldCoverImages });
            }

            return user.toJSON();
    }
    async deleteProfileImage(user: HUser) {
    if (!user.image?.length) {
        throw new BadRequestException("No profile image to delete");
    }

    const oldImagePath = user.image;
    user.image = undefined as unknown as string;
    await user.save();

    await this.cloudService.deleteAsset({ Key: oldImagePath });
    return user.toJSON();
    }
    async deleteCoverImages(user: HUser, keys?: string[]) {
        if (!user.coverImage?.length) {
        throw new BadRequestException("No cover images to delete");
        }

        const keysToDelete = keys?.length
        ? user.coverImage.filter((img) => keys.includes(img))
        : [...user.coverImage];

        if (!keysToDelete.length) {
        throw new BadRequestException("Matching cover images not found");
        }

        user.coverImage = user.coverImage.filter(
        (img) => !keysToDelete.includes(img)
        );
        await user.save();

        await this.cloudService.deleteAssets({ Keys: keysToDelete });
        return user.toJSON();
    }
    async deleteUserFolder(user: HUser) {
    await this.cloudService.deleteFolder({
        path: `User/${user._id.toString()}`,
    });
    }

    async friendRequest({receiverId,note}:FriendRequestDto,user:HUser):Promise<IFriendRequest>{
        if(receiverId.toString()== user._id.toString()) throw new ConflictException('Cant Send Req To Yourself')
        const receiver = await this.userRepository.findOne({
            filter:{_id:receiverId}
        })
        if (!receiver) throw new NotFoundException('User Not Found')
        
        const checkSendReqDuplicate= await this.friendRequestReposetory.findOne({
            filter:{
                senderId:{$in :[user._id , receiverId]},
                receiverId:{$in :[user._id , receiverId]},
            }
        })
        if(checkSendReqDuplicate) throw new ConflictException('Send Request Alreay Exist')
        
        const request= await this.friendRequestReposetory.create({
            senderId:user._id,
            receiverId:receiver,
            note,
            
        })
        return request.toJSON()
    }

    async acceptFriendRequest({ requestId }: FriendRequestActionDto, user: HUser): Promise<IFriendRequest> {
        const request = await this.friendRequestReposetory.findOneAndUpdate(
            {
            _id: requestId,
            receiverId: user._id,                  // بس المستقبِل هو اللي يقبل
            status: FriendRequestStatusEnum.PENDING,     // لازم لسه معلّق
            },
            { status: FriendRequestStatusEnum.ACCEPTED },
        )

        if (!request) throw new NotFoundException('Friend Request Not Found')

    return request.toJSON()
}

    async rejectFriendRequest({ requestId }: FriendRequestActionDto, user: HUser): Promise<IFriendRequest> {
        const request = await this.friendRequestReposetory.findOneAndUpdate(
            {
            _id: requestId,
            receiverId: user._id,
            status: FriendRequestStatusEnum.PENDING,
            },
            { status: FriendRequestStatusEnum.REJECTED },
        )

        if (!request) throw new NotFoundException('Friend Request Not Found')

        return request.toJSON()
    }









}
export default new UserService();
