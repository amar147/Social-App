"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postService = exports.PostService = void 0;
const user_repository_1 = require("./../../common/repository/user.repository");
const cloud_service_1 = require("./../../common/services/cloud.service");
const repository_1 = require("../../common/repository");
const exceptions_1 = require("../../common/exceptions");
const utils_1 = require("../../common/utils");
class PostService {
    userRepository;
    cloudService;
    postRepository;
    constructor() {
        this.userRepository = new user_repository_1.UserRepository();
        this.postRepository = new repository_1.PostReposetory();
        this.cloudService = cloud_service_1.cloudService;
    }
    async createPost(user, { postPrivacy, mentions, content, allowShare }, files = []) {
        const folderId = (0, utils_1.createRandomSexNums)();
        let attachments = [];
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length != mentions.length) {
            throw new exceptions_1.NotFoundException('Mentions Not Found');
        }
        if (files?.length) {
            await (0, utils_1.validateArrayBuffers)({ files, validation: utils_1.fileValidation.image });
            attachments = await this.cloudService.uploadAssets({ files, path: `Post/${folderId}` });
        }
        const post = await this.postRepository.createOne({
            data: {
                folderId,
                content,
                createdBy: user._id,
                mentions,
                postPrivacy,
                allowShare,
                attachments
            }
        });
        return { post };
    }
}
exports.PostService = PostService;
exports.postService = new PostService();
