"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const services_1 = require("../../common/services");
const exceptions_1 = require("../../common/exceptions");
const multer_1 = require("../../common/utils/multer");
const user_repository_1 = require("./../../common/repository/user.repository");
const repository_1 = require("../../common/repository");
const enum_1 = require("../../common/enum");
class UserService {
    cloudService;
    userRepository;
    friendRequestReposetory;
    constructor() {
        this.cloudService = services_1.cloudService;
        this.friendRequestReposetory = new repository_1.FriendRequestRepository();
        this.userRepository = new user_repository_1.UserRepository();
    }
    async profileImage(file, user) {
        if (!file) {
            throw new exceptions_1.BadRequestException("Profile image file is required");
        }
        const oldImagePath = user.image;
        const newImagePath = await this.cloudService.uploadAsset({
            file,
            path: `User/${user._id.toString()}/profile`,
        });
        user.image = newImagePath;
        await user.save();
        if (oldImagePath?.length) {
            await this.cloudService.deleteAsset({ Key: oldImagePath });
        }
        return user.toJSON();
    }
    async coverImages(files, user) {
        if (!files?.length) {
            throw new exceptions_1.BadRequestException("Cover image files are required");
        }
        await (0, multer_1.validateArrayBuffers)({
            files,
            validation: multer_1.fileValidation.image,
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
    async deleteProfileImage(user) {
        if (!user.image?.length) {
            throw new exceptions_1.BadRequestException("No profile image to delete");
        }
        const oldImagePath = user.image;
        user.image = undefined;
        await user.save();
        await this.cloudService.deleteAsset({ Key: oldImagePath });
        return user.toJSON();
    }
    async deleteCoverImages(user, keys) {
        if (!user.coverImage?.length) {
            throw new exceptions_1.BadRequestException("No cover images to delete");
        }
        const keysToDelete = keys?.length
            ? user.coverImage.filter((img) => keys.includes(img))
            : [...user.coverImage];
        if (!keysToDelete.length) {
            throw new exceptions_1.BadRequestException("Matching cover images not found");
        }
        user.coverImage = user.coverImage.filter((img) => !keysToDelete.includes(img));
        await user.save();
        await this.cloudService.deleteAssets({ Keys: keysToDelete });
        return user.toJSON();
    }
    async deleteUserFolder(user) {
        await this.cloudService.deleteFolder({
            path: `User/${user._id.toString()}`,
        });
    }
    async friendRequest({ receiverId, note }, user) {
        if (receiverId.toString() == user._id.toString())
            throw new exceptions_1.ConflictException('Cant Send Req To Yourself');
        const receiver = await this.userRepository.findOne({
            filter: { _id: receiverId }
        });
        if (!receiver)
            throw new exceptions_1.NotFoundException('User Not Found');
        const checkSendReqDuplicate = await this.friendRequestReposetory.findOne({
            filter: {
                senderId: { $in: [user._id, receiverId] },
                receiverId: { $in: [user._id, receiverId] },
            }
        });
        if (checkSendReqDuplicate)
            throw new exceptions_1.ConflictException('Send Request Alreay Exist');
        const request = await this.friendRequestReposetory.create({
            senderId: user._id,
            receiverId: receiver,
            note,
        });
        return request.toJSON();
    }
    async acceptFriendRequest({ requestId }, user) {
        const request = await this.friendRequestReposetory.findOneAndUpdate({
            _id: requestId,
            receiverId: user._id,
            status: enum_1.FriendRequestStatusEnum.PENDING,
        }, { status: enum_1.FriendRequestStatusEnum.ACCEPTED });
        if (!request)
            throw new exceptions_1.NotFoundException('Friend Request Not Found');
        return request.toJSON();
    }
    async rejectFriendRequest({ requestId }, user) {
        const request = await this.friendRequestReposetory.findOneAndUpdate({
            _id: requestId,
            receiverId: user._id,
            status: enum_1.FriendRequestStatusEnum.PENDING,
        }, { status: enum_1.FriendRequestStatusEnum.REJECTED });
        if (!request)
            throw new exceptions_1.NotFoundException('Friend Request Not Found');
        return request.toJSON();
    }
}
exports.UserService = UserService;
exports.default = new UserService();
