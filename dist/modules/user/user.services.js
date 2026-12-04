"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const services_1 = require("../../common/services");
const exceptions_1 = require("../../common/exceptions");
const multer_1 = require("../../common/utils/multer");
class UserService {
    cloudService;
    constructor() {
        this.cloudService = services_1.cloudService;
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
}
exports.UserService = UserService;
exports.default = new UserService();
