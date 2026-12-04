import {
  cloudService,
  cacheService,
  CloudService,
  CacheService,
} from "../../common/services";
import { UserRepository } from "./../../common/repository/user.repository";
import { HUser } from "../../DB/model";
import { IFile } from "../../common/types";
import { BadRequestException } from "../../common/exceptions";
import { fileValidation, validateArrayBuffers } from "../../common/utils/multer";

export class UserService {
    private readonly cloudService: CloudService;

    constructor() {
        this.cloudService = cloudService;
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








}
export default new UserService();
